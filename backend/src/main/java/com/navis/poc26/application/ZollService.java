package com.navis.poc26.application;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.schmuggel.RisikoStufe;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;
import com.navis.poc26.domain.schmuggel.ZollKontrolle;
import com.navis.poc26.domain.schmuggel.ZollKontrolleRepository;
import com.navis.poc26.domain.schmuggel.ZollStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ZollService {
    private static final Logger log = LoggerFactory.getLogger(ZollService.class);

    private final ZollKontrolleRepository zollKontrolleRepository;
    private final SchmuggelAuftragRepository schmuggelAuftragRepository;
    private final ReedereiService reedereiService;
    private final Random random = new Random();

    // Zoll-Wahrscheinlichkeiten pro Hafen
    private static final Map<Integer, Double> ZOLL_CHANCEN = Map.of(
        1, 0.30,  // Hamburg
        2, 0.25,  // New York
        3, 0.22,  // Shanghai
        4, 0.70,  // Dakar
        5, 0.30,  // San Francisco
        6, 0.40,  // Kapstadt
        7, 0.60,  // Buenos Aires
        8, 0.25   // Sydney
    );

    // Find-Chancen basierend auf höchster Risikostufe
    private static final Map<RisikoStufe, Double> FIND_CHANCEN = Map.of(
        RisikoStufe.GERING, 0.20,
        RisikoStufe.MITTEL, 0.35,
        RisikoStufe.HOCH, 0.55,
        RisikoStufe.SEHR_HOCH, 0.75
    );

    // Bestechungs-Annahme Wahrscheinlichkeiten pro Hafen
    private static final Map<Integer, Double> BESTECHUNGS_ANNAHME = Map.of(
        1, 0.15,  // Hamburg
        2, 0.30,  // New York
        3, 0.40,  // Shanghai
        4, 0.75,  // Dakar
        5, 0.50,  // San Francisco
        6, 0.65,  // Kapstadt
        7, 0.75,  // Buenos Aires
        8, 0.50   // Sydney
    );

    private static final double BESTECHUNGS_FAKTOR = 0.35;  // 35% der Belohnungen
    private static final int STRAFE_FAKTOR = 2;              // 2× Belohnungen
    private static final int BESTECHUNG_ABGELEHNT_FAKTOR = 4; // 4× Belohnungen (verdoppelte Strafe)

    /**
     * Prüft ob Zoll bei Hafen-Ankunft erscheint und ob Schmuggelware gefunden wird.
     * Führt automatisch Lieferung durch wenn DURCHGEWUNKEN.
     *
     * @param sessionId Session-ID
     * @param reedereiNummer Reederei-Nummer
     * @param schiffNummer Schiff-Nummer
     * @param hafenId Hafen-ID
     * @param welt Spielwelt
     * @return ZollKontrolle mit Status (DURCHGEWUNKEN oder ERWISCHT)
     */
    public ZollKontrolle pruefeZollKontrolle(
        String sessionId,
        int reedereiNummer,
        Long schiffNummer,
        int hafenId,
        Welt welt
    ) {
        log.info("Prüfe Zoll-Kontrolle für Schiff {} in Hafen {}", schiffNummer, hafenId);

        Reederei reederei = welt.getReedereien().get((long) reedereiNummer);
        if (reederei == null) {
            log.warn("Reederei {} nicht gefunden", reedereiNummer);
            return erstelleDurchgewunkenKontrolle(sessionId, reedereiNummer, schiffNummer, hafenId, welt);
        }

        Schiff schiff = reederei.getSchiffe().get(schiffNummer);
        if (schiff == null) {
            log.warn("Schiff {} nicht gefunden", schiffNummer);
            return erstelleDurchgewunkenKontrolle(sessionId, reedereiNummer, schiffNummer, hafenId, welt);
        }

        // TODO TEST: Dakar garantiert Zoll-Erwischen
        // VOR MERGE NACH DEV ENTFERNEN!
        double zollChance = ZOLL_CHANCEN.getOrDefault(hafenId, 0.30);
        double findChance = 0.0;
        boolean testMode = false;

        if (hafenId == 4) {  // Dakar
            zollChance = 1.0;
            findChance = 1.0;
            testMode = true;
            log.warn("TEST-MODUS: Dakar garantiert Zoll-Erwischen");
        }

        // 1. Zoll-Roll
        double zollRoll = random.nextDouble();
        log.debug("Zoll-Roll: {} vs Chance: {}", zollRoll, zollChance);

        if (zollRoll > zollChance && !testMode) {
            log.info("Kein Zoll erschienen in Hafen {}", hafenId);
            lieferungDurchfuehren(schiff, reederei, welt);
            return erstelleDurchgewunkenKontrolle(sessionId, reedereiNummer, schiffNummer, hafenId, welt);
        }

        log.info("Zoll erschienen in Hafen {}", hafenId);

        // 2. Prüfe ob Schmuggel an Bord
        SchmuggelAuftrag auftragImVersteck = schiff.getVersteckSlot();
        if (auftragImVersteck == null || auftragImVersteck.getStatus() != SchmuggelStatus.ANGENOMMEN) {
            log.info("Kein Schmuggel an Bord - Routine-Kontrolle");
            lieferungDurchfuehren(schiff, reederei, welt);
            return erstelleDurchgewunkenKontrolle(sessionId, reedereiNummer, schiffNummer, hafenId, welt);
        }

        // 3. Find-Roll basierend auf höchster Risikostufe
        RisikoStufe hoechstesRisiko = auftragImVersteck.getRisikoStufe();
        if (!testMode) {
            findChance = FIND_CHANCEN.getOrDefault(hoechstesRisiko, 0.35);
        }

        double findRoll = random.nextDouble();
        log.debug("Find-Roll: {} vs Chance: {} (Risiko: {})", findRoll, findChance, hoechstesRisiko);

        if (findRoll > findChance && !testMode) {
            log.info("Schmuggel nicht gefunden - Glück gehabt!");
            lieferungDurchfuehren(schiff, reederei, welt);
            return erstelleDurchgewunkenKontrolle(sessionId, reedereiNummer, schiffNummer, hafenId, welt);
        }

        // 4. ERWISCHT!
        log.warn("Schmuggel ERWISCHT in Hafen {}! Auftrag: {}", hafenId, auftragImVersteck.getId());

        List<Long> erwischteIds = List.of(auftragImVersteck.getId());
        long gesamtBelohnung = auftragImVersteck.getBelohnung();
        long strafe = gesamtBelohnung * STRAFE_FAKTOR;
        long bestechung = (long) (gesamtBelohnung * BESTECHUNGS_FAKTOR);

        ZollKontrolle kontrolle = new ZollKontrolle(
            sessionId,
            reedereiNummer,
            schiffNummer,
            hafenId,
            (int) welt.getAktuellerTag()
        );
        kontrolle.markiereAlsErwischt(erwischteIds, strafe, bestechung);

        ZollKontrolle gespeichert = zollKontrolleRepository.save(kontrolle);
        log.info("Zoll-Kontrolle erstellt: ID={}, Strafe={}, Bestechung={}",
            gespeichert.getId(), strafe, bestechung);

        return gespeichert;
    }

    /**
     * Spieler versucht Zollbeamten zu bestechen.
     *
     * @param kontrolleId ID der Zoll-Kontrolle
     * @param welt Spielwelt
     * @param sessionId Session-ID für Bankrott-Event
     * @return Ergebnis: angenommen (boolean), finalerAbzug (long), neuer Status
     */
    public BestechungsErgebnis bestechen(Long kontrolleId, Welt welt, String sessionId) {
        ZollKontrolle kontrolle = zollKontrolleRepository.findById(kontrolleId)
            .orElseThrow(() -> new IllegalArgumentException("Zoll-Kontrolle nicht gefunden: " + kontrolleId));

        if (kontrolle.getStatus() != ZollStatus.ERWISCHT) {
            throw new IllegalStateException("Bestechung nur bei Status ERWISCHT möglich");
        }

        log.info("Bestechungsversuch bei Kontrolle {}", kontrolleId);

        Reederei reederei = welt.getReedereien().get((long) kontrolle.getReedereiNummer());
        if (reederei == null) {
            throw new IllegalStateException("Reederei nicht gefunden");
        }

        Schiff schiff = reederei.getSchiffe().get(kontrolle.getSchiffNummer());
        if (schiff == null) {
            throw new IllegalStateException("Schiff nicht gefunden");
        }

        double annahmeChance = BESTECHUNGS_ANNAHME.getOrDefault(kontrolle.getHafenId(), 0.50);
        double roll = random.nextDouble();

        log.debug("Bestechungs-Roll: {} vs Chance: {}", roll, annahmeChance);

        if (roll <= annahmeChance) {
            // ANGENOMMEN
            log.info("Bestechung ANGENOMMEN! Abzug: {}", kontrolle.getBestechungsBetrag());

            reederei.talerAbziehen((int) kontrolle.getBestechungsBetrag());
            reedereiService.pruefeBankrott(sessionId, reederei); // Bankrott-Prüfung
            erwischteAuftraegeMarkierenAlsGeliefert(kontrolle, false); // KEINE Belohnung
            schiff.setVersteckSlot(null);

            kontrolle.markiereAlsBestochen();
            zollKontrolleRepository.save(kontrolle);

            return new BestechungsErgebnis(true, kontrolle.getBestechungsBetrag(), ZollStatus.BESTOCHEN);
        } else {
            // ABGELEHNT - Verdoppelte Strafe!
            long verdoppelteStrafe = kontrolle.getGesamtStrafe() * 2;
            log.warn("Bestechung ABGELEHNT! Verdoppelte Strafe: {}", verdoppelteStrafe);

            reederei.talerAbziehen((int) verdoppelteStrafe);
            reedereiService.pruefeBankrott(sessionId, reederei); // Bankrott-Prüfung
            erwischteAuftraegeMarkierenAlsAbgefangen(kontrolle);
            schiff.setVersteckSlot(null);

            kontrolle.markiereAlsAbgefangen();
            zollKontrolleRepository.save(kontrolle);

            return new BestechungsErgebnis(false, verdoppelteStrafe, ZollStatus.ABGEFANGEN);
        }
    }

    /**
     * Spieler akzeptiert Strafe ohne Bestechungsversuch.
     *
     * @param kontrolleId ID der Zoll-Kontrolle
     * @param welt Spielwelt
     * @param sessionId Session-ID für Bankrott-Event
     * @return Strafe-Betrag
     */
    public long strafeAkzeptieren(Long kontrolleId, Welt welt, String sessionId) {
        ZollKontrolle kontrolle = zollKontrolleRepository.findById(kontrolleId)
            .orElseThrow(() -> new IllegalArgumentException("Zoll-Kontrolle nicht gefunden: " + kontrolleId));

        if (kontrolle.getStatus() != ZollStatus.ERWISCHT) {
            throw new IllegalStateException("Strafe nur bei Status ERWISCHT akzeptierbar");
        }

        log.info("Strafe akzeptiert bei Kontrolle {}, Betrag: {}", kontrolleId, kontrolle.getGesamtStrafe());

        Reederei reederei = welt.getReedereien().get((long) kontrolle.getReedereiNummer());
        if (reederei == null) {
            throw new IllegalStateException("Reederei nicht gefunden");
        }

        Schiff schiff = reederei.getSchiffe().get(kontrolle.getSchiffNummer());
        if (schiff == null) {
            throw new IllegalStateException("Schiff nicht gefunden");
        }

        reederei.talerAbziehen((int) kontrolle.getGesamtStrafe());
        reedereiService.pruefeBankrott(sessionId, reederei); // Bankrott-Prüfung
        erwischteAuftraegeMarkierenAlsAbgefangen(kontrolle);
        schiff.setVersteckSlot(null);

        kontrolle.markiereAlsAbgefangen();
        zollKontrolleRepository.save(kontrolle);

        return kontrolle.getGesamtStrafe();
    }

    // Helper Methods

    private ZollKontrolle erstelleDurchgewunkenKontrolle(
        String sessionId,
        int reedereiNummer,
        Long schiffNummer,
        int hafenId,
        Welt welt
    ) {
        ZollKontrolle kontrolle = new ZollKontrolle(
            sessionId,
            reedereiNummer,
            schiffNummer,
            hafenId,
            (int) welt.getAktuellerTag()
        );
        // Status ist bereits DURCHGEWUNKEN per default
        return zollKontrolleRepository.save(kontrolle);
    }

    private void lieferungDurchfuehren(Schiff schiff, Reederei reederei, Welt welt) {
        SchmuggelAuftrag auftrag = schiff.getVersteckSlot();
        if (auftrag == null) {
            return;
        }

        // Prüfe ob im Zielhafen
        if (schiff.getHafen() == null || schiff.getHafen() != auftrag.getZielHafenId()) {
            return;
        }

        // Prüfe ob Status noch ANGENOMMEN
        if (auftrag.getStatus() != SchmuggelStatus.ANGENOMMEN) {
            return;
        }

        log.info("Lieferung durchgeführt für Auftrag {} in Hafen {}", auftrag.getId(), schiff.getHafen());

        // Markiere als geliefert
        auftrag.liefern();
        schmuggelAuftragRepository.save(auftrag);

        // Belohnung gutschreiben
        reederei.talerGutschreiben((int) auftrag.getBelohnung());

        // Versteck-Slot leeren
        schiff.setVersteckSlot(null);

        log.info("Schmuggel-Auftrag {} erfolgreich geliefert, Belohnung: {}",
            auftrag.getId(), auftrag.getBelohnung());
    }

    private void erwischteAuftraegeMarkierenAlsGeliefert(ZollKontrolle kontrolle, boolean belohnungGutschreiben) {
        for (Long auftragId : kontrolle.getErwischteAuftragIds()) {
            SchmuggelAuftrag auftrag = schmuggelAuftragRepository.findById(auftragId)
                .orElse(null);
            if (auftrag != null && auftrag.getStatus() == SchmuggelStatus.ANGENOMMEN) {
                auftrag.liefern();
                schmuggelAuftragRepository.save(auftrag);
                log.info("Auftrag {} als GELIEFERT markiert (Bestechung, keine Belohnung)", auftragId);
            }
        }
    }

    private void erwischteAuftraegeMarkierenAlsAbgefangen(ZollKontrolle kontrolle) {
        for (Long auftragId : kontrolle.getErwischteAuftragIds()) {
            SchmuggelAuftrag auftrag = schmuggelAuftragRepository.findById(auftragId)
                .orElse(null);
            if (auftrag != null && auftrag.getStatus() == SchmuggelStatus.ANGENOMMEN) {
                auftrag.abfangen();
                schmuggelAuftragRepository.save(auftrag);
                log.info("Auftrag {} als ABGEFANGEN markiert", auftragId);
            }
        }
    }

    // Result DTO
    public record BestechungsErgebnis(boolean angenommen, long finalerAbzug, ZollStatus status) {}
}
