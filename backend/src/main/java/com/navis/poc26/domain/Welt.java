package com.navis.poc26.domain;

import java.util.HashMap;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import com.navis.poc26.application.task.SpielAuftrag;
import com.navis.poc26.domain.reederei.*;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Getter
public class Welt {
    private long tickZaehler = 1;
    private long aktuellerTag = 0;
    private boolean neuerTag;
    private HashMap<Long, Reederei> reedereien = new HashMap<>();
    private HashMap<Long, Route> routen = new HashMap<>();
    private HashMap<Long, Hafen> haefen = new HashMap<>();

    private static final int TICKS_PER_DAY = 24;

    public void tick() {
        ++tickZaehler;
        neuerTag = false; // für frontend
        long ausgerechneterTag = tickZaehler / TICKS_PER_DAY;
        if (ausgerechneterTag > aktuellerTag) {
            aktuellerTag = ausgerechneterTag;
            neuerTag = true;

            for (Reederei reederei : reedereien.values()) {
                reederei.tageswechsel();
            }
        }

        for (Reederei reederei : reedereien.values()) {
            reederei.tick();
        }
    };

    public SpielAuftrag schiffBewegen(Long reedereiId, Long schiffNummer, Long zielHafenId) {
        Reederei reederei = reedereien.get(reedereiId);

        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }

        return reederei.schiffBewegen(schiffNummer, zielHafenId, routen);
    }

    public SpielAuftrag schiffReparieren(Long reedereiNummer, Long schiffNummer) {

        Reederei reederei = reedereien.get(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }
        return reederei.schiffReparieren(schiffNummer);
    }

    public SpielAuftrag schiffBetanken(Long reedereiNummer, Long schiffNummer) {
        Reederei reederei = reedereien.get(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }

        return reederei.schiffBetanken(schiffNummer, treibstoffPreise());
    }

    public void talerGutschreiben(Long reedereiNummer, int betrag) {
        Reederei reederei = reedereien.get(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }

        reederei.talerGutschreiben(betrag);
    }

    public void talerAbziehen(Long reedereiNummer, int betrag) {
        Reederei reederei = reedereien.get(reedereiNummer);
        if (reederei == null) {
            throw new RuntimeException("Reederei nicht gefunden");
        }

        reederei.talerAbziehen(betrag);
    }

    public void reedereiRegistrieren(Long reedereiNummer, String reedereiName, String inhaberName) {

        Long heimatHafen = 1L; // 1L für Hamburg
        Schiff neuesSchiff = erstelleStartSchiff(heimatHafen);

        Reederei neueReederei = new Reederei(reedereiNummer, reedereiName, inhaberName, 65_000, heimatHafen);
        neueReederei.schiffRegestrieren(neuesSchiff);

        reedereien.put(reedereiNummer, neueReederei);
    }

    public Reederei getReederei(Long nummer) {
        return reedereien.get(nummer);
    }

    private HashMap<Long, Integer> treibstoffPreise() {

        HashMap<Long, Integer> treibstoffPreise = new HashMap<>();

        for (Hafen hafen : haefen.values()) {
            treibstoffPreise.put(hafen.getNummer(), hafen.getTreibstoffPreisProProzent());
        }

        return treibstoffPreise;
    }

    /*
     * Hilfsfunktion. Sollte zum späteren Zeitpunkt wahrscheinlich von der
     * Schiffsbörese generiert werden
     */
    private Schiff erstelleStartSchiff(Long startHafen) {
        List<String> adjektive = List.of(
                "Schnelle", "Mutige", "Wilde", "Stolze", "Flotte",
                "Flinke", "Starke", "Schöne", "Edle",
                "Anmutige", "Tapfere", "Treue", "Prächtige", "Erhabene");

        List<String> namen = List.of(
                "Elisabeth", "Anna", "Sarah", "Lydia", "Mirjam", "Ruth",
                "Antonia", "Isabella", "Judith", "Martha", "Gabriele", "Diana");

        String randomAdjectiv = adjektive.get(ThreadLocalRandom.current().nextInt(adjektive.size()));
        String randomName = namen.get(ThreadLocalRandom.current().nextInt(namen.size()));
        String randomShiffName = randomAdjectiv + " " + randomName;

        return new Schiff(
                System.currentTimeMillis(),
                randomShiffName,
                12000,
                30,
                1000,
                1000,
                Schiffsklasse.BILLIGKLASSE,
                Schiffsstatus.IM_HAFEN,
                startHafen,
                1,
                40,
                100.0);
    }

}