package com.navis.poc26.infrastructure.jpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Repository;

import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;
import com.navis.poc26.infrastructure.entities.SchmuggelAuftragEntity;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class SchmuggelAuftragRepositoryImpl implements SchmuggelAuftragRepository {

    private final SchmuggelAuftragJpaRepository jpaRepository;

    @Override
    public SchmuggelAuftrag save(SchmuggelAuftrag auftrag) {
        SchmuggelAuftragEntity entity = SchmuggelAuftragEntity.fromDomain(auftrag);
        SchmuggelAuftragEntity saved = jpaRepository.save(entity);
        return saved.toDomain();
    }

    @Override
    public Optional<SchmuggelAuftrag> findById(Long id) {
        return jpaRepository.findById(id)
            .map(SchmuggelAuftragEntity::toDomain);
    }

    @Override
    public List<SchmuggelAuftrag> findBySessionIdAndReedereiNummer(String sessionId, int reedereiNummer) {
        return jpaRepository.findBySessionIdAndReedereiNummer(sessionId, reedereiNummer)
            .stream()
            .map(SchmuggelAuftragEntity::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<SchmuggelAuftrag> findBySessionIdAndReedereiNummerAndStatus(String sessionId, int reedereiNummer, SchmuggelStatus status) {
        return jpaRepository.findBySessionIdAndReedereiNummerAndStatus(sessionId, reedereiNummer, status)
            .stream()
            .map(SchmuggelAuftragEntity::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<SchmuggelAuftrag> findBySessionIdAndStatus(String sessionId, SchmuggelStatus status) {
        return jpaRepository.findBySessionIdAndStatus(sessionId, status)
            .stream()
            .map(SchmuggelAuftragEntity::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public void delete(SchmuggelAuftrag auftrag) {
        jpaRepository.deleteById(auftrag.getId());
    }

    @Override
    public void deleteAll(List<SchmuggelAuftrag> auftraege) {
        List<Long> ids = auftraege.stream()
            .map(SchmuggelAuftrag::getId)
            .collect(Collectors.toList());
        jpaRepository.deleteAllById(ids);
    }
}
