package com.navis.poc26.api.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "BeitretenRequest")
public record beitretenRequest(
        String reedereiName,
        String inhaberName) {

}
