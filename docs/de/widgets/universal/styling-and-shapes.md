> 🌐 [English](../../../en/widgets/universal/styling-and-shapes.md) | **Deutsch**

# Universal Widget — Styling und Formen

Das Universal Widget bietet umfangreiche Styling-Optionen, die alle direkt in der VIS-2-Editor-Seitenleiste konfiguriert werden. Styles sind in benannte Gruppen organisiert. Die meisten Gruppen haben ein **Vom Widget**-Feld, mit dem du Einstellungen von einem anderen Universal Widget kopieren kannst.

---

## Zusammenspiel von Zuständen und Styling

Die Gruppe **Default state** und jede nummerierte **State**-Gruppe legen fest, wie die Kachel aussieht, wenn ein bestimmter Datenpunktwert aktiv ist. In jedem Zustand setzt du:

- **Hintergrund**-Farbe
- **Inhaltsfarbe** (Icon-Einfärbung, Bildfilter)
- **Textfarbe**
- **Rahmenfarbe**
- **Äußere / innere Schatten**-Farben
- **Inhaltsblinkintervall** (Blinkgeschwindigkeit in ms — 0 = kein Blinken)
- **Klick deaktivieren wenn aktiv** — Wenn für einen Zustand aktiviert, wird ein Klick auf die Kachel ignoriert, solange dieser Zustand aktuell aktiv ist. Nützlich für Navigationskacheln (verhindert erneutes Klicken auf die bereits aktive Ansicht) oder Mehrfach-Optionsselektoren (verhindert das erneute Schreiben desselben Werts). Nicht verfügbar für den Typ **Read only**.
- **Spiegel** — Zustandsabhängige Spiegel-Überschreibung: **Standard (von Inhalt)** verwendet die globale Einstellung aus der Inhalt-Stilgruppe; **Ja** erzwingt gespiegelten Inhalt in diesem Zustand; **Nein** erzwingt nicht gespiegelten Inhalt.
- Das Icon, Bild, den Text oder die eingebettete Ansicht, die angezeigt werden soll

Die Gruppe **inventwo Widget Design** (erscheint beim Klicken auf die Zustandsgruppen) ist der Ort, wo diese Farben pro Zustand konfiguriert werden.

---

## Style-Gruppen

### inventwo - Text

Steuert das Aussehen des Textlabels innerhalb der Kachel.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Textdekoration** | Unterstrichen, überstrichen oder durchgestrichen. |
| **Textausrichtung** | Horizontale Ausrichtung des Texts: Start, Center, End. |
| **Rand oben / unten / links / rechts** | Abstand um den Text innerhalb der Kachel. |

Schriftfamilie, -größe, -stärke und -farbe werden in den Standard-VIS-Widget-CSS-Einstellungen und in den **Text color**-Feldern pro Zustand gesetzt.

---

### inventwo - Inhalt

Steuert Größe und Positionierung des Inhalts (Icon, Bild usw.) innerhalb der Kachel.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Inhaltsgröße** | Größe des Icons oder Bilds. Kann ein Pixelwert oder ein Prozentsatz der Kachelgröße sein. |
| **Drehung** | Dreht den Inhalt um einen beliebigen Winkel (Grad). |
| **Spiegel** | Spiegelt den Inhalt horizontal. |
| **Passend skalieren** | *(Nur View in widget)* Skaliert die eingebettete Ansicht herunter, um in die Kachel zu passen. |
| **Fülltyp** | *(Nur Image-Inhalt)* Wie das Bild die Kachel füllt: Contain, Cover, Fill, Repeat. |
| **Position** | *(Nur Image-Inhalt)* Bildposition innerhalb der Kachel. |

---

### inventwo - Ausrichtung

Steuert, wie Inhalt und Text relativ zueinander innerhalb der Kachel angeordnet werden.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Inhalt ausrichten** | Horizontale Ausrichtung des Inhalts-Elements: Start, Center, End, Space between. |
| **Textausrichtung (Ausrichtungsgruppe)** | Vertikale oder horizontale Ausrichtungsposition des Texts. |
| **Reihenfolge umkehren** | Tauscht die Reihenfolge von Inhalt und Text (z. B. Text über Icon statt darunter). |

---

### inventwo - Transparenz

