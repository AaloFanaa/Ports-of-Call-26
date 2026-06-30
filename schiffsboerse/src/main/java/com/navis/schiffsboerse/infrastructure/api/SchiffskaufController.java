package com.navis.schiffsboerse.infrastructure.api;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navis.schiffsboerse.domain.Schiffsangebot;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffDto;
import com.navis.schiffsboerse.infrastructure.repository.SchiffsangebotRepository;

@RestController
@RequestMapping("/api/schiffskauf")
public class SchiffskaufController {

    private static final Logger log = LoggerFactory.getLogger(SchiffskaufController.class);

    private final WeltServiceClient weltServiceClient;
    private final SchiffsangebotRepository schiffsangebotRepository;
    private final DtoMapper dtoMapper;

    public SchiffskaufController(WeltServiceClient weltServiceClient,
            SchiffsangebotRepository schiffsangebotRepository,
            DtoMapper dtoMapper) {
        this.weltServiceClient = weltServiceClient;
        this.schiffsangebotRepository = schiffsangebotRepository;
        this.dtoMapper = dtoMapper;
    }

    @PostMapping("/kaufen/{sessionId}/{angebotNummer}/{reedereiId}")
    public ResponseEntity<String> kaufen(
            @PathVariable String sessionId,
            @PathVariable Long angebotNummer,
            @PathVariable("reedereiId") Long reedereiNummer) {
        log.info("Schiffskauf gestartet: sessionId={}, angebotNummer={}, reedereiNummer={}", sessionId,
                angebotNummer, reedereiNummer);

        try {
            Schiffsangebot angebot = schiffsangebotRepository
                    .findBySessionIdAndAngebotNummer(sessionId, angebotNummer)
                    .orElseThrow(() -> new IllegalArgumentException("Schiffsangebot nicht gefunden"));

            if (angebot.isGekauft() == true) {
                return ResponseEntity.status(HttpStatus.NOT_ACCEPTABLE).body("Schiff wurde bereits Verkauft");
            }
            SchiffDto schiffDto = dtoMapper.toDto(angebot.getSchiff());
            int betrag = angebot.getSchiff().getPreis();

            ResponseEntity<Void> talerResponse = weltServiceClient.talerAbziehen(sessionId, reedereiNummer, betrag);
            if (!talerResponse.getStatusCode().is2xxSuccessful()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Taler konnten nicht abgezogen werden");
            }

            ResponseEntity<Void> kaufenResponse = weltServiceClient.kaufen(sessionId, angebotNummer, reedereiNummer,
                    schiffDto);
            if (kaufenResponse.getStatusCode().is2xxSuccessful()) {
                angebot.setGekauft(true);
                schiffsangebotRepository.save(angebot);
            }
            return ResponseEntity.status(kaufenResponse.getStatusCode()).body("Schiffskauf ausgelöst");
        } catch (Exception exception) {
            log.error("Fehler beim Schiffskauf", exception);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(exception.getMessage());
        }
    }

}
