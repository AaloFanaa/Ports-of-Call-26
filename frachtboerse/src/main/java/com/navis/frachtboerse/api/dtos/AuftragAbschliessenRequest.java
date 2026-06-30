package com.navis.frachtboerse.api.dtos;

public record AuftragAbschliessenRequest(
        String sessionId,
        Long reedereiNummer,
        Long auftragId,
        Long schiffNummer
) {}
