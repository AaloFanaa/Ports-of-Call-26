package com.navis.poc26.api;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.navis.poc26.api.dtos.beitretenRequest;
import com.navis.poc26.api.dtos.LobbyJoinResponseDto;
import com.navis.poc26.api.dtos.LobbyStateDto;
import com.navis.poc26.api.dtos.SessionIdResponse;
import com.navis.poc26.application.LobbyService;
import com.navis.poc26.domain.lobby.LobbySpieler;

@RestController
@RequestMapping("/api/spiel")
public class SpielController {

    private final LobbyService lobbyService;
    private final SimpMessagingTemplate messagingTemplate;

    public SpielController(LobbyService lobbyService, SimpMessagingTemplate messagingTemplate) {
        this.lobbyService = lobbyService;
        this.messagingTemplate = messagingTemplate;
    }

    @PostMapping("/create")
    public SessionIdResponse erstelleSession() {
        String sessionId = UUID.randomUUID().toString();
        lobbyService.createOrGetWeltService(sessionId);
        return new SessionIdResponse(sessionId);
    }

    @PostMapping("/join/{sessionId}")
    public LobbyJoinResponseDto spielBeitreten(
            @PathVariable String sessionId,
            @RequestBody beitretenRequest request) {
        if (request == null || request.reedereiName() == null || request.reedereiName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "reedereiName must not be blank");
        }

        if (sessionId == null || sessionId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "sessionId must not be blank");
        }

        LobbySpieler spieler = lobbyService.addPlayerToLobby(sessionId, request.reedereiName(), request.inhaberName());

        LobbyStateDto lobbyState = lobbyService.getLobbyState(sessionId);
        String destination = "/spiel/lobby/" + sessionId;
        messagingTemplate.convertAndSend(destination, lobbyState);

        return new LobbyJoinResponseDto(
                spieler.getReedereiNummer(),
                spieler.getReedereiName(),
                spieler.getInhaberName(),
                sessionId,
                1L); // Hamburg ist Heimathafen für alle Spieler
    }
}
