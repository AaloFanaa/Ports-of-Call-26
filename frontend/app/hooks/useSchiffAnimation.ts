import React from 'react';
import SpielAuftragDto from '../types/websocket/SpielAuftragDto';

export function useSchiffAnimation(auftrag: SpielAuftragDto) {
    const totalTime = auftrag.totalTimeInSeconds ?? 1;
    const animationDuration = `${totalTime}s`;

    const routeId = auftrag.offsetPath?.match(/#([^"'\)]+)/)?.[1];
    
    // Sanitize schiffName for use in IDs
    const sanitizedName = auftrag.schiffName?.replace(/[^a-zA-Z0-9]/g, '') || 'ship';
    // Eindeutiger Key stellt sicher, dass die Animation bei neuen Aufträgen neu startet
    // und dass Masken-IDs zwischen verschiedenen Schiffen nicht kollidieren.
    const animationKey = `${sanitizedName}-${auftrag.schiffNummer}-${routeId}-${totalTime}`;

    // Berechne den initialen Delay basierend auf dem Fortschritt, 
    // um die Animation mit dem Server-Status zu synchronisieren.
    const initialDelay = React.useMemo(() => {
        return -(((auftrag.fortschritt ?? 0) / 100) * totalTime);
    }, []);

    // Berechne einen kleinen visuellen Offset basierend auf der Schiffnummer,
    // damit Schiffe auf der gleichen Route nicht exakt übereinander liegen.
    const xOffset = (((auftrag.schiffNummer ?? 0) % 3) - 1) * 6;
    const yOffset = ((Math.floor((auftrag.schiffNummer ?? 0) / 3) % 3) - 1) * 6;

    const sharedStyle: React.CSSProperties = {
        offsetPath: auftrag.offsetPath,
        offsetRotate: "0deg",
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animationDuration: animationDuration,
        animationDelay: `${initialDelay}s`,
        animationDirection: auftrag.animationDirection,
        animationFillMode: 'forwards',
        willChange: 'offset-distance, opacity',
    };

    return {
        animationKey,
        initialDelay,
        animationDuration,
        routeId,
        sharedStyle,
        xOffset,
        yOffset,
        animationDirection: auftrag.animationDirection ?? 'normal',
        fortschritt: auftrag.fortschritt ?? 0,
        schiffName: auftrag.schiffName,
    };
}
