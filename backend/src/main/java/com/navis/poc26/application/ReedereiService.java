package com.navis.poc26.application;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReedereiService {
    private static final Logger log = LoggerFactory.getLogger(ReedereiService.class);

    private final SimpMessagingTemplate messagingTemplate;
    private final SchmuggelAuftragRepository schmuggelAuftragRepository;

    /**
     * Prüft ob eine Reederei bankrott ist (taler <= 0) und führt Bankrott-Prozess durch.
     *
     * @param sessionId Session-ID
     * @param reederei Die zu prüfende Reederei
     */
    public void pruefeBankrott(String sessionId, Reederei reederei) {
        if (reederei.getTaler() <= 0 && !reederei.isBankrott()) {
            log.warn("Reederei {} ist BANKROTT — Schiffe entfernt (Finaler Stand: {} Taler)",
                reederei.getNummer(), reederei.getTaler());

            // Markiere Reederei als bankrott
            reederei.setBankrott(true);

            // Entferne alle Schiffe dieser Reederei
            List<Long> schiffNummern = new ArrayList<>(reederei.getSchiffe().keySet());
            for (Long schiffNummer : schiffNummern) {
                reederei.getSchiffe().remove(schiffNummer);
            }
            log.info("Alle {} Schiffe von Reederei {} wurden entfernt", schiffNummern.size(), reederei.getNummer());

            // Alle aktiven Schmuggel-Aufträge der Reederei auf ABGEFANGEN setzen
            List<SchmuggelAuftrag> aktiveAuftraege = schmuggelAuftragRepository
                .findBySessionIdAndReedereiNummerAndStatus(
                    sessionId,
                    reederei.getNummer().intValue(),
                    SchmuggelStatus.ANGENOMMEN
                );

            for (SchmuggelAuftrag auftrag : aktiveAuftraege) {
                auftrag.abfangen();
                schmuggelAuftragRepository.save(auftrag);
            }
            log.info("{} aktive Schmuggel-Aufträge von Reederei {} auf ABGEFANGEN gesetzt",
                aktiveAuftraege.size(), reederei.getNummer());

            // WebSocket-Event senden
            sendeBankrottEvent(sessionId, reederei.getNummer().intValue(), reederei.getTaler());
        }
    }

    /**
     * Prüft ob Reederei bankrott ist und wirft IllegalStateException wenn ja.
     * Verwendung in Controllers vor jeder Reederei-Aktion.
     */
    public void pruefeUndBlockiereBankrotteReederei(Reederei reederei) {
        if (reederei.isBankrott()) {
            throw new IllegalStateException("Reederei ist bankrott und kann keine Aktionen mehr durchführen");
        }
    }

    /**
     * Zentrale Methode zum Abziehen von Talern MIT automatischer Bankrott-Prüfung.
     * WICHTIG: Verwende diese Methode statt reederei.talerAbziehen() direkt aufzurufen!
     *
     * @param sessionId Session-ID für Bankrott-Event
     * @param reederei Die Reederei von der Taler abgezogen werden
     * @param betrag Der abzuziehende Betrag
     */
    public void talerAbziehenUndPruefeBankrott(String sessionId, Reederei reederei, int betrag) {
        reederei.talerAbziehen(betrag);
        pruefeBankrott(sessionId, reederei);
    }

    /**
     * Zentrale Methode zum Gutschreiben von Talern.
     * Keine Bankrott-Prüfung nötig, da Gutschrift nie zu Bankrott führt.
     *
     * @param reederei Die Reederei der Taler gutgeschrieben werden
     * @param betrag Der gutzuschreibende Betrag
     */
    public void talerGutschreiben(Reederei reederei, int betrag) {
        reederei.talerGutschreiben(betrag);
    }

    private void sendeBankrottEvent(String sessionId, int reedereiNummer, int finalerTalerStand) {
        String topic = "/spiel/reederei/bankrott/" + sessionId;
        BankrottEvent event = new BankrottEvent(reedereiNummer, finalerTalerStand);
        messagingTemplate.convertAndSend(topic, event);
        log.info("Bankrott-Event gesendet: Topic={}, ReedereiNummer={}, Taler={}",
            topic, reedereiNummer, finalerTalerStand);
    }

    // Event DTO
    public record BankrottEvent(int reedereiNummer, int finalerTalerStand) {}
}
