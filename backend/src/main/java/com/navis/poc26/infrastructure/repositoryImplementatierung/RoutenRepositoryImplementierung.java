package com.navis.poc26.infrastructure.repositoryImplementatierung;

import java.util.List;

import org.springframework.stereotype.Repository;

import com.navis.poc26.domain.reederei.Route;
import com.navis.poc26.domain.reederei.RoutenRepository;
import com.navis.poc26.infrastructure.entities.RoutenEntity;
import com.navis.poc26.infrastructure.jpaRepository.RoutenJpaRepository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class RoutenRepositoryImplementierung implements RoutenRepository {

    private final RoutenJpaRepository routenJpaRepository;

    @Override
    public List<Route> alleRouten() {
        return routenJpaRepository.findAll().stream()
                .map(RoutenEntity::toDomain)
                .toList();
    }

    @Override
    public List<Route> routenFuerHafen(Long hafenId) {
        return routenJpaRepository.findByHerkunftsHafenOrZielHafen(hafenId, hafenId).stream()
                .map(RoutenEntity::toDomain).toList();
    }
}
