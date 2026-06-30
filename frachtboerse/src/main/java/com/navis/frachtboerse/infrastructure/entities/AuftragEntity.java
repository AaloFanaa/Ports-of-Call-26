package com.navis.frachtboerse.infrastructure.entities;

import com.navis.frachtboerse.domain.Auftrag;
import com.navis.frachtboerse.domain.AuftragStatus;
import com.navis.frachtboerse.domain.BenoetigtesGut;
import com.navis.frachtboerse.domain.Schwierigkeit;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "auftraege")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AuftragEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String beschreibung;

    @Column(nullable = false)
    private Long zielHafenId;

    @Column(nullable = false)
    private String zielHafenName;

    @ElementCollection
    @CollectionTable(name = "auftrag_gueter", joinColumns = @JoinColumn(name = "auftrag_id"))
    private List<BenoetigtesGutEmbeddable> benoetigteGueter = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Schwierigkeit schwierigkeit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuftragStatus status;

    @Column(nullable = false)
    private int belohnung;

    @Column(nullable = false)
    private int strafe;

    @Column(nullable = false)
    private int gesamtGewicht;

    private Long angenommenVonReederei;

    @Column(nullable = false)
    private String sessionId;

    @Column(nullable = false)
    private long erstelltInTick;

    @Column(nullable = false)
    private long ablaufInTick;

    public static AuftragEntity fromDomain(Auftrag auftrag) {
        AuftragEntity entity = new AuftragEntity();
        entity.setId(auftrag.getId());
        entity.setBeschreibung(auftrag.getBeschreibung());
        entity.setZielHafenId(auftrag.getZielHafenId());
        entity.setZielHafenName(auftrag.getZielHafenName());

        List<BenoetigtesGutEmbeddable> gueterList = new ArrayList<>();
        for (BenoetigtesGut gut : auftrag.getBenoetigteGueter()) {
            gueterList.add(BenoetigtesGutEmbeddable.fromDomain(gut));
        }
        entity.setBenoetigteGueter(gueterList);

        entity.setSchwierigkeit(auftrag.getSchwierigkeit());
        entity.setStatus(auftrag.getStatus());
        entity.setBelohnung(auftrag.getBelohnung());
        entity.setStrafe(auftrag.getStrafe());
        entity.setGesamtGewicht(auftrag.getGesamtGewicht());
        entity.setAngenommenVonReederei(auftrag.getAngenommenVonReederei());
        entity.setSessionId(auftrag.getSessionId());
        entity.setErstelltInTick(auftrag.getErstelltInTick());
        entity.setAblaufInTick(auftrag.getAblaufInTick());

        return entity;
    }

    public Auftrag toDomain() {
        Auftrag auftrag = new Auftrag();
        auftrag.setId(this.id);
        auftrag.setBeschreibung(this.beschreibung);
        auftrag.setZielHafenId(this.zielHafenId);
        auftrag.setZielHafenName(this.zielHafenName);

        List<BenoetigtesGut> gueterList = new ArrayList<>();
        for (BenoetigtesGutEmbeddable embeddable : this.benoetigteGueter) {
            gueterList.add(embeddable.toDomain());
        }
        auftrag.setBenoetigteGueter(gueterList);

        auftrag.setSchwierigkeit(this.schwierigkeit);
        auftrag.setStatus(this.status);
        auftrag.setBelohnung(this.belohnung);
        auftrag.setStrafe(this.strafe);
        auftrag.setGesamtGewicht(this.gesamtGewicht);
        auftrag.setAngenommenVonReederei(this.angenommenVonReederei);
        auftrag.setSessionId(this.sessionId);
        auftrag.setErstelltInTick(this.erstelltInTick);
        auftrag.setAblaufInTick(this.ablaufInTick);

        return auftrag;
    }
}
