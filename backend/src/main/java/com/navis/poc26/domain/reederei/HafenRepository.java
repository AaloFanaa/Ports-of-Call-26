package com.navis.poc26.domain.reederei;

import java.util.List;
import java.util.Optional;

public interface HafenRepository {
    List<Hafen> alleHafen();
    Optional<Hafen> findByName(String name);
    Optional<Hafen> findById(Long id);
}
