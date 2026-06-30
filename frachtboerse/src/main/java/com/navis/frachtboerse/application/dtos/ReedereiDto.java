package com.navis.frachtboerse.application.dtos;

import java.util.List;

// aus backend

public record ReedereiDto(
        Long nummer,
        String reedereiName,
        String inhaberName,
        List<SchiffDto> schiffe,
        int taler,
        Long heimatHafen
) {}
