package com.navis.frachtboerse.application;

import com.navis.frachtboerse.application.dtos.*;
import com.navis.frachtboerse.application.mapper.AuftragMapper;
import com.navis.frachtboerse.domain.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class FrachtboerseService {
    private final AuftragRepository auftragRepository;
    private final AuftragSlotRepository auftragSlotRepository;
    private final AuftragMapper auftragMapper;
    private final HauptbackendClient hauptbackendClient;
    private final Random random = new Random();

    // Güter pro Hafen (hafenId -> Liste von Gütern)
    private static final Map<Long, List<String>> HAFEN_GUETER = new HashMap<>();

    static {
        HAFEN_GUETER.put(1L, Arrays.asList("Holz", "Stahl"));
        HAFEN_GUETER.put(2L, Arrays.asList("Elektronik", "Medikamente"));
        HAFEN_GUETER.put(3L, Arrays.asList("Maschinen", "Chemikalien"));
        HAFEN_GUETER.put(4L, Arrays.asList("Lebensmittel", "Rohöl"));
        HAFEN_GUETER.put(5L, Arrays.asList("Kohle", "Textilien"));
        HAFEN_GUETER.put(6L, Arrays.asList("Diamanten", "Getreide"));
        HAFEN_GUETER.put(7L, Arrays.asList("Wolle", "Maschinen"));
        HAFEN_GUETER.put(8L, Arrays.asList("Fleisch", "Chemikalien"));
    }

    private static final Map<Long, String> HAFEN_NAMEN = new HashMap<>();

    static {
        HAFEN_NAMEN.put(1L, "Hamburg");
        HAFEN_NAMEN.put(2L, "New York");
        HAFEN_NAMEN.put(3L, "Shanghai");
        HAFEN_NAMEN.put(4L, "Dakar");
        HAFEN_NAMEN.put(5L, "San Francisco");
        HAFEN_NAMEN.put(6L, "Kapstadt");
        HAFEN_NAMEN.put(7L, "Sydney");
        HAFEN_NAMEN.put(8L, "Buenos Aires");
    }

    
    public FrachtboerseZustandDto getFrachtboerseZustand(String sessionId, Long reedereiNummer) {
        // Erstelle Slots falls noch nicht vorhanden
        erstelleSlotsWennNoetig(sessionId, reedereiNummer);

        // Hole alle Slots
        List<AuftragSlot> slots = auftragSlotRepository.findBySessionIdAndReedereiNummer(sessionId, reedereiNummer);

        // Mappe Slots zu DTOs
        List<AuftragSlotDto> slotDtos = new ArrayList<>();
        for (AuftragSlot slot : slots) {
            Auftrag auftrag = null;
            if (slot.getAktuellerAuftragId() != null) {
                Optional<Auftrag> auftragOptional = auftragRepository.findById(slot.getAktuellerAuftragId());
                if (auftragOptional.isPresent()) {
                    auftrag = auftragOptional.get();
                }
            }
            slotDtos.add(auftragMapper.mapToSlotDto(slot, auftrag));
        }

        return new FrachtboerseZustandDto(sessionId, reedereiNummer, slotDtos);
    }
    
    
    public void slotAktualisieren(String sessionId, Long reedereiNummer, Schwierigkeit schwierigkeit, Long heimatHafen) {
        // Hole Slot
        Optional<AuftragSlot> slotOptional = auftragSlotRepository
                .findBySessionIdAndReedereiNummerAndSchwierigkeit(sessionId, reedereiNummer, schwierigkeit);

        if (slotOptional.isEmpty()) {
            throw new IllegalStateException("Slot nicht gefunden");
        }

        AuftragSlot slot = slotOptional.get();

        if (!slot.kannAktualisieren()) {
            throw new IllegalStateException("Slot kann nicht mehr aktualisiert werden");
        }

        // Prüfe ob aktueller Auftrag bereits angenommen wurde
        if (slot.getAktuellerAuftragId() != null) {
            Optional<Auftrag> aktuellerAuftrag = auftragRepository.findById(slot.getAktuellerAuftragId());
            if (aktuellerAuftrag.isPresent() && aktuellerAuftrag.get().getStatus() != AuftragStatus.VERFUEGBAR) {
                throw new IllegalStateException("Auftrag wurde bereits angenommen und kann nicht mehr aktualisiert werden");
            }
        }

        // Hole heimatHafen aus WeltZustand falls nicht übergeben
        Long verwendeterHeimatHafen = heimatHafen;
        if (verwendeterHeimatHafen == null) {
            WeltZustandDto weltZustand = hauptbackendClient.getWeltZustand(sessionId);
            verwendeterHeimatHafen = findeHeimathafen(weltZustand, reedereiNummer);
        }

        // Generiere neuen Auftrag
        long aktuellerTick = System.currentTimeMillis() / 500;
        Auftrag neuerAuftrag = generiereAuftrag(sessionId, schwierigkeit, aktuellerTick, verwendeterHeimatHafen);
        neuerAuftrag = auftragRepository.save(neuerAuftrag);

        // Aktualisiere Slot
        slot.aktualisieren();
        slot.auftragZuweisen(neuerAuftrag.getId());
        auftragSlotRepository.save(slot);
    }
    
    public void auftragAnnehmen(String sessionId, Long reedereiNummer, Long auftragId) {
        // Prüfe ob Spieler bereits einen angenommenen Auftrag hat
        List<Auftrag> alleAuftraege = auftragRepository.findBySessionIdAndReedereiNummer(sessionId, reedereiNummer);
        for (Auftrag a : alleAuftraege) {
            if (a.getStatus() == AuftragStatus.ANGENOMMEN) {
                throw new IllegalStateException("Du hast bereits einen aktiven Auftrag! Schließe diesen zuerst ab oder brich ihn ab.");
            }
        }

        // Hole Auftrag
        Optional<Auftrag> auftragOptional = auftragRepository.findById(auftragId);
        if (auftragOptional.isEmpty()) {
            throw new IllegalStateException("Auftrag nicht gefunden");
        }

        Auftrag auftrag = auftragOptional.get();

        // Nimm Auftrag an (Schiffskapazität wird beim Abschließen geprüft)
        auftrag.annehmen(reedereiNummer);
        auftragRepository.save(auftrag);
    }

    
    public void auftragAbschliessen(String sessionId, Long reedereiNummer, Long auftragId, Long schiffNummer) {
        // Hole Auftrag
        Optional<Auftrag> auftragOptional = auftragRepository.findById(auftragId);
        if (auftragOptional.isEmpty()) {
            throw new IllegalStateException("Auftrag nicht gefunden");
        }

        Auftrag auftrag = auftragOptional.get();

        // Schließe Auftrag ab (Schiffsposition wird nicht geprüft - vereinfacht für MVP)
        auftrag.abschliessen();
        auftragRepository.save(auftrag);

        // Zahle Belohnung
        hauptbackendClient.talerGutschreiben(sessionId, reedereiNummer, auftrag.getBelohnung());

        // Setze Slot zurück
        resetteSlotFuerAuftrag(sessionId, reedereiNummer, auftrag.getSchwierigkeit());
    }
    
    public void auftragAbbrechen(String sessionId, Long reedereiNummer, Long auftragId) {
        // Hole Auftrag
        Optional<Auftrag> auftragOptional = auftragRepository.findById(auftragId);
        if (auftragOptional.isEmpty()) {
            throw new IllegalStateException("Auftrag nicht gefunden");
        }

        Auftrag auftrag = auftragOptional.get();

        // Breche Auftrag ab
        auftrag.abbrechen();
        auftragRepository.save(auftrag);

        // Ziehe Strafe ab
        hauptbackendClient.talerAbziehen(sessionId, reedereiNummer, auftrag.getStrafe());

        // Setze Slot zurück
        resetteSlotFuerAuftrag(sessionId, reedereiNummer, auftrag.getSchwierigkeit());
    }

    private void erstelleSlotsWennNoetig(String sessionId, Long reedereiNummer) {
        for (Schwierigkeit schwierigkeit : Schwierigkeit.values()) {
            Optional<AuftragSlot> slotOptional = auftragSlotRepository
                    .findBySessionIdAndReedereiNummerAndSchwierigkeit(sessionId, reedereiNummer, schwierigkeit);

            if (slotOptional.isEmpty()) {
                AuftragSlot neuerSlot = new AuftragSlot();
                neuerSlot.setSessionId(sessionId);
                neuerSlot.setReedereiNummer(reedereiNummer);
                neuerSlot.setSchwierigkeit(schwierigkeit);
                neuerSlot.setAktualisierungen(0);
                neuerSlot.setAktuellerAuftragId(null);
                auftragSlotRepository.save(neuerSlot);
            }
        }
    }

    private Auftrag generiereAuftrag(String sessionId, Schwierigkeit schwierigkeit, long aktuellerTick, Long heimatHafen) {
        Auftrag auftrag = new Auftrag();
        auftrag.setSessionId(sessionId);
        auftrag.setSchwierigkeit(schwierigkeit);
        auftrag.setStatus(AuftragStatus.VERFUEGBAR);
        auftrag.setErstelltInTick(aktuellerTick);

        // Zufälliger Zielhafen (außer Heimathafen)
        List<Long> moeglicheHaefen = new ArrayList<>(HAFEN_GUETER.keySet());
        moeglicheHaefen.remove(heimatHafen);
        Long zielHafenId = moeglicheHaefen.get(random.nextInt(moeglicheHaefen.size()));
        auftrag.setZielHafenId(zielHafenId);
        auftrag.setZielHafenName(HAFEN_NAMEN.get(zielHafenId));

        // Schwierigkeitsparameter
        int minGewicht, maxGewicht, minBelohnung, maxBelohnung, strafe, ablaufTicks;
        switch (schwierigkeit) {
            case LEICHT:
                minGewicht = 10;
                maxGewicht = 30;
                minBelohnung = 5000;
                maxBelohnung = 15000;
                strafe = 2000;
                ablaufTicks = 200;
                break;
            case MITTEL:
                minGewicht = 31;
                maxGewicht = 70;
                minBelohnung = 15000;
                maxBelohnung = 40000;
                strafe = 8000;
                ablaufTicks = 150;
                break;
            case SCHWER:
                minGewicht = 71;
                maxGewicht = 150;
                minBelohnung = 40000;
                maxBelohnung = 100000;
                strafe = 20000;
                ablaufTicks = 100;
                break;
            default:
                throw new IllegalStateException("Unbekannte Schwierigkeit");
        }

        auftrag.setBelohnung(minBelohnung + random.nextInt(maxBelohnung - minBelohnung + 1));
        auftrag.setStrafe(strafe);
        auftrag.setAblaufInTick(aktuellerTick + ablaufTicks);

        // Generiere Güter
        List<String> verfuegbareGueter = HAFEN_GUETER.get(zielHafenId);
        List<BenoetigtesGut> benoetigteGueter = new ArrayList<>();

        int verbleibendesGewicht = minGewicht + random.nextInt(maxGewicht - minGewicht + 1);
        int anzahlGueter = 1 + random.nextInt(Math.min(2, verfuegbareGueter.size()));

        for (int i = 0; i < anzahlGueter; i++) {
            String gutName = verfuegbareGueter.get(random.nextInt(verfuegbareGueter.size()));
            int menge;

            if (i == anzahlGueter - 1) {
                // Letztes Gut bekommt Rest
                menge = verbleibendesGewicht;
            } else {
                // Verteile Gewicht
                menge = 1 + random.nextInt(verbleibendesGewicht - (anzahlGueter - i - 1));
                verbleibendesGewicht -= menge;
            }

            benoetigteGueter.add(new BenoetigtesGut(gutName, menge));
        }

        auftrag.setBenoetigteGueter(benoetigteGueter);
        auftrag.berechneGesamtGewicht();

        // Generiere Beschreibung
        StringBuilder beschreibung = new StringBuilder("Der " + auftrag.getZielHafenName() + "er Hafen ersucht ");
        for (int i = 0; i < benoetigteGueter.size(); i++) {
            BenoetigtesGut gut = benoetigteGueter.get(i);
            beschreibung.append(gut.getMenge()).append("t ").append(gut.getGutName());
            if (i < benoetigteGueter.size() - 1) {
                beschreibung.append(" und ");
            }
        }
        auftrag.setBeschreibung(beschreibung.toString());

        return auftrag;
    }

    private Long findeHeimathafen(WeltZustandDto weltZustand, Long reedereiNummer) {
        for (ReedereiDto reederei : weltZustand.reedereien()) {
            if (reederei.nummer().equals(reedereiNummer)) {
                return reederei.heimatHafen();
            }
        }
        throw new IllegalStateException("Reederei nicht gefunden");
    }

    private ReedereiDto findeReederei(WeltZustandDto weltZustand, Long reedereiNummer) {
        for (ReedereiDto reederei : weltZustand.reedereien()) {
            if (reederei.nummer().equals(reedereiNummer)) {
                return reederei;
            }
        }
        throw new IllegalStateException("Reederei nicht gefunden");
    }

    private void resetteSlotFuerAuftrag(String sessionId, Long reedereiNummer, Schwierigkeit schwierigkeit) {
        Optional<AuftragSlot> slotOptional = auftragSlotRepository
                .findBySessionIdAndReedereiNummerAndSchwierigkeit(sessionId, reedereiNummer, schwierigkeit);

        if (slotOptional.isPresent()) {
            AuftragSlot slot = slotOptional.get();
            slot.zuruecksetzen();
            auftragSlotRepository.save(slot);
        }
    }
}
