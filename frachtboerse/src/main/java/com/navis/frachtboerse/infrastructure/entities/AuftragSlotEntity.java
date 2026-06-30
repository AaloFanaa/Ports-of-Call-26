package com.navis.frachtboerse.infrastructure.entities;

import com.navis.frachtboerse.domain.AuftragSlot;
import com.navis.frachtboerse.domain.Schwierigkeit;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "auftrag_slots",
       uniqueConstraints = @UniqueConstraint(columnNames = {"sessionId", "reedereiNummer", "schwierigkeit"}))
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AuftragSlotEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sessionId;

    @Column(nullable = false)
    private Long reedereiNummer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Schwierigkeit schwierigkeit;

    @Column(nullable = false)
    private int aktualisierungen;

    private Long aktuellerAuftragId;

    public static AuftragSlotEntity fromDomain(AuftragSlot slot) {
        AuftragSlotEntity entity = new AuftragSlotEntity();
        entity.setId(slot.getId());
        entity.setSessionId(slot.getSessionId());
        entity.setReedereiNummer(slot.getReedereiNummer());
        entity.setSchwierigkeit(slot.getSchwierigkeit());
        entity.setAktualisierungen(slot.getAktualisierungen());
        entity.setAktuellerAuftragId(slot.getAktuellerAuftragId());
        return entity;
    }

    public AuftragSlot toDomain() {
        AuftragSlot slot = new AuftragSlot();
        slot.setId(this.id);
        slot.setSessionId(this.sessionId);
        slot.setReedereiNummer(this.reedereiNummer);
        slot.setSchwierigkeit(this.schwierigkeit);
        slot.setAktualisierungen(this.aktualisierungen);
        slot.setAktuellerAuftragId(this.aktuellerAuftragId);
        return slot;
    }
}
