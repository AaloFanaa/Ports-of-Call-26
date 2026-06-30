package com.navis.poc26.application.dtos;

import com.navis.poc26.domain.reederei.Schiffsklasse;
import com.navis.poc26.domain.reederei.Schiffsstatus;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "SchiffDto")
public record SchiffDto(
        Long nummer,
        String schiffName,
        int preis,
        int kapazitaet,
        int tankKapazitaet,
        int tankFuellung,
        int schiffTypeId,
        // Für Springwolf muss der Titel von Enums Explizit für die client generierung
        // angegeben werden
        @Schema(title = "Schiffsklasse") Schiffsklasse schiffsklasse,
        @Schema(title = "Schiffsstatus") Schiffsstatus schiffsstatus,
        Long hafen,
        RouteDto route,
        int weg,
        int verbrauch,
        int geschwindigkeit,
        int zustand,
        String zustandBeschreibung,
        int zustandMax,
        int zustandMin) {
}
