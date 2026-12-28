> 🌐 [English](../../en/widgets/tabs-widget.md) | **Deutsch**

# Registerkarten Widget

Das Registerkarten Widget hat eine Leiste mit Reitern und einen Inhaltsbereich. Jeder Reiter zeigt eine eigene View im Inhaltsbereich, der Rest der Seite bleibt stehen.

![Registerkarten Widget](../../en/img/widget-tabs.png)

---

## Beispiele

Die Leiste kann oben, unten, links oder rechts liegen:

![Positionen der Leiste](../../en/img/widget-tabs-positions.png)

---

## Presets

Unter **inventwo - Presets** gibt es fertige Designs, die du mit einem Klick übernimmst. Sie ändern Position, Anordnung, Maße und Farben, aber nie Titel, Views, Icons oder den Datenpunkt.

| Preset | Aussehen |
|--------|----------|
| **Underline** | Leiste oben, Strich unter dem aktiven Reiter |
| **Pills** | Runde Reiter in der Mitte |
| **Folder Tabs** | Karteikarten, die in den Inhalt übergehen |
| **Light** | Helle Leiste |
| **Gradient** | Aktiver Reiter mit Farbverlauf, Icon über dem Text |
| **Sidebar** | Leiste links, linksbündig |
| **Bottom Bar** | Leiste unten über die volle Breite |
| **Colored Tabs** | Eigene Farbe je Reiter (für bis zu sechs Reiter) |

Eigene Designs lassen sich dort ebenfalls speichern, siehe [Presets](../design-presets.md).

---

## Themes

Unter **inventwo - Theme** koppelst du das Widget an ein [Theme](../themes.md). Das Theme füllt alle Felder, die leer sind, eigene Werte haben Vorrang. Beim Koppeln werden die betroffenen Felder geleert.

| Feld | Kommt aus dem Theme |
|------|---------------------|
| Hintergrund der Leiste, Hintergrund der Reiter | Kacheln & Buttons |
| Hintergrund des Inhalts, Hintergrund aktiv | Karte |
| Textfarbe aktiv, Iconfarbe aktiv, Farbe des Strichs | Akzent |
| Textfarbe | Sekundärer Text |
| Iconfarbe | Icons / Inhalt |
| Eckenradius | Eckenradius (klein) |

Schrift und die übrige Textfarbe kommen wie bei allen Widgets ebenfalls aus dem Theme. Die eigenen Farben einzelner Reiter bleiben erhalten.

---

## Widget hinzufügen

1. Ziehe **Registerkarten** aus der Widget-Liste **inventwo design** auf deine Ansicht.
2. Stelle die **Anzahl Reiter** ein.
3. Gib jedem Reiter einen **Titel** und wähle seine **Sicht**, optional ein Icon oder Bild.

---

## Einstellungen

### Common

| Einstellung | Beschreibung |
|-------------|--------------|
| **Anzahl Reiter** | 1 bis 20. |
| **Position der Leiste** | **Oben** (Standard), **Unten**, **Links** oder **Rechts**. |
| **Anordnung in der Leiste** | **Start**, **Mitte**, **Ende** oder **Gleichmäßig verteilt**. |
| **Start-Reiter** | Nummer des Reiters, der beim Öffnen aktiv ist. |
| **Beim Öffnen** | **Immer Start-Reiter** (Standard) oder **Zuletzt gewählten merken** (wird im Browser gespeichert). |
| **Objekt-ID** | Optional. Die Nummer im Datenpunkt wählt den Reiter, ein Klick schreibt die Nummer hinein. Ein gültiger Wert hat Vorrang vor Start-Reiter und gemerktem Reiter. |

### inventwo - Reiter

| Einstellung | Beschreibung |
|-------------|--------------|
| **Position des Icons** | Links, rechts, über oder unter dem Text. |
| **Ausrichtung des Inhalts** | Links, Mitte oder rechts. Bei einer Leiste links oder rechts stehen die Icons mit **Links** sauber untereinander. |
| **Breite / Höhe** | Leer: automatisch. |
| **Innenabstand** | Abstand im Reiter, z. B. `8px 14px`. |
| **Abstand zwischen den Reitern** | In Pixeln. |
| **Eckenradius** | Z. B. `8` oder `8px 8px 0 0`. |

### inventwo - Farben

Alle Farbfelder für Hintergründe und den Markierungsstrich können auch Verläufe enthalten, Text- und Iconfarben nur einfache Farben.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Hintergrund / Hintergrund aktiv** | Hintergrund der Reiter. |
| **Textfarbe / Textfarbe aktiv** | Ohne Angabe gilt die Textfarbe des Widgets. |
| **Iconfarbe / Iconfarbe aktiv** | Wirkt bei Icons, nicht bei Bildern. |
| **Markierungsstrich anzeigen, Farbe, Stärke** | Strich am aktiven Reiter auf der Seite zum Inhalt. |
| **Hintergrund der Leiste** | Fläche hinter den Reitern. |
| **Hintergrund des Inhalts** | Sichtbar, wenn die eingebettete View keinen eigenen Hintergrund hat. |

### Reiter [n]

| Einstellung | Beschreibung |
|-------------|--------------|
| **Titel** | Beschriftung. Ohne Titel, Icon und Bild steht dort „Tab n“. |
| **Sicht** | View, die der Reiter zeigt. |
| **Symbol / Bild** | Eines von beiden. |
| **Icongröße** | In Pixeln, Standard 24. |
| **Inhalt scrollbar** | Ist die View größer als der Inhaltsbereich, kann darin gescrollt werden. |
| **Farben** | Eigene Farben dieses Reiters. Sie haben Vorrang vor den allgemeinen Farben. |

---

## Tipps

- Nur die View des aktiven Reiters wird geladen.
- Passen nicht alle Reiter in die Leiste, lässt sie sich scrollen, auch per Touch.
- Im Editor wird immer der Start-Reiter angezeigt, und es wird nichts geschrieben.
- Die Schrift (Familie, Größe, Farbe) wird über die CSS-Einstellungen des Widgets gesteuert.
- Wähle nicht die View aus, auf der das Widget selbst liegt.
- Zeige dieselbe View nicht gleichzeitig in zwei Widgets an. vis-2 ist dafür nicht ausgelegt.
