> 🌐 [English](../../en/widgets/chart-widget.md) | **Deutsch**

# Diagramm Widget

Zeigt den Verlauf eines oder mehrerer Datenpunkte als Linien, Flächen oder Balken. Es liest den Verlauf direkt aus deinem History-Adapter (**history**, **sql** oder **influxdb**); ein Preset oder iframe ist nicht nötig.

---

## Widget hinzufügen

1. Ziehe **Diagramm** aus der Widget-Liste **inventwo design** auf deine View.
2. Stelle in der Gruppe **Daten** die **Anzahl Serien** ein.
3. Wähle für jede Serie einen **Datenpunkt**. Er muss von einem History-Adapter aufgezeichnet werden.

Solange kein Datenpunkt gewählt ist, zeigt der Editor Beispiellinien, damit du zuerst das Aussehen einstellen kannst.

---

## Daten

| Einstellung | Beschreibung |
|---|---|
| **Zeitraum** | Die letzte 1 Stunde bis 1 Jahr bzw. eine eigene Stundenzahl, oder ein Kalenderzeitraum: **Heute** (seit 0 Uhr), **Gestern**, **Diese Woche** (seit Montag), **Letzte Woche**, **Dieser Monat**, **Letzter Monat**, **Dieses Jahr** |
| **History-Instanz** | Leer: die Instanz, die den Datenpunkt aufzeichnet, sonst die Standard-History-Instanz |
| **Aggregation** | Wie die Werte je Intervall zusammengefasst werden. **Min/Max** erhält Spitzen, **Keine** zeigt die Rohwerte (höchstens 10.000) |
| **Intervalle** | Anzahl Intervalle im Zeitraum (Balken: höchstens 48) |
| **Neue Werte anhängen** | Linien folgen neuen Werten sofort |
| **Neu laden alle** | Liest den Verlauf neu, `0` schaltet das ab |

## Serien

Jede Serie hat eigene Einstellungen:

| Einstellung | Beschreibung |
|---|---|
| **Datenpunkt**, **Name**, **Einheit** | Name und Einheit kommen aus dem Objekt, wenn leer |
| **Farbe** | Leer: die erste Serie nutzt die Akzentfarbe des Themes, weitere Serien davon abgeleitete Farben. Verläufe (`linear-gradient(...)`) sind auch möglich |
| **Typ** | Linie, glatte Linie, Stufe oder Balken. An/Aus-Datenpunkte werden immer als Stufe gezeichnet |
| **Linienstärke** | Dicke der Linie |
| **Farbverlauf** | Fläche unter der Linie bzw. Balken, die nach unten ausblenden; Stärke einstellbar |
| **Y-Achse** | Automatisch: die erste Einheit links, weitere Einheiten rechts |

## Bedienung im Widget

| Einstellung | Beschreibung |
|---|---|
| **Zeitraum-Buttons** | Den Zeitraum direkt im Widget umschalten; welche Buttons erscheinen, ist wählbar |
| **Pfeile zum Blättern** | Einen Zeitraum zurück oder vor, z. B. gestern oder letzte Woche |
| **Zoomen** | Mit Mausrad oder zwei Fingern zoomen, durch Ziehen verschieben. Über dem Diagramm lässt sich die Seite dann nicht scrollen |
| **Vollbild-Button** | Zeigt das Diagramm bildschirmfüllend |

## Verbrauch aus Zählerständen

Stelle bei einer Serie **Anzeige** auf **Verbrauch aus Zählerstand**, um aus einem fortlaufenden Zähler (z. B. kWh, m³) Balken mit dem Verbrauch je **Stunde**, **Tag**, **Woche** oder **Monat** zu bekommen (Gruppe **Daten → Verbrauch je**, **Automatisch** passt das Intervall an den Zeitraum an). Ein Zurücksetzen des Zählers wird erkannt. Die Spalte **Summe** und der große Wert zeigen den Verbrauch im ganzen Zeitraum.

## Grenzwerte und Markierungen

- **Anzahl Grenzwerte** (Gruppe **Y-Achse**): je Grenzwert eine Linie, oder mit dem Feld **Bis** ein farbiger Bereich, jeweils mit Farbe und Beschriftung
- **Farbwechsel oberhalb / unterhalb von** (je Serie): färbt die Linie ab einem Wert anders
- **Min und Max markieren** (je Serie)

## Großer Wert

**Großer Wert** zeigt neben dem Titel eine große Zahl einer Serie: aktueller Wert, Summe, Min, Max oder Mittel.

## Legende

Die Legende steht **oben**, **unten**, **rechts** vom Diagramm oder ist ausgeblendet.

- **Liste**: Name und auf Wunsch der aktuelle Wert
- **Tabelle**: Spalten **Aktuell**, **Min**, **Max**, **Mittel** und **Summe** wählbar

Ein Klick auf einen Eintrag blendet die Serie aus oder ein.

Min, Max, Mittel und Summe beziehen sich auf die geladenen Punkte des Zeitraums: Bei der Aggregation **Mittelwert** ist Max der höchste Mittelwert, nicht der höchste aufgezeichnete Wert. Das Mittel ist zeitgewichtet.

## Design

Titel, Legende, Gitter, Achsen, Tooltip und die Kachel (Hintergrund, Innenabstand, Ecken, Rahmen, Außen- und Innenschatten) sind gestaltbar; jede Stilgruppe lässt sich auch **Von Widget** übernehmen. Ein transparenter Hintergrund blendet die Kachel aus.

Das Widget unterstützt [Themes](../themes.md) und [Design-Presets](../design-presets.md). Mit einem Theme folgen leere Einstellungen dem Theme: Hintergrund, Texte, Gitter, Rahmen, Ecken, Schatten, Schrift und die Linienfarben.

Mitgelieferte Design-Presets: **Chart Card**, **Light Chart**, **Table Below**, **Table Right**, **Mini Chart** (nur Kurve), **Transparent Chart**, **Soft Chart** und **Gradient Chart**. Ein Preset ändert nur das Aussehen, nie Datenpunkte, Serien oder Zeitraum.

Drei weitere schalten zusätzlich Funktionen ein: **Value Card** (großer aktueller Wert), **Consumption** (erste Serie als Verbrauch aus Zählerstand, Summe groß, Buttons Heute / Woche / Monat / Jahr; stellt den Zeitraum auf **Dieser Monat**) und **Explorer** (Zeitraum-Buttons, Blättern, Zoom, Vollbild). Diese Funktionen bleiben eingeschaltet, wenn du danach ein reines Design-Preset anwendest.
