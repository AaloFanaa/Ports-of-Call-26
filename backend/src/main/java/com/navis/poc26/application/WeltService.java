package com.navis.poc26.application;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.navis.poc26.api.client.SchiffsboerseSessionClient;
import com.navis.poc26.domain.Welt;
import com.navis.poc26.application.dtos.WeltZustand;
import com.navis.poc26.application.mapper.DtoMapper;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.RoutenRepository;
import com.navis.poc26.domain.reederei.Schiff;

import java.util.List;

import io.github.springwolf.core.asyncapi.annotations.AsyncPublisher;
import io.github.springwolf.core.asyncapi.annotations.AsyncOperation;

import java.util.concurrent.CopyOnWriteArrayList;
import com.navis.poc26.application.task.SpielAuftrag;

public class WeltService {
    private static final Logger log = LoggerFactory.getLogger(WeltService.class);

    private Welt welt = new Welt();
    private boolean spielGestartet = false;
    private List<SpielAuftrag> aktiveAuftraege = new CopyOnWriteArrayList<>();
    private String sessionId;
    private boolean stoppen = false;

    private SimpMessagingTemplate messagingTemplate;
    private DtoMapper dtoMapper;
    private RoutenRepository routenRepository;
    private com.navis.poc26.domain.reederei.HafenRepository hafenRepository;
    private SchiffsboerseSessionClient schiffsboerseSessionClient;
    private SchmuggelService schmuggelService;
    private ReedereiService reedereiService;

    public WeltService(SimpMessagingTemplate messagingTemplate, DtoMapper dtoMapper,
            RoutenRepository routenRepository, com.navis.poc26.domain.reederei.HafenRepository hafenRepository,
            SchiffsboerseSessionClient schiffsboerseSessionClient, SchmuggelService schmuggelService,
            ReedereiService reedereiService, String sessionId) {
        this.messagingTemplate = messagingTemplate;
        this.dtoMapper = dtoMapper;
        this.routenRepository = routenRepository;
        this.hafenRepository = hafenRepository;
        this.schiffsboerseSessionClient = schiffsboerseSessionClient;
        this.schmuggelService = schmuggelService;
        this.reedereiService = reedereiService;
        this.sessionId = sessionId;
    }

    public void initialisiereWelt() {
        if (welt.getRouten().isEmpty()) {
            routenRepository.alleRouten().forEach(route -> {
                welt.getRouten().put(route.nummer(), route);
            });
            hafenRepository.alleHafen().forEach(hafen -> {
                welt.getHaefen().put(hafen.getNummer(), hafen);
            });
        }
    }

    @AsyncPublisher(operation = @AsyncOperation(channelName = "/spiel/weltzustand/{sessionId}", description = "Sends the current state of the world at every tick.", payloadType = WeltZustand.class))
    public void tick() {
        if (spielGestartet && !stoppen) {
            welt.tick();

            aktiveAuftraege.forEach(SpielAuftrag::ausfuehren);
            aktiveAuftraege.removeIf(SpielAuftrag::istBeendet);

            if (welt.isNeuerTag()) {
                benachrichtigeSchiffsboerseNeuerTag();
            }

            // Schmuggel-Fristen prüfen (jeden Tick)
            // WICHTIG: Auto-Lieferung wurde entfernt - Lieferung erfolgt jetzt via ZollService.pruefeZollKontrolle
            if (schmuggelService != null) {
                schmuggelService.pruefeFristen(sessionId, welt);
            }

            String destination = "/spiel/weltzustand/" + sessionId;
            log.info("Publishing WeltZustand for session {} to {}", sessionId, destination);
            messagingTemplate.convertAndSend(destination,
                    dtoMapper.mapToWeltZustand(welt, aktiveAuftraege));
        }
    }

    private void benachrichtigeSchiffsboerseNeuerTag() {
        try {
            schiffsboerseSessionClient.notifyNewDay(sessionId, welt.getAktuellerTag(), welt.getTickZaehler());
        } catch (Exception exception) {
            log.error("Failed to notify schiffsboerse about new day for session {}", sessionId, exception);
        }
    }

    public void spielerHinzufuegen(Long reedereiNummer, String reedereiName, String inhaberName) {
        welt.reedereiRegistrieren(reedereiNummer, reedereiName, inhaberName);
    }

