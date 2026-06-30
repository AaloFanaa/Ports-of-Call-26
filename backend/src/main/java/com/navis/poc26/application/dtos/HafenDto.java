package com.navis.poc26.application.dtos;

import java.util.List;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "HafenDto")
public record HafenDto(
        Long nummer,
        String hafenName,
        int treibstoffPreisProProzent,
        String svgId,
        List<Long> zielHaefen) {
}
