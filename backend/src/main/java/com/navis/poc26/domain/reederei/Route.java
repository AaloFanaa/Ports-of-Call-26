package com.navis.poc26.domain.reederei;

public record Route(
        Long nummer,
        Long herkunftsHafen,
        Long zielHafen,
        int distanz,
        String svgId,
        boolean reverse) {
}
