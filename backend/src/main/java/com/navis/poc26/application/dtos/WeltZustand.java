package com.navis.poc26.application.dtos;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WeltZustand")
public record WeltZustand(long tickZaehler, long aktuellerTag, List<ReedereiDto> reedereien, List<RouteDto> routen,
        List<HafenDto> haefen, boolean neuerTag, List<SpielAuftragDto> aktiveAuftraege) {
}
