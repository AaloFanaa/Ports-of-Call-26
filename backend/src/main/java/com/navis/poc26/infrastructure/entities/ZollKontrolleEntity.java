package com.navis.poc26.infrastructure.entities;

import com.navis.poc26.domain.schmuggel.ZollKontrolle;
import com.navis.poc26.domain.schmuggel.ZollStatus;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "zoll_kontrollen")
@AllArgsConstructor
@NoArgsConstructor
@Getter
public class ZollKontrolleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sessionId;

    @Column(nullable = false)
    private int reedereiNummer;

    @Column(nullable = false)
    private Long schiffNummer;

    @Column(nullable = false)
    private int hafenId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ZollStatus status;

    @ElementCollection
    @CollectionTable(name = "zoll_erwischte_auftraege", joinColumns = @JoinColumn(name = "kontrolle_id"))
    @Column(name = "auftrag_id")
    private List<Long> erwischteAuftragIds = new ArrayList<>();

    @Column(nullable = false)
    private long gesamtStrafe;

    @Column(nullable = false)
    private long bestechungsBetrag;

    @Column(nullable = false)
    private int aktuellerTag;

    // Conversion to Domain
    public ZollKontrolle toDomain() {
        ZollKontrolle kontrolle = new ZollKontrolle(
            sessionId,
            reedereiNummer,
            schiffNummer,
            hafenId,
            aktuellerTag
        );
        kontrolle.setId(id);
        kontrolle.setStatus(status);
        kontrolle.setErwischteAuftragIds(new ArrayList<>(erwischteAuftragIds));
        kontrolle.setGesamtStrafe(gesamtStrafe);
        kontrolle.setBestechungsBetrag(bestechungsBetrag);
        return kontrolle;
    }

    // Conversion from Domain
    public static ZollKontrolleEntity fromDomain(ZollKontrolle kontrolle) {
        return new ZollKontrolleEntity(
            kontrolle.getId(),
            kontrolle.getSessionId(),
            kontrolle.getReedereiNummer(),
            kontrolle.getSchiffNummer(),
            kontrolle.getHafenId(),
            kontrolle.getStatus(),
            new ArrayList<>(kontrolle.getErwischteAuftragIds()),
            kontrolle.getGesamtStrafe(),
            kontrolle.getBestechungsBetrag(),
            kontrolle.getAktuellerTag()
        );
    }
}
