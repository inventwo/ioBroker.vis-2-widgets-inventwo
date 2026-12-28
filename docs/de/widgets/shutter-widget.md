> 🌐 [English](../../en/widgets/shutter-widget.md) | **Deutsch**

# Rollladen Widget

Ein Fenster mit Rollladen oder Jalousie: Es zeigt, wie weit der Rollladen offen ist und ob die Fensterflügel geöffnet oder gekippt sind, und fährt den Rollladen.

**Jedes Element ist optional.** Für die Anzeige reicht ein Positions-Datenpunkt.

![Rollladen Widget](../../en/img/widget-shutter.png)

---

## Widget hinzufügen

1. Ziehe **Rollladen** aus der Widget-Liste **inventwo design** auf deine View.
2. Wähle **Position (Ist)**. Min und Max werden aus dem Objekt übernommen, wenn es sie definiert (Standard 0 – 100).
3. Prüfe die Richtung: Standardmäßig bedeutet der **Maximalwert offen**. Meldet dein Gerät 100 % = zu, aktiviere **Position invertieren**.
4. Optional Zielposition, Befehls-Datenpunkte und Fensterkontakte setzen.
5. Gestalten oder ein mitgeliefertes [Preset](../design-presets.md) anwenden: **Window Card**, **Window Tile**, **Window Soft Light**, **Venetian Blind**, **Double Window**, **Triple Window**, **Triple Window Fixed Center**, **Patio Door**, **Double Patio Door**, **Front Door** oder **Front Door with Side Panel**. Die Fenster- und Tür-Presets stellen auch Anzahl und Bauart der Flügel ein.

---

## Bedienung

| Aktion | Was passiert |
|---|---|
| **Ziehen** auf dem Fenster | Stellt die Position ein; geschrieben wird einmal beim Loslassen. Auf Touch-Geräten an der Unterkante des Rollladens ziehen, Wischen an anderer Stelle scrollt weiter die Seite. Ein Klick ohne Ziehen macht nichts. |
| **Auf / Stopp / Zu** | Schreiben ihren Befehls-Datenpunkt. Ohne Auf- bzw. Zu-Datenpunkt wird die Position 100 % bzw. 0 % geschrieben. **Stopp** erscheint nur mit Datenpunkt. Im Editor sind immer alle Bedienelemente zu sehen, damit du sie schon vor dem Zuweisen der Datenpunkte gestalten kannst. |
| **Positionstasten** | Fahren auf eine feste Position. |

Eine gestrichelte Linie markiert die Zielposition, bis sie erreicht ist.

---

## Einstellungen

### Allgemein

| Einstellung | Funktion |
|---|---|
| **Position (Ist)** | Datenpunkt der aktuellen Position |
| **Position invertieren (100 % = zu)** | Leserichtung der Position |
| **Zielposition (optional)** | Neue Positionen werden hierhin statt in die Ist-Position geschrieben |
| **Zielposition invertieren (100 % = zu)** | Richtung der Zielposition, unabhängig von der Ist-Position |
| **Min-Wert / Max-Wert** | Wertebereich des Geräts, z. B. 0 – 255 |
| **Fährt (optional)** | Zeigt während der Fahrt einen Pfeil und hebt die Auf- bzw. Zu-Taste hervor |
| **Position durch Ziehen einstellen** | Schaltet das Ziehen auf dem Fenster ab |
| **Schreibgeschützt**, **Sperr-Datenpunkt** | Es kann nichts verändert werden |

### Befehle

**Auf**, **Stopp** und **Zu** haben je einen Datenpunkt und einen Wert (leer = `true`). Bei einem gemeinsamen Befehls-Datenpunkt wählst du ihn dreimal und trägst z. B. `up`, `stop`, `down` ein.

### Fensterflügel

| Einstellung | Funktion |
|---|---|
| **Anzahl Flügel** | 1, 2 oder 3 |
| **Zufahren sperren, solange ein Flügel offen ist** | Aussperrschutz, z. B. für die Balkontür: Bei offenem Flügel fährt das Widget den Rollladen nicht weiter herunter. Auf Automationen oder Wandschalter hat das keine Wirkung. |
| **Bauart** | Je Flügel: *Fenster*, *Terrassentür* (verglast, hoher unterer Rahmen) oder *Haustür* (geschlossenes Türblatt mit kleiner Scheibe, Drücker und Schloss). Für eine Tür machst du das Widget schmaler und höher. |
| **Anschlag** | Seite, an der der Flügel hängt. *Automatisch*: Zwei Flügel öffnen von der Mitte aus, bei drei Flügeln hängen die beiden linken links und der rechte rechts. *Fest*: Festverglasung ohne Griff und Kontakte. |
| **Flügel geöffnet / gekippt** | Kontakt-Datenpunkt und der Wert, der geöffnet bzw. gekippt bedeutet |

