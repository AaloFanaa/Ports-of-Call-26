package com.navis.poc26.application.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "SpielAuftragDto")
public record SpielAuftragDto(
        String typ,
        int fortschritt,
        String schiffName,
        long totalTimeInSeconds,
        Long schiffNummer,
        Long startHafenId,
        Long zielHafenId,
        int schiffTypeId,
        RouteDto route,
        String offsetPath,
        String animationDirection) {
}
