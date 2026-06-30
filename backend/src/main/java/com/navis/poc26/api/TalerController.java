package com.navis.poc26.api;

import com.navis.poc26.application.WeltService;
import com.navis.poc26.application.WeltServiceManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/taler")
public class TalerController {
    private static final Logger log = LoggerFactory.getLogger(TalerController.class);

    private final WeltServiceManager weltServiceManager;

    public TalerController(WeltServiceManager weltServiceManager) {
        this.weltServiceManager = weltServiceManager;
    }

    @PostMapping("/gutschreiben")
    public ResponseEntity<String> talerGutschreiben(
            @RequestParam String sessionId,
            @RequestParam Long reedereiNummer,
            @RequestParam int betrag) {
        log.info("talerGutschreiben aufgerufen: sessionId={}, reedereiNummer={}, betrag={}", sessionId, reedereiNummer, betrag);

        WeltService weltService = weltServiceManager.getWeltService(sessionId);
        if (weltService == null) {
            log.error("WeltService nicht gefunden für sessionId: {}", sessionId);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Session nicht mehr aktiv - bitte Spiel neu starten");
        }

        try {
            weltService.talerGutschreiben(reedereiNummer, betrag);
            log.info("Taler erfolgreich gutgeschrieben: {} Taler für Reederei {}", betrag, reedereiNummer);
            return ResponseEntity.ok("Taler gutgeschrieben");
        } catch (Exception e) {
            log.error("Fehler beim Gutschreiben: ", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/abziehen")
    public ResponseEntity<String> talerAbziehen(
            @RequestParam String sessionId,
            @RequestParam Long reedereiNummer,
            @RequestParam int betrag) {
        log.info("talerAbziehen aufgerufen: sessionId={}, reedereiNummer={}, betrag={}", sessionId, reedereiNummer, betrag);

        WeltService weltService = weltServiceManager.getWeltService(sessionId);
        if (weltService == null) {
            log.error("WeltService nicht gefunden für sessionId: {}", sessionId);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Session nicht mehr aktiv - bitte Spiel neu starten");
        }

        try {
            weltService.talerAbziehen(reedereiNummer, betrag);
            log.info("Taler erfolgreich abgezogen: {} Taler für Reederei {}", betrag, reedereiNummer);
            return ResponseEntity.ok("Taler abgezogen");
        } catch (Exception e) {
            log.error("Fehler beim Abziehen: ", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
