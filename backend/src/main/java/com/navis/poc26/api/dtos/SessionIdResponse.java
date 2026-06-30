package com.navis.poc26.api.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "SessionIdResponse")
public record SessionIdResponse(
        String sessionId) {
}
