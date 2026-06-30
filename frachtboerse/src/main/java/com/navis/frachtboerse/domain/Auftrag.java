package com.navis.frachtboerse.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Auftrag {
    private Long id;
    private String beschreibung;          // z.B. "Der Hamburger Hafen ersucht 5t Holz und 3t Stahl"
    private Long zielHafenId;             // ID des Zielhafens aus Hauptbackend
    private String zielHafenName;         // Name zur Anzeige
    private List<BenoetigtesGut> benoetigteGueter = new ArrayList<>();
    private Schwierigkeit schwierigkeit;
    private AuftragStatus status;
    private int belohnung;                // Taler bei Erfolg
    private int strafe;                   // Taler bei Nichterfüllung
    private int gesamtGewicht;            // Summe aller benoetigteGueter.menge
    private Long angenommenVonReederei;   // null wenn nicht angenommen
    private String sessionId;             // Welcher Spielsession gehört dieser Auftrag
    private long erstelltInTick;          // Wann wurde der Auftrag erstellt
    private long ablaufInTick;            // Wann läuft der Auftrag ab
    
    public void annehmen(Long reedereiNummer) {
        if (this.status != AuftragStatus.VERFUEGBAR) {
            throw new IllegalStateException("Auftrag kann nicht angenommen werden");
        }
        this.status = AuftragStatus.ANGENOMMEN;
        this.angenommenVonReederei = reedereiNummer;
    }
    
    public void abschliessen() {
        if (this.status != AuftragStatus.ANGENOMMEN) {
            throw new IllegalStateException("Auftrag ist nicht angenommen");
        }
        this.status = AuftragStatus.ABGESCHLOSSEN;
    }
    
    public void ablaufen() {
        this.status = AuftragStatus.ABGELAUFEN;
    }
    
    public void abbrechen() {
        this.status = AuftragStatus.ABGEBROCHEN;
    }
    
    public boolean istAbgelaufen(long aktuellerTick) {
        return aktuellerTick >= this.ablaufInTick && this.status == AuftragStatus.ANGENOMMEN;
    }
    
    public void berechneGesamtGewicht() {
        int summe = 0;
        for (BenoetigtesGut gut : benoetigteGueter) {
            summe += gut.getMenge();
        }
        this.gesamtGewicht = summe;
    }
}
