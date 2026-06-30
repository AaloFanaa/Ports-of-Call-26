package com.navis.poc26.api.dtos;

public record SchiffsboerseSchiffKaufDto(
        Long nummer,
        String schiffName,
        int preis,
        int kapazitaet,
        int tankKapazitaet,
        int geschwindigkeit,
        String schiffsklasse) {
}