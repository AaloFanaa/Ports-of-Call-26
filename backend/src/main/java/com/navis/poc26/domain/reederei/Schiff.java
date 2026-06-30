package com.navis.poc26.domain.reederei;

import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Builder
public class Schiff {
    private Long nummer;
    private String name;
    private int preis;
    private int kapazitaet;
    private int tankKapazitaet;
    private int tankFuellung;
    private int schiffTypeId;

    @Setter
    private int tankRate;

    private Schiffsklasse schiffsklasse;
    @Setter
    private Schiffsstatus schiffsstatus;

    @Setter
    private Long hafen;

    @Setter
    private Route route;

    private int weg;

    private int verbrauch;

    private int geschwindigkeit;

    @Getter
    private double zustand;

    @Getter
    private final double zustandMax = 100.0;

    @Getter
    private final double zustandMin = 0.0;

    @Setter
    private double abnutzungsRate;

    @Setter
    private double reperaturRate;

    @Setter
    private SchmuggelAuftrag versteckSlot;

    public Schiff(Long nummer, String name, int preis, int kapazitaet, int tankKapazitaet, int tankFuellung,
            Schiffsklasse schiffsklasse, Schiffsstatus schiffsstatus, Long hafen, int verbrauch, int geschwindigkeit,
            double zustand) {
        this.nummer = nummer;
        this.name = name;
        this.preis = preis;
        this.kapazitaet = kapazitaet;
        this.tankKapazitaet = tankKapazitaet;
        this.tankFuellung = tankFuellung;
        this.schiffsklasse = schiffsklasse;
        this.schiffsstatus = schiffsstatus;
        this.hafen = hafen;
        this.route = null;
        this.weg = 0;
        this.verbrauch = verbrauch;
        this.geschwindigkeit = geschwindigkeit;
        this.zustand = zustand;
        this.tankRate = 0;
        this.abnutzungsRate = 0;
        this.reperaturRate = 0;
        this.versteckSlot = null;
    }

    public String getZustandBeschreibung() {
        if (zustand <= 40.0) {
            return "Unzuverlässig";
        } else if (zustand <= 75.0) {
            return "Zuverlässig";
        } else {
            return "Top";
        }
    }

    // Domänen Funktionen

    private void bewegen() {
        weg += geschwindigkeit;

        if (weg >= route.distanz()) {
            hafen = route.zielHafen();
            schiffsstatus = Schiffsstatus.IM_HAFEN;

            route = null;
            weg = 0;
        }
    }

    private void reparieren() {
        zustand += reperaturRate;
        if (zustand > zustandMax) {
            zustand = zustandMax;
            schiffsstatus = Schiffsstatus.IM_HAFEN;
        }
    }

    public void abnutzen(double schadenProzent) {
        zustand -= schadenProzent;
        if (zustand <= zustandMin) {
            zustand = zustandMin;
            schiffsstatus = Schiffsstatus.ZERSTOERT;
        }
    }

    private void abnutzen() {
        zustand -= abnutzungsRate;
        if (zustand <= zustandMin) {
            zustand = zustandMin;

            schiffsstatus = Schiffsstatus.BLOCKIERT;
        }
    }

    private void betanken() {
        tankFuellung += tankRate;
        if (tankFuellung > tankKapazitaet) {
            tankFuellung = tankKapazitaet;
            schiffsstatus = Schiffsstatus.IM_HAFEN;
        }
    }

    private void treibstoffVerbrauchen() {
        tankFuellung -= verbrauch;
        if (tankFuellung <= 0) {
            tankFuellung = 0;
            schiffsstatus = Schiffsstatus.BLOCKIERT;
        }
    }

    public void tick() {

        switch (schiffsstatus) {
            case AUF_SEE:
                bewegen();
                treibstoffVerbrauchen();
                abnutzungsRate = 0.1;
                abnutzen();
                break;
            case BETANKEN:
                betanken();
                break;
            case REPARATUR:
                reparieren();
                break;
            case IM_HAFEN:
                break;
            case BLOCKIERT:
                break;
            case ZERSTOERT:
                break;
        }
    }

    public void tagwechsel() {
        abnutzungsRate = 0.5;
        abnutzen();
    }

}
