package com.navis.poc26.api;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SubscribeMapping;
import org.springframework.stereotype.Controller;

import com.navis.poc26.api.dtos.LobbyReadyRequest;
import com.navis.poc26.api.dtos.LobbyStateDto;
import com.navis.poc26.application.LobbyService;
import com.navis.poc26.domain.lobby.Lobby;
import com.navis.poc26.domain.lobby.LobbySpieler;

@Controller
public class LobbyWebSocketController {

    private final LobbyService lobbyService;
    private final SimpMessagingTemplate messagingTemplate;

    public LobbyWebSocketController(LobbyService lobbyService, SimpMessagingTemplate messagingTemplate) {
        this.lobbyService = lobbyService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/lobby/ready")
    public void handleReadyToggle(@Payload LobbyReadyRequest request) {

        Lobby lobby = lobbyService.getLobby(request.sessionId());
        if (lobby != null) {
            LobbySpieler spieler = lobby.getPlayer(request.reedereiNummer());
            if (spieler != null) {
                lobby.setPlayerReady(request.reedereiNummer(), request.ready());

                if (lobby.areAllPlayersReady() && !lobby.isGameStarted()) {
                    lobbyService.starteSpiel(request.sessionId());
                }

                LobbyStateDto lobbyState = lobbyService.getLobbyState(request.sessionId());

                String destination = "/spiel/lobby/" + request.sessionId();
                messagingTemplate.convertAndSend(destination, lobbyState);
            }
        }
    }

    @SubscribeMapping("/lobby/{sessionId}")
    public LobbyStateDto subscribeLobbyUpdates(@DestinationVariable String sessionId) {
        return lobbyService.getLobbyState(sessionId);
    }
}
