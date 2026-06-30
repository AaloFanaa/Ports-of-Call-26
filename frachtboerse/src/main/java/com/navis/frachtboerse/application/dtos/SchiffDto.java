package com.navis.frachtboerse.application.dtos;

//aus backend

public record SchiffDto(
        Long nummer,
        String schiffName,
        int kapazitaet,
        Long hafen  // null wenn unterwegs
) {}
