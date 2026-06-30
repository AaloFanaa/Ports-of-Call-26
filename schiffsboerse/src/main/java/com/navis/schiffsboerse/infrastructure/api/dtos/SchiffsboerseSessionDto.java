package com.navis.schiffsboerse.infrastructure.api.dtos;

import java.time.LocalDateTime;

public record SchiffsboerseSessionDto(
        String sessionId,
        long lastProcessedTag,
        long lastProcessedTick,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
}