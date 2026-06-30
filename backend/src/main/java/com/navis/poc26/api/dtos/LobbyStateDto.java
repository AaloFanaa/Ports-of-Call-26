package com.navis.poc26.api.dtos;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "LobbyStateDto")
public record LobbyStateDto(
        List<LobbySpielerDto> players,
        boolean gameStarted,
        boolean allPlayersReady) {
}
