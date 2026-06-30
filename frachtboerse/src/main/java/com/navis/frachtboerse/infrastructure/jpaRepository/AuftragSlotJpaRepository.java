package com.navis.frachtboerse.infrastructure.jpaRepository;

import com.navis.frachtboerse.domain.Schwierigkeit;
import com.navis.frachtboerse.infrastructure.entities.AuftragSlotEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AuftragSlotJpaRepository extends JpaRepository<AuftragSlotEntity, Long> {
    Optional<AuftragSlotEntity> findBySessionIdAndReedereiNummerAndSchwierigkeit(
            String sessionId, Long reedereiNummer, Schwierigkeit schwierigkeit);
    List<AuftragSlotEntity> findBySessionIdAndReedereiNummer(String sessionId, Long reedereiNummer);
}
