package com.navis.poc26.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.navis.poc26.api.dtos.SchmuggelAuftragAnnehmenRequest;
import com.navis.poc26.api.dtos.SchmuggelAuftragAblehnenRequest;
import com.navis.poc26.application.LobbyService;
import com.navis.poc26.application.SchmuggelService;
import com.navis.poc26.application.WeltService;
import com.navis.poc26.domain.Welt;
import com.navis.poc26.domain.reederei.Reederei;
import com.navis.poc26.domain.reederei.Schiff;
import com.navis.poc26.domain.reederei.Schiffsklasse;
import com.navis.poc26.domain.reederei.Schiffsstatus;
import com.navis.poc26.domain.schmuggel.RisikoStufe;
import com.navis.poc26.domain.schmuggel.SchmuggelAuftrag;
import com.navis.poc26.domain.schmuggel.SchmuggelStatus;

@WebMvcTest(SchmuggelController.class)
class SchmuggelControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private SchmuggelService schmuggelService;

    @MockBean
    private LobbyService lobbyService;

    @MockBean
    private WeltService weltService;

    private Welt welt;
    private String sessionId = "test-session";

    @BeforeEach
    void setUp() {
        welt = new Welt();
        Reederei reederei = new Reederei(1L, "Test Reederei", "Test Inhaber", 100000, 1L);
        Schiff schiff = new Schiff(1L, "Test Schiff", 50000, 1000, 100, 100,
            Schiffsklasse.MITTELKLASSE, Schiffsstatus.IM_HAFEN, 1L, 10, 50, 100.0);
        reederei.getSchiffe().put(1L, schiff);
        welt.getReedereien().put(1L, reederei);

        when(lobbyService.getWeltService(sessionId)).thenReturn(weltService);
        when(weltService.getWelt()).thenReturn(welt);
    }

    @Test
    void testAuftragAnnehmen_Erfolgreich() throws Exception {
        // Arrange
        SchmuggelAuftragAnnehmenRequest request = new SchmuggelAuftragAnnehmenRequest(
            sessionId, 1, 1L, 1L
        );

        doNothing().when(schmuggelService).auftragAnnehmen(
            eq(sessionId), eq(1), eq(1L), eq(1L), any(Welt.class)
        );

        // Act & Assert
        mockMvc.perform(post("/api/schmuggel/auftrag/annehmen")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(content().string("Schmuggel-Auftrag erfolgreich angenommen"));

        verify(schmuggelService, times(1)).auftragAnnehmen(
            eq(sessionId), eq(1), eq(1L), eq(1L), any(Welt.class)
        );
    }

    @Test
    void testAuftragAnnehmen_Fehler() throws Exception {
        // Arrange
        SchmuggelAuftragAnnehmenRequest request = new SchmuggelAuftragAnnehmenRequest(
            sessionId, 1, 1L, 1L
        );

        doThrow(new IllegalArgumentException("Schiff nicht gefunden"))
            .when(schmuggelService).auftragAnnehmen(
                eq(sessionId), eq(1), eq(1L), eq(1L), any(Welt.class)
            );

        // Act & Assert
        mockMvc.perform(post("/api/schmuggel/auftrag/annehmen")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest())
            .andExpect(content().string("Schiff nicht gefunden"));
    }

    @Test
    void testAuftragAblehnen_Erfolgreich() throws Exception {
        // Arrange
        SchmuggelAuftragAblehnenRequest request = new SchmuggelAuftragAblehnenRequest(
            sessionId, 1, 1L
        );

        doNothing().when(schmuggelService).auftragAblehnen(sessionId, 1, 1L);

        // Act & Assert
        mockMvc.perform(post("/api/schmuggel/auftrag/ablehnen")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(content().string("Schmuggel-Angebote erfolgreich abgelehnt"));

        verify(schmuggelService, times(1)).auftragAblehnen(sessionId, 1, 1L);
    }

    @Test
    void testGetAktiveAuftraege_Erfolgreich() throws Exception {
        // Arrange
        List<SchmuggelAuftrag> auftraege = new ArrayList<>();
        auftraege.add(SchmuggelAuftrag.builder()
            .id(1L)
            .sessionId(sessionId)
            .reedereiNummer(1)
            .schiffNummer(1L)
            .vonHafenId(1)
            .zielHafenId(2)
            .warenMengeKg(10)
            .risikoStufe(RisikoStufe.MITTEL)
            .belohnung(10000)
            .erstellungsTag(0)
            .annahmeTag(0L)
            .frist(50L)
            .status(SchmuggelStatus.ANGENOMMEN)
            .build());

        when(schmuggelService.getAktiveAuftraege(sessionId, 1)).thenReturn(auftraege);

        // Act & Assert
        mockMvc.perform(get("/api/schmuggel/aktive/{sessionId}/{reedereiNummer}",
                sessionId, 1))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(1))
            .andExpect(jsonPath("$[0].reedereiNummer").value(1))
            .andExpect(jsonPath("$[0].belohnung").value(10000))
            .andExpect(jsonPath("$[0].status").value("ANGENOMMEN"));

        verify(schmuggelService, times(1)).getAktiveAuftraege(sessionId, 1);
    }
}
