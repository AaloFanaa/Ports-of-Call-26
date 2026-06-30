package com.navis.schiffsboerse.domain;

public class Schiffsangebot {

    private long angebotNummer;

    private String sessionId;

    private Schiff schiff;

    private Schiffsklasse schiffsklasse;

    private long aktuellerTag;

    private long gueltigBisTag;

    private long erstelltAmTick;

    private boolean gekauft;

    public Schiffsangebot() {
    }

    public Schiffsangebot(String sessionId, Schiff schiff, Schiffsklasse schiffsklasse, long aktuellerTag,
            long tickZaehler) {
        this.sessionId = sessionId;
        this.schiff = schiff;
        this.schiffsklasse = schiffsklasse;
        this.aktuellerTag = aktuellerTag;
        this.erstelltAmTick = tickZaehler;
    }

    public long getAngebotNummer() {
        return angebotNummer;
    }

    public void setAngebotNummer(long angebotNummer) {
        this.angebotNummer = angebotNummer;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public Schiff getSchiff() {
        return schiff;
    }

    public void setSchiff(Schiff schiff) {
        this.schiff = schiff;
    }

    public Schiffsklasse getSchiffsklasse() {
        return schiffsklasse;
    }

    public void setSchiffsklasse(Schiffsklasse schiffsklasse) {
        this.schiffsklasse = schiffsklasse;
    }

    public long getAktuellerTag() {
        return aktuellerTag;
    }

    public void setAktuellerTag(long aktuellerTag) {
        this.aktuellerTag = aktuellerTag;
    }

    public long getGueltigBisTag() {
        return gueltigBisTag;
    }

    public void setGueltigBisTag(long gueltigBisTag) {
        this.gueltigBisTag = gueltigBisTag;
    }

    public long getErstelltAmTick() {
        return erstelltAmTick;
    }

    public void setErstelltAmTick(long erstelltAmTick) {
        this.erstelltAmTick = erstelltAmTick;
    }

    public boolean isGekauft() {
        return gekauft;
    }

    public void setGekauft(boolean gekauft) {
        this.gekauft = gekauft;
    }
}
