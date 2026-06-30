package com.navis.poc26.application;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.navis.poc26.api.client.SchiffsboerseSessionClient;
import com.navis.poc26.application.mapper.DtoMapper;
import com.navis.poc26.domain.reederei.HafenRepository;
import com.navis.poc26.domain.reederei.RoutenRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@Service
public class WeltServiceManager {
    private final Map<String, WeltService> weltServices = new ConcurrentHashMap<>();
    private final SimpMessagingTemplate messagingTemplate;
    private final DtoMapper dtoMapper;
    private final RoutenRepository routenRepository;
    private final HafenRepository hafenRepository;
    private final SchiffsboerseSessionClient schiffsboerseSessionClient;
    private final SchmuggelService schmuggelService;
    private final ReedereiService reedereiService;

    public WeltServiceManager(
            SimpMessagingTemplate messagingTemplate,
            DtoMapper dtoMapper,
            RoutenRepository routenRepository,
            HafenRepository hafenRepository,
            SchiffsboerseSessionClient schiffsboerseSessionClient,
            SchmuggelService schmuggelService,
            ReedereiService reedereiService) {
        this.messagingTemplate = messagingTemplate;
        this.dtoMapper = dtoMapper;
        this.routenRepository = routenRepository;
        this.hafenRepository = hafenRepository;
        this.schiffsboerseSessionClient = schiffsboerseSessionClient;
        this.schmuggelService = schmuggelService;
        this.reedereiService = reedereiService;
    }

    public WeltService createOrGetWeltService(String sessionId) {
        return weltServices.computeIfAbsent(sessionId,
                k -> new WeltService(messagingTemplate, dtoMapper, routenRepository,
                        hafenRepository, schiffsboerseSessionClient, schmuggelService,
                        reedereiService, sessionId));
    }

    public WeltService getWeltService(String sessionId) {
        return weltServices.get(sessionId);
    }

    public void removeWeltService(String sessionId) {
        WeltService service = weltServices.remove(sessionId);
        if (service != null) {
            service.spielStoppen();
        }
    }

    @Scheduled(fixedRateString = "${TICK_RATE_MS}")
    public void tickAllServices() {
        weltServices.values().forEach(WeltService::tick);
    }
}
