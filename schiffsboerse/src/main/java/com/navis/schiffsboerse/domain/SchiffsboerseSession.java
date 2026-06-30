package com.navis.schiffsboerse.domain;

import java.time.LocalDateTime;

public class SchiffsboerseSession {

    private String sessionId;

    private long lastProcessedTag;

    private long lastProcessedTick;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public SchiffsboerseSession() {
    }

    public SchiffsboerseSession(String sessionId) {
        this.sessionId = sessionId;
        this.lastProcessedTag = -1L;
        this.lastProcessedTick = -1L;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public long getLastProcessedTag() {
        return lastProcessedTag;
    }

    public void setLastProcessedTag(long lastProcessedTag) {
        this.lastProcessedTag = lastProcessedTag;
    }

    public long getLastProcessedTick() {
        return lastProcessedTick;
    }

    public void setLastProcessedTick(long lastProcessedTick) {
        this.lastProcessedTick = lastProcessedTick;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}