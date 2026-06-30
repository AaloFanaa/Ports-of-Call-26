package com.navis.poc26.application;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Hafen;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.reederei.Schiffsklasse;
import com.navis.poc26.domain.reederei.Schiffsstatus;
import com.navis.poc26.domain.schmuggel.RisikoStufe;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftragRepository;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;

@ExtendWith(MockitoExtension.class)
class SchmuggelServiceTest {

    @Mock
    private SchmuggelAuftragRepository schmuggelAuftragRepository;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private SchmuggelService schmuggelService;

    private Welt welt;
    private Reederei reederei;
    private Schiff schiff;

    @BeforeEach
    void setUp() {
        welt = new Welt();
        welt.getHaefen().put(1L, new Hafen(1L, "Hamburg", 10));
        welt.getHaefen().put(2L, new Hafen(2L, "New York", 12));
        welt.getHaefen().put(3L, new Hafen(3L, "Shanghai", 8));

        reederei = new Reederei(1L, "Test Reederei", "Test Inhaber", 100000, 1L);
        schiff = new Schiff(1L, "Test Schiff", 50000, 1000, 100, 100,
            Schiffsklasse.MITTELKLASSE, Schiffsstatus.IM_HAFEN, 1L, 10, 50, 100.0);

        reederei.getSchiffe().put(1L, schiff);
        welt.getReedereien().put(1L, reederei);
    }

    @Test
    void testAuftragAnnehmen_Erfolgreich() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;
        Long auftragId = 1L;

        SchmuggelAuftrag auftrag = SchmuggelAuftrag.builder()
            .id(auftragId)
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .vonHafenId(1)
            .zielHafenId(2)
            .warenMengeKg(10)
            .risikoStufe(RisikoStufe.MITTEL)
            .belohnung(10000)
            .erstellungsTag(0)
            .status(SchmuggelStatus.ANGEBOTEN)
            .build();

        when(schmuggelAuftragRepository.findById(auftragId)).thenReturn(Optional.of(auftrag));
        when(schmuggelAuftragRepository.findBySessionIdAndReedereiNummerAndStatus(
            sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN))
            .thenReturn(new ArrayList<>());
        when(schmuggelAuftragRepository.findBySessionIdAndReedereiNummerAndStatus(
            sessionId, reedereiNummer, SchmuggelStatus.ANGEBOTEN))
            .thenReturn(new ArrayList<>());

        // Act
        schmuggelService.auftragAnnehmen(sessionId, reedereiNummer, schiffNummer, auftragId, welt);

