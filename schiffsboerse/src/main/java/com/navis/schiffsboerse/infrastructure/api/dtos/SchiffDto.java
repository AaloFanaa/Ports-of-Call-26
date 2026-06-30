package com.navis.schiffsboerse.infrastructure.api.dtos;

public record SchiffDto(
        Long id,
        String name,
        int preis,
        int geschwindigkeit,
        int kapazitaet,
        int tankKapazitaet,
        String schiffsklasse) {
}