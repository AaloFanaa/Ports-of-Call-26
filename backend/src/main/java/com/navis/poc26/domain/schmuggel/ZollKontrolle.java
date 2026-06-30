package com.navis.poc26.domain.schmuggel;

import java.util.ArrayList;
import java.util.List;

public class ZollKontrolle {
    private Long id;
    private String sessionId;
    private int reedereiNummer;
    private Long schiffNummer;
    private int hafenId;
    private ZollStatus status;
    private List<Long> erwischteAuftragIds;
    private long gesamtStrafe;
    private long bestechungsBetrag;
    private int aktuellerTag;

    public ZollKontrolle() {
        this.erwischteAuftragIds = new ArrayList<>();
    }

    public ZollKontrolle(
        String sessionId,
        int reedereiNummer,
        Long schiffNummer,
        int hafenId,
        int aktuellerTag
    ) {
        this.sessionId = sessionId;
        this.reedereiNummer = reedereiNummer;
        this.schiffNummer = schiffNummer;
        this.hafenId = hafenId;
        this.aktuellerTag = aktuellerTag;
        this.erwischteAuftragIds = new ArrayList<>();
        this.status = ZollStatus.DURCHGEWUNKEN;
    }

    // Business Logic
    public void markiereAlsErwischt(List<Long> auftragIds, long strafe, long bestechung) {
        this.status = ZollStatus.ERWISCHT;
        this.erwischteAuftragIds = new ArrayList<>(auftragIds);
        this.gesamtStrafe = strafe;
        this.bestechungsBetrag = bestechung;
    }

    public void markiereAlsBestochen() {
        this.status = ZollStatus.BESTOCHEN;
    }

    public void markiereAlsAbgefangen() {
        this.status = ZollStatus.ABGEFANGEN;
    }

    // Getters & Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public int getReedereiNummer() {
        return reedereiNummer;
    }

    public void setReedereiNummer(int reedereiNummer) {
        this.reedereiNummer = reedereiNummer;
    }

    public Long getSchiffNummer() {
        return schiffNummer;
    }

    public void setSchiffNummer(Long schiffNummer) {
        this.schiffNummer = schiffNummer;
    }

    public int getHafenId() {
        return hafenId;
    }

    public void setHafenId(int hafenId) {
        this.hafenId = hafenId;
    }

    public ZollStatus getStatus() {
        return status;
    }

    public void setStatus(ZollStatus status) {
        this.status = status;
    }

    public List<Long> getErwischteAuftragIds() {
        return erwischteAuftragIds;
    }

    public void setErwischteAuftragIds(List<Long> erwischteAuftragIds) {
        this.erwischteAuftragIds = erwischteAuftragIds;
    }

    public long getGesamtStrafe() {
        return gesamtStrafe;
    }

    public void setGesamtStrafe(long gesamtStrafe) {
        this.gesamtStrafe = gesamtStrafe;
    }

    public long getBestechungsBetrag() {
        return bestechungsBetrag;
    }

    public void setBestechungsBetrag(long bestechungsBetrag) {
        this.bestechungsBetrag = bestechungsBetrag;
    }

    public int getAktuellerTag() {
        return aktuellerTag;
    }

    public void setAktuellerTag(int aktuellerTag) {
        this.aktuellerTag = aktuellerTag;
    }
}
