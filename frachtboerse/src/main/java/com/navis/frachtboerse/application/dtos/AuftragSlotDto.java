package com.navis.frachtboerse.application.dtos;

import com.navis.frachtboerse.domain.Schwierigkeit;

public record AuftragSlotDto(
        Long id,
        String sessionId,
        Long reedereiNummer,
        Schwierigkeit schwierigkeit,
        int aktualisierungen,
        Long aktuellerAuftragId,
        AuftragDto auftrag  // Der aktuelle Auftrag im Slot (kann null sein)
) {}
