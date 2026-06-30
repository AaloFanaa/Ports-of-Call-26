package com.navis.schiffsboerse.domain;

public class Schiff {

    private Long id;
    private String name;
    private int preis;
    private int kapazitaet;
    private int tankKapazitaet;
    private int geschwindigkeit;
    private Schiffsklasse schiffsklasse;

    public Schiff() {
    }

    // Konstruktor braucht keine Tankfüllung, Tank soll anfangs immer voll sein
    public Schiff(String name, int preis, int geschwindigkeit, int kapazitaet, int tankKapazitaet) {
        this.name = name;
        this.preis = preis;
        this.geschwindigkeit = geschwindigkeit;
        this.kapazitaet = kapazitaet;
        this.tankKapazitaet = tankKapazitaet;
    }

    public Schiff(String name, int preis, int geschwindigkeit, int kapazitaet, int tankKapazitaet,
            Schiffsklasse schiffsklasse) {
        this(name, preis, geschwindigkeit, kapazitaet, tankKapazitaet);
        this.schiffsklasse = schiffsklasse;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getPreis() {
        return preis;
    }

    public void setPreis(int preis) {
        this.preis = preis;
    }

    public int getGeschwindigkeit() {
        return geschwindigkeit;
    }

    public void setGeschwindigkeit(int geschwindigkeit) {
        this.geschwindigkeit = geschwindigkeit;
    }

    public int getKapazitaet() {
        return kapazitaet;
    }

    public void setKapazitaet(int kapazitaet) {
        this.kapazitaet = kapazitaet;
    }

    public int getTankKapazitaet() {
        return tankKapazitaet;
    }

    public void setTankKapazitaet(int tankKapazitaet) {
        this.tankKapazitaet = tankKapazitaet;
    }

    public Schiffsklasse getSchiffsklasse() {
        return schiffsklasse;
    }

    public void setSchiffsklasse(Schiffsklasse schiffsklasse) {
        this.schiffsklasse = schiffsklasse;
    }

}
