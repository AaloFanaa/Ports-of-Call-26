package com.navis.poc26.infrastructure.entities;

import com.navis.poc26.domain.schmuggel.RisikoStufe;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "schmuggel_auftraege")
@AllArgsConstructor
@NoArgsConstructor
@Getter
public class SchmuggelAuftragEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sessionId;

    @Column(nullable = false)
    private int reedereiNummer;

    @Column
    private Long schiffNummer;

    @Column(nullable = false)
    private int vonHafenId;

    @Column(nullable = false)
    private int zielHafenId;

    @Column(nullable = false)
    private int warenMengeKg;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RisikoStufe risikoStufe;

    @Column(nullable = false)
    private long belohnung;

    @Column(nullable = false)
    private long erstellungsTag;

    @Column
    private Long annahmeTag;

    @Column
    private Long frist;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SchmuggelStatus status;

    public SchmuggelAuftrag toDomain() {
        return SchmuggelAuftrag.builder()
            .id(id)
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .schiffNummer(schiffNummer)
            .vonHafenId(vonHafenId)
            .zielHafenId(zielHafenId)
            .warenMengeKg(warenMengeKg)
            .risikoStufe(risikoStufe)
            .belohnung(belohnung)
            .erstellungsTag(erstellungsTag)
            .annahmeTag(annahmeTag)
            .frist(frist)
            .status(status)
            .build();
    }

    public static SchmuggelAuftragEntity fromDomain(SchmuggelAuftrag auftrag) {
        return new SchmuggelAuftragEntity(
            auftrag.getId(),
            auftrag.getSessionId(),
            auftrag.getReedereiNummer(),
            auftrag.getSchiffNummer(),
            auftrag.getVonHafenId(),
            auftrag.getZielHafenId(),
            auftrag.getWarenMengeKg(),
            auftrag.getRisikoStufe(),
            auftrag.getBelohnung(),
            auftrag.getErstellungsTag(),
            auftrag.getAnnahmeTag(),
            auftrag.getFrist(),
            auftrag.getStatus()
        );
    }
}