        // Assert
        assertEquals(SchmuggelStatus.ANGENOMMEN, auftrag.getStatus());
        assertEquals(schiffNummer, auftrag.getSchiffNummer());
        assertEquals(0L, auftrag.getAnnahmeTag());
        assertEquals(50L, auftrag.getFrist());
        assertNotNull(schiff.getVersteckSlot());
        verify(schmuggelAuftragRepository, times(1)).save(auftrag);
    }

    @Test
    void testAuftragAnnehmen_SchiffHatBereitsAuftrag() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;
        Long auftragId = 1L;

        SchmuggelAuftrag existierenderAuftrag = SchmuggelAuftrag.builder()
            .id(2L)
            .status(SchmuggelStatus.ANGENOMMEN)
            .build();
        schiff.setVersteckSlot(existierenderAuftrag);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> {
            schmuggelService.auftragAnnehmen(sessionId, reedereiNummer, schiffNummer, auftragId, welt);
        });
    }

    @Test
    void testAuftragAnnehmen_MaximalAnzahlErreicht() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;
        Long auftragId = 1L;

        List<SchmuggelAuftrag> aktiveAuftraege = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            aktiveAuftraege.add(SchmuggelAuftrag.builder()
                .id((long) i)
                .status(SchmuggelStatus.ANGENOMMEN)
                .build());
        }

        when(schmuggelAuftragRepository.findBySessionIdAndReedereiNummerAndStatus(
            sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN))
            .thenReturn(aktiveAuftraege);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> {
            schmuggelService.auftragAnnehmen(sessionId, reedereiNummer, schiffNummer, auftragId, welt);
        });
    }

    @Test
    void testPruefeFristen_AuftragAbgelaufen() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;

        SchmuggelAuftrag auftrag = SchmuggelAuftrag.builder()
            .id(1L)
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .schiffNummer(schiffNummer)
            .belohnung(10000)
            .annahmeTag(0L)
            .frist(10L)
            .status(SchmuggelStatus.ANGENOMMEN)
            .build();

        schiff.setVersteckSlot(auftrag);

        List<SchmuggelAuftrag> angenommeneAuftraege = new ArrayList<>();
        angenommeneAuftraege.add(auftrag);

        when(schmuggelAuftragRepository.findBySessionIdAndStatus(sessionId, SchmuggelStatus.ANGENOMMEN))
            .thenReturn(angenommeneAuftraege);

        // Setze aktuellen Tag auf 20 (nach Frist)
        for (int i = 0; i < 20 * 24; i++) {
            welt.tick();
        }

        // Act
        schmuggelService.pruefeFristen(sessionId, welt);

        // Assert
        assertEquals(SchmuggelStatus.ABGELAUFEN, auftrag.getStatus());
        assertNull(schiff.getVersteckSlot());
        assertTrue(reederei.getTaler() < 100000); // Strafe abgezogen
        verify(schmuggelAuftragRepository, times(1)).save(auftrag);
        verify(messagingTemplate, times(1)).convertAndSend(anyString(), any(Object.class));
    }

    @Test
    void testAuftragLiefern_Erfolgreich() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;

        SchmuggelAuftrag auftrag = SchmuggelAuftrag.builder()
            .id(1L)
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .schiffNummer(schiffNummer)
            .zielHafenId(2)
            .belohnung(10000)
            .status(SchmuggelStatus.ANGENOMMEN)
            .build();

        schiff.setVersteckSlot(auftrag);
        schiff.setHafen(2L); // Schiff ist im Zielhafen

        int talerVorher = reederei.getTaler();

        // Act
        schmuggelService.auftragLiefern(sessionId, reedereiNummer, schiffNummer, welt);

        // Assert
        assertEquals(SchmuggelStatus.GELIEFERT, auftrag.getStatus());
        assertNull(schiff.getVersteckSlot());
        assertEquals(talerVorher + 10000, reederei.getTaler());
        verify(schmuggelAuftragRepository, times(1)).save(auftrag);
    }

    @Test
    void testAuftragLiefern_FalscherHafen() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;
        Long schiffNummer = 1L;

        SchmuggelAuftrag auftrag = SchmuggelAuftrag.builder()
            .id(1L)
            .sessionId(sessionId)
            .reedereiNummer(reedereiNummer)
            .schiffNummer(schiffNummer)
            .zielHafenId(2)
            .belohnung(10000)
            .status(SchmuggelStatus.ANGENOMMEN)
            .build();

        schiff.setVersteckSlot(auftrag);
        schiff.setHafen(1L); // Schiff ist NICHT im Zielhafen

        int talerVorher = reederei.getTaler();

        // Act
        schmuggelService.auftragLiefern(sessionId, reedereiNummer, schiffNummer, welt);

        // Assert
        assertEquals(SchmuggelStatus.ANGENOMMEN, auftrag.getStatus()); // Status unverändert
        assertNotNull(schiff.getVersteckSlot()); // Versteck noch gefüllt
        assertEquals(talerVorher, reederei.getTaler()); // Keine Belohnung
        verify(schmuggelAuftragRepository, never()).save(any());
    }

    @Test
    void testGetAktiveAuftraege() {
        // Arrange
        String sessionId = "test-session";
        int reedereiNummer = 1;

        List<SchmuggelAuftrag> aktiveAuftraege = new ArrayList<>();
        aktiveAuftraege.add(SchmuggelAuftrag.builder().id(1L).status(SchmuggelStatus.ANGENOMMEN).build());
        aktiveAuftraege.add(SchmuggelAuftrag.builder().id(2L).status(SchmuggelStatus.ANGENOMMEN).build());

        when(schmuggelAuftragRepository.findBySessionIdAndReedereiNummerAndStatus(
            sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN))
            .thenReturn(aktiveAuftraege);

        // Act
        List<SchmuggelAuftrag> result = schmuggelService.getAktiveAuftraege(sessionId, reedereiNummer);

        // Assert
        assertEquals(2, result.size());
        verify(schmuggelAuftragRepository, times(1)).findBySessionIdAndReedereiNummerAndStatus(
            sessionId, reedereiNummer, SchmuggelStatus.ANGENOMMEN);
    }
}
