package com.navis.poc26.application.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "RouteDto")
public record RouteDto(
        Long nummer,
        Long herkunftsHafen,
        Long zielHafen,
        int distanz,
        String svgId,
        boolean reverse) {
}
