package com.navis.poc26.application;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.navis.poc26.api.client.SchiffsboerseSessionClient;
import com.navis.poc26.api.dtos.LobbySpielerDto;
import com.navis.poc26.api.dtos.LobbyStateDto;
import com.navis.poc26.domain.lobby.Lobby;
import com.navis.poc26.domain.lobby.LobbySpieler;

@Service
public class LobbyService {
    private static final Logger log = LoggerFactory.getLogger(LobbyService.class);
    private final Map<String, Lobby> lobbies = new ConcurrentHashMap<>();
    private final WeltServiceManager weltServiceManager;
    private final SchiffsboerseSessionClient schiffsboerseSessionClient;

    public LobbyService(WeltServiceManager weltServiceManager, SchiffsboerseSessionClient schiffsboerseSessionClient) {
        this.weltServiceManager = weltServiceManager;
        this.schiffsboerseSessionClient = schiffsboerseSessionClient;
    }

    public Lobby getLobby(String sessionId) {
        return lobbies.computeIfAbsent(sessionId, k -> new Lobby());
    }

    public LobbySpieler addPlayerToLobby(String sessionId, String reedereiName, String inhaberName) {
        Lobby lobby = getLobby(sessionId);
        Long reedereiNummer = lobby.addPlayer(reedereiName, inhaberName);
        return lobby.getPlayer(reedereiNummer);
    }

    public WeltService createOrGetWeltService(String sessionId) {
        return weltServiceManager.createOrGetWeltService(sessionId);
    }

    public WeltService getWeltService(String sessionId) {
        return weltServiceManager.getWeltService(sessionId);
    }

    public void starteSpiel(String sessionId) {
        log.info("starteSpiel aufgerufen für sessionId: {}", sessionId);
        Lobby lobby = lobbies.get(sessionId);
        if (lobby == null) {
            log.error("Lobby ist NULL für sessionId: {}", sessionId);
            return;
        }
        if (lobby.isGameStarted()) {
            log.warn("Spiel wurde bereits gestartet für sessionId: {}", sessionId);
            return;
        }

        log.info("Starte Spiel für sessionId: {}", sessionId);
        schiffsboerseSessionClient.registerSession(sessionId);
        lobby.startGame();

        WeltService weltService = weltServiceManager.createOrGetWeltService(sessionId);
        log.info("WeltService erstellt/geholt für sessionId: {}", sessionId);

        lobby.getPlayers().values().forEach(player -> {
            log.info("Füge Spieler hinzu: reedereiNummer={}, name={}",
                    player.getReedereiNummer(), player.getReedereiName());
            weltService.spielerHinzufuegen(
                    player.getReedereiNummer(),
                    player.getReedereiName(),
                    player.getInhaberName());
        });
        weltService.spielStarten();
        log.info("Spiel erfolgreich gestartet für sessionId: {}", sessionId);
    }

    public boolean alleSpielBereit(String sessionId) {
        Lobby lobby = lobbies.get(sessionId);
        return lobby != null && lobby.areAllPlayersReady();
    }

    public boolean istSpielGestartet(String sessionId) {
        Lobby lobby = lobbies.get(sessionId);
        return lobby != null && lobby.isGameStarted();
    }

    public LobbyStateDto getLobbyState(String sessionId) {
        Lobby lobby = lobbies.get(sessionId);
        if (lobby == null) {
            return new LobbyStateDto(List.of(), false, false);
        }

        List<LobbySpielerDto> playerDtos = lobby.getPlayers().values().stream()
                .map(player -> new LobbySpielerDto(
                        player.getReedereiNummer(),
                        player.getReedereiName(),
                        player.getInhaberName(),
                        player.isReady()))
                .collect(Collectors.toList());

        return new LobbyStateDto(
                playerDtos,
                lobby.isGameStarted(),
                lobby.areAllPlayersReady());
    }

    public void sessionAufräumen(String sessionId) {
        lobbies.remove(sessionId);
        weltServiceManager.removeWeltService(sessionId);
    }

    public void talerGutschreiben(String sessionId, Long reedereiNummer, int betrag) {
        WeltService weltService = weltServiceManager.getWeltService(sessionId);
        if (weltService == null) {
            throw new RuntimeException("Spielsession nicht gefunden");
        }
        weltService.talerGutschreiben(reedereiNummer, betrag);
    }

    public void talerAbziehen(String sessionId, Long reedereiNummer, int betrag) {
        WeltService weltService = weltServiceManager.getWeltService(sessionId);
        if (weltService == null) {
            throw new RuntimeException("Spielsession nicht gefunden");
        }
        weltService.talerAbziehen(reedereiNummer, betrag);
    }
}
