package com.navis.frachtboerse.api.dtos;

public record AuftragAbbrechenRequest(
        String sessionId,
        Long reedereiNummer,
        Long auftragId
) {}
