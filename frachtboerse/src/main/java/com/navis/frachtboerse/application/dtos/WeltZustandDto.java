package com.navis.frachtboerse.application.dtos;

import java.util.List;

// aus backend 

public record WeltZustandDto(
        long tickZaehler,
        long aktuellerTag,
        List<ReedereiDto> reedereien,
        List<HafenDto> haefen
) {}
