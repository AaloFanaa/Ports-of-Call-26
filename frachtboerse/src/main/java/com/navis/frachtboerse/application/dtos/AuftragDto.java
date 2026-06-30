package com.navis.frachtboerse.application.dtos;

import com.navis.frachtboerse.domain.AuftragStatus;
import com.navis.frachtboerse.domain.Schwierigkeit;

import java.util.List;

public record AuftragDto(
        Long id,
        String beschreibung,
        Long zielHafenId,
        String zielHafenName,
        List<BenoetigtesGutDto> benoetigteGueter,
        Schwierigkeit schwierigkeit,
        AuftragStatus status,
        int belohnung,
        int strafe,
        int gesamtGewicht,
        int aktualisierungen,      // Wie oft wurde dieser Slot aktualisiert
        boolean kannAktualisieren, // true wenn < 3 Aktualisierungen
        boolean mussAnnehmen       // true wenn 3 Aktualisierungen erreicht
) {}
