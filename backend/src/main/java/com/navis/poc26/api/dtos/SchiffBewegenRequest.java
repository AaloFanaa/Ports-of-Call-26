package com.navis.poc26.api.dtos;

public record SchiffBewegenRequest(
        String sessionId,
        Long reedereiNummer,
        Long schiffNummer,
        Long zielHafenId) {
}
