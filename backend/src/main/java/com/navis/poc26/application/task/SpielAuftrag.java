package com.navis.poc26.application.task;

public interface SpielAuftrag {
    void ausfuehren();

    boolean istBeendet();

    String getTyp();

    int getFortschritt();

    String getSchiffName();

    int getSchiffTypeId();

    long getTotalTimeInSeconds();
}
