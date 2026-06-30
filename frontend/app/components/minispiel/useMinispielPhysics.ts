import { useCallback, useEffect, useRef, useState } from 'react';

export interface MinispielSchiff {
  x: number;
  y: number;
  winkel: number;
  geschwindigkeit: number;
  maxGeschwindigkeit: number;
  beschleunigung: number;
  drehgeschwindigkeit: number;
  reibung: number;
}

export const CANVAS_BREITE = 1000;
export const CANVAS_HOEHE = 900;

export type MinispielModus = 'einfahren' | 'ausfahren';

interface UseMinispielPhysicsProps {
  modus: MinispielModus;
  startX: number;
  startY: number;
  startWinkel: number;
  kollisionPruefen: (x: number, y: number) => boolean;
  erfolgPruefen: (x: number, y: number, geschwindigkeit: number) => boolean;
}

export function useMinispielPhysics({
  modus,
  startX,
  startY,
  startWinkel,
  kollisionPruefen,
  erfolgPruefen,
}: UseMinispielPhysicsProps) {
  const schiffRef = useRef<MinispielSchiff>({
    x: startX,
    y: startY,
    winkel: startWinkel,
    geschwindigkeit: 0,
    maxGeschwindigkeit: 3,
    beschleunigung: 0.1,
    drehgeschwindigkeit: 2,
    reibung: 0.95,
  });

  const [neueKollision, setNeueKollision] = useState(false);
  const [erfolgreich, setErfolgreich] = useState(false);
  const tastaturRef = useRef<{ [key: string]: boolean }>({});
  const hatteKollisionRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        tastaturRef.current[key] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        tastaturRef.current[key] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
    };
  }, []);

  const updatePhysik = useCallback(() => {
    const s = schiffRef.current;

    // Alte Position für Kollisionserkennung
    const altX = s.x;
    const altY = s.y;

    // Steuerung (WASD)
    if (tastaturRef.current['w']) {
      s.geschwindigkeit = Math.min(
        s.geschwindigkeit + s.beschleunigung,
        s.maxGeschwindigkeit
      );
    }
    if (tastaturRef.current['s']) {
      s.geschwindigkeit = Math.max(
        s.geschwindigkeit - s.beschleunigung,
        -s.maxGeschwindigkeit / 2
      );
    }
    if (tastaturRef.current['a']) {
      s.winkel -= s.drehgeschwindigkeit;
    }
    if (tastaturRef.current['d']) {
      s.winkel += s.drehgeschwindigkeit;
    }

    // Bewegung berechnen
    const winkelInRad = (s.winkel * Math.PI) / 180;
    s.x += Math.sin(winkelInRad) * s.geschwindigkeit;
    s.y -= Math.cos(winkelInRad) * s.geschwindigkeit;
    s.geschwindigkeit *= s.reibung;

    // Hat sich bewegt?
    const hatSichBewegt = Math.abs(s.x - altX) > 0.01 || Math.abs(s.y - altY) > 0.01;

    // Kollisionsprüfung mit externem Callback
    const istKollision = kollisionPruefen(s.x, s.y);

    if (istKollision) {
      // Nur Schaden bei NEUER Kollision mit Bewegung
      if (hatSichBewegt && !hatteKollisionRef.current) {
        setNeueKollision(true);
        hatteKollisionRef.current = true;
      }
      // Position zurücksetzen UND Schiff zurückstoßen
      s.x = altX;
      s.y = altY;
      s.geschwindigkeit *= -0.5; // Zurückstoßen damit es nicht feststeckt
    } else {
      hatteKollisionRef.current = false;
    }

    // Erfolgsprüfung mit externem Callback
    if (erfolgPruefen(s.x, s.y, s.geschwindigkeit)) {
      setErfolgreich(true);
    }
  }, [kollisionPruefen, erfolgPruefen]);

  return {
    schiffRef,
    neueKollision,
    setNeueKollision,
    erfolgreich,
    updatePhysik,
  };
}
