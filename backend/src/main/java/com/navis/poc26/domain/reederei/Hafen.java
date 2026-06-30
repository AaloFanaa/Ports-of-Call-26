package com.navis.poc26.domain.reederei;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class Hafen {
    private Long nummer;
    private String name;
    @Getter
    private int treibstoffPreisProProzent;
    private String svgId;

    public Hafen(Long nummer, String name, int treibstoffPreisProProzent) {
        this.nummer = nummer;
        this.name = name;
        this.treibstoffPreisProProzent = treibstoffPreisProProzent;
        this.svgId = name.toLowerCase().replace(" ", "");
    }
}