| Einstellung | Beschreibung |
|-------------|--------------|
| **Hintergrundopazität** | Deckkraft des Kachel-Hintergrunds (0 = vollständig transparent, 1 = vollständig undurchsichtig). |
| **Inhaltsopazität** | Deckkraft des Inhalts-Elements (Icon, Bild usw.). |

---

### inventwo - Abstand

Setzt den inneren Abstand der Kachel — den Bereich zwischen dem Kachelrand und ihrem Inhalt.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Innenabstand oben / unten / links / rechts** | Abstand vom Rand der Kachel zum Inhalt darin, in Pixeln. |

---

### inventwo - Rahmenradius

Steuert die Form der Kachelecken. Jede Ecke kann unabhängig eingestellt werden.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Eckentyp** | Wie die Ecken gestaltet werden: **Abgerundet** (Standard — weiche Kurve) oder **Abgeflacht (Fase)** (gerader 45°-Schnitt). |
| **Oben links / Oben rechts / Unten rechts / Unten links** | Größe der Ecke in Pixeln. Bei *Abgerundet* ist das der Kurvenradius; bei *Abgeflacht* die Länge des Fasenschnitts. |

> **Hinweis:** Wenn eine Polygon-Form aktiv ist, haben die Rahmenradius-Einstellungen keine Wirkung. Verwende stattdessen die **Eckenradius**-Einstellung innerhalb der Gruppe **inventwo - Form**.

---

### inventwo - Rahmen

Fügt einen Rahmen um die Kachel hinzu.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Rahmenstil** | Linienstil: None, Solid, Dashed, Dotted, Double, Groove, Ridge, Outset. |
| **Größe oben / unten / links / rechts** | Rahmendicke pro Seite in Pixeln. |
| **Rahmenfarbe** | Standard-Rahmenfarbe (auch pro Zustand in den Default state / State-Gruppen setzbar). |

---

### inventwo - Animierter Rahmen

Ersetzt den normalen Rahmen durch einen bewegten. Er übernimmt die **Größe** (bei Rechtecken pro Seite) und braucht einen **Stil** außer *None* aus der Gruppe **inventwo - Rahmen**; ohne Rahmen gibt es nichts zu animieren und die Einstellungen bleiben ausgeblendet. Er funktioniert bei Rechtecken (auch mit abgerundeten Ecken) und bei allen Formen der Gruppe **inventwo - Form**.

| Einstellung | Was sie bewirkt |
|-------------|----------------|
| **Animation** | Keine, **Umlaufender Verlauf** (die Farben laufen um die Kachel), **Wandernder Lichtpunkt** (ein kurzes Licht mit Schweif läuft am Rand entlang) **Marschierende Ameisen** (Striche laufen am Rand entlang), **Pulsieren** (der Rand blendet ein und aus) oder **Farbwechsel** (der Rand blendet durch die Farben). |
| **Läuft** | **Immer**, **Solange aktiv** (der Wert der Kachel passt; bei getrennten Buttons der Wert des Buttons, bei Navigation seine Ansicht) oder **Beim Überfahren mit der Maus**. Solange er nicht läuft, wird der normale Rahmen gezeigt. Im Editor läuft er immer, als Vorschau. |
| **Anzahl der Striche** | *(Nur Marschierende Ameisen)* Anzahl der Striche rund um die Kachel. |
| **Farbe 1 / 2 / 3** | Farben des Verlaufs und des Farbwechsels. Beim Lichtpunkt ist Farbe 1 das Licht und Farbe 2 die Bahn, auf der es läuft (leer = keine Bahn); bei den Ameisen füllt Farbe 2 die Lücken. Pulsieren nutzt nur Farbe 1. |
| **Sekunden pro Umlauf** | Wie lange ein Umlauf (bzw. ein Puls) dauert. |
| **Länge des Schweifs** | *(Nur Lichtpunkt)* Länge des Schweifs in Prozent des Rands. |
| **Richtung umkehren** | Läuft andersherum. |
| **Leuchten** | Lässt den Rand leuchten, in Pixeln. |

![Animierte Ränder](../../../en/img/border-animations.gif)

> **Hinweis:** Ist im System „Bewegung reduzieren“ aktiv, bleibt der Rand stehen. Farben dürfen Theme-Werte wie `var(--iw-accent)` sein.

---

### inventwo - Äußerer Schatten

