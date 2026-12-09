> 🌐 [English](../../en/widgets/effects-widget.md) | **Deutsch**

# Effekte Widget

Animierte Effekte wie Schnee, Regen oder Matrix-Regen — in einer Kachel, vor dem ganzen Bildschirm oder hinter allen Widgets einer View. Effekte fangen nie Klicks ab: Alles darunter bleibt bedienbar.

Effekte können auch Teil eines [Themes](../themes.md#effekte) sein, dann ist kein Widget nötig.

---

## Einstellungen

| Einstellung | Beschreibung |
|---|---|
| **Vorlage** | Schnee, Regen, Herbstlaub, Konfetti, Luftblasen, Glühwürmchen, Sterne, Matrix, Polarlicht, Wandernder Verlauf, Sonnenuntergang, Wellen, Synthwave-Gitter, Nebel, Lavalampe, Sternenflug, Bildschirmzeilen, Glut, Herzen |
| **Bereich** | **Nur im Widget**, **Ganzer Bildschirm (Vordergrund)** oder **Ganze View (Hintergrund)** |
| **Datenpunkt zum Ein-/Ausschalten** | Optional. Der Effekt läuft nur, solange der Wert wahr ist (nicht `false`, `0`, `off` oder leer), z. B. Schnee nur, wenn es draußen schneit |

Im Editor läuft der Effekt immer nur innerhalb des Widgets. Vordergrund und Hintergrund gelten in der Runtime. Bei diesen beiden Bereichen sind Position und Größe des Widgets egal; es kann irgendwo auf der View liegen.

Bei einem Hintergrund-Effekt bleibt der View-Hintergrund hinter den Teilchen sichtbar. **Polarlicht**, **Wandernder Verlauf**, **Sonnenuntergang**, **Wellen**, **Synthwave-Gitter**, **Nebel** und **Lavalampe** füllen eine ganze Fläche, sie eignen sich daher nur im Widget oder als Hintergrund.

### Vorschau

Partikel-Effekte (im Widget, vor dem ganzen Bildschirm oder hinter den Widgets):

![Partikel-Effekte](../../en/img/effects-gallery-particles.gif)

Hintergründe, die eine ganze Fläche füllen:

![Hintergründe](../../en/img/effects-gallery-backgrounds.gif)

---

## Eigene Werte

Jede Vorlage lässt sich ändern. Leere Felder übernehmen den Wert der Vorlage.

| Einstellung | Beschreibung |
|---|---|
| **Intensität** | Anzahl der Teilchen in Prozent der Vorlage |
| **Farbe 1–3** | Eigene Farben; Theme-Variablen wie `var(--iw-accent)` funktionieren |
| **Form** | Punkt, Blase, Schnipsel, Strich, Schneekristall, Zeichen / Emoji oder ein eigenes Bild |
| **Zeichen / Emojis** | Jedes Zeichen ist eine Variante, z. B. `🎄🎁⭐`. Auch die Zeichen der Matrix |
| **Kleinste / größte Größe** | In Pixeln. Matrix: nur die größte Größe (Schriftgröße). Polarlicht: Größe der Lichter in Prozent der Fläche |
| **Tempo** | Pixel pro Sekunde. Verlauf: Grad pro Sekunde |
| **Richtung** | Nach unten, oben, links, rechts oder frei schwebend |
| **Wind, Pendeln, Drehung** | Seitlicher Drift, pendelnde Bewegung und Rotation |
| **Leuchten, Funkeln, Deckkraft** | Schein um die Teilchen, Ein- und Ausblenden (0–1), Transparenz (0–1) |
| **Länge der Spur** | Nur Matrix |

### Beispiele

- **Weihnachten:** Vorlage *Schnee*, Form *Zeichen / Emoji*, Zeichen `🎄🎁⭐`
- **Herzen:** Vorlage *Luftblasen*, Form *Zeichen / Emoji*, Zeichen `❤`, Farbe 1 Rot
- **Geburtstag:** Vorlage *Konfetti*, Bereich *Ganzer Bildschirm*, mit einem Datenpunkt, der an dem Tag wahr ist

---

## Effekt-Editor im Theme-Manager

Eigene Effekte lassen sich auch ganz ohne Widget anlegen: Theme-Manager öffnen (Palette **inventwo design** → **Themes & FX**) und zum Reiter **Effekte** wechseln.

- Links stehen die eigenen Effekte mit **Neu**, **Duplizieren**, **Löschen**, **Importieren** und **Exportieren**. Umbenannt wird über das Namensfeld.
- Die **Vorschau** zeigt Beispielkacheln auf dem Hintergrund eines wählbaren Themes, mit dem Effekt dahinter oder davor.
- Ein Effekt besteht aus bis zu **drei Ebenen**, jede mit eigener Vorlage und eigenen Werten. Spätere Ebenen liegen über früheren.
- Änderungen werden sofort gespeichert und gelten überall, wo der Effekt verwendet wird. Der Pfeil neben einem geänderten Wert setzt ihn auf die Vorlage zurück.

So entstehen auch animierte Hintergründe, zum Beispiel:

- **Nachthimmel:** *Wandernder Verlauf* in Nachtblau, darauf *Sterne*, darauf *Polarlicht*
- **Unterwasser:** *Wandernder Verlauf* von Türkis nach Tiefblau, darauf *Luftblasen*
- **Hacker:** *Wandernder Verlauf* sehr dunkel, darauf *Matrix*

Enthält eine Ebene einen der flächenfüllenden Effekte (z. B. **Polarlicht**, **Wellen** oder **Synthwave-Gitter**), kann der Effekt nur im Hintergrund oder im Widget verwendet werden. Effekte mit mehreren Ebenen werden nur hier bearbeitet; das Effekte-Widget zeigt sie an.

---

## Eigene Effekte speichern

Eine Vorlage anpassen und dann im Feld **Vorlage** auf **Als eigenen Effekt speichern** klicken. Der Effekt enthält alle eigenen Werte einschließlich der Intensität und steht danach unter **Eigene Effekte** zur Auswahl — in jedem Effekte-Widget und als Effekt eines [Themes](../themes.md#effekte).

- **Ändern:** eigenen Effekt wählen, Werte anpassen, erneut speichern und denselben Namen verwenden (**Überschreiben**). Alle Widgets und Themes mit diesem Effekt folgen.
- **Umbenennen / Löschen:** eigenen Effekt wählen und den jeweiligen Knopf verwenden.

Jeder eigene Effekt ist ein Datenpunkt unter `vis-2-widgets-inventwo.0.effects` (z. B. `own_weihnachten`) mit der Definition als JSON und damit im ioBroker-Backup enthalten. Beim Export eines Themes werden die verwendeten eigenen Effekte mitgenommen.

---

## Leistung

Jede Ebene eines Effekts ist eine Zeichenfläche mit 30 bis 45 Bildern pro Sekunde, auf ausgeblendeten Views pausieren die Effekte. Auf schwachen Wandtablets die **Intensität** verringern und nur einen bildschirmfüllenden Effekt gleichzeitig verwenden.
