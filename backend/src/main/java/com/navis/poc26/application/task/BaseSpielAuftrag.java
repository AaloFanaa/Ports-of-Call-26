package com.navis.poc26.application.task;

import lombok.Getter;

@Getter
public abstract class BaseSpielAuftrag implements SpielAuftrag {
    protected int gesamtTicks;
    protected int verbleibendeTicks;
    protected long totalTimeInSeconds;

    public BaseSpielAuftrag(int ticks, long totalTimeInSeconds) {
        this.gesamtTicks = ticks;
        this.verbleibendeTicks = ticks;
        this.totalTimeInSeconds = totalTimeInSeconds;
    }

    @Override
    public boolean istBeendet() {
        return verbleibendeTicks <= 0;
    }

    protected void runterzaehlen() {

        if (verbleibendeTicks > 0) {
            verbleibendeTicks--;
        }
    }

    @Override
    public int getFortschritt() {
        if (gesamtTicks == 0) return 100;
        return (int) (((double) (gesamtTicks - verbleibendeTicks) / (double) gesamtTicks) * 100);
    }
}
