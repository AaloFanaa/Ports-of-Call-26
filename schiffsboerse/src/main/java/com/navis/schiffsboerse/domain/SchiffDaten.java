package com.navis.schiffsboerse.domain;

public final class SchiffDaten {
    private SchiffDaten() {
    };

    // Generation-Werte für die Schiffsklassen sind hier festgelegt
    public static final class Billig {
        public static final int GRUND_PREIS = 13_000; // Grundpreis (minimum Preis)
        public static final int PREIS_VAR = 6000; // Variable/Random zusatz zu dem Preis
        public static final int GRUND_GESCHINDIGKEIT = 30;
        public static final int GESCHWINDIGKEIT_VAR = 30;
        public static final int GRUND_KAPAZITAET = 20;
        public static final int KAPAZITAET = 30;
        public static final int TANK_KAPAZITAET = 1000;
        public static final int TANK_KAPAZITAET_VAR = 1000;

    }

    public static final class Mittel {
        public static final int GRUND_PREIS = 25_000;
        public static final int PREIS_VAR = 20_000;
        public static final int GRUND_GESCHINDIGKEIT = 50;
        public static final int GESCHWINDIGKEIT_VAR = 30;
        public static final int GRUND_KAPAZITAET = 50;
        public static final int KAPAZITAET = 50;
        public static final int TANK_KAPAZITAET = 1500;
        public static final int TANK_KAPAZITAET_VAR = 300;

    }

    public static final class Top {
        public static final int GRUND_PREIS = 55_000;
        public static final int PREIS_VAR = 25_000;
        public static final int GRUND_GESCHINDIGKEIT = 70;
        public static final int GESCHWINDIGKEIT_VAR = 50;
        public static final int GRUND_KAPAZITAET = 100;
        public static final int KAPAZITAET = 150;
        public static final int TANK_KAPAZITAET = 2100;
        public static final int TANK_KAPAZITAET_VAR = 400;

    }
}
