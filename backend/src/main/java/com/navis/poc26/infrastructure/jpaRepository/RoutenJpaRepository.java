package com.navis.poc26.infrastructure.jpaRepository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.navis.poc26.infrastructure.entities.RoutenEntity;

public interface RoutenJpaRepository extends JpaRepository<RoutenEntity, Long> {
    List<RoutenEntity> findByHerkunftsHafenOrZielHafen(Long herkunftsHafen, Long zielHafen);
}
