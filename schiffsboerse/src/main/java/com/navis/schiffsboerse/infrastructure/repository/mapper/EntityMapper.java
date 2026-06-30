package com.navis.schiffsboerse.infrastructure.repository.mapper;

import org.springframework.stereotype.Component;

import com.navis.schiffsboerse.domain.Schiff;
import com.navis.schiffsboerse.domain.Schiffsangebot;
import com.navis.schiffsboerse.infrastructure.repository.entity.SchiffEntity;
import com.navis.schiffsboerse.infrastructure.repository.entity.SchiffsangebotEntity;

@Component
public class EntityMapper {

    public SchiffEntity toEntity(Schiff domain) {
        SchiffEntity entity = new SchiffEntity();
        entity.setId(domain.getId());
        entity.setName(domain.getName());
        entity.setPreis(domain.getPreis());
        entity.setGeschwindigkeit(domain.getGeschwindigkeit());
        entity.setKapazitaet(domain.getKapazitaet());
        entity.setTankKapazitaet(domain.getTankKapazitaet());
        return entity;
    }

    public Schiff toDomain(SchiffEntity entity) {
        Schiff domain = new Schiff();
        domain.setId(entity.getId());
        domain.setName(entity.getName());
        domain.setPreis(entity.getPreis());
        domain.setGeschwindigkeit(entity.getGeschwindigkeit());
        domain.setKapazitaet(entity.getKapazitaet());
        domain.setTankKapazitaet(entity.getTankKapazitaet());
        return domain;
    }

    public SchiffsangebotEntity toEntity(Schiffsangebot domain) {
        SchiffsangebotEntity entity = new SchiffsangebotEntity();
        entity.setAngebotNummer(domain.getAngebotNummer());
        entity.setSessionId(domain.getSessionId());
        entity.setSchiff(toEntity(domain.getSchiff()));
        entity.setSchiffsklasse(domain.getSchiffsklasse());
        entity.setAktuellerTag(domain.getAktuellerTag());
        entity.setGueltigBisTag(domain.getGueltigBisTag());
        entity.setErstelltAmTick(domain.getErstelltAmTick());
        entity.setGekauft(domain.isGekauft());
        return entity;
    }

    public Schiffsangebot toDomain(SchiffsangebotEntity entity) {
        Schiffsangebot domain = new Schiffsangebot();
        domain.setAngebotNummer(entity.getAngebotNummer());
        domain.setSessionId(entity.getSessionId());
        Schiff schiff = toDomain(entity.getSchiff());
        schiff.setSchiffsklasse(entity.getSchiffsklasse());
        domain.setSchiff(schiff);
        domain.setSchiffsklasse(entity.getSchiffsklasse());
        domain.setAktuellerTag(entity.getAktuellerTag());
        domain.setGueltigBisTag(entity.getGueltigBisTag());
        domain.setErstelltAmTick(entity.getErstelltAmTick());
        domain.setGekauft(entity.isGekauft());
        return domain;
    }
}