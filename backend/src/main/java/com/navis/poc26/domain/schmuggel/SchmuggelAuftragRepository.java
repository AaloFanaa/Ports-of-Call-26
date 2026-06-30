package com.navis.poc26.domain.schmuggel;

import java.util.List;
import java.util.Optional;

public interface SchmuggelAuftragRepository {
    SchmuggelAuftrag save(SchmuggelAuftrag auftrag);
    Optional<SchmuggelAuftrag> findById(Long id);
    List<SchmuggelAuftrag> findBySessionIdAndReedereiNummer(String sessionId, int reedereiNummer);
    List<SchmuggelAuftrag> findBySessionIdAndReedereiNummerAndStatus(String sessionId, int reedereiNummer, SchmuggelStatus status);
    List<SchmuggelAuftrag> findBySessionIdAndStatus(String sessionId, SchmuggelStatus status);
    void delete(SchmuggelAuftrag auftrag);
    void deleteAll(List<SchmuggelAuftrag> auftraege);
}
