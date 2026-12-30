> 🌐 [English](../../en/widgets/awning-widget.md) | **Deutsch**

# Markise Widget

Eine Markise in der Draufsicht: Sie zeigt, wie weit die Markise ausgefahren ist, und fährt sie. Die Zeichnung lässt sich in jede Richtung drehen, passend zu einem Grundriss.

**Jedes Element ist optional.** Für die Anzeige reicht ein Positions-Datenpunkt.

---

## Widget hinzufügen

1. Ziehe **Markise** aus der Widget-Liste **inventwo design** auf deine View.
2. Wähle **Position (Ist)**. Min und Max werden aus dem Objekt übernommen, wenn es sie definiert (Standard 0 – 100).
3. Prüfe die Richtung: Standardmäßig bedeutet der **Maximalwert ausgefahren**. Meldet dein Gerät 100 % = eingefahren, aktiviere **Position invertieren**.
4. Stelle die **Ausfahrrichtung** ein.
5. Optional Zielposition, Befehls-Datenpunkte und Sperr-Datenpunkt setzen.
6. Gestalten oder ein mitgeliefertes [Preset](../design-presets.md) anwenden: **Awning Card**, **Awning Soft Light** oder **Awning Floor Plan** (für Grundrisse, ohne Status und Tasten).

---

## Bedienung

| Aktion | Was passiert |
|---|---|
| **Ziehen** auf der Markise | Stellt die Position ein; geschrieben wird einmal beim Loslassen. Auf Touch-Geräten am Ausfallprofil (vordere Kante) ziehen, Wischen an anderer Stelle scrollt weiter die Seite. |
| **Einfahren / Stopp / Ausfahren** | Schreiben ihren Befehls-Datenpunkt. Ohne Ein- bzw. Ausfahr-Datenpunkt wird die Position 0 % bzw. 100 % geschrieben. **Stopp** erscheint nur mit Datenpunkt. Die Pfeile drehen sich mit der Markise. Im Editor sind immer alle Bedienelemente zu sehen. |
| **Positionstasten** | Fahren auf eine feste Position. |

Eine gestrichelte Linie markiert die Zielposition, bis sie erreicht ist.

---

## Einstellungen

### Allgemein

| Einstellung | Funktion |
|---|---|
| **Position (Ist)** | Datenpunkt der aktuellen Position |
| **Position invertieren (100 % = eingefahren)** | Leserichtung der Position |
| **Zielposition (optional)** | Neue Positionen werden hierhin statt in die Ist-Position geschrieben |
| **Zielposition invertieren** | Richtung der Zielposition, unabhängig von der Ist-Position |
| **Min-Wert / Max-Wert** | Wertebereich des Geräts, z. B. 0 – 255 |
| **Fährt (optional)** | Zeigt während der Fahrt einen Pfeil und hebt die passende Taste hervor |
| **Ausfahrrichtung (Grad)** | In 15°-Schritten im Uhrzeigersinn: 0 = nach unten, 90 = nach links, 180 = nach oben, 270 = nach rechts. Texte und Tasten bleiben aufrecht. |
| **Position durch Ziehen einstellen** | Schaltet das Ziehen auf der Markise ab |
| **Schreibgeschützt** | Es kann nichts verändert werden |
| **Sperr-Datenpunkt** | Blockiert die Bedienung, solange er wahr ist, z. B. bei Regen oder Wind (umkehrbar) |
| **Einfahren trotz Sperre erlauben** | Die Taste **Einfahren** bleibt bei gesperrtem Sperr-Datenpunkt nutzbar (standardmäßig aus) |

### Sperre

Solange der **Sperr-Datenpunkt** sperrt, zeigt das Widget ein Schloss auf der Markise und einen Text in der Statuszeile, und alle Bedienelemente sind abgeschaltet. Mit **Einfahren trotz Sperre erlauben** bleibt nur die Taste **Einfahren** nutzbar; Stopp, Ausfahren, Positionstasten und Ziehen bleiben blockiert. **Schreibgeschützt** blockiert immer alles. Unter **Inhalt** kannst du die Anzeige abschalten oder einen eigenen Text wie *Windalarm* eintragen.

Die Sperre wirkt nur in diesem Widget, nicht auf Automationen oder Wandschalter. Sie ersetzt keinen Wind- oder Regenschutz der Steuerung.

### Befehle

**Ausfahren**, **Stopp** und **Einfahren** haben je einen Datenpunkt und einen Wert (leer = `true`). Bei einem gemeinsamen Befehls-Datenpunkt wählst du ihn dreimal und trägst z. B. `out`, `stop`, `in` ein.

### Inhalt

| Einstellung | Funktion |
|---|---|
| **Titel** | Zum Beispiel „Terrasse“ |
| **Position anzeigen**, **Positionstext** | `#` wird durch den Prozentwert ersetzt, z. B. `# % ausgefahren` |
| **Text bei ganz ausgefahren / eingefahren** | Eigene Texte statt der Standardtexte |
| **Sperre anzeigen**, **Text bei Sperre** | Schloss und Text bei gesperrter Bedienung |
| **Tasten anzeigen**, **Position der Tasten**, **Icons** | Tasten unter oder rechts neben der Markise, mit eigenen Icons |
| **Anzahl Positionstasten** | Bis zu 10 Tasten mit Wert, Text und Icon |

---

## Gestaltung

Flächenfarben akzeptieren auch Verläufe wie `linear-gradient(...)`.

| Gruppe | Einstellungen |
|---|---|
| **Markise** | **Gestreift** oder **einfarbig**, Tuch- und Streifenfarbe, Streifenbreite, Volant, Kassette, Ausfallprofil, Zielmarkierung, Farbe der Sperre, Schatten |
| **Texte** | Größe und Farbe von Titel und Status |
| **Tasten** | Größe, Radius, Abstand, Farben inklusive aktivem Zustand, Rahmen, Schatten |
| **Karte** | Hintergrund (`transparent` entfernt die Karte), Innenabstand, Abstand der Elemente |
| **Rahmenradius, Rahmen, Äußerer und innerer Schatten** | Wie bei den anderen inventwo-Widgets |

Für einen Grundriss: Titel leer lassen, Position und Tasten ausblenden, Kartenhintergrund auf `transparent`, Rahmenbreite und Schattenfarbe leeren bzw. auf 0.

Jede Stilgruppe hat **Von Widget**, um das Aussehen eines anderen Markisen-Widgets zu übernehmen. Das Widget funktioniert außerdem mit [Themes](../themes.md) und [Design-Presets](../design-presets.md).
