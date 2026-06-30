package com.navis.schiffsboerse.infrastructure.repository.entity;

import com.navis.schiffsboerse.domain.Schiffsklasse;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "schiffsangebote", indexes = {
        @Index(name = "idx_schiffsangebote_session_tag", columnList = "session_id, aktueller_tag")
})
public class SchiffsangebotEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long angebotNummer;

    @Column(name = "session_id", nullable = false, length = 128)
    private String sessionId;

    @ManyToOne(fetch = FetchType.EAGER, cascade = CascadeType.ALL)
    @JoinColumn(name = "schiff_id", nullable = false)
    private SchiffEntity schiff;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Schiffsklasse schiffsklasse;

    @Column(name = "aktueller_tag", nullable = false)
    private long aktuellerTag;

    @Column(name = "gueltig_bis_tag", nullable = false)
    private long gueltigBisTag;

    @Column(name = "tick_zaehler", nullable = false)
    private long erstelltAmTick;

    @Column(nullable = false)
    private boolean gekauft;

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

    public SchiffEntity getSchiff() {
        return schiff;
    }

    public void setSchiff(SchiffEntity schiff) {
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