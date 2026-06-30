package com.navis.frachtboerse.domain;

import java.util.List;
import java.util.Optional;

public interface AuftragRepository {
    Auftrag save(Auftrag auftrag);
    Optional<Auftrag> findById(Long id);
    List<Auftrag> findBySessionIdAndReedereiNummer(String sessionId, Long reedereiNummer);
    List<Auftrag> findAll();
    void deleteById(Long id);
}
