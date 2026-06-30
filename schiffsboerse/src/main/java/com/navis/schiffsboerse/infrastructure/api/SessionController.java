package com.navis.schiffsboerse.infrastructure.api;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.navis.schiffsboerse.application.service.SchiffsboerseSessionService;
import com.navis.schiffsboerse.application.service.SchiffsangebotService;
import com.navis.schiffsboerse.infrastructure.api.dtos.NeuerTagRequestDto;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffsboerseSessionDto;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SchiffsboerseSessionService sessionService;
    private final SchiffsangebotService schiffsangebotService;
    private final DtoMapper infrastructureMapper;

    public SessionController(SchiffsboerseSessionService sessionService,
            SchiffsangebotService schiffsangebotService,
            DtoMapper infrastructureMapper) {
        this.sessionService = sessionService;
        this.schiffsangebotService = schiffsangebotService;
        this.infrastructureMapper = infrastructureMapper;
    }

    @PostMapping("/{sessionId}")
    public ResponseEntity<SchiffsboerseSessionDto> registerSession(@PathVariable String sessionId) {
        var session = sessionService.registerSession(sessionId);
        return ResponseEntity.ok(infrastructureMapper.toDto(session));
    }

    @PostMapping("/{sessionId}/neuer-tag")
    public ResponseEntity<Void> handleNeuerTag(@PathVariable String sessionId,
            @RequestBody NeuerTagRequestDto request) {
        schiffsangebotService.verarbeiteNeuenTag(sessionId, request.aktuellerTag(), request.tickZaehler());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> unregisterSession(@PathVariable String sessionId) {
        sessionService.unregisterSession(sessionId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<SchiffsboerseSessionDto>> getActiveSessions() {
        return ResponseEntity.ok(infrastructureMapper.toSessionDtoList(sessionService.getActiveSessions()));
    }
}