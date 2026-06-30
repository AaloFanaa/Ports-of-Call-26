package com.navis.poc26.domain.reederei;

import java.util.List;

public interface RoutenRepository {
    List<Route> alleRouten();

    List<Route> routenFuerHafen(Long hafenId);
}
