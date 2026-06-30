package com.navis.frachtboerse.infrastructure.repositoryImplementierung;

import com.navis.frachtboerse.domain.AuftragSlot;
import com.navis.frachtboerse.domain.AuftragSlotRepository;
import com.navis.frachtboerse.domain.Schwierigkeit;
import com.navis.frachtboerse.infrastructure.entities.AuftragSlotEntity;
import com.navis.frachtboerse.infrastructure.jpaRepository.AuftragSlotJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class AuftragSlotRepositoryImplementierung implements AuftragSlotRepository {
    private final AuftragSlotJpaRepository auftragSlotJpaRepository;

    @Override
    public AuftragSlot save(AuftragSlot slot) {
        AuftragSlotEntity entity = AuftragSlotEntity.fromDomain(slot);
        AuftragSlotEntity saved = auftragSlotJpaRepository.save(entity);
        return saved.toDomain();
    }

    @Override
    public Optional<AuftragSlot> findById(Long id) {
        Optional<AuftragSlotEntity> entityOptional = auftragSlotJpaRepository.findById(id);
        if (entityOptional.isPresent()) {
            return Optional.of(entityOptional.get().toDomain());
        }
        return Optional.empty();
    }

    @Override
    public Optional<AuftragSlot> findBySessionIdAndReedereiNummerAndSchwierigkeit(
            String sessionId, Long reedereiNummer, Schwierigkeit schwierigkeit) {
        Optional<AuftragSlotEntity> entityOptional = auftragSlotJpaRepository
                .findBySessionIdAndReedereiNummerAndSchwierigkeit(sessionId, reedereiNummer, schwierigkeit);
        if (entityOptional.isPresent()) {
            return Optional.of(entityOptional.get().toDomain());
        }
        return Optional.empty();
    }

    @Override
    public List<AuftragSlot> findBySessionIdAndReedereiNummer(String sessionId, Long reedereiNummer) {
        List<AuftragSlotEntity> entities = auftragSlotJpaRepository
                .findBySessionIdAndReedereiNummer(sessionId, reedereiNummer);
        List<AuftragSlot> slots = new ArrayList<>();
        for (AuftragSlotEntity entity : entities) {
            slots.add(entity.toDomain());
        }
        return slots;
    }

    @Override
    public List<AuftragSlot> findAll() {
        List<AuftragSlotEntity> entities = auftragSlotJpaRepository.findAll();
        List<AuftragSlot> slots = new ArrayList<>();
        for (AuftragSlotEntity entity : entities) {
            slots.add(entity.toDomain());
        }
        return slots;
    }

    @Override
    public void deleteById(Long id) {
        auftragSlotJpaRepository.deleteById(id);
    }
}
