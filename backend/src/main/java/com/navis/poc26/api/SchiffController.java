package com.navis.poc26.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.navis.poc26.api.dtos.SchiffBewegenRequest;
import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.WeltService;

@RestController
@RequestMapping("/api/schiffe")
public class SchiffController {

    private final LobbyService lobbyService;

    public SchiffController(LobbyService lobbyService) {
        this.lobbyService = lobbyService;
    }

    private WeltService getWeltService(String sessionId) {
        WeltService service = lobbyService.getWeltService(sessionId);
        if (service == null) {
            throw new RuntimeException("WeltService für diese Session nicht gefunden");
        }
        return service;
    }

    @PostMapping("/bewegen")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void schiffBewegen(@RequestBody SchiffBewegenRequest request) {
        getWeltService(request.sessionId()).schiffBewegen(
                request.reedereiNummer(),
                request.schiffNummer(),
                request.zielHafenId());
    }

    @PostMapping("/betanken")
    public ResponseEntity<String> betanken(
            @RequestParam String sessionId,
            @RequestParam Long reedereiNummer,
            @RequestParam Long schiffNummer) {
        getWeltService(sessionId).schiffBetanken(reedereiNummer, schiffNummer);
        return ResponseEntity.ok("Schiff erfolgreich betankt");
    }

    @PostMapping("/reparieren")
    public ResponseEntity<String> reparieren(
            @RequestParam String sessionId,
            @RequestParam Long reedereiNummer,
            @RequestParam Long schiffNummer) {
        getWeltService(sessionId).schiffReparieren(reedereiNummer, schiffNummer);
        return ResponseEntity.ok("Reparatur gestartet");
    }
}
