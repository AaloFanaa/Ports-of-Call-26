package com.navis.poc26.application.task;

import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.reederei.Schiffsstatus;

public class SchiffBewegenTask extends BaseSpielAuftrag {
    private final Schiff schiff;
    private final Long startHafenId;
    private final Long zielHafenId;

    public SchiffBewegenTask(Schiff schiff, int dauerInTicks, long totalTimeInSeconds) {
        super(dauerInTicks, totalTimeInSeconds);
        this.schiff = schiff;
        this.startHafenId = schiff.getRoute().herkunftsHafen();
        this.zielHafenId = schiff.getRoute().zielHafen();
        this.schiff.setSchiffsstatus(Schiffsstatus.AUF_SEE);
        this.schiff.setHafen(null); // Schiff ist auf See, nicht mehr im Hafen
    }

    @Override
    public void ausfuehren() {
        if (istBeendet()) {
            return;
        }

        this.runterzaehlen();

        if (istBeendet()) {

        }
    }

    @Override
    public String getTyp() {
        return "SchiffBewegenTask";
    }

    @Override
    public String getSchiffName() {
        return schiff.getName();
    }

    @Override
    public int getSchiffTypeId() {
        return schiff.getSchiffTypeId();
    }

    public Long getSchiffNummer() {
        return schiff.getNummer();
    }

    public Long getStartHafenId() {
        return startHafenId;
    }

    public Long getZielHafenId() {
        return zielHafenId;
    }
}
