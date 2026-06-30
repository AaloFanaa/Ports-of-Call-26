package com.navis.poc26.application.dtos;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ReedereiDto")
public record ReedereiDto(
        Long nummer,
        String reedereiName,
        String inhaberName,
        List<SchiffDto> schiffe,
        int taler,
        Long heimatHafen,
        float verkaufsFaktor,
        boolean bankrott) {
}
