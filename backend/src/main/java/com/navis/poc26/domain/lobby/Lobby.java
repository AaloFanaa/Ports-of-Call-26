package com.navis.poc26.domain.lobby;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import lombok.Getter;

@Getter
public class Lobby {
    private final Map<Long, LobbySpieler> players = new ConcurrentHashMap<>();
    private boolean gameStarted = false;
    private static long nextReedereiNummer = 1;

    public synchronized Long addPlayer(String reedereiName, String inhaberName) {
        Long reedereiNummer = nextReedereiNummer++;
        LobbySpieler player = new LobbySpieler(reedereiNummer, reedereiName, inhaberName, false);
        players.put(reedereiNummer, player);
        return reedereiNummer;
    }

    public void removePlayer(Long reedereiNummer) {
        players.remove(reedereiNummer);
    }

    public LobbySpieler getPlayer(Long reedereiNummer) {
        return players.get(reedereiNummer);
    }

    public void setPlayerReady(Long reedereiNummer, boolean ready) {
        LobbySpieler player = players.get(reedereiNummer);
        if (player != null) {
            player.setReady(ready);
        }
    }

    public boolean areAllPlayersReady() {
        if (players.isEmpty()) {
            return false;
        }
        return players.values().stream().allMatch(LobbySpieler::isReady);
    }

    public void startGame() {
        this.gameStarted = true;
    }

    public boolean isGameStarted() {
        return gameStarted;
    }
}
