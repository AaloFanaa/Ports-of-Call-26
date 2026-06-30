package com.navis.frachtboerse.api;

import com.navis.frachtboerse.api.dtos.AuftragAbbrechenRequest;
import com.navis.frachtboerse.api.dtos.AuftragAbschliessenRequest;
import com.navis.frachtboerse.api.dtos.AuftragAktualisierenRequest;
import com.navis.frachtboerse.api.dtos.AuftragAnnehmenRequest;
import com.navis.frachtboerse.application.FrachtboerseService;
import com.navis.frachtboerse.application.dtos.FrachtboerseZustandDto;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/frachtboerse")
@RequiredArgsConstructor
public class FrachtboerseController {
    private static final Logger log = LoggerFactory.getLogger(FrachtboerseController.class);
    private final FrachtboerseService frachtboerseService;

    
     // holt alle slots für einen spieler
    
    @GetMapping("/{sessionId}/{reedereiNummer}")
    public ResponseEntity<FrachtboerseZustandDto> getFrachtboerseZustand(
            @PathVariable String sessionId,
            @PathVariable Long reedereiNummer) {
        try {
            FrachtboerseZustandDto zustand = frachtboerseService.getFrachtboerseZustand(sessionId, reedereiNummer);
            return ResponseEntity.ok(zustand);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    //aktualisiert einen Slot mit neuem Auftrag
    
    @PostMapping("/aktualisieren")
    public ResponseEntity<String> slotAktualisieren(@RequestBody AuftragAktualisierenRequest request) {
        try {
            log.info("Slot aktualisieren: sessionId={}, reedereiNummer={}, schwierigkeit={}, heimatHafen={}",
                    request.sessionId(), request.reedereiNummer(), request.schwierigkeit(), request.heimatHafen());
            frachtboerseService.slotAktualisieren(
                    request.sessionId(),
                    request.reedereiNummer(),
                    request.schwierigkeit(),
                    request.heimatHafen()
            );
            log.info("Slot erfolgreich aktualisiert");
            return ResponseEntity.ok("Slot erfolgreich aktualisiert");
        } catch (IllegalStateException e) {
            log.error("Fehler beim Aktualisieren (IllegalState): {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            log.error("Fehler beim Aktualisieren: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Fehler beim Aktualisieren: " + e.getMessage());
        }
    }

   //nimmt einen auftrag an
    
    @PostMapping("/annehmen")
    public ResponseEntity<String> auftragAnnehmen(@RequestBody AuftragAnnehmenRequest request) {
        try {
            frachtboerseService.auftragAnnehmen(
                    request.sessionId(),
                    request.reedereiNummer(),
                    request.auftragId()
            );
            return ResponseEntity.ok("Auftrag erfolgreich angenommen");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Fehler beim Annehmen");
        }
    }

   //schließt einen auftrag ab
    
    @PostMapping("/abschliessen")
    public ResponseEntity<String> auftragAbschliessen(@RequestBody AuftragAbschliessenRequest request) {
        try {
            frachtboerseService.auftragAbschliessen(
                    request.sessionId(),
                    request.reedereiNummer(),
                    request.auftragId(),
                    request.schiffNummer()
            );
            return ResponseEntity.ok("Auftrag erfolgreich abgeschlossen");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Fehler beim Abschließen");
        }
    }

   //bricht einen auftrag ab
    
    @PostMapping("/abbrechen")
    public ResponseEntity<String> auftragAbbrechen(@RequestBody AuftragAbbrechenRequest request) {
        try {
            frachtboerseService.auftragAbbrechen(
                    request.sessionId(),
                    request.reedereiNummer(),
                    request.auftragId()
            );
            return ResponseEntity.ok("Auftrag abgebrochen");
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Fehler beim Abbrechen");
        }
    }
}
