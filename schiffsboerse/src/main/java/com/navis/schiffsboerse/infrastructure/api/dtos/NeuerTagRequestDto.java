package com.navis.schiffsboerse.infrastructure.api.dtos;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record NeuerTagRequestDto(long aktuellerTag, long tickZaehler) {
}