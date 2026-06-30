package com.navis.schiffsboerse.application.service;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import com.navis.schiffsboerse.domain.SchiffsboerseSession;

@Service
public class SchiffsboerseSessionService {

    private final ConcurrentHashMap<String, SchiffsboerseSession> sessions = new ConcurrentHashMap<>();

    public SchiffsboerseSession registerSession(String sessionId) {
        return sessions.computeIfAbsent(sessionId, key -> new SchiffsboerseSession(sessionId));
    }

    public void unregisterSession(String sessionId) {
        sessions.remove(sessionId);
    }

    public List<SchiffsboerseSession> getActiveSessions() {
        return sessions.values().stream().toList();
    }

    public Optional<SchiffsboerseSession> findSession(String sessionId) {
        return Optional.ofNullable(sessions.get(sessionId));
    }
}