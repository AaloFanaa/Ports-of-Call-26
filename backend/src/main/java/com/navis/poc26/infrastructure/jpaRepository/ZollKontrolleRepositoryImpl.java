package com.navis.poc26.infrastructure.jpaRepository;

import com.navis.poc26.domain.schmuggel.ZollKontrolle;
import com.navis.poc26.domain.schmuggel.ZollKontrolleRepository;
import com.navis.poc26.infrastructure.entities.ZollKontrolleEntity;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class ZollKontrolleRepositoryImpl implements ZollKontrolleRepository {

    private final ZollKontrolleJpaRepository jpaRepository;

    public ZollKontrolleRepositoryImpl(ZollKontrolleJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public ZollKontrolle save(ZollKontrolle kontrolle) {
        ZollKontrolleEntity entity = ZollKontrolleEntity.fromDomain(kontrolle);
        ZollKontrolleEntity saved = jpaRepository.save(entity);
        return saved.toDomain();
    }

    @Override
    public Optional<ZollKontrolle> findById(Long id) {
        return jpaRepository.findById(id).map(ZollKontrolleEntity::toDomain);
    }
}
