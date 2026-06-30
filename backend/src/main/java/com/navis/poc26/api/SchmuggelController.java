package com.navis.poc26.api;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navis.poc26.api.dtos.SchmuggelAuftragAblehnenRequest;
import com.navis.poc26.api.dtos.SchmuggelAuftragAnnehmenRequest;
import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.SchmuggelService;
import com.navis.poc26.application.WeltService;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/schmuggel")
@RequiredArgsConstructor
public class SchmuggelController {
    private static final Logger log = LoggerFactory.getLogger(SchmuggelController.class);

    private final SchmuggelService schmuggelService;
    private final LobbyService lobbyService;

    private WeltService getWeltService(String sessionId) {
        WeltService service = lobbyService.getWeltService(sessionId);
        if (service == null) {
            throw new RuntimeException("WeltService für diese Session nicht gefunden");
        }
        return service;
    }

    /**
     * Nimmt einen Schmuggel-Auftrag an.
     *
     * POST /api/schmuggel/auftrag/annehmen
     * Body: { "sessionId": "...", "reedereiNummer": 1, "schiffNummer": 1, "auftragId": 1 }
     */
    @PostMapping("/auftrag/annehmen")
    public ResponseEntity<String> auftragAnnehmen(@RequestBody SchmuggelAuftragAnnehmenRequest request) {
        try {
            log.info("Auftrag annehmen: sessionId={}, reedereiNummer={}, schiffNummer={}, auftragId={}",
                request.sessionId(), request.reedereiNummer(), request.schiffNummer(), request.auftragId());

            WeltService weltService = getWeltService(request.sessionId());
            schmuggelService.auftragAnnehmen(
                request.sessionId(),
                request.reedereiNummer(),
                request.schiffNummer(),
                request.auftragId(),
                weltService.getWelt()
            );

            return ResponseEntity.ok("Schmuggel-Auftrag erfolgreich angenommen");
        } catch (IllegalArgumentException | IllegalStateException e) {
            log.error("Fehler beim Annehmen des Auftrags: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            log.error("Unerwarteter Fehler beim Annehmen des Auftrags", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Fehler beim Annehmen des Auftrags");
        }
    }

    /**
     * Lehnt Schmuggel-Angebote ab.
     *
     * POST /api/schmuggel/auftrag/ablehnen
     * Body: { "sessionId": "...", "reedereiNummer": 1, "auftragId": 1 }
     */
    @PostMapping("/auftrag/ablehnen")
    public ResponseEntity<String> auftragAblehnen(@RequestBody SchmuggelAuftragAblehnenRequest request) {
        try {
            log.info("Auftrag ablehnen: sessionId={}, reedereiNummer={}, auftragId={}",
                request.sessionId(), request.reedereiNummer(), request.auftragId());

            schmuggelService.auftragAblehnen(
                request.sessionId(),
                request.reedereiNummer(),
                request.auftragId()
            );

            return ResponseEntity.ok("Schmuggel-Angebote erfolgreich abgelehnt");
        } catch (IllegalArgumentException e) {
            log.error("Fehler beim Ablehnen des Auftrags: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            log.error("Unerwarteter Fehler beim Ablehnen des Auftrags", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Fehler beim Ablehnen des Auftrags");
        }
    }

    /**
     * Prüft synchron ob Schmuggel-Angebote für ein Schiff existieren.
     * Gibt die Angebote direkt in der Response zurück (kein WebSocket-Event).
     *
     * POST /api/schmuggel/pruefen
     * Body: { "sessionId": "...", "reedereiNummer": 1, "schiffNummer": 1, "vonHafenId": 1 }
     * Response: { "angebote": [...] }
     */
    @PostMapping("/pruefen")
    public ResponseEntity<SchmuggelPruefenResponse> pruefen(@RequestBody SchmuggelPruefenRequest request) {
        try {
            log.info("Prüfe Schmuggel-Angebot: sessionId={}, reedereiNummer={}, schiffNummer={}, vonHafenId={}",
                request.sessionId(), request.reedereiNummer(), request.schiffNummer(), request.vonHafenId());

            WeltService weltService = getWeltService(request.sessionId());

            // Prüfe ob MAX_REACHED
            List<SchmuggelAuftrag> aktiveAuftraege = schmuggelService.getAktiveAuftraege(
                request.sessionId(),
                request.reedereiNummer()
            );
            boolean maxReached = aktiveAuftraege.size() >= 3;

            List<SchmuggelAuftrag> angebote = weltService.pruefeSchmuggelAngebot(
                request.reedereiNummer(),
                request.schiffNummer(),
                request.vonHafenId()
            );

            return ResponseEntity.ok(new SchmuggelPruefenResponse(angebote, maxReached));
        } catch (Exception e) {
            log.error("Fehler beim Prüfen von Schmuggel-Angeboten", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new SchmuggelPruefenResponse(List.of(), false));
        }
    }

    /**
     * Gibt alle aktiven Schmuggel-Aufträge einer Reederei zurück.
     *
     * GET /api/schmuggel/aktive/{sessionId}/{reedereiNummer}
     */
    @GetMapping("/aktive/{sessionId}/{reedereiNummer}")
    public ResponseEntity<List<SchmuggelAuftrag>> getAktiveAuftraege(
        @PathVariable String sessionId,
        @PathVariable int reedereiNummer
    ) {
        try {
            log.info("Lade aktive Aufträge: sessionId={}, reedereiNummer={}", sessionId, reedereiNummer);

            List<SchmuggelAuftrag> auftraege = schmuggelService.getAktiveAuftraege(sessionId, reedereiNummer);
            return ResponseEntity.ok(auftraege);
        } catch (Exception e) {
            log.error("Fehler beim Laden der aktiven Aufträge", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // DTOs for /pruefen endpoint
    public record SchmuggelPruefenRequest(
        String sessionId,
        int reedereiNummer,
        Long schiffNummer,
        int vonHafenId
    ) {}

    public record SchmuggelPruefenResponse(List<SchmuggelAuftrag> angebote, boolean maxReached) {}
}
