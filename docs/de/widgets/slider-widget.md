> 🌐 [English](../../en/widgets/slider-widget.md) | **Deutsch**

# Slider Widget

Das Slider Widget ermöglicht es Benutzern, einen numerischen Wert durch Ziehen eines Reglers entlang einer Schiene einzustellen. Es funktioniert horizontal oder vertikal und eignet sich ideal zur Steuerung von Dimmern, Thermostaten, Jalousien, Lautstärke oder jedem anderen numerischen Datenpunkt.

![Slider Widget](../../en/img/widget-slider.png)

---

## Widget hinzufügen

1. Ziehe **Slider** aus der Widget-Liste **inventwo design** auf deine Ansicht.
2. Klicke auf **Objekt-ID** und wähle den numerischen Datenpunkt aus, den du steuern möchtest.
3. Minimum, Maximum und Schrittweite werden automatisch aus der Objektdefinition übernommen — passe sie bei Bedarf an.
4. Wähle die **Orientierung** (Horizontal oder Vertical).
5. Gestalte Schiene und Regler in den Gruppen **inventwo - Slider track** und **inventwo - Slider thumb**.

---

## Einstellungen

### Common

| Einstellung | Beschreibung |
|-------------|--------------|
| **Überschrift** | Optionale Überschrift, die oberhalb des Sliders angezeigt wird. Damit lässt sich beschreiben, was der Slider steuert, z. B. `Ladestrom` oder `Ladelimit`. |
| **Einheit** | Optionale Einheit, die an alle angezeigten Werte angehängt wird — Min/Max-Beschriftungen, Stufenmarkierungen und den Werte-Tooltip. Z. B. `A` oder `%`. |
| **Objekt-ID** | Der Datenpunkt zum Lesen und Schreiben (mit **Sollwert** nur zum Lesen). Bei der Auswahl werden **Mindestwert**, **Maximalwert** und **Schritt** automatisch aus der Objektdefinition befüllt. |
| **Sollwert (optional)** | Für Geräte mit getrennten Datenpunkten für Ist und Soll, z. B. den Zoom einer Kamera. Neue Werte werden hierhin geschrieben, der Regler zeigt weiter die **Objekt-ID** (Istwert). Nach dem Loslassen markiert ein Ring das Ziel, bis der Istwert es erreicht (höchstens 2 Minuten). Ist- und Sollwert müssen denselben Wertebereich haben. Ohne diesen Datenpunkt wird in die **Objekt-ID** geschrieben. |
| **Mindestwert** | Der kleinste Wert, den der Schieberegler setzen kann. Standard: 0. |
| **Maximalwert** | Der größte Wert, den der Schieberegler setzen kann. Standard: 100. |
| **Schritt** | Um wie viel sich der Wert pro Schritt ändert. Standard: 1. |
| **Orientierung** | **Horizontal** (links/rechts, Standard) oder **Vertical** (oben/unten). |
| **Min./Max. anzeigen** | Zeigt Minimum und Maximum als Beschriftung an beiden Enden des Schiebereglers an. |
| **Schreibgeschützt** | Bei Aktivierung zeigt der Schieberegler den aktuellen Wert an, kann aber nicht gezogen werden. Nützlich für reine Anzeige-Balken. |
| **Sperr-Datenpunkt** | Optionaler Datenpunkt, der die Bedienung sperrt, solange er `true` ist (bzw. einen anderen Wert als `false`, `0`, `off` oder leer hat). Der Wert wird weiterhin angezeigt. Ein Datenpunkt ohne Wert sperrt nicht. |
| **Sperre invertieren** | *(Nur mit Sperr-Datenpunkt)* Sperrt die Bedienung, solange der Datenpunkt `false` ist. |

#### Value Label

| Einstellung | Beschreibung |
|-------------|--------------|
| **Wertetikett anzeigen** | Wann der aktuelle Wert über dem Regler angezeigt wird: **On drag (default)** — nur beim Ziehen; **Always** — dauerhaft sichtbar; **Never** — nie angezeigt. |

#### Step Marks

| Einstellung | Beschreibung |
|-------------|--------------|
| **Schritte anzeigen** | Zeigt Stufenmarkierungen entlang der Schiene an. |
| **Schritte im Slider** | Platziert Markierungen innerhalb der Schiene statt darunter/daneben. |
| **Schrittmarken oben / links anzeigen** | *(Nur wenn Markierungen nicht innerhalb der Schiene)* Positioniert Markierungen oberhalb der Schiene (horizontal) oder links davon (vertikal) statt darunter/rechts. |
| **Schrittmodus** | **Auto**: Markierungen werden in einem von dir festgelegten Abstand gesetzt. **Custom**: Du gibst die genauen Positionen manuell ein. |
| **Schrittanzeige** | *(Nur Auto-Modus)* Der Abstand zwischen den Markierungen. Beispiel: Min=0, Max=100, Schrittanzeige=25 → Markierungen bei 0, 25, 50, 75 und 100. |
| **Benutzerdefinierte Schritte** | *(Nur Custom-Modus)* Kommagetrennte Werte für die Markierungspositionen, z. B. `0,20,50,80,100`. |

---

### Farbzonen

