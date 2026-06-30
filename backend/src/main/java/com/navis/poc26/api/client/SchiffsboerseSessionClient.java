package com.navis.poc26.api.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class SchiffsboerseSessionClient {

    private final RestClient restClient;

    public SchiffsboerseSessionClient(RestClient.Builder restClientBuilder,
            @Value("${schiffsboerse.api.base-url}") String baseUrl) {
        this.restClient = restClientBuilder.baseUrl(baseUrl).build();
    }

    public void registerSession(String sessionId) {
        restClient.post()
                .uri("/api/sessions/{sessionId}", sessionId)
                .retrieve()
                .toBodilessEntity();
    }

    public void notifyNewDay(String sessionId, long aktuellerTag, long tickZaehler) {
        restClient.post()
                .uri("/api/sessions/{sessionId}/neuer-tag", sessionId)
                .body(new NeuerTagRequest(aktuellerTag, tickZaehler))
                .retrieve()
                .toBodilessEntity();
    }

    private record NeuerTagRequest(long aktuellerTag, long tickZaehler) {
    }
}