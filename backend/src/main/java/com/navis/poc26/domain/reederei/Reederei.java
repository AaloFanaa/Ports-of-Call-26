package com.navis.poc26.domain.reederei;

import java.util.HashMap;

import com.navis.poc26.application.task.SchiffBetankenTask;
import com.navis.poc26.application.task.SchiffBewegenTask;
import com.navis.poc26.application.task.SchiffReparierenTask;
import com.navis.poc26.application.task.SpielAuftrag;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Getter
public class Reederei {
    private Long nummer;
    private String name;
    private String inhaberName;
    private HashMap<Long, Schiff> schiffe;
    private int taler;
    private Long heimatHafen;
    private boolean bankrott;

    // Statische Faktor für verkauf von Schiff
    public static final float VERKAUFSFAKTOR = 0.75f; // Könnte in der Zukunft dynamsich pro Schiff gemacht werden

    public Reederei(Long nummer, String name, String inhaberName, int taler, Long heimatHafen) {
        this.nummer = nummer;
        this.name = name;
        this.inhaberName = inhaberName;
        this.taler = taler;
        this.heimatHafen = heimatHafen;
        this.schiffe = new HashMap<>();
        this.bankrott = false;
    }

    public void talerAbziehen(int betrag) {
        this.taler -= betrag;
    }

    public void talerGutschreiben(int betrag) {
        this.taler += betrag;
    }

    public void setBankrott(boolean bankrott) {
        this.bankrott = bankrott;
    }

    public void schiffRegestrieren(Schiff schiff) {
        this.schiffe.put(schiff.getNummer(), schiff);
    }

    public void schiffVerkaufen(Long schiffNummer) {
        Schiff schiff = findSchiff(schiffNummer);

        // Schiff kann nur im Hafen verkauft werden
        if (!(schiff.getSchiffsstatus() == Schiffsstatus.IM_HAFEN)) {
            throw new RuntimeException("Schiff nicht im Hafen gefunden: " + schiffNummer);
        }

        talerGutschreiben(Math.round(schiff.getPreis() * VERKAUFSFAKTOR)); // Gerundet weil Taler int ist

        schiffe.remove(schiffNummer);
    }

    public Schiff findSchiff(Long schiffNummer) {
        Schiff schiff = schiffe.get(schiffNummer);
        if (schiff == null) {
            throw new RuntimeException("Schiff nicht gefunden: " + schiffNummer);
        }
        return schiff;
    }

    public SpielAuftrag schiffBetanken(Long schiffNummer, HashMap<Long, Integer> preise) {
        // Schiff suchen
        Schiff schiff = schiffe.get(schiffNummer);

        if (schiff == null) {
            throw new RuntimeException("Schiff nicht gefunden: " + schiffNummer);
        }

        // schiff muss im Hafen sein
        if (schiff.getSchiffsstatus() != Schiffsstatus.IM_HAFEN) {
            throw new RuntimeException("Schiff muss im Hafen sein zum Betanken");
        }

        int fehlenderTank = schiff.getTankKapazitaet() - schiff.getTankFuellung();

        talerAbziehen(fehlenderTank * preise.get(schiff.getHafen()));
        schiff.setTankRate(schiff.getTankKapazitaet() / 10); // 10% pro tick
        schiff.setSchiffsstatus(Schiffsstatus.BETANKEN);

        // Dauer: 1 Tick pro 10% Tank, mindestens 3 Ticks
        int dauerInTicks = Math.max(3, fehlenderTank / 10);
        long totalTimeInSeconds = Math.round(dauerInTicks * (500 / 1000.0));

        return new SchiffBetankenTask(schiff, dauerInTicks, totalTimeInSeconds);
    }

    public SpielAuftrag schiffReparieren(Long schiffNummer) {
        Schiff schiff = schiffe.get(schiffNummer);
        if (schiff == null) {
            throw new RuntimeException("Schiff nicht gefunden: " + schiffNummer);
        }

        if (schiff.getSchiffsstatus() != Schiffsstatus.IM_HAFEN) {
            throw new RuntimeException("Schiff muss im Hafen sein zum Reparieren");
        }

        double fehlenderZustand = schiff.getZustandMax() - schiff.getZustand();

        talerAbziehen((int) fehlenderZustand * 100); // 100 Taler pro %
        schiff.setReperaturRate(5); // 5% pro Tick
        schiff.setSchiffsstatus(Schiffsstatus.REPARATUR);

        int dauerInTicks = Math.max(5, (int) fehlenderZustand / 5);
        long totalTimeInSeconds = Math.round(dauerInTicks * (500 / 1000.0));

        return new SchiffReparierenTask(schiff, dauerInTicks, totalTimeInSeconds);
    }

    public SpielAuftrag schiffBewegen(Long schiffNummer, Long zielHafenId, HashMap<Long, Route> routen) {
        Schiff schiff = schiffe.get(schiffNummer);
        if (schiff == null) {
            throw new RuntimeException("Schiff nicht gefunden: " + schiffNummer);
        }

        if (schiff.getSchiffsstatus() != Schiffsstatus.IM_HAFEN) {
            throw new RuntimeException("Schiff kann jetzt nicht bewegt werden. Status: " + schiff.getSchiffsstatus());
        }

        Route route = routen.values().stream()
                .filter(r -> r.herkunftsHafen().equals(schiff.getHafen())
                        && r.zielHafen().equals(zielHafenId))
                .findFirst()
                .orElse(null);

        if (route == null) {
            throw new RuntimeException("Route nicht gefunden. Start: " + schiff.getHafen() + ", Ziel: " + zielHafenId);
        }

        schiff.setRoute(route);
        schiff.setHafen(null);
        schiff.setSchiffsstatus(Schiffsstatus.AUF_SEE);

        int dauerInTicks = Math.max(1, route.distanz() / schiff.getGeschwindigkeit());
        long totalTimeInSeconds = Math.round(dauerInTicks * (500 / 1000.0));

        return new SchiffBewegenTask(schiff, dauerInTicks, totalTimeInSeconds);
    }

    public void tick() {

        for (Schiff schiff : schiffe.values()) {
            schiff.tick();
        }
    }

    public void tageswechsel() {
        for (Schiff schiff : schiffe.values()) {
            schiff.tagwechsel();
        }
    }
}
