package com.navis.frachtboerse.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AuftragSlot {
    private Long id;
    private String sessionId;
    private Long reedereiNummer;
    private Schwierigkeit schwierigkeit;
    private int aktualisierungen;          // Wie oft wurde dieser Slot aktualisiert (max 3)
    private Long aktuellerAuftragId;       // null wenn kein Auftrag im Slot

    
    public boolean kannAktualisieren() {
        return aktualisierungen < 3;
    }
    
    public boolean mussAuftragAnnehmen() {
        return aktualisierungen >= 3 && aktuellerAuftragId != null;
    }
    
    public void aktualisieren() {
        if (!kannAktualisieren()) {
            throw new IllegalStateException("Slot kann nicht mehr aktualisiert werden");
        }
        this.aktualisierungen++;
    }
    
    public void auftragZuweisen(Long auftragId) {
        this.aktuellerAuftragId = auftragId;
    }
    
    public void zuruecksetzen() {
        this.aktuellerAuftragId = null;
        this.aktualisierungen = 0;
    }
}
