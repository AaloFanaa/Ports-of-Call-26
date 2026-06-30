package com.navis.poc26.domain.lobby;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public class LobbySpieler {
    private Long reedereiNummer;
    private String reedereiName;
    private String inhaberName;
    private boolean isReady;

    public void setReady(boolean ready) {
        this.isReady = ready;
    }
}
