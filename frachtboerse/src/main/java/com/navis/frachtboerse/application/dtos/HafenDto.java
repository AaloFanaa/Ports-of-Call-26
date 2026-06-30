package com.navis.frachtboerse.application.dtos;

import java.util.List;

//aus backend

public record HafenDto(
        Long nummer,
        String hafenName,
        List<Long> zielHaefen
) {}
