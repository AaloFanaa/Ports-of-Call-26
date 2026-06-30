package com.navis.poc26.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.WeltService;

@RestController
@RequestMapping("/api/schiffe")
@CrossOrigin(origins = "*")
public class SchiffSchadenController {
    private final LobbyService lobbyService;

    public SchiffSchadenController(LobbyService lobbyService) {
        this.lobbyService = lobbyService;
    }

    @PostMapping("/schaden-melden")
    public ResponseEntity<String> schadenMelden(
            @RequestParam String sessionId,
            @RequestParam Long reedereiNummer,
            @RequestParam Long schiffNummer,
            @RequestParam double schadenProzent) {
        try {
            WeltService weltService = lobbyService.getWeltService(sessionId);
            if (weltService == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Session nicht gefunden");
            }
            weltService.schadenMelden(reedereiNummer, schiffNummer, schadenProzent);
            return ResponseEntity.ok("Schaden gemeldet");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
