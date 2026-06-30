package com.navis.poc26.infrastructure.jpaRepository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.navis.poc26.domain.schmuggel.SchmuggelStatus;
import com.navis.poc26.infrastructure.entities.SchmuggelAuftragEntity;

public interface SchmuggelAuftragJpaRepository extends JpaRepository<SchmuggelAuftragEntity, Long> {
    List<SchmuggelAuftragEntity> findBySessionIdAndReedereiNummer(String sessionId, int reedereiNummer);
    List<SchmuggelAuftragEntity> findBySessionIdAndReedereiNummerAndStatus(String sessionId, int reedereiNummer, SchmuggelStatus status);
    List<SchmuggelAuftragEntity> findBySessionIdAndStatus(String sessionId, SchmuggelStatus status);
}
