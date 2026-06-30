package com.navis.poc26.api.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "LobbyJoinResponseDto")
public record LobbyJoinResponseDto(
        Long reedereiNummer,
        String reedereiName,
        String inhaberName,
        String sessionId,
        Long heimatHafen) {
}
