package com.navis.frachtboerse.infrastructure.repositoryImplementierung;

import com.navis.frachtboerse.domain.Auftrag;
import com.navis.frachtboerse.domain.AuftragRepository;
import com.navis.frachtboerse.infrastructure.entities.AuftragEntity;
import com.navis.frachtboerse.infrastructure.jpaRepository.AuftragJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class AuftragRepositoryImplementierung implements AuftragRepository {
    private final AuftragJpaRepository auftragJpaRepository;

    @Override
    public Auftrag save(Auftrag auftrag) {
        AuftragEntity entity = AuftragEntity.fromDomain(auftrag);
        AuftragEntity saved = auftragJpaRepository.save(entity);
        return saved.toDomain();
    }

    @Override
    public Optional<Auftrag> findById(Long id) {
        Optional<AuftragEntity> entityOptional = auftragJpaRepository.findById(id);
        if (entityOptional.isPresent()) {
            return Optional.of(entityOptional.get().toDomain());
        }
        return Optional.empty();
    }

    @Override
    public List<Auftrag> findBySessionIdAndReedereiNummer(String sessionId, Long reedereiNummer) {
        List<AuftragEntity> entities = auftragJpaRepository.findBySessionIdAndAngenommenVonReederei(sessionId, reedereiNummer);
        List<Auftrag> auftraege = new ArrayList<>();
        for (AuftragEntity entity : entities) {
            auftraege.add(entity.toDomain());
        }
        return auftraege;
    }

    @Override
    public List<Auftrag> findAll() {
        List<AuftragEntity> entities = auftragJpaRepository.findAll();
        List<Auftrag> auftraege = new ArrayList<>();
        for (AuftragEntity entity : entities) {
            auftraege.add(entity.toDomain());
        }
        return auftraege;
    }

    @Override
    public void deleteById(Long id) {
        auftragJpaRepository.deleteById(id);
    }
}
