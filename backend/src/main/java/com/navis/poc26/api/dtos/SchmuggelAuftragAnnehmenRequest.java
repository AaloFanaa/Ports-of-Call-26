package com.navis.poc26.api.dtos;

public record SchmuggelAuftragAnnehmenRequest(
    String sessionId,
    int reedereiNummer,
    Long schiffNummer,
    Long auftragId
) {}
