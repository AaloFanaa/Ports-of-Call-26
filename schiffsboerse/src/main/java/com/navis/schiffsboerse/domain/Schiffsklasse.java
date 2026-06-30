package com.navis.schiffsboerse.domain;

import java.util.Random;

public enum Schiffsklasse {
    BILLIGKLASSE {
        @Override
        public Schiff create(String name, Random random) {
            return new Schiff(name,
                    SchiffDaten.Billig.GRUND_PREIS + randomGerdundet(SchiffDaten.Billig.PREIS_VAR, random),
                    SchiffDaten.Billig.GRUND_GESCHINDIGKEIT + random.nextInt(SchiffDaten.Billig.GESCHWINDIGKEIT_VAR),
                    SchiffDaten.Billig.GRUND_KAPAZITAET + randomGerdundet(SchiffDaten.Billig.KAPAZITAET, random),
                    SchiffDaten.Billig.TANK_KAPAZITAET + random.nextInt(SchiffDaten.Billig.TANK_KAPAZITAET_VAR),
                    this);
        }
    },
    MITTELKLASSE {
        @Override
        public Schiff create(String name, Random random) {
            return new Schiff(name,
                    SchiffDaten.Mittel.GRUND_PREIS + randomGerdundet(SchiffDaten.Mittel.PREIS_VAR, random),
                    SchiffDaten.Mittel.GRUND_GESCHINDIGKEIT + random.nextInt(SchiffDaten.Mittel.GESCHWINDIGKEIT_VAR),
                    SchiffDaten.Mittel.GRUND_KAPAZITAET + randomGerdundet(SchiffDaten.Mittel.KAPAZITAET, random),
                    SchiffDaten.Mittel.TANK_KAPAZITAET + random.nextInt(SchiffDaten.Mittel.TANK_KAPAZITAET_VAR),
                    this);
        }
    },
    TOPKLASSE {
        @Override
        public Schiff create(String name, Random random) {
            return new Schiff(
                    name,
                    SchiffDaten.Top.GRUND_PREIS + randomGerdundet(SchiffDaten.Top.PREIS_VAR, random),
                    SchiffDaten.Top.GRUND_GESCHINDIGKEIT + random.nextInt(SchiffDaten.Top.GESCHWINDIGKEIT_VAR),
                    SchiffDaten.Top.GRUND_KAPAZITAET + randomGerdundet(SchiffDaten.Top.KAPAZITAET, random),
                    SchiffDaten.Top.TANK_KAPAZITAET + random.nextInt(SchiffDaten.Top.TANK_KAPAZITAET_VAR),
                    this);
        }
    };

    public abstract Schiff create(String name, Random random);

    // Funktion für gerundete Zahlen (auf 100er)
    protected int randomGerdundet(int max, Random random) {
        if (max < 100)
            return 0;
        return random.nextInt(max / 100) * 100;
    }
}
