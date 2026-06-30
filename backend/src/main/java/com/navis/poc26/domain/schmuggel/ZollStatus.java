package com.navis.poc26.domain.schmuggel;

public enum ZollStatus {
    DURCHGEWUNKEN,  // Kein Zoll oder nichts gefunden - Lieferung erfolgt
    ERWISCHT,       // Zoll hat Ware gefunden, wartet auf Spieler-Entscheidung
    BESTOCHEN,      // Spieler hat erfolgreich bestochen
    ABGEFANGEN      // Strafe gezahlt, Aufträge verloren
}
