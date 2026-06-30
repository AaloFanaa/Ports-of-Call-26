package com.navis.schiffsboerse.infrastructure.api;

import java.util.List;

import org.springframework.stereotype.Component;

import com.navis.schiffsboerse.domain.Schiff;
import com.navis.schiffsboerse.domain.Schiffsangebot;
import com.navis.schiffsboerse.domain.SchiffsboerseSession;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffDto;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffsangebotDto;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffsboerseSessionDto;

@Component
public class DtoMapper {

    public SchiffDto toDto(Schiff schiff) {
        return new SchiffDto(
                schiff.getId(),
                schiff.getName(),
                schiff.getPreis(),
                schiff.getGeschwindigkeit(),
                schiff.getKapazitaet(),
                schiff.getTankKapazitaet(),
                schiff.getSchiffsklasse() == null ? null : schiff.getSchiffsklasse().name());
    }

    public SchiffsangebotDto toDto(Schiffsangebot angebot) {
        return new SchiffsangebotDto(
                angebot.getAngebotNummer(),
                angebot.getSessionId(),
                toDto(angebot.getSchiff()),
                angebot.getSchiff() != null && angebot.getSchiff().getSchiffsklasse() != null
                        ? angebot.getSchiff().getSchiffsklasse().name()
                        : angebot.getSchiffsklasse().name(),
                angebot.getAktuellerTag(),
                angebot.getErstelltAmTick(),
                angebot.isGekauft());
    }

    public List<SchiffsangebotDto> toDtoList(List<Schiffsangebot> angebote) {
        return angebote.stream().map(this::toDto).toList();
    }

    public SchiffsboerseSessionDto toDto(SchiffsboerseSession session) {
        return new SchiffsboerseSessionDto(
                session.getSessionId(),
                session.getLastProcessedTag(),
                session.getLastProcessedTick(),
                session.getCreatedAt(),
                session.getUpdatedAt());
    }

    public List<SchiffsboerseSessionDto> toSessionDtoList(List<SchiffsboerseSession> sessions) {
        return sessions.stream().map(this::toDto).toList();
    }
}