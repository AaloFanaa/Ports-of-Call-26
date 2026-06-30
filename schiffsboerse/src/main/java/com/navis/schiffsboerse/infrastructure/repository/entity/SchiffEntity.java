package com.navis.schiffsboerse.infrastructure.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "schiffe")
public class SchiffEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private int preis;

    @Column(nullable = false)
    private int geschwindigkeit;

    @Column(nullable = false)
    private int kapazitaet;

    @Column(nullable = false)
    private int tankKapazitaet;

    @Column(nullable = false)
    private int tankFuellung;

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

    public int getTankFuellung() {
        return tankFuellung;
    }

    public void setTankFuellung(int tankFuellung) {
        this.tankFuellung = tankFuellung;
    }
}