package com.navis.frachtboerse.api.dtos;

import com.navis.frachtboerse.domain.Schwierigkeit;

import com.fasterxml.jackson.annotation.JsonProperty;

public record AuftragAktualisierenRequest(
        String sessionId,
        Long reedereiNummer,
        Schwierigkeit schwierigkeit,
        @JsonProperty(required = false) Long heimatHafen
) {}
