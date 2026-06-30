package com.navis.frachtboerse.domain;

import java.util.List;
import java.util.Optional;

public interface AuftragSlotRepository {
    AuftragSlot save(AuftragSlot slot);
    Optional<AuftragSlot> findById(Long id);
    Optional<AuftragSlot> findBySessionIdAndReedereiNummerAndSchwierigkeit(
            String sessionId, Long reedereiNummer, Schwierigkeit schwierigkeit);
    List<AuftragSlot> findBySessionIdAndReedereiNummer(String sessionId, Long reedereiNummer);
    List<AuftragSlot> findAll();
    void deleteById(Long id);
}
