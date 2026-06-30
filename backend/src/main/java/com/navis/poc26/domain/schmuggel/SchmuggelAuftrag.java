package com.navis.poc26.domain.schmuggel;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Builder
public class SchmuggelAuftrag {
    private Long id;

    private String sessionId;

    private int reedereiNummer;

    @Setter
    private Long schiffNummer;

    private int vonHafenId;

    private int zielHafenId;

    @Builder.Default
    private int warenMengeKg = 10;

    private RisikoStufe risikoStufe;

    private long belohnung;

    private long erstellungsTag;

    @Setter
    private Long annahmeTag;

    @Setter
    private Long frist;

    @Setter
    private SchmuggelStatus status;

    /**
     * Nimmt den Auftrag an und setzt die relevanten Felder.
     *
     * @param schiffNummer Die Nummer des Schiffs, das den Auftrag annimmt
     * @param aktuellerTag Der aktuelle Spieltag
     */
    public void annehmen(Long schiffNummer, long aktuellerTag) {
        if (this.status != SchmuggelStatus.ANGEBOTEN) {
            throw new IllegalStateException("Nur angebotene Aufträge können angenommen werden.");
        }
        this.schiffNummer = schiffNummer;
        this.annahmeTag = aktuellerTag;
        this.frist = aktuellerTag + 50;
        this.status = SchmuggelStatus.ANGENOMMEN;
    }

    /**
     * Lehnt den Auftrag ab.
     */
    public void ablehnen() {
        if (this.status != SchmuggelStatus.ANGEBOTEN) {
            throw new IllegalStateException("Nur angebotene Aufträge können abgelehnt werden.");
        }
        this.status = SchmuggelStatus.ABGELEHNT;
    }

    /**
     * Markiert den Auftrag als geliefert.
     */
    public void liefern() {
        if (this.status != SchmuggelStatus.ANGENOMMEN) {
            throw new IllegalStateException("Nur angenommene Aufträge können geliefert werden.");
        }
        this.status = SchmuggelStatus.GELIEFERT;
    }

    /**
     * Markiert den Auftrag als abgelaufen.
     */
    public void ablaufen() {
        if (this.status != SchmuggelStatus.ANGENOMMEN) {
            throw new IllegalStateException("Nur angenommene Aufträge können ablaufen.");
        }
        this.status = SchmuggelStatus.ABGELAUFEN;
    }

    /**
     * Markiert den Auftrag als vom Zoll abgefangen.
     */
    public void abfangen() {
        if (this.status != SchmuggelStatus.ANGENOMMEN) {
            throw new IllegalStateException("Nur angenommene Aufträge können abgefangen werden.");
        }
        this.status = SchmuggelStatus.ABGEFANGEN;
    }

    /**
     * Prüft, ob der Auftrag abgelaufen ist.
     *
     * @param aktuellerTag Der aktuelle Spieltag
     * @return true, wenn die Frist überschritten ist
     */
    public boolean istAbgelaufen(long aktuellerTag) {
        return this.status == SchmuggelStatus.ANGENOMMEN
            && this.frist != null
            && aktuellerTag > this.frist;
    }
}