Fügt einen Schlagschatten außerhalb der Kachel hinzu.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Äußere Schattenfarbe** | Schattenfarbe (Standard-Zustand). Auch pro Zustand in den Zustandsgruppen setzbar. |
| **X-Versatz** | Horizontaler Schatten-Offset in Pixeln. |
| **Y-Versatz** | Vertikaler Schatten-Offset in Pixeln. |
| **Verwischen** | Schatten-Unschärferadius. |
| **Größe** | Schatten-Streuungsgröße. |
| **Zusätzliche Schatten** | Anzahl (0–5) weiterer Schatten. Jeder hat eigenen X-/Y-Versatz, Verwischen, Größe und Farbe; der erste Schatten liegt oben. Versätze dürfen negativ sein. |

---

### inventwo - Innerer Schatten

Fügt einen eingebetteten Schatten innerhalb der Kachel hinzu (erzeugt einen vertieften/gedrückten Effekt).

Gleiche Einstellungen wie beim äußeren Schatten, inklusive zusätzlicher Schatten (z. B. ein heller Schatten oben links und ein dunkler unten rechts für einen Neumorphism-Look). Eine Farbe pro Zustand kann in den Zustandsgruppen gesetzt werden.

---

### inventwo - Form

Das Form-System ermöglicht es, die Kachel in eine geometrische Form zu beschneiden. Alle Formen außer Rechteck verwenden CSS clip-path, sodass Hintergrund, Rahmen und Schatten weiterhin in der ausgewählten Form erscheinen.

![Übersicht des Form-Systems](../../../en/img/preview_shapes.png)

| Einstellung | Beschreibung |
|-------------|--------------|
| **Form** | Die Form der Kachel: Rectangle (Standard, kein Beschneiden), Triangle, Diamond, Pentagon, Hexagon, Heptagon, Octagon, Star, Custom. |
| **Form-Rotation** | Dreht die Polygon-Clip-Form. Unabhängig von der Inhaltsrotation. |
| **Eckenradius** | Rundet die Ecken von Polygon-Formen ab. Die Standard-Border-Radius-Einstellung aus **inventwo - Rahmenradius** wird für Polygon-Formen ignoriert — verwende stattdessen diese. |
| **Benutzerdefinierte Polygon-Punkte** | *(Nur Custom-Form)* Kommagetrennte X%/Y%-Paare im Uhrzeigersinn, z. B. `40% 0%, 100% 50%, 40% 100%, 0% 50%`. Das `%`-Zeichen ist optional. Wenn der Pfad ungültig ist, fällt die Kachel auf Rechteck zurück. |

