package com.navis.poc26.api.dtos;

public record SchmuggelAuftragAblehnenRequest(
    String sessionId,
    int reedereiNummer,
    Long auftragId
) {}
