package com.navis.schiffsboerse.application.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.navis.schiffsboerse.domain.Schiff;
import com.navis.schiffsboerse.domain.Schiffsangebot;
import com.navis.schiffsboerse.domain.Schiffsklasse;
import com.navis.schiffsboerse.infrastructure.repository.SchiffsangebotRepository;
import net.datafaker.Faker;

@Service
public class SchiffsangebotService {

    private static final Logger log = LoggerFactory.getLogger(SchiffsangebotService.class);

    private final SchiffsangebotRepository schiffsangebotRepository;
    private final SchiffsboerseSessionService sessionService;
    private final int angeboteProTag;
    private final int angeboteGueltigFuerTage;
    private final Random random = new Random();
    private final Faker faker = new Faker(Locale.of("de", "DE"));

    public SchiffsangebotService(SchiffsangebotRepository schiffsangebotRepository,
            SchiffsboerseSessionService sessionService,
            @Value("${schiffsboerse.angebote.pro-tag:4}") int angeboteProTag,
            @Value("${schiffsboerse.angebote.gueltig-fuer-tage:4}") int angeboteGueltigFuerTage) {
        this.schiffsangebotRepository = schiffsangebotRepository;
        this.sessionService = sessionService;
        this.angeboteProTag = angeboteProTag;
        this.angeboteGueltigFuerTage = angeboteGueltigFuerTage;
    }

    @Transactional
    public void verarbeiteNeuenTag(String sessionId, long aktuellerTag, long tickZaehler) {
        log.info("Neue Tagesmeldung fuer session {} empfangen: tag={}, tick={}", sessionId, aktuellerTag,
                tickZaehler);

        List<Schiffsangebot> angebote = erstelleTaeglicheAngebote(sessionId, aktuellerTag, tickZaehler);
        log.info("Session {}: {} neue angebote fuer tag {} erstellt", sessionId, angebote.size(), aktuellerTag);
    }

    @Transactional
    public List<Schiffsangebot> erstelleTaeglicheAngebote(String sessionId, long aktuellerTag, long tickZaehler) {

        // Check ob schon Angebote für den Tag erstellt wurden
        if (schiffsangebotRepository.existsBySessionIdAndAktuellerTag(sessionId, aktuellerTag)) {
            List<Schiffsangebot> vorhandeneAngebote = schiffsangebotRepository
                    .findBySessionIdAndAktuellerTagOrderByErstelltAmAsc(sessionId, aktuellerTag);
            log.info("Session {}: {} vorhandene angebote fuer tag {} werden wiederverwendet", sessionId,
                    vorhandeneAngebote.size(), aktuellerTag);
            return filterAktiveAngebote(vorhandeneAngebote, aktuellerTag);
        }

        List<Schiffsangebot> neueAngebote = new ArrayList<>();
        List<Schiffsklasse> klassen = Arrays.asList(Schiffsklasse.values());
        long gueltigBisTag = aktuellerTag + angeboteGueltigFuerTage - 1L;

        for (int i = 0; i < angeboteProTag; i++) {
            Schiffsklasse klasse = klassen.get(random.nextInt(klassen.size()));
            Schiff schiff = erstelleSchiffFuerKlasse(klasse);
            Schiffsangebot angebot = new Schiffsangebot(sessionId, schiff, klasse, aktuellerTag, tickZaehler);
            angebot.setGueltigBisTag(gueltigBisTag);
            Schiffsangebot gespeichertesAngebot = schiffsangebotRepository.save(angebot);
            neueAngebote.add(gespeichertesAngebot);
        }

        return neueAngebote;
    }

    private Schiff erstelleSchiffFuerKlasse(Schiffsklasse klasse) {
        String name = randomSchiffName();
        System.out.println("Random name für Schiff: " + name);
        return klasse.create(name, random);
    }

    @Transactional
    public List<Schiffsangebot> alleAngeboteFuerSession(String sessionId) {
        return sessionService.findSession(sessionId)
                .map(session -> filterAktiveAngebote(
                        schiffsangebotRepository.findBySessionIdOrderByErstelltAmDesc(sessionId),
                        session.getLastProcessedTag()))
                .orElse(List.of());
    }

    @Transactional
    public List<Schiffsangebot> alleAngeboteFuerSessionUndTag(String sessionId, long aktuellerTag) {
        return sessionService.findSession(sessionId)
                .map(session -> filterAktiveAngebote(
                        schiffsangebotRepository.findBySessionIdAndAktuellerTagOrderByErstelltAmAsc(sessionId,
                                aktuellerTag),
                        session.getLastProcessedTag()))
                .orElse(List.of());
    }

    @Transactional
    public List<Schiffsangebot> verfuegbareAngeboteFuerSessionUndTag(String sessionId, long aktuellerTag) {
        List<Schiffsangebot> angebote = alleAngeboteFuerSession(sessionId);
        return filterAktiveAngebote(angebote, aktuellerTag);
    }

    @Transactional
    public List<Schiffsangebot> alleAngebote() {
        return sessionService.getActiveSessions().stream()
                .flatMap(session -> filterAktiveAngebote(
                        schiffsangebotRepository.findBySessionIdOrderByErstelltAmDesc(session.getSessionId()),
                        session.getLastProcessedTag()).stream())
                .toList();
    }

    private List<Schiffsangebot> filterAktiveAngebote(List<Schiffsangebot> angebote, long aktuellerTag) {
        return angebote.stream()
                .filter(angebot -> angebot.getGueltigBisTag() >= aktuellerTag)
                .toList();
    }

    // Namen Helper-Funktion
    private final List<String> adjektive = List.of(
            "Schnelle", "Mutige", "Wilde", "Stolze", "Flotte",
            "Flinke", "Starke", "Schöne", "Edle",
            "Anmutige", "Tapfere", "Treue", "Prächtige", "Erhabene");

    private final List<String> namen = List.of(
            "Elisabeth", "Anna", "Sarah", "Lydia", "Mirjam", "Ruth",
            "Antonia", "Isabella", "Judith", "Martha", "Gabriele", "Diana");

    public String randomSchiffName() {
        String randomAdjektiv = adjektive.get(faker.random().nextInt(adjektive.size()));
        String randomName = namen.get(faker.random().nextInt(namen.size()));
        return randomAdjektiv + " " + randomName;
    }
}
