package com.navis.frachtboerse.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
public class BenoetigtesGut {
    private String gutName;     // zb Holz
    private int menge;          // in Tonnen
}
