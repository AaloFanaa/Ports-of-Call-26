package com.navis.poc26.application.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import com.navis.poc26.api.dtos.SchiffsboerseSchiffKaufDto;
import com.navis.poc26.application.dtos.ReedereiDto;
import com.navis.poc26.application.dtos.RouteDto;
import com.navis.poc26.application.dtos.SchiffDto;
import com.navis.poc26.application.dtos.SpielAuftragDto;
import com.navis.poc26.application.dtos.WeltZustand;
import com.navis.poc26.application.task.SchiffBewegenTask;
import com.navis.poc26.application.task.SpielAuftrag;
import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Route;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.reederei.Schiffsklasse;
import com.navis.poc26.domain.reederei.Schiffsstatus;

import com.navis.poc26.application.dtos.HafenDto;
import com.navis.poc26.domain.reederei.Hafen;

@Component
public class DtoMapper {

    public WeltZustand mapToWeltZustand(Welt welt, List<SpielAuftrag> aktiveAuftraege) {
        List<ReedereiDto> reedereien = welt.getReedereien().values().stream()
                .map(this::mapToReedereiDto)
                .toList();
        List<RouteDto> routeDtos = welt.getRouten().values().stream()
                .map(this::mapToRouteDto)
                .toList();
        List<HafenDto> hafenDtos = welt.getHaefen().values().stream()
                .map(hafen -> mapToHafenDto(hafen, welt.getRouten().values().stream().toList()))
                .toList();
        List<SpielAuftragDto> auftragDtos = aktiveAuftraege.stream()
                .map(auftrag -> this.mapToSpielAuftragDto(auftrag, welt))
                .toList();
        return new WeltZustand(welt.getTickZaehler(), welt.getAktuellerTag(), reedereien, routeDtos, hafenDtos,
                welt.isNeuerTag(), auftragDtos);
    }

    private SpielAuftragDto mapToSpielAuftragDto(SpielAuftrag auftrag, Welt welt) {
        Long schiffNummer = null;
        Long startHafenId = null;
        Long zielHafenId = null;
        RouteDto routeDto = null;
        String offsetPath = null;

        String animationDirection = "normal";

        if (auftrag instanceof SchiffBewegenTask sbt) {
            schiffNummer = sbt.getSchiffNummer();
            startHafenId = sbt.getStartHafenId();
            zielHafenId = sbt.getZielHafenId();

            final Long finalStartHafenId = startHafenId;
            final Long finalZielHafenId = zielHafenId;

            routeDto = welt.getRouten().values().stream()
                    .filter(r -> r.herkunftsHafen().equals(finalStartHafenId) && r.zielHafen().equals(finalZielHafenId))
                    .findFirst()
                    .map(this::mapToRouteDto)
                    .orElse(null);

            if (routeDto != null) {
                offsetPath = baueRoutenId(routeDto);
                animationDirection = routeDto.reverse() ? "reverse" : "normal";
            }
        }

        return new SpielAuftragDto(
                auftrag.getTyp(),
                auftrag.getFortschritt(),
                auftrag.getSchiffName(),
                auftrag.getTotalTimeInSeconds(),
                schiffNummer,
                startHafenId,
                zielHafenId,
                auftrag.getSchiffTypeId(),
                routeDto,
                offsetPath,
                animationDirection);
    }

    private String baueRoutenId(RouteDto route) {
        if (route.reverse()) {
            String cleanId = route.svgId().replace("#", "");
            String[] parts = cleanId.split("-");
            StringBuilder reversed = new StringBuilder();
            for (int i = parts.length - 1; i >= 0; i--) {
                reversed.append(parts[i]);
                if (i > 0) {
                    reversed.append("-");
                }
            }
            return "url(\"#" + reversed.toString() + "\")";
        }
        return "url(\"#" + route.svgId() + "\")";
    }

    private HafenDto mapToHafenDto(Hafen hafen, List<Route> routen) {
        List<Long> zielHaefen = routen.stream()
                .filter(route -> route.herkunftsHafen().equals(hafen.getNummer()))
                .map(Route::zielHafen)
                .toList();
        return new HafenDto(hafen.getNummer(), hafen.getName(), hafen.getTreibstoffPreisProProzent(), hafen.getSvgId(),
                zielHaefen);
    }

    private RouteDto mapToRouteDto(Route route) {
        return new RouteDto(
                route.nummer(),
                route.herkunftsHafen(),
                route.zielHafen(),
                route.distanz(),
                route.svgId(),
                route.reverse());
    }

    private ReedereiDto mapToReedereiDto(Reederei reederei) {
        List<SchiffDto> schiffe = reederei.getSchiffe().values().stream()
                .map(this::mapToSchiffDto)
                .toList();

        return new ReedereiDto(
                reederei.getNummer(),
                reederei.getName(),
                reederei.getInhaberName(),
                schiffe,
                reederei.getTaler(),
                reederei.getHeimatHafen(),
                Reederei.VERKAUFSFAKTOR,
                reederei.isBankrott());
    }

    private SchiffDto mapToSchiffDto(Schiff schiff) {

        RouteDto routeDto = (schiff.getRoute() == null) ? null : mapToRouteDto(schiff.getRoute());

        return new SchiffDto(
                schiff.getNummer(),
                schiff.getName(),
                schiff.getPreis(),
                schiff.getKapazitaet(),
                schiff.getTankKapazitaet(),
                schiff.getTankFuellung(),
                schiff.getSchiffTypeId(),
                schiff.getSchiffsklasse(),
                schiff.getSchiffsstatus(),
                schiff.getHafen(),
                routeDto,
                schiff.getWeg(),
                schiff.getVerbrauch(),
                schiff.getGeschwindigkeit(),
                (int) schiff.getZustand(),
                schiff.getZustandBeschreibung(),
                (int) schiff.getZustandMax(),
                (int) schiff.getZustandMin());
    }

    public Schiff mapToSchiff(SchiffsboerseSchiffKaufDto schiffDto) {
        Schiffsklasse schiffsklasse = Schiffsklasse.valueOf(schiffDto.schiffsklasse());
        Schiff schiff = new Schiff(
                schiffDto.nummer(),
                schiffDto.schiffName(),
                schiffDto.preis(),
                schiffDto.kapazitaet(),
                schiffDto.tankKapazitaet(),
                schiffDto.tankKapazitaet(),
                schiffsklasse,
                Schiffsstatus.IM_HAFEN,
                1L,
                1,
                schiffDto.geschwindigkeit(),
                100.0);
        return schiff;
    }

}
