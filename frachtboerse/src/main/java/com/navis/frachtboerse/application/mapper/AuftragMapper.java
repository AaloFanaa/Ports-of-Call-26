package com.navis.frachtboerse.application.mapper;

import com.navis.frachtboerse.application.dtos.AuftragDto;
import com.navis.frachtboerse.application.dtos.AuftragSlotDto;
import com.navis.frachtboerse.application.dtos.BenoetigtesGutDto;
import com.navis.frachtboerse.domain.Auftrag;
import com.navis.frachtboerse.domain.AuftragSlot;
import com.navis.frachtboerse.domain.BenoetigtesGut;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class AuftragMapper {

    public AuftragDto mapToDto(Auftrag auftrag, int aktualisierungen, boolean kannAktualisieren, boolean mussAnnehmen) {
        List<BenoetigtesGutDto> gueterDtos = new ArrayList<>();
        for (BenoetigtesGut gut : auftrag.getBenoetigteGueter()) {
            gueterDtos.add(new BenoetigtesGutDto(gut.getGutName(), gut.getMenge()));
        }

        return new AuftragDto(
                auftrag.getId(),
                auftrag.getBeschreibung(),
                auftrag.getZielHafenId(),
                auftrag.getZielHafenName(),
                gueterDtos,
                auftrag.getSchwierigkeit(),
                auftrag.getStatus(),
                auftrag.getBelohnung(),
                auftrag.getStrafe(),
                auftrag.getGesamtGewicht(),
                aktualisierungen,
                kannAktualisieren,
                mussAnnehmen
        );
    }

    public AuftragSlotDto mapToSlotDto(AuftragSlot slot, Auftrag auftrag) {
        AuftragDto auftragDto = null;
        if (auftrag != null) {
            auftragDto = mapToDto(auftrag, slot.getAktualisierungen(), slot.kannAktualisieren(), slot.mussAuftragAnnehmen());
        }

        return new AuftragSlotDto(
                slot.getId(),
                slot.getSessionId(),
                slot.getReedereiNummer(),
                slot.getSchwierigkeit(),
                slot.getAktualisierungen(),
                slot.getAktuellerAuftragId(),
                auftragDto
        );
    }
}