> **Tipp:** Erstelle benutzerdefinierte Polygon-Formen visuell mit dem Tool auf [bennettfeely.com/clippy](https://bennettfeely.com/clippy/) und füge das Ergebnis in **Benutzerdefinierte Polygon-Punkte** ein.

---

### Klick-Feedback

Beim Klicken kann die Kachel kurz zu einer anderen Farbe blinken, um dem Benutzer eine visuelle Bestätigung zu geben, dass der Klick registriert wurde.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Hintergrund** | Hintergrundfarbe während des Drückmoments. |
| **Inhaltsfarbe** | Inhaltsfarbe (Icon) während des Drückmoments. |
| **Textfarbe** | Textfarbe während des Drückmoments. |
| **Rahmenfarbe** | Rahmenfarbe während des Drückmoments. |
| **Äußere Schattenfarbe** | Äußere Schattenfarbe während des Drückmoments. |
| **Innere Schattenfarbe** | Innere Schattenfarbe während des Drückmoments. |
| **Dauer** | Wie lange die gedrückte Farbe in Millisekunden sichtbar ist. |
| **Klick-Animation** | Bewegung der Kachel beim Drücken (siehe unten). Standard **Keine**. |
| **Dauer der Animation** | Länge der Klick-Animation in Millisekunden. Standard 400. |
| **Stärke** | Wie stark die Animation ist, in Prozent (100 = normal). |
| **Farbe von Welle und Leuchten** | Farbe der **Welle** und des **Aufleuchtens**. Leer = halbtransparentes Weiß. |

Klick-Animationen:

| Animation | Beschreibung |
|-----------|--------------|
| **Eindrücken** | Die Kachel wird beim Festhalten etwas kleiner und federt beim Loslassen zurück. |
| **Welle** | Vom berührten Punkt breitet sich eine Welle aus. Sie bleibt innerhalb der Kachel, auch bei Formen. |
| **Aufleuchten** | Die Kachel leuchtet kurz in der gewählten Farbe auf und wird dabei etwas größer. |
| **Hüpfen** | Die Kachel wird eingedrückt und springt zurück. |
| **Wackeln** | Die Kachel wackelt nach links und rechts. |

- Im Modus **Getrennte Tasten** bewegt sich nur die gedrückte Taste.
- Die Animation läuft auch, wenn die Aktion noch auf ein Passwort wartet, und lässt sich mit den Farben des Klick-Feedbacks kombinieren.
- Nur lesbare Kacheln, gesperrte Tasten und **Klick durchlassen** zeigen keine Animation, ebenso der VIS-Editor (Edit-Modus).
- Wenn das Betriebssystem reduzierte Bewegung verlangt, sind die Animationen aus.
- Ein [Theme](../../themes.md) kann die Klick-Animation für alle gekoppelten Universal Widgets vorgeben (Wert `clickAnimation`); die Farbe von Welle und Leuchten kommt dann aus **Leuchten**.

---

### inventwo - Hover

Optionale Farben, die verwendet werden, solange der Mauszeiger über der Kachel steht (im Modus **Getrennte Tasten**: über der einzelnen Taste). Alle Felder sind standardmäßig leer — ein leeres Feld bedeutet, dass sich diese Farbe beim Hover **nicht** ändert. Bestehende Kacheln behalten also ihr Aussehen.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Vom Widget** | Übernimmt die Hover-Farben von einem anderen Universal Widget. |
| **Inhaltsfarbe** | Inhaltsfarbe (Icon-Färbung, Bildfilter) beim Hover. Nur bei Icon- und Bild-Inhalt sichtbar. |
| **Hintergrund** | Hintergrund beim Hover. Farbverläufe wie `linear-gradient(...)` werden unterstützt. |
| **Textfarbe** | Textfarbe beim Hover. |
| **Rahmenfarbe** | Rahmenfarbe beim Hover. Nur sichtbar, wenn der Rahmen einen Stil und eine Stärke hat (siehe **inventwo — Rahmen**). |
| **Äußere Schattenfarbe** | Äußere Schattenfarbe beim Hover. Nur sichtbar, wenn der äußere Schatten einen Versatz, eine Unschärfe oder eine Größe hat. |
| **Innere Schattenfarbe** | Innere Schattenfarbe beim Hover. Nur sichtbar, wenn der innere Schatten einen Versatz, eine Unschärfe oder eine Größe hat. |

- Eine gesetzte Hover-Farbe gilt beim Hover unabhängig vom aktuellen Zustand; leere Felder behalten die Farbe des aktiven Zustands.
- Während das Klick-Feedback angezeigt wird, haben dessen Farben Vorrang vor den Hover-Farben.
- Hover reagiert nur auf eine Maus. Auf Touch-Geräten bleibt nach dem Antippen keine Hover-Farbe stehen.
- Im VIS-Editor (Edit-Modus) werden die Hover-Farben nicht angezeigt.

---

## Stil-Wiederverwendung mit "Vom Widget"

Die meisten Style-Gruppen haben eine **Vom Widget**-Option oben. Wenn du dort ein anderes Universal Widget auswählst, werden alle Einstellungen in dieser Gruppe zur Laufzeit von dem ausgewählten Widget übernommen.

**Verwendung:**
1. Erstelle ein "Master"-Universal Widget und konfiguriere sein Aussehen genau nach deinen Wünschen.
2. Wähle bei allen anderen Kacheln dieses Master-Widget in jedem **Vom Widget**-Feld aus.
3. Wann immer du den Stil des Master-Widgets änderst, aktualisieren sich alle Kacheln, die darauf verweisen, automatisch.

Das ist der empfohlene Ansatz für Dashboards mit vielen optisch konsistenten Kacheln — Stil einmal konfigurieren, überall wiederverwenden.

---

## Zurück zu

- [Universal Widget Übersicht](../universal-widget.md)
- [Interaktionstypen](interaction-types.md)
- [Inhaltstypen](content-types.md)
