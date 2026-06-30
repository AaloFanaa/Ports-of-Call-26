export interface LabyrinthZelle {
  x: number;
  y: number;
  oben: boolean;
  unten: boolean;
  links: boolean;
  rechts: boolean;
  besucht: boolean;
}

export interface Schwierigkeit {
  spalten: number;
  reihen: number;
}

export function waehleSchwierigkeit(): Schwierigkeit {
  const zufall = Math.random();
  if (zufall < 0.4) return { spalten: 5, reihen: 6 };  // Leicht
  if (zufall < 0.8) return { spalten: 7, reihen: 8 };  // Mittel
  return { spalten: 9, reihen: 10 };                    // Schwer
}

export interface LabyrinthMitAusgang {
  grid: LabyrinthZelle[][];
  ausgangSpalte: number; // Welche Spalte hat den Ausgang unten
}

export function generiereLabyrinth(spalten: number, reihen: number): LabyrinthMitAusgang {
  const grid: LabyrinthZelle[][] = [];

  // Initialisiere Grid
  for (let r = 0; r < reihen; r++) {
    grid[r] = [];
    for (let s = 0; s < spalten; s++) {
      grid[r][s] = {
        x: s,
        y: r,
        oben: true,
        unten: true,
        links: true,
        rechts: true,
        besucht: false
      };
    }
  }

  // Recursive Backtracking
  function besuche(r: number, s: number) {
    grid[r][s].besucht = true;

    const richtungen = [
      { dr: -1, ds: 0, von: 'oben', zu: 'unten' },
      { dr: 1, ds: 0, von: 'unten', zu: 'oben' },
      { dr: 0, ds: -1, von: 'links', zu: 'rechts' },
      { dr: 0, ds: 1, von: 'rechts', zu: 'links' },
    ].sort(() => Math.random() - 0.5);

    for (const { dr, ds, von, zu } of richtungen) {
      const nr = r + dr;
      const ns = s + ds;
      if (nr >= 0 && nr < reihen && ns >= 0 && ns < spalten && !grid[nr][ns].besucht) {
        (grid[r][s] as any)[von] = false;
        (grid[nr][ns] as any)[zu] = false;
        besuche(nr, ns);
      }
    }
  }

  // Starte von Mitte oben (wo Parkbox ist)
  const startSpalte = Math.floor(spalten / 2);
  besuche(0, startSpalte);

  // Parkbox-Zelle: Schließe oben/links/rechts, öffne unten
  grid[0][startSpalte].oben = true;   // Wand oben (Außenrand)
  grid[0][startSpalte].links = true;  // Wand links schließen
  grid[0][startSpalte].rechts = true; // Wand rechts schließen
  grid[0][startSpalte].unten = false; // Unten OFFEN

  // Wichtig: Auch die Zelle UNTER der Parkbox muss oben offen sein!
  if (reihen > 1) {
    grid[1][startSpalte].oben = false; // Obere Wand der Zelle darunter entfernen
  }

  // Erstelle Ausgang unten - wähle eine zufällige Spalte in der unteren Reihe
  const ausgangSpalte = Math.floor(Math.random() * spalten);
  grid[reihen - 1][ausgangSpalte].unten = false; // Öffne untere Wand

  return { grid, ausgangSpalte };
}

export interface Parkbox {
  x: number;
  y: number;
  breite: number;
  hoehe: number;
}

export function berechneParkbox(
  spalten: number,
  zellenBreite: number,
  zellenHoehe: number,
  offsetX: number,
  offsetY: number,
  wandDicke: number
): Parkbox {
  // Parkbox soll genau zwischen den Wänden passen (eine Zelle breit minus Wände)
  const mitteSpalte = Math.floor(spalten / 2);
  return {
    x: offsetX + mitteSpalte * zellenBreite + wandDicke,
    y: offsetY + wandDicke,
    breite: zellenBreite - wandDicke * 2,
    hoehe: zellenHoehe - wandDicke,
  };
}

export function pruefeLabyrinthKollision(
  schiffX: number,
  schiffY: number,
  grid: LabyrinthZelle[][],
  zellenBreite: number,
  zellenHoehe: number,
  offsetX: number,
  offsetY: number
): boolean {
  const zelleX = Math.floor((schiffX - offsetX) / zellenBreite);
  const zelleY = Math.floor((schiffY - offsetY) / zellenHoehe);

  // Außerhalb des Labyrinths (aber NICHT unten - da ist der Ausgang)
  if (zelleX < 0 || zelleX >= grid[0].length || zelleY < 0) {
    return true;
  }

  // Wenn unterhalb des Labyrinths - kein Kollision (Ausgang erreicht)
  if (zelleY >= grid.length) {
    return false;
  }

  const zelle = grid[zelleY][zelleX];
  const lokalX = (schiffX - offsetX) % zellenBreite;
  const lokalY = (schiffY - offsetY) % zellenHoehe;
  const rand = 10;

  if (zelle.oben && lokalY < rand) return true;
  if (zelle.unten && lokalY > zellenHoehe - rand) return true;
  if (zelle.links && lokalX < rand) return true;
  if (zelle.rechts && lokalX > zellenBreite - rand) return true;

  return false;
}

export function pruefeGeparkt(
  schiffX: number,
  schiffY: number,
  geschwindigkeit: number,
  parkbox: Parkbox
): boolean {
  return (
    schiffX >= parkbox.x &&
    schiffX <= parkbox.x + parkbox.breite &&
    schiffY >= parkbox.y &&
    schiffY <= parkbox.y + parkbox.hoehe &&
    Math.abs(geschwindigkeit) < 1.0
  );
}

export function pruefeAusgefahren(
  schiffY: number,
  offsetY: number,
  reihen: number,
  zellenHoehe: number
): boolean {
  return schiffY > offsetY + reihen * zellenHoehe;
}