    public void spielStarten() {
        spielGestartet = true;
        if (welt.getRouten().isEmpty()) {
            initialisiereWelt();
        }
    }

    public Welt getWelt() {
        return welt;
    }

    public boolean isSpielGestartet() {
        return spielGestartet;
    }

    public void spielStoppen() {
        stoppen = !stoppen;
    }

    public void schiffBewegen(Long reedereiId, Long schiffNummer, Long zielHafenId) {
        Reederei reederei = welt.getReederei(reedereiId);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        SpielAuftrag auftrag = welt.schiffBewegen(reedereiId, schiffNummer, zielHafenId);
        aktiveAuftraege.add(auftrag);
    }

    public void schiffBetanken(Long reedereiNummer, Long schiffNummer) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        SpielAuftrag auftrag = welt.schiffBetanken(reedereiNummer, schiffNummer);
        // Nach Taler-Abzug: Bankrott prüfen
        reedereiService.pruefeBankrott(sessionId, reederei);
        aktiveAuftraege.add(auftrag);
    }

    public void schiffReparieren(Long reedereiNummer, Long schiffNummer) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        SpielAuftrag auftrag = welt.schiffReparieren(reedereiNummer, schiffNummer);
        // Nach Taler-Abzug: Bankrott prüfen
        reedereiService.pruefeBankrott(sessionId, reederei);
        aktiveAuftraege.add(auftrag);

    }

    public void schiffVerkaufen(Long reedereiNummer, Long schiffNummer) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        reederei.schiffVerkaufen(schiffNummer);
    }

    public void talerGutschreiben(Long reedereiNummer, int betrag) {
        welt.talerGutschreiben(reedereiNummer, betrag);
    }

    public void talerAbziehen(Long reedereiNummer, int betrag) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        welt.talerAbziehen(reedereiNummer, betrag);
        // Nach Taler-Abzug: Bankrott prüfen
        reedereiService.pruefeBankrott(sessionId, reederei);
    }

    public void schadenMelden(Long reedereiNummer, Long schiffNummer, double schadenProzent) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        Schiff schiff = reederei.findSchiff(schiffNummer);
        double vorherZustand = schiff.getZustand();
        schiff.abnutzen(schadenProzent);
        double nachherZustand = schiff.getZustand();
        System.out.println("Schaden gemeldet - Vorher: " + vorherZustand + "%, Schaden: " + schadenProzent
                + "%, Nachher: " + nachherZustand + "%");
        if (schiff.getZustand() <= 0) {
            schiff.setSchiffsstatus(com.navis.poc26.domain.reederei.Schiffsstatus.ZERSTOERT);
        }
    }

    public void schiffKaufen(Long reedereiNummer, Schiff schiff) {
        Reederei reederei = welt.getReederei(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        reedereiService.pruefeUndBlockiereBankrotteReederei(reederei);
        reederei.schiffRegestrieren(schiff);
    }

    public WeltZustand getWeltZustand() {
        return dtoMapper.mapToWeltZustand(welt, aktiveAuftraege);
    }

    /**
     * Prüft synchron ob Schmuggel-Angebote für ein Schiff existieren.
     * Gibt die Angebote direkt zurück statt via WebSocket Event.
     */
    public java.util.List<com.navis.poc26.domain.schmuggel.SchmuggelAuftrag> pruefeSchmuggelAngebot(
            int reedereiNummer, Long schiffNummer, int vonHafenId) {
        if (schmuggelService == null) {
            return java.util.Collections.emptyList();
        }
        return schmuggelService.pruefeAufSchmuggelAngebotSync(
            sessionId,
            reedereiNummer,
            schiffNummer,
            vonHafenId,
            welt
        );
    }

    /**
     * Prüft Zoll-Kontrolle bei Hafen-Ankunft.
     * Führt automatisch Lieferung durch wenn DURCHGEWUNKEN.
     */
    public com.navis.poc26.domain.schmuggel.ZollKontrolle pruefeZollKontrolle(
            int reedereiNummer, Long schiffNummer, int hafenId,
            com.navis.poc26.application.ZollService zollService) {
        return zollService.pruefeZollKontrolle(
            sessionId,
            reedereiNummer,
            schiffNummer,
            hafenId,
            welt
        );
    }

    // ENTFERNT: pruefeSchmuggelLieferungen()
    // Lieferung erfolgt jetzt via ZollService.pruefeZollKontrolle bei Hafen-Ankunft
}
