package com.navis.poc26.api.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "LobbyReadyRequest")
public record LobbyReadyRequest(
        boolean ready,
        Long reedereiNummer,
        String sessionId) {
}
