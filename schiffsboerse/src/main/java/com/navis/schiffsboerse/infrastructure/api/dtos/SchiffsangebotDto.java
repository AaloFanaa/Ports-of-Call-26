package com.navis.schiffsboerse.infrastructure.api.dtos;

public record SchiffsangebotDto(
        long angebotNummer,
        String sessionId,
        SchiffDto schiff,
        String schiffsklasse,
        long aktuellerTag,
        long erstelltAmTick,
        boolean gekauft) {
}