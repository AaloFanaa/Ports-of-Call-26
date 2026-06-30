package com.navis.poc26.infrastructure.repositoryImplementatierung;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Repository;

import com.navis.poc26.domain.reederei.Hafen;
import com.navis.poc26.domain.reederei.HafenRepository;
import com.navis.poc26.infrastructure.entities.HafenEntity;
import com.navis.poc26.infrastructure.jpaRepository.HafenJpaRepository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class HafenRepositoryImplementierung implements HafenRepository {

    private final HafenJpaRepository hafenJpaRepository;

    @Override
    public List<Hafen> alleHafen() {
        return hafenJpaRepository.findAll().stream()
                .map(HafenEntity::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<Hafen> findByName(String name) {
        return hafenJpaRepository.findByName(name)
                .map(HafenEntity::toDomain);
    }

    @Override
    public Optional<Hafen> findById(Long id) {
        return hafenJpaRepository.findById(id)
                .map(HafenEntity::toDomain);
    }
}
