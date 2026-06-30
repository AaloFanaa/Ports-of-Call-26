package com.navis.frachtboerse.application.dtos;

import java.util.List;

public record FrachtboerseZustandDto(
        String sessionId,
        Long reedereiNummer,
        List<AuftragSlotDto> slots  // alle 3 Slots (LEICHT, MITTEL, SCHWER)
) {}
