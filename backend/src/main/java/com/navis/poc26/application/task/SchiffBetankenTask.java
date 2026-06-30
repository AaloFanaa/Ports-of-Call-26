package com.navis.poc26.application.task;

import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.reederei.Schiffsstatus;

public class SchiffBetankenTask extends BaseSpielAuftrag {
    private final Schiff schiff;

    public SchiffBetankenTask(Schiff schiff, int dauerInTicks, long totalTimeInSeconds) {
        super(dauerInTicks, totalTimeInSeconds);
        this.schiff = schiff;
        this.schiff.setSchiffsstatus(Schiffsstatus.BETANKEN);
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
        return "SchiffBetankenTask";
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
}