Liegt der Rollladen *hinter* dem Fenster, ist er bei einer Haustür nur durch die kleine Scheibe zu sehen. Hat die Haustür einen Rollladen davor, stelle ihn in der Gruppe **Rollladen** auf *vor dem Fenster*.

Bei einem Griffsensor mit drei Zuständen (z. B. `0` zu, `1` gekippt, `2` offen) wählst du den Datenpunkt in beiden Feldern und trägst `2` für geöffnet und `1` für gekippt ein. Geöffnet hat Vorrang vor gekippt.

### Inhalt

| Einstellung | Funktion |
|---|---|
| **Titel** | Zum Beispiel der Raumname |
| **Position anzeigen**, **Prozentwert bedeutet** | Zeigt die Position als „Prozent geöffnet“ oder „Prozent geschlossen“ |
| **Positionstext** | `#` wird durch den Wert ersetzt, z. B. `# % offen` |
| **Text bei ganz offen / geschlossen**, **Text für geöffnet / gekippt** | Eigene Texte statt der Standardtexte |
| **Tasten Auf/Stopp/Zu anzeigen**, **Position der Tasten**, **Icons** | Tasten unter oder rechts neben dem Fenster, mit eigenen Icons |
| **Anzahl Positionstasten** | Bis zu 10 Tasten mit Wert, Text und Icon. Der Wert hat dieselbe Bedeutung wie der angezeigte Prozentwert. |

### Lamellenwinkel (Jalousie)

Beim Typ **Jalousie / Raffstore** öffnen und schließen sich die Lamellen passend zum Datenpunkt **Lamellenwinkel**, und ein Slider unter dem Fenster stellt ihn ein. Wertebereich und Richtung sind einstellbar.

---

## Gestaltung

Flächenfarben (Karte, Fensterrahmen, Flügel, Glas, Außenansicht, Rollladen, Tastenhintergrund) akzeptieren auch Verläufe wie `linear-gradient(...)`.

| Gruppe | Einstellungen |
|---|---|
| **Rollladen** | Typ, Rollladen hinter oder vor dem Fenster, Lamellen- und Fugenfarbe und -größe, Endleiste, Schatten, Zielmarkierung, Rollladenkasten |
| **Fenster** | Rahmen- und Flügelfarbe und -breite, Ecken, Glas, Außenansicht, Griff, Farben für geöffnet und gekippt (leer = keine), Schatten |
| **Texte** | Größe und Farbe von Titel und Status |
| **Tasten** | Größe, Radius, Abstand, Farben inklusive aktivem Zustand, Rahmen, Schatten |
| **Karte** | Hintergrund (`transparent` entfernt die Karte), Innenabstand, Abstand der Elemente |
| **Rahmenradius, Rahmen, Äußerer und innerer Schatten** | Wie bei den anderen inventwo-Widgets |

### Eigene Bilder

Das Fenster wird als flache SVG-Zeichnung dargestellt, die deine Farben verwendet. In der Gruppe **Eigene Bilder** kannst du jede Ebene durch ein eigenes SVG, PNG oder ein anderes Bild ersetzen. Leere Felder behalten die Zeichnung.

| Bild | Verwendung |
|---|---|
| **Flügel geschlossen / gekippt / offen** | Je Flügel. Gibt es nur das geschlossene Bild, wird es für gekippt und offen wie ein Flügel geschwenkt. |
| **Behang (ganz geschlossen)** | Hängt am unteren Rand des Rollladens und schiebt sich je nach Position herein. |
| **Hintergrund** | Liegt hinter Rollladen und Flügeln. |
| **Bildanpassung** | Strecken (Standard) oder Seitenverhältnis behalten |

Flügelbilder zeichnest du für den Anschlag links, bei Anschlag rechts werden sie gespiegelt. Liegt der Rollladen *hinter* dem Fenster, sollte das Glas im Flügelbild transparent sein. Design-Presets lassen deine Bilder unverändert.

Jede Stilgruppe hat **Von Widget**, um das Aussehen eines anderen Rollladen-Widgets zu übernehmen. Das Widget funktioniert außerdem mit [Themes](../themes.md) und [Design-Presets](../design-presets.md).
