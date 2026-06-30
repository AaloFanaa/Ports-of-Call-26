package com.navis.schiffsboerse.infrastructure.api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.navis.schiffsboerse.application.service.SchiffsangebotService;
import com.navis.schiffsboerse.infrastructure.api.dtos.SchiffsangebotDto;

import java.util.List;

@RestController
@RequestMapping("/api/schiffsangebote")
public class SchiffsangebotController {

    private final SchiffsangebotService schiffsangebotService;
    private final DtoMapper infrastructureMapper;

    public SchiffsangebotController(SchiffsangebotService schiffsangebotService,
            DtoMapper infrastructureMapper) {
        this.schiffsangebotService = schiffsangebotService;
        this.infrastructureMapper = infrastructureMapper;
    }

    @GetMapping
    public ResponseEntity<List<SchiffsangebotDto>> getAllAngebote() {
        return ResponseEntity
                .ok(infrastructureMapper.toDtoList(schiffsangebotService.alleAngebote()));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<List<SchiffsangebotDto>> getAngeboteBySession(@PathVariable String sessionId) {
        return ResponseEntity
                .ok(infrastructureMapper
                        .toDtoList(schiffsangebotService.alleAngeboteFuerSession(sessionId)));
    }

    @GetMapping("/session/{sessionId}/{aktuellerTag}")
    public ResponseEntity<List<SchiffsangebotDto>> getAngeboteBySessionAndTag(@PathVariable String sessionId,
            @PathVariable long aktuellerTag) {
        return ResponseEntity.ok(
                infrastructureMapper.toDtoList(
                        schiffsangebotService.verfuegbareAngeboteFuerSessionUndTag(sessionId, aktuellerTag)));
    }
}
