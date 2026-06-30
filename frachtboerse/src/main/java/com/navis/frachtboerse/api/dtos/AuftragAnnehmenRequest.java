package com.navis.frachtboerse.api.dtos;

public record AuftragAnnehmenRequest(
        String sessionId,
        Long reedereiNummer,
        Long auftragId
) {}
