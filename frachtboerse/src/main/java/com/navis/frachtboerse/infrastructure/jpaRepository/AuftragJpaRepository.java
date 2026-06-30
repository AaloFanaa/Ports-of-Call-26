package com.navis.frachtboerse.infrastructure.jpaRepository;

import com.navis.frachtboerse.infrastructure.entities.AuftragEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuftragJpaRepository extends JpaRepository<AuftragEntity, Long> {
    List<AuftragEntity> findBySessionIdAndAngenommenVonReederei(String sessionId, Long reedereiNummer);
}
