package com.navis.poc26.application;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.navis.poc26.application.dtos.SchmuggelAngebotEvent;
import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Hafen;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.schmuggel.RisikoStufe;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SchmuggelService {
    private static final Logger log = LoggerFactory.getLogger(SchmuggelService.class);

    private final SchmuggelAuftragRepository schmuggelAuftragRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final ReedereiService reedereiService;
    private final Random random = new Random();

    private static final double BASE_SCHMUGGEL_CHANCE = 0.60;
    private static final int MAX_AKTIVE_AUFTRAEGE = 3;
    private static final int FRIST_TAGE = 50;

    // Lotsen-Wahrscheinlichkeiten aus LotsenModal.tsx
    // Inverse Korrelation: Hohe Lotsen-Chance = entwickelter/sicherer Hafen = WENIGER Schmuggel
    // Niedrige Lotsen-Chance = wenig entwickelt = MEHR Schmuggel
    // Formel: schmuggelChance = BASE_SCHMUGGEL_CHANCE * (1 - lotsenChance)
    private static final java.util.Map<Integer, Double> LOTSEN_CHANCEN = java.util.Map.of(
        1, 0.90,  // Hamburg      → Schmuggel: 6%
        2, 0.75,  // New York     → Schmuggel: 15%
        3, 0.70,  // Shanghai     → Schmuggel: 18%
        4, 0.40,  // Dakar        → Schmuggel: 36%
        5, 0.65,  // San Francisco → Schmuggel: 21%
        6, 0.55,  // Kapstadt     → Schmuggel: 27%
        7, 0.60,  // Sydney       → Schmuggel: 24%
        8, 0.50   // Buenos Aires → Schmuggel: 30%
    );

    private static final int[] SCHMUGGEL_HAEFEN = {1, 2, 3, 4, 5, 6, 7, 8};

    /**
     * Prüft nach dem Hafen-Minispiel, ob ein Schmuggel-Angebot generiert werden soll.
     * Verwendet dieselben Häfen wie die Lotsen-Logik (alle 8 Häfen).
     * Die Annahme: Häfen mit Lotsen = Kriminalitäts-Hotspots.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @param schiffNummer Die Nummer des Schiffs das lossegelt
     * @param vonHafenId Der Hafen von dem abgefahren wird
     * @param welt Die Spielwelt (für Zugriff auf Häfen und aktuellen Tag)
     */
    public void pruefeAufSchmuggelAngebot(String sessionId, int reedereiNummer, Long schiffNummer, int vonHafenId, Welt welt) {
        log.info("Prüfe Schmuggel-Angebot für Reederei {} in Hafen {}", reedereiNummer, vonHafenId);

        // Prüfe ob dieser Hafen Schmuggel anbieten kann
        boolean istSchmuggelHafen = false;
        for (int hafenId : SCHMUGGEL_HAEFEN) {
            if (hafenId == vonHafenId) {
                istSchmuggelHafen = true;
                break;
            }
        }
        if (!istSchmuggelHafen) {
            log.info("Hafen {} bietet keine Schmuggel-Angebote an", vonHafenId);
            return;
        }

        // Prüfe ob Reederei schon 3 aktive Aufträge hat
        List<SchmuggelAuftrag> aktiveAuftraege = schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN);

        if (aktiveAuftraege.size() >= MAX_AKTIVE_AUFTRAEGE) {
            log.info("Reederei {} hat bereits {} aktive Schmuggel-Aufträge - kein neues Angebot",
                reedereiNummer, aktiveAuftraege.size());
            sendMaxReachedEvent(sessionId, reedereiNummer);
            return;
        }

        // Berechne Schmuggel-Wahrscheinlichkeit basierend auf Hafen
        // Inverse Korrelation zu Lotsen: weniger entwickelte Häfen = mehr Schmuggel
        double lotsenChance = LOTSEN_CHANCEN.getOrDefault(vonHafenId, 0.5);
        double schmuggelChance = BASE_SCHMUGGEL_CHANCE * (1.0 - lotsenChance);

        // TODO TEST: Hamburg garantiert Schmuggel-Angebot zum Testen
        // VOR MERGE NACH DEV ENTFERNEN!
        if (vonHafenId == 1) {
            schmuggelChance = 1.0;
            log.warn("TEST-MODUS aktiv: Hamburg hat 100% Schmuggel-Chance");
        }

        log.info("Hafen {} - Lotsen-Chance: {}%, Schmuggel-Chance: {}%",
            vonHafenId, (int)(lotsenChance * 100), (int)(schmuggelChance * 100));

        // Random-Roll für Wahrscheinlichkeit
        if (random.nextDouble() > schmuggelChance) {
            log.info("Kein Schmuggel-Angebot für Reederei {} in Hafen {} - Wahrscheinlichkeit nicht getroffen",
                reedereiNummer, vonHafenId);
            return;
        }

        // Generiere GENAU EIN zufälliges Angebot (erhöht Spielspaß durch Risiko)
        SchmuggelAuftrag angebot = generiereAngebot(sessionId, reedereiNummer, vonHafenId, welt);
        SchmuggelAuftrag gespeichert = schmuggelAuftragRepository.save(angebot);

        log.info("Generiert 1 Schmuggel-Angebot für Reederei {} (Schiff {}) - Risiko: {}",
            reedereiNummer, schiffNummer, gespeichert.getRisikoStufe());
        sendAngebotEvent(sessionId, reedereiNummer, schiffNummer, vonHafenId, List.of(gespeichert));
    }

    /**
     * Synchrone Variante: Prüft ob Schmuggel-Angebote generiert werden und gibt sie direkt zurück.
     * Sendet KEINE WebSocket-Events. Wird vom REST-Endpoint /api/schmuggel/pruefen verwendet.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @param schiffNummer Die Schiff-Nummer
     * @param vonHafenId Die Hafen-ID von der aus das Schiff ablegt
     * @param welt Die Spielwelt für Tag-Berechnung
     * @return Liste der generierten Angebote (kann leer sein)
     */
    public List<SchmuggelAuftrag> pruefeAufSchmuggelAngebotSync(String sessionId, int reedereiNummer,
                                                                  Long schiffNummer, int vonHafenId, Welt welt) {
        log.info("Prüfe Schmuggel-Angebot SYNC: Session={}, Reederei={}, Schiff={}, Hafen={}",
            sessionId, reedereiNummer, schiffNummer, vonHafenId);

        // Prüfe ob dieser Hafen Schmuggel anbieten kann
        boolean istSchmuggelHafen = false;
        for (int hafenId : SCHMUGGEL_HAEFEN) {
            if (hafenId == vonHafenId) {
                istSchmuggelHafen = true;
                break;
            }
        }
        if (!istSchmuggelHafen) {
            log.info("Hafen {} bietet keine Schmuggel-Angebote an", vonHafenId);
            return Collections.emptyList();
        }

        // Prüfe ob Reederei schon 3 aktive Aufträge hat
        List<SchmuggelAuftrag> aktiveAuftraege = schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN);

        if (aktiveAuftraege.size() >= MAX_AKTIVE_AUFTRAEGE) {
            log.info("Reederei {} hat bereits {} aktive Schmuggel-Aufträge - kein neues Angebot",
                reedereiNummer, aktiveAuftraege.size());
            sendMaxReachedEvent(sessionId, reedereiNummer);
            return Collections.emptyList();
        }

        // Berechne Schmuggel-Wahrscheinlichkeit basierend auf Hafen
        double lotsenChance = LOTSEN_CHANCEN.getOrDefault(vonHafenId, 0.5);
        double schmuggelChance = BASE_SCHMUGGEL_CHANCE * (1.0 - lotsenChance);

        // TODO TEST: Hamburg garantiert Schmuggel-Angebot zum Testen
        // VOR MERGE NACH DEV ENTFERNEN!
        if (vonHafenId == 1) {
            schmuggelChance = 1.0;
            log.warn("TEST-MODUS aktiv: Hamburg hat 100% Schmuggel-Chance");
        }

        log.info("Hafen {} - Lotsen-Chance: {}%, Schmuggel-Chance: {}%",
            vonHafenId, (int)(lotsenChance * 100), (int)(schmuggelChance * 100));

        // Random-Roll für Wahrscheinlichkeit
        if (random.nextDouble() > schmuggelChance) {
            log.info("Kein Schmuggel-Angebot für Reederei {} in Hafen {} - Wahrscheinlichkeit nicht getroffen",
                reedereiNummer, vonHafenId);
            return Collections.emptyList();
        }

        // Generiere GENAU EIN zufälliges Angebot (erhöht Spielspaß durch Risiko)
        SchmuggelAuftrag angebot = generiereAngebot(sessionId, reedereiNummer, vonHafenId, welt);
        SchmuggelAuftrag gespeichert = schmuggelAuftragRepository.save(angebot);

        log.info("Generiert 1 Schmuggel-Angebot SYNC für Reederei {} (Schiff {}) - Risiko: {}",
            reedereiNummer, schiffNummer, gespeichert.getRisikoStufe());

        return List.of(gespeichert);
    }

    /**
     * Generiert ein einzelnes Schmuggel-Angebot.
     */
    private SchmuggelAuftrag generiereAngebot(String sessionId, int reedereiNummer, int vonHafenId, Welt welt) {
        RisikoStufe risiko = generiereZufaelligesRisiko();
        int zielHafenId = generiereZielHafen(vonHafenId, welt);
        long belohnung = berechneBelohnung(risiko);

        return SchmuggelAuftrag.builder()
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .vonHafenId(vonHafenId)
            .zielHafenId(zielHafenId)
            .warenMengeKg(10)
            .risikoStufe(risiko)
            .belohnung(belohnung)
            .erstellungsTag(welt.getAktuellerTag())
            .status(SchmuggelStatus.ANGEBOTEN)
            .build();
    }

    /**
     * Generiert eine zufällige Risikostufe mit Gewichtung.
     */
    private RisikoStufe generiereZufaelligesRisiko() {
        int roll = random.nextInt(100);
        if (roll < 40) {
            return RisikoStufe.GERING;
        } else if (roll < 70) {
            return RisikoStufe.MITTEL;
        } else if (roll < 90) {
            return RisikoStufe.HOCH;
        } else {
            return RisikoStufe.SEHR_HOCH;
        }
    }

    /**
     * Wählt einen zufälligen Zielhafen (nicht den Starthafen).
     * Bevorzugt andere Schmuggel-Häfen als Ziel.
     */
    private int generiereZielHafen(int vonHafenId, Welt welt) {
        // Zuerst versuchen nur Schmuggel-Häfen als Ziel zu verwenden
        List<Integer> moeglicheZiele = new ArrayList<>();
        for (int hafenId : SCHMUGGEL_HAEFEN) {
            if (hafenId != vonHafenId) {
                moeglicheZiele.add(hafenId);
            }
        }

        if (moeglicheZiele.isEmpty()) {
            // Fallback: irgendein anderer Hafen
            return (vonHafenId % 8) + 1;
        }

        return moeglicheZiele.get(random.nextInt(moeglicheZiele.size()));
    }

    /**
     * Berechnet die Belohnung basierend auf Risikostufe.
     */
    private long berechneBelohnung(RisikoStufe risiko) {
        return switch (risiko) {
            case GERING -> 3000 + random.nextInt(3001); // 3000-6000
            case MITTEL -> 8000 + random.nextInt(7001); // 8000-15000
            case HOCH -> 15000 + random.nextInt(10001); // 15000-25000
            case SEHR_HOCH -> 25000 + random.nextInt(25001); // 25000-50000
        };
    }

    /**
     * Nimmt einen Schmuggel-Auftrag an.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @param schiffNummer Die Schiff-Nummer
     * @param auftragId Die Auftrags-ID
     * @param welt Die Spielwelt
     */
    public void auftragAnnehmen(String sessionId, int reedereiNummer, Long schiffNummer, Long auftragId, Welt welt) {
        log.info("Reederei {} nimmt Schmuggel-Auftrag {} mit Schiff {} an", reedereiNummer, auftragId, schiffNummer);

        // Validiere: Schiff existiert und hat freien Versteck-Slot
        Reederei reederei = welt.getReedereien().get((long) reedereiNummer);
        if (reederei == null) {
            throw new IllegalArgumentException("Reederei nicht gefunden: " + reedereiNummer);
        }

        // Prüfe ob Reederei bankrott ist
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);

        Schiff schiff = reederei.getSchiffe().get(schiffNummer);
        if (schiff == null) {
            throw new IllegalArgumentException("Schiff nicht gefunden: " + schiffNummer);
        }

        if (schiff.getVersteckSlot() != null) {
            throw new IllegalStateException("Schiff hat bereits einen Schmuggel-Auftrag im Versteck");
        }

        // Validiere: Reederei hat weniger als 3 aktive Aufträge
        List<SchmuggelAuftrag> aktiveAuftraege = schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN);

        if (aktiveAuftraege.size() >= MAX_AKTIVE_AUFTRAEGE) {
            throw new IllegalStateException("Reederei hat bereits die maximale Anzahl aktiver Schmuggel-Aufträge");
        }

        // Lade Auftrag
        SchmuggelAuftrag auftrag = schmuggelAuftragRepository.findById(auftragId)
            .orElseThrow(() -> new IllegalArgumentException("Auftrag nicht gefunden: " + auftragId));

        if (!auftrag.getSessionId().equals(sessionId) || auftrag.getReedereiNummer() != reedereiNummer) {
            throw new IllegalArgumentException("Auftrag gehört nicht zu dieser Reederei");
        }

        // Nimm Auftrag an
        auftrag.annehmen(schiffNummer, welt.getAktuellerTag());
        schmuggelAuftragRepository.save(auftrag);

        // Schreibe Auftrag in Versteck-Slot
        schiff.setVersteckSlot(auftrag);

        // Markiere andere Angebote dieser Runde als abgelehnt
        List<SchmuggelAuftrag> andereAngebote = schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGEBOTEN);

        for (SchmuggelAuftrag anderes : andereAngebote) {
            if (!anderes.getId().equals(auftragId) &&
                anderes.getVonHafenId() == auftrag.getVonHafenId() &&
                anderes.getErstellungsTag() == auftrag.getErstellungsTag()) {
                anderes.ablehnen();
                schmuggelAuftragRepository.save(anderes);
            }
        }

        log.info("Schmuggel-Auftrag {} erfolgreich angenommen", auftragId);
    }

    /**
     * Lehnt alle Angebote einer Auswahlrunde ab.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @param auftragId Eine der angebotenen Auftrags-IDs (zum Identifizieren der Runde)
     */
    public void auftragAblehnen(String sessionId, int reedereiNummer, Long auftragId) {
        log.info("Reederei {} lehnt Schmuggel-Angebote ab (Auftrag {})", reedereiNummer, auftragId);

        SchmuggelAuftrag auftrag = schmuggelAuftragRepository.findById(auftragId)
            .orElseThrow(() -> new IllegalArgumentException("Auftrag nicht gefunden: " + auftragId));

        if (!auftrag.getSessionId().equals(sessionId) || auftrag.getReedereiNummer() != reedereiNummer) {
            throw new IllegalArgumentException("Auftrag gehört nicht zu dieser Reederei");
        }

        // Finde alle Angebote dieser Runde (gleicher Tag, gleicher Hafen)
        List<SchmuggelAuftrag> alleAngebote = schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGEBOTEN);

        for (SchmuggelAuftrag angebot : alleAngebote) {
            if (angebot.getVonHafenId() == auftrag.getVonHafenId() &&
                angebot.getErstellungsTag() == auftrag.getErstellungsTag()) {
                angebot.ablehnen();
                schmuggelAuftragRepository.save(angebot);
            }
        }

        log.info("Schmuggel-Angebote erfolgreich abgelehnt");
    }

    /**
     * Prüft alle angenommenen Aufträge auf Fristablauf.
     * Wird jeden Spielzyklus aufgerufen.
     *
     * @param sessionId Die Session-ID
     * @param welt Die Spielwelt
     */
    public void pruefeFristen(String sessionId, Welt welt) {
        List<SchmuggelAuftrag> angenommeneAuftraege = schmuggelAuftragRepository
            .findBySessionIdAndStatus(sessionId, SchmuggelStatus.ANGENOMMEN);

        for (SchmuggelAuftrag auftrag : angenommeneAuftraege) {
            if (auftrag.istAbgelaufen(welt.getAktuellerTag())) {
                log.info("Schmuggel-Auftrag {} ist abgelaufen", auftrag.getId());

                // Markiere als abgelaufen
                auftrag.ablaufen();
                schmuggelAuftragRepository.save(auftrag);

                // Strafe: 2x Belohnung
                long strafe = auftrag.getBelohnung() * 2;
                Reederei reederei = welt.getReedereien().get((long) auftrag.getReedereiNummer());
                if (reederei != null) {
                    reedereiService.talerAbziehenUndPruefeBankrott(sessionId, reederei, (int) strafe);
                }

                // Versteck-Slot leeren
                if (auftrag.getSchiffNummer() != null && reederei != null) {
                    Schiff schiff = reederei.getSchiffe().get(auftrag.getSchiffNummer());
                    if (schiff != null && schiff.getVersteckSlot() != null
                        && schiff.getVersteckSlot().getId().equals(auftrag.getId())) {
                        schiff.setVersteckSlot(null);
                    }
                }

                // WebSocket-Event
                sendAbgelaufenEvent(sessionId, auftrag.getReedereiNummer(), auftrag.getId(), strafe);
            }
        }
    }

    /**
     * Liefert einen Schmuggel-Auftrag beim Zielhafen ab.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @param schiffNummer Die Schiff-Nummer
     * @param welt Die Spielwelt
     */
    public void auftragLiefern(String sessionId, int reedereiNummer, Long schiffNummer, Welt welt) {
        Reederei reederei = welt.getReedereien().get((long) reedereiNummer);
        if (reederei == null) {
            return;
        }

        Schiff schiff = reederei.getSchiffe().get(schiffNummer);
        if (schiff == null || schiff.getVersteckSlot() == null) {
            return;
        }

        SchmuggelAuftrag auftrag = schiff.getVersteckSlot();

        // Prüfe ob im Zielhafen
        if (schiff.getHafen() == null || schiff.getHafen() != auftrag.getZielHafenId()) {
            return;
        }

        // Prüfe ob Status noch ANGENOMMEN
        if (auftrag.getStatus() != SchmuggelStatus.ANGENOMMEN) {
            return;
        }

        log.info("Schiff {} liefert Schmuggel-Auftrag {} in Hafen {} ab",
            schiffNummer, auftrag.getId(), schiff.getHafen());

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

    /**
     * Gibt alle aktiven Aufträge einer Reederei zurück.
     *
     * @param sessionId Die Session-ID
     * @param reedereiNummer Die Reederei-Nummer
     * @return Liste aktiver Aufträge
     */
    public List<SchmuggelAuftrag> getAktiveAuftraege(String sessionId, int reedereiNummer) {
        return schmuggelAuftragRepository
            .findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN);
    }

    // WebSocket Event-Sender

    private void sendAngebotEvent(String sessionId, int reedereiNummer, Long schiffNummer,
                                   int vonHafenId, List<SchmuggelAuftrag> angebote) {
        String destination = "/spiel/schmuggel/angebot/" + sessionId + "/" + reedereiNummer;
        SchmuggelAngebotEvent event = new SchmuggelAngebotEvent(schiffNummer, vonHafenId, angebote);
        messagingTemplate.convertAndSend(destination, event);
        log.info("Sent SCHMUGGEL_ANGEBOT event to {} (Schiff: {}, Hafen: {})",
            destination, schiffNummer, vonHafenId);
    }

    private void sendMaxReachedEvent(String sessionId, int reedereiNummer) {
        String destination = "/spiel/schmuggel/max-reached/" + sessionId + "/" + reedereiNummer;
        messagingTemplate.convertAndSend(destination,
            "El Patrón wollte ein Angebot machen, aber deine Reederei hat bereits 3 aktive Schmuggel-Aufträge.");
        log.info("Sent SCHMUGGEL_MAX_REACHED event to {}", destination);
    }

    private void sendAbgelaufenEvent(String sessionId, int reedereiNummer, Long auftragId, long strafe) {
        String destination = "/spiel/schmuggel/abgelaufen/" + sessionId + "/" + reedereiNummer;
        var payload = new AbgelaufenEvent(auftragId, strafe);
        messagingTemplate.convertAndSend(destination, payload);
        log.info("Sent SCHMUGGEL_ABGELAUFEN event to {}", destination);
    }

    // Helper record für WebSocket-Event
    public record AbgelaufenEvent(Long auftragId, long strafe) {}
}
