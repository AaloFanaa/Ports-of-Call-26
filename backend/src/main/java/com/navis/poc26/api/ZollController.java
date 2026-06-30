package com.navis.poc26.api;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.WeltService;
import com.navis.poc26.application.ZollService;
import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.ZollKontrolle;
import com.navis.poc26.domain.schmuggel.ZollStatus;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/zoll")
@RequiredArgsConstructor
public class ZollController {
    private static final Logger log = LoggerFactory.getLogger(ZollController.class);

    private final ZollService zollService;
    private final SchmuggelAuftragRepository schmuggelAuftragRepository;
    private final LobbyService lobbyService;

    private WeltService getWeltService(String sessionId) {
        WeltService service = lobbyService.getWeltService(sessionId);
        if (service == null) {
            throw new RuntimeException("WeltService für diese Session nicht gefunden");
        }
        return service;
    }

    /**
     * Prüft Zoll-Kontrolle bei Hafen-Ankunft.
     *
     * POST /api/zoll/pruefen
     * Body: { "sessionId": "...", "reedereiNummer": 1, "schiffNummer": 1, "hafenId": 1 }
     */
    @PostMapping("/pruefen")
    public ResponseEntity<ZollPruefenResponse> pruefen(@RequestBody ZollPruefenRequest request) {
        try {
            log.info("Zoll-Prüfung: Session={}, Reederei={}, Schiff={}, Hafen={}",
                request.sessionId(), request.reedereiNummer(), request.schiffNummer(), request.hafenId());

            WeltService weltService = getWeltService(request.sessionId());
            Welt welt = weltService.getWelt();

            ZollKontrolle kontrolle = zollService.pruefeZollKontrolle(
                request.sessionId(),
                request.reedereiNummer(),
                request.schiffNummer(),
                request.hafenId(),
                welt
            );

            // Hole erwischte Aufträge Details
            List<SchmuggelAuftrag> erwischteAuftraege = kontrolle.getErwischteAuftragIds().stream()
                .map(id -> schmuggelAuftragRepository.findById(id).orElse(null))
                .filter(a -> a != null)
                .toList();

            return ResponseEntity.ok(new ZollPruefenResponse(
                kontrolle.getId(),
                kontrolle.getStatus(),
                erwischteAuftraege,
                kontrolle.getGesamtStrafe(),
                kontrolle.getBestechungsBetrag()
            ));
        } catch (Exception e) {
            log.error("Fehler bei Zoll-Prüfung", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ZollPruefenResponse(null, ZollStatus.DURCHGEWUNKEN, List.of(), 0, 0));
        }
    }

    /**
     * Spieler versucht Zollbeamten zu bestechen.
     *
     * POST /api/zoll/bestechen
     * Body: { "sessionId": "...", "kontrolleId": 1 }
     */
    @PostMapping("/bestechen")
    public ResponseEntity<BestechungsResponse> bestechen(@RequestBody BestechungsRequest request) {
        try {
            log.info("Bestechungsversuch: Kontrolle={}", request.kontrolleId());

            WeltService weltService = getWeltService(request.sessionId());
            Welt welt = weltService.getWelt();

            ZollService.BestechungsErgebnis ergebnis = zollService.bestechen(request.kontrolleId(), welt, request.sessionId());

            return ResponseEntity.ok(new BestechungsResponse(
                ergebnis.angenommen(),
                ergebnis.finalerAbzug(),
                ergebnis.status()
            ));
        } catch (Exception e) {
            log.error("Fehler bei Bestechung", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new BestechungsResponse(false, 0, ZollStatus.ERWISCHT));
        }
    }

    /**
     * Spieler akzeptiert Strafe.
     *
     * POST /api/zoll/strafe-akzeptieren
     * Body: { "sessionId": "...", "kontrolleId": 1 }
     */
    @PostMapping("/strafe-akzeptieren")
    public ResponseEntity<StrafeResponse> strafeAkzeptieren(@RequestBody StrafeRequest request) {
        try {
            log.info("Strafe akzeptiert: Kontrolle={}", request.kontrolleId());

            WeltService weltService = getWeltService(request.sessionId());
            Welt welt = weltService.getWelt();

            long strafe = zollService.strafeAkzeptieren(request.kontrolleId(), welt, request.sessionId());

            return ResponseEntity.ok(new StrafeResponse(strafe));
        } catch (Exception e) {
            log.error("Fehler bei Strafe akzeptieren", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new StrafeResponse(0));
        }
    }

    // DTOs
    public record ZollPruefenRequest(
        String sessionId,
        int reedereiNummer,
        Long schiffNummer,
        int hafenId
    ) {}

    public record ZollPruefenResponse(
        Long kontrolleId,
        ZollStatus status,
        List<SchmuggelAuftrag> erwischteAuftraege,
        long gesamtStrafe,
        long bestechungsBetrag
    ) {}

    public record BestechungsRequest(
        String sessionId,
        Long kontrolleId
    ) {}

    public record BestechungsResponse(
        boolean angenommen,
        long finalerAbzug,
        ZollStatus status
    ) {}

    public record StrafeRequest(
        String sessionId,
        Long kontrolleId
    ) {}

    public record StrafeResponse(
        long strafe
    ) {}
}
