package com.navis.poc26.domain.schmuggel;

import java.util.Optional;

public interface ZollKontrolleRepository {
    ZollKontrolle save(ZollKontrolle kontrolle);
    Optional<ZollKontrolle> findById(Long id);
}
