package com.navis.poc26.api;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navis.poc26.api.dtos.SchiffsboerseSchiffKaufDto;
import com.navis.poc26.application.WeltService;
import com.navis.poc26.application.WeltServiceManager;
import com.navis.poc26.application.mapper.DtoMapper;

@RestController
@RequestMapping("/api/schiffsboerse")
public class SchiffsboerseController {

    private static final Logger log = LoggerFactory.getLogger(SchiffsboerseController.class);

    private final WeltServiceManager weltServiceManager;
    private final DtoMapper dtoMapper;

    public SchiffsboerseController(WeltServiceManager weltServiceManager, DtoMapper dtoMapper) {
        this.weltServiceManager = weltServiceManager;
        this.dtoMapper = dtoMapper;
    }

    @PostMapping("/kaufen/{sessionId}/{angebotNummer}/{reedereiId}")
    public ResponseEntity<String> kaufen(
            @PathVariable String sessionId,
            @PathVariable Long angebotNummer,
            @PathVariable("reedereiId") Long reedereiNummer,
            @RequestBody SchiffsboerseSchiffKaufDto schiffDto) {
        log.info("Schiffskauf aufgerufen: sessionId={}, angebotNummer={}, reedereiNummer={}, schiffDto={}", sessionId,
                angebotNummer, reedereiNummer, schiffDto);

        WeltService weltService = weltServiceManager.createOrGetWeltService(sessionId);
        weltService.schiffKaufen(reedereiNummer, dtoMapper.mapToSchiff(schiffDto));
        return ResponseEntity.ok("Kauf empfangen");
    }

    @PostMapping("/verkaufen/{sessionId}/{reedereiId}/{schiffId}")
    public ResponseEntity<String> verkaufen(@PathVariable String sessionId, @PathVariable Long reedereiId,
            @PathVariable Long schiffId) {
        log.info("Schiffsverkauf aufgerufen: sessionId={}, reedereiId={}, schiffId={}", sessionId, reedereiId,
                schiffId);

        WeltService weltService = weltServiceManager.getWeltService(sessionId);
        if (weltService == null) {
            log.error("WeltService nicht gefunden für sessionId: {}", sessionId);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Session nicht mehr aktiv - bitte Spiel neu starten");
        }
        try {
            weltService.schiffVerkaufen(reedereiId, schiffId);
            log.info("Schiff erfolgreich Verkauft");
            return ResponseEntity.ok("Schiff wurde erfolgreich verkauft");
        } catch (Exception e) {
            log.error("Fehler beim verkaufen Schiffes: seessionId={}, reedereiId={}, schiffId={}", sessionId,
                    reedereiId,
                    schiffId);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }

    }

}
