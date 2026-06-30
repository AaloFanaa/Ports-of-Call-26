package com.navis.poc26.api;

import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.WeltService;
import com.navis.poc26.application.dtos.WeltZustand;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weltzustand")
public class WeltZustandController {

    private final LobbyService lobbyService;

    public WeltZustandController(LobbyService lobbyService) {
        this.lobbyService = lobbyService;
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<WeltZustand> getWeltZustand(@PathVariable String sessionId) {
        try {
            WeltService weltService = lobbyService.createOrGetWeltService(sessionId);
            WeltZustand weltZustand = weltService.getWeltZustand();
            return ResponseEntity.ok(weltZustand);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
