package com.navis.poc26.infrastructure.entities;

import com.navis.poc26.domain.reederei.Hafen;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "haefen")
@AllArgsConstructor
@NoArgsConstructor
@Getter
public class HafenEntity {

    @Id
    private Long nummer;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private int treibstoffPreisProProzent;

    private String svgId;

    @PrePersist
    @PreUpdate
    private void generateSvgId() {
        if (name != null) {
            this.svgId = name.toLowerCase().replace(" ", "");
        }
    }

    public Hafen toDomain() {
        return new Hafen(nummer, name, treibstoffPreisProProzent);
    }

    public static HafenEntity fromDomain(Hafen hafen) {
        return new HafenEntity(hafen.getNummer(), hafen.getName(), hafen.getTreibstoffPreisProProzent(), hafen.getSvgId());
    }
}
