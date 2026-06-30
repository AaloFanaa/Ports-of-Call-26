package com.navis.poc26.infrastructure.jpaRepository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.navis.poc26.infrastructure.entities.HafenEntity;

public interface HafenJpaRepository extends JpaRepository<HafenEntity, Long> {
    Optional<HafenEntity> findByName(String name);
}
