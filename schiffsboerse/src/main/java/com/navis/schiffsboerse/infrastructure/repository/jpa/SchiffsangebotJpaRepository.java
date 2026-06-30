package com.navis.schiffsboerse.infrastructure.repository.jpa;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.navis.schiffsboerse.infrastructure.repository.entity.SchiffsangebotEntity;

public interface SchiffsangebotJpaRepository extends JpaRepository<SchiffsangebotEntity, Long> {
    List<SchiffsangebotEntity> findBySessionIdOrderByErstelltAmTickDesc(String sessionId);

    List<SchiffsangebotEntity> findBySessionIdAndAktuellerTagOrderByErstelltAmTickAsc(String sessionId,
            long aktuellerTag);

    boolean existsBySessionIdAndAktuellerTag(String sessionId, long aktuellerTag);

    Optional<SchiffsangebotEntity> findBySessionIdAndAngebotNummer(String sessionId, long angebotNummer);
}