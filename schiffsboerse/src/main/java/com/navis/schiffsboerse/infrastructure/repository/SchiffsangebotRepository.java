package com.navis.schiffsboerse.infrastructure.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.navis.schiffsboerse.domain.Schiffsangebot;
import com.navis.schiffsboerse.infrastructure.repository.jpa.SchiffsangebotJpaRepository;
import com.navis.schiffsboerse.infrastructure.repository.mapper.EntityMapper;

@Repository
public class SchiffsangebotRepository {

    private final SchiffsangebotJpaRepository jpaRepository;
    private final EntityMapper mapper;

    public SchiffsangebotRepository(SchiffsangebotJpaRepository jpaRepository, EntityMapper mapper) {
        this.jpaRepository = jpaRepository;
        this.mapper = mapper;
    }

    public List<Schiffsangebot> findBySessionIdOrderByErstelltAmDesc(String sessionId) {
        return jpaRepository.findBySessionIdOrderByErstelltAmTickDesc(sessionId).stream().map(mapper::toDomain)
                .toList();
    }

    public List<Schiffsangebot> findBySessionIdAndAktuellerTagOrderByErstelltAmAsc(String sessionId,
            long aktuellerTag) {
        return jpaRepository.findBySessionIdAndAktuellerTagOrderByErstelltAmTickAsc(sessionId, aktuellerTag).stream()
                .map(mapper::toDomain)
                .toList();
    }

    public boolean existsBySessionIdAndAktuellerTag(String sessionId, long aktuellerTag) {
        return jpaRepository.existsBySessionIdAndAktuellerTag(sessionId, aktuellerTag);
    }

    public Schiffsangebot save(Schiffsangebot angebot) {
        return mapper.toDomain(jpaRepository.save(mapper.toEntity(angebot)));
    }

    public List<Schiffsangebot> findAll() {
        return jpaRepository.findAll().stream().map(mapper::toDomain).toList();
    }

    public Optional<Schiffsangebot> findBySessionIdAndAngebotNummer(String sessionId, long angebotNummer) {
        return jpaRepository.findBySessionIdAndAngebotNummer(sessionId, angebotNummer).map(mapper::toDomain);
    }
}
