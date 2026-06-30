package com.navis.poc26.application.dtos;

import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;

import java.util.List;

/**
 * WebSocket-Event das an den Client gesendet wird wenn El Patrón Schmuggel-Angebote macht.
 * Enthält alle nötigen Informationen: welches Schiff, von welchem Hafen, welche Angebote.
 */
public record SchmuggelAngebotEvent(
    Long schiffNummer,
    int vonHafenId,
    List<SchmuggelAuftrag> angebote
) {}
