package com.navis.poc26.api.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "LobbySpielerDto")
public record LobbySpielerDto(
        Long reedereiNummer,
        String reedereiName,
        String inhaberName,
        boolean isReady) {
}