Farbzonen ändern die Farbe des aktiven Bereichs abhängig vom aktuellen Wert — z. B. grün, gelb und rot für eine Temperatur oder einen Füllstand.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Anzahl Farbzonen** | Wie viele Zonen unten konfiguriert werden. **0** schaltet die Farbzonen ab. |
| **Einfärbung** | **Ganzer aktiver Bereich** (Standard): der aktive Bereich hat komplett die Farbe der Zone, in der der aktuelle Wert liegt. **Nur Segmente der Zonen**: jede Zone färbt nur ihren eigenen Abschnitt des aktiven Bereichs, alle bereits durchlaufenen Zonen bleiben also sichtbar. **Ganze Schiene (Skala)**: die Zonen sind immer über die ganze Schiene sichtbar, unabhängig vom Wert; der aktive Bereich wird nicht gezeichnet, den Wert zeigt der Regler. |
| **Übergang zwischen Zonen** | *(Nicht bei Ganzer aktiver Bereich)* **Harter Schnitt**: die Farbe wechselt abrupt an jedem Zonenstart. **Verlauf**: die Farben gehen ineinander über; jede Zone hat an ihrem Startwert genau ihre Farbe. |
| **Ab Wert** *(pro Zone)* | Die Zone gilt ab diesem Wert bis zum Startwert der nächsthöheren Zone. |
| **Farbe** *(pro Zone)* | Farbe des aktiven Bereichs, solange der Wert in dieser Zone liegt. Gradient-Strings werden unterstützt. |

Es gewinnt die Zone mit dem höchsten **Ab Wert**, der nicht über dem aktuellen Wert liegt; die Reihenfolge der Zonen spielt also keine Rolle. Unterhalb der niedrigsten Zone gilt die normale aktive Farbe.

In den Modi **Nur Segmente der Zonen** und **Ganze Schiene (Skala)** können keine Gradient-Strings als Zonenfarbe verwendet werden; solche Zonen werden übersprungen. Unterhalb der niedrigsten Zone hat das Segment die normale aktive Farbe.

**Beispiel:** Zonen ab `0` (grün), `60` (gelb) und `85` (rot) zeigen bis 59 grün, von 60 bis 84 gelb und ab 85 rot.

---

### inventwo - Slider track

Diese Gruppe steuert das Aussehen der Schiene (die Bahn, entlang der der Regler gleitet).

| Einstellung | Beschreibung |
|-------------|--------------|
| **Vom Widget** | Alle Track-Einstellungen von einem anderen Slider Widget kopieren. |
| **Farbe der Gleitschiene** | Farbe des inaktiven Teils der Schiene (der Teil hinter dem Regler). |
| **Gleitschiene aktive Farbe** | Farbe des aktiven Teils der Schiene (der Teil zwischen Minimum und Regler). |
| **Spurleistentyp** | **Normal**: Die aktive Füllung befindet sich auf der Niedrigwert-Seite (Standard). **Inverted**: Die aktive Füllung befindet sich auf der Hochwert-Seite (nützlich für Jalousien). **None**: Keine aktive Füllung angezeigt. |
| **Spurbreite** | Dicke der Schiene in Pixeln (1–50). Standard: 10. |
| **Gleisrandradius** | Rundet die Enden der Schiene (1–100). Standard: 100 (vollständig gerundet). |
| **Spurleiste Schatten** | Schlagschatten für die Schiene. X-Offset, Y-Offset, Unschärfe, Größe und Farbe einstellen. |

---

### inventwo - Slider thumb

Diese Gruppe steuert den Regler, den der Benutzer zieht.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Vom Widget** | Alle Thumb-Einstellungen von einem anderen Slider Widget kopieren. |
| **Farbe des Schiebereglers** | Füllfarbe des Reglers. |
| **Daumengröße** | Durchmesser des Reglers in Pixeln (0–50). Auf 0 setzen, um den Regler vollständig auszublenden (z. B. für einen reinen Anzeige-Balken). |
| **Daumenrandradius** | Wie rund der Regler ist (1–100 %). Bei 100 % ist er ein perfekter Kreis. |
| **Regler Schatten** | Schlagschatten für den Regler. Gleiche Einstellungen wie beim Track-Schatten. |

---

## Tipps

- **Vertikaler Jalousien-Schieberegler:** Verwende **Orientierung: Vertical** und **Spurleistentyp: Inverted**, damit der gefüllte Teil anzeigt, wie weit die Jalousie geschlossen ist (oben = geschlossen, unten = offen).
- **Reiner Anzeige-Balken:** Aktiviere **Schreibgeschützt** und setze **Daumengröße** auf 0, um einen sauberen Fortschrittsbalken ohne ziehbaren Regler anzuzeigen. Mit **Farbzonen** wechselt der Balken zusätzlich mit dem Wert die Farbe.
- **Stil-Wiederverwendung:** Gestalte einen Schieberegler genau nach deinen Wünschen und verwende dann **Vom Widget** in allen anderen, um diese Einstellungen zu übernehmen.

---

## Siehe auch

- [Presets](../design-presets.md) — Design dieses Widgets speichern, anwenden, kopieren und teilen
- [Themes](../themes.md) — Design dieses Widgets an ein gemeinsames Theme koppeln (Farben, Ecken, Rahmen, Schatten, Schrift)
- [Radial Slider Widget](radial-slider-widget.md) — dieselbe Steuerung als kreisförmiger Bogenschieberegler
