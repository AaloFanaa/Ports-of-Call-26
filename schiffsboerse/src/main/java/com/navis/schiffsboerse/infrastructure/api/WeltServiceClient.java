package com.navis.schiffsboerse.infrastructure.api;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffDto;

@Component
public class WeltServiceClient {

    private static final Logger log = LoggerFactory.getLogger(WeltServiceClient.class);

    private final RestClient restClient;

    public WeltServiceClient(RestClient.Builder restClientBuilder,
            @Value("${poc26.api.base-url:http://localhost:8080}") String baseUrl) {
        this.restClient = restClientBuilder.baseUrl(baseUrl).build();
        log.info("WeltServiceClient initialisiert mit URL: {}", baseUrl);
    }

    public ResponseEntity<Void> talerAbziehen(String sessionId, Long reedereiNummer, int betrag) {
        log.info("Rufe TalerController /abziehen auf: sessionId={}, reedereiNummer={}, betrag={}", sessionId,
                reedereiNummer, betrag);
        return restClient.post()
                .uri(uriBuilder -> uriBuilder.path("/api/taler/abziehen")
                        .queryParam("sessionId", sessionId)
                        .queryParam("reedereiNummer", reedereiNummer)
                        .queryParam("betrag", betrag)
                        .build())
                .retrieve()
                .toBodilessEntity();
    }

    public ResponseEntity<Void> kaufen(String sessionId, Long angebotNummer, Long reedereiNummer,
            SchiffDto schiffDto) {
        log.info(
                "Rufe SchiffsboerseController /kaufen auf: sessionId={}, angebotNummer={}, reedereiNummer={}, schiffDto={}",
                sessionId, angebotNummer, reedereiNummer, schiffDto);
        return restClient.post()
                .uri(uriBuilder -> uriBuilder.path("/api/schiffsboerse/kaufen/{sessionId}/{angebotNummer}/{reedereiId}")
                        .build(sessionId, angebotNummer, reedereiNummer))
                .body(new SchiffDtoRequest(
                        schiffDto.id(),
                        schiffDto.name(),
                        schiffDto.preis(),
                        schiffDto.kapazitaet(),
                        schiffDto.tankKapazitaet(),
                        schiffDto.geschwindigkeit(),
                        schiffDto.schiffsklasse()))
                .retrieve()
                .toBodilessEntity();
    }

    private record SchiffDtoRequest(
            Long nummer,
            String schiffName,
            int preis,
            int kapazitaet,
            int tankKapazitaet,
            int geschwindigkeit,
            String schiffsklasse) {
    }

}
