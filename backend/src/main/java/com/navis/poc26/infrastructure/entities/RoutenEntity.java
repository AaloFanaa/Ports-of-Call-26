package com.navis.poc26.infrastructure.entities;

import com.navis.poc26.domain.reederei.Route;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "routen")
@AllArgsConstructor
@NoArgsConstructor
@Getter
public class RoutenEntity {

    @Id
    private Long nummer;

    @Column(name = "herkunfts_hafen", nullable = false)
    private Long herkunftsHafen;

    @Column(name = "ziel_hafen", nullable = false)
    private Long zielHafen;

    @Column(nullable = false)
    private int distanz;

    private String svgId;

    private boolean reverse;

    public Route toDomain() {
        return new Route(nummer, herkunftsHafen, zielHafen, distanz, svgId, reverse);
    }

    public static RoutenEntity fromDomain(Route route) {
        return new RoutenEntity(route.nummer(), route.herkunftsHafen(), route.zielHafen(), route.distanz(), route.svgId(), route.reverse());
    }
}
