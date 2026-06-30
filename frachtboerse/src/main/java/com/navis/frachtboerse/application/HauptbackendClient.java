package com.navis.frachtboerse.application;

import com.navis.frachtboerse.application.dtos.WeltZustandDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

@Component
public class HauptbackendClient {
    private static final Logger log = LoggerFactory.getLogger(HauptbackendClient.class);
    private final String hauptbackendUrl;
    private final RestTemplate restTemplate;

    public HauptbackendClient(@Value("${HAUPTBACKEND_URL}") String hauptbackendUrl) {
        this.hauptbackendUrl = hauptbackendUrl;
        this.restTemplate = new RestTemplate();
        log.info("HauptbackendClient initialisiert mit URL: {}", hauptbackendUrl);
    }

    //holt aktuellen weltzustand 
    
    public WeltZustandDto getWeltZustand(String sessionId) {
        String url = hauptbackendUrl + "/api/weltzustand/" + sessionId;
        log.info("Hole WeltZustand von: {}", url);
        try {
            WeltZustandDto result = restTemplate.getForObject(url, WeltZustandDto.class);
            log.info("WeltZustand erfolgreich geholt");
            return result;
        } catch (Exception e) {
            log.error("Fehler beim Holen des WeltZustands von {}: {}", url, e.getMessage());
            throw e;
        }
    }
    
    public void talerGutschreiben(String sessionId, Long reedereiNummer, int betrag) {
        String url = hauptbackendUrl + "/api/taler/gutschreiben?sessionId=" + sessionId +
                "&reedereiNummer=" + reedereiNummer + "&betrag=" + betrag;
        log.info("Rufe Hauptbackend auf: {}", url);
        try {
            String response = restTemplate.postForObject(url, null, String.class);
            log.info("Hauptbackend Antwort: {}", response);
        } catch (HttpClientErrorException e) {
            log.error("HTTP Fehler vom Hauptbackend: Status={}, Body={}", e.getStatusCode(), e.getResponseBodyAsString());
            if (e.getStatusCode().value() == 404) {
                throw new RuntimeException("Session nicht mehr aktiv - bitte Spiel neu starten");
            }
            throw new RuntimeException("Fehler beim Gutschreiben: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Unerwarteter Fehler beim Aufruf des Hauptbackends: ", e);
            throw new RuntimeException("Fehler beim Gutschreiben: " + e.getMessage());
        }
    }

    public void talerAbziehen(String sessionId, Long reedereiNummer, int betrag) {
        String url = hauptbackendUrl + "/api/taler/abziehen?sessionId=" + sessionId +
                "&reedereiNummer=" + reedereiNummer + "&betrag=" + betrag;
        log.info("Rufe Hauptbackend auf: {}", url);
        try {
            String response = restTemplate.postForObject(url, null, String.class);
            log.info("Hauptbackend Antwort: {}", response);
        } catch (HttpClientErrorException e) {
            log.error("HTTP Fehler vom Hauptbackend: Status={}, Body={}", e.getStatusCode(), e.getResponseBodyAsString());
            if (e.getStatusCode().value() == 404) {
                throw new RuntimeException("Session nicht mehr aktiv - bitte Spiel neu starten");
            }
            throw new RuntimeException("Fehler beim Abziehen: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Unerwarteter Fehler beim Aufruf des Hauptbackends: ", e);
            throw new RuntimeException("Fehler beim Abziehen: " + e.getMessage());
        }
    }
}
