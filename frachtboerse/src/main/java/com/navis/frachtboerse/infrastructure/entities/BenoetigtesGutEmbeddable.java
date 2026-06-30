package com.navis.frachtboerse.infrastructure.entities;

import com.navis.frachtboerse.domain.BenoetigtesGut;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class BenoetigtesGutEmbeddable {
    private String gutName;
    private int menge;

    public static BenoetigtesGutEmbeddable fromDomain(BenoetigtesGut gut) {
        return new BenoetigtesGutEmbeddable(gut.getGutName(), gut.getMenge());
    }

    public BenoetigtesGut toDomain() {
        return new BenoetigtesGut(gutName, menge);
    }
}
