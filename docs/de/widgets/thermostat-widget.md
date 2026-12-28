> 🌐 [English](../../en/widgets/thermostat-widget.md) | **Deutsch**

# Thermostat Widget

Das Thermostat Widget ist eine komplette Heizungskachel in einem Widget: ein Bogen (oder Schieberegler oder Plus-/Minus-Tasten) für die Solltemperatur, die Ist-Temperatur, ein Auto/Manuell-Button, eine Fenster-/Türanzeige, Preset-Buttons für feste Temperaturen, die Luftfeuchte und eine Heizanzeige.

**Jedes Element ist optional.** Nur der Soll-Datenpunkt wird gebraucht. Ein Element, dessen Datenpunkt (oder Text) nicht gesetzt ist, wird nicht angezeigt, und die übrigen nutzen den freien Platz.

![Thermostat Widget](../../en/img/widget-thermostat.png)

---

## Widget hinzufügen

1. Ziehe **Thermostat** aus der Widget-Liste **inventwo design** auf deine Ansicht.
2. Wähle den Datenpunkt **Soll-Wert**. Min, Max und Schritt werden aus dem Objekt übernommen, falls es sie definiert; sonst gelten 5 – 30 in 0,5er-Schritten.
3. Stelle optional die **Ist-Temperatur**, den **Modus**, den **Fenster-/Türkontakt** und die weiteren Datenpunkte ein.
4. Stelle die Anzahl der **Presets** ein und trage je Button einen Eintrag ein.
5. Gestalte Karte, Bogen und Buttons, oder wende ein mitgeliefertes [Preset](../design-presets.md) an, z. B. **Thermostat Tile**.

---

## Aufbau

```
┌──────────────────────────────┐
│ [Fenster] Titel [Boost][Modus]│   Kopfzeile, nur wenn eines gesetzt ist
│                              │
│          ╭─────────╮         │
│         │    20°    │        │   Bedienung: Bogen, Slider oder +/–
│         │  Wohnen   │        │   mit Wert, Text, Ist-Wert,
│         │  Ist: 22° │        │   Luftfeuchte
│          ╰─────────╯         │
│                              │
│   [ ]  [ ]  [ ]  [ ]         │   Presets, nur wenn die Anzahl > 0 ist
└──────────────────────────────┘
```

Der Bogen nutzt den Platz, den Kopfzeile und Preset-Reihe übrig lassen.

---

## Einstellungen

### Common

| Einstellung | Beschreibung |
|-------------|--------------|
| **Soll-Wert (Zieltemperatur)** | Der Datenpunkt, der angezeigt und verändert wird. Min, Max und Schritt werden bei der Auswahl aus dem Objekt übernommen. |
| **Mindestwert / Maximalwert / Schritt** | Bereich und Schrittweite des Soll-Werts. Standard: 5, 30, 0,5. |
| **Bedienung** | **Bogen**, **Bogen mit Plus-/Minus-Tasten**, **Schieberegler**, **Plus-/Minus-Tasten** oder **Nur Anzeige**. |
| **Startwinkel / Endwinkel** | *(Bogen)* Form des Bogens. Standard 225 / 135 ergibt den klassischen 270°-Regler. |
| **Verzögerung vor dem Schreiben (ms)** | *(Plus/Minus)* Nach dem letzten Klick wird der Wert einmal nach dieser Zeit geschrieben, schnelle Klicks erzeugen so nur einen Schreibvorgang. Standard: 800. |
| **Schreibgeschützt** | Zeigt alles, ändert aber nichts: kein Ziehen, keine Tasten, keine Presets, kein Moduswechsel. |
| **Sperr-Datenpunkt** | Optionaler Datenpunkt, der die Bedienung sperrt, solange er `true` ist (bzw. einen anderen Wert als `false`, `0`, `off` oder leer hat). Der Wert wird weiterhin angezeigt. Ein Datenpunkt ohne Wert sperrt nicht. |
| **Sperre invertieren** | *(Nur mit Sperr-Datenpunkt)* Sperrt die Bedienung, solange der Datenpunkt `false` ist. |
| **Wert anzeigen** | Zeigt den Soll-Wert. |
| **Nachkommastellen / Dezimaltrenner / Einheit** | Format der angezeigten Werte. Ohne Angabe werden so viele Nachkommastellen wie beim Schritt verwendet. Standardeinheit: `°`. |
| **Beschriftung anzeigen / Text unter dem Wert** | Freier Text, z. B. der Raumname. Bindings werden unterstützt. |
| **Ist-Temperatur (optional)** | Datenpunkt der gemessenen Temperatur. Ohne Datenpunkt wird sie nicht angezeigt. |
| **Text der Ist-Temperatur** | Text mit `#` für den Wert, z. B. `Ist: #°`. |

Während du den Bogen ziehst oder auf Plus/Minus klickst, siehst du den gewählten Wert sofort. Er bleibt stehen, bis der Datenpunkt ihn bestätigt (höchstens 4 Sekunden), damit die Anzeige nicht zurückspringt.

Auf Touch-Geräten ziehst du den Daumen oder tippst auf den Bogen; ein Wisch über Bogen oder Mitte scrollt die Seite und ändert nichts.

Im Edit-Modus wird nichts geschrieben.

---

### inventwo - Thermostat-Modus (Auto/Manuell)

Optionaler Button oben rechts. Ohne Datenpunkt wird er nicht angezeigt.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Modus-Datenpunkt** | Der Datenpunkt des Modus. |
| **Wert für „Auto" / „Manuell"** | Die beiden Werte, als Text ohne Beachtung der Groß-/Kleinschreibung verglichen (`true`, `1`, `auto`, …). Zahlen werden auch als Zahlen verglichen. |
| **Per Klick umschalten** | Ein Klick auf den Button schreibt den jeweils anderen Wert. Aus: Der Button ist nur eine Anzeige. |
| **Modus-Text als Titel anzeigen** | Zeigt den Text des aktiven Modus oben in der Mitte. |
| **Text / Icon für „Auto" und „Manuell"** | Aussehen je Modus. Ein Button ohne Icon zeigt seinen Text. Im Zustand „Auto" ist der Button hervorgehoben. |

### inventwo - Thermostat-Fenster-/Türkontakt

Optionale Anzeige oben links. Sie sperrt den Soll-Wert nicht.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Fenster-/Tür-Datenpunkt** | Ohne Datenpunkt wird die Anzeige nicht angezeigt. |
| **Wert für „offen"** | Wird wie die Modus-Werte verglichen. |
| **Anzeigen** | **Immer** oder **Nur wenn offen**. |
| **Icon bei geschlossen / offen** | Icons für die beiden Zustände. |
| **Farbe / Hintergrund bei offen** | Farben des offenen Zustands. Standard: orange. |

### inventwo - Thermostat-Boost

Optionaler Umschalter oben rechts, neben dem Modus-Button, z. B. für den Boost der Homematic IP Thermostate. Ohne Datenpunkt wird er nicht angezeigt.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Boost-Datenpunkt** | Der Datenpunkt des Boost-Modus. |
| **Wert für „An" / „Aus"** | Die beiden Werte, die ein Klick abwechselnd schreibt. Standard: `true` / `false`. Der Button ist aktiv, solange der Datenpunkt den An-Wert hat, auch wenn das Gerät den Boost selbst beendet. |
| **Text / Icon** | Aussehen des Buttons. Ohne Icon zeigt er seinen Text. |
| **Farbe / Hintergrund aktiv** | Farben bei eingeschaltetem Boost. Leer: wie bei den anderen kleinen Buttons. |

### inventwo - Thermostat-Presets

Buttons unten, die einen festen Wert setzen, z. B. für die Wohlfühltemperatur oder zum schnellen Hochheizen.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Anzahl der Preset-Buttons** | Wie viele Buttons. **0** blendet die Reihe aus. Danach änderst du die Anzahl in der Gruppe der Presets. |
| **Wert** *(je Preset)* | Wird sofort in den Soll-Wert geschrieben, ohne die Verzögerung der Plus-/Minus-Tasten. |
| **Eigener Datenpunkt (optional)** *(je Preset)* | Wenn gesetzt, wird der Wert stattdessen dorthin geschrieben, z. B. für einen **Aus**-Button mit `false`. Der Button ist aktiv, solange dieser Datenpunkt den Wert hat. |
| **Icon / Text** *(je Preset)* | Aussehen des Buttons. Mit beidem steht der Text unter dem Icon. |

Ohne eigenen Datenpunkt ist ein Preset **aktiv**, solange der Soll-Wert seinem Wert entspricht (Toleranz: halber Schritt). So leuchtet der passende Button.

### inventwo - Thermostat-Luftfeuchtigkeit

| Einstellung | Beschreibung |
|-------------|--------------|
| **Luftfeuchte-Datenpunkt (optional)** | Ohne Datenpunkt wird keine Luftfeuchte angezeigt. |
| **Text der Luftfeuchte** | Text mit `#`, z. B. `#%` oder `#% Luftfeuchte`. |
| **Icon / Größe / Farbe der Luftfeuchte** | Aussehen der Zeile unter der Ist-Temperatur. |

### inventwo - Thermostat-Heizanzeige

| Einstellung | Beschreibung |
|-------------|--------------|
| **Ventil-/Heiz-Datenpunkt** | Ohne Datenpunkt wird nichts angezeigt. |
| **Wert für „heizt"** | Leer: aktiv, solange der Datenpunkt `true` oder größer als 0 ist (Ventilstellung in Prozent). Sonst zählt nur dieser Wert. |
| **Anzeige** | **Leuchten um den Bogen**, **Icon** oder **Leuchten und Icon**. |
| **Icon / Größe / Farbe, Leuchtfarbe / Unschärfe** | Aussehen der Anzeige. |

### inventwo - Thermostat-Layout

Nur für **Bogen** und **Bogen mit Plus-/Minus-Tasten**. Mit **Standard** bleibt alles wie oben beschrieben.

| Einstellung | Beschreibung |
|-------------|--------------|
| **Layout** | **Standard** oder **Eigenes**. |
| **Anzahl der Elemente** | Wie viele Einträge die Liste hat. Bei 0 wird das Standard-Layout gezeigt. |
| **Element** *(je Eintrag)* | Soll-Wert, Text unter dem Wert, Ist-Temperatur, Luftfeuchtigkeit, Heiz-Icon, Plus-/Minus-Tasten, Minus-Taste, Plus-Taste, Modus-Titel, Modus-Button, Fenster-/Türanzeige oder Boost-Button. |
| **Platzierung** *(je Eintrag)* | **Im Stapel**: in der Mitte, auf einem der Plätze der eingetragenen Elemente. **Frei**: eigene Position, verschiebt keine anderen Elemente. |
| **X- / Y-Versatz** *(nur frei)* | Abstand von der Mitte des Bogens in Prozent seiner Größe. Negative Werte: nach links bzw. oben. |

Bei **Eigenes** trägst du nur die Elemente ein, die du verschieben oder umsortieren willst. Alle anderen bleiben an ihrem Platz, Modus-Titel, Modus-Button, Fenster und Boost in der Kopfzeile. Ein eingetragenes Element **im Stapel** behält seinen Platz. Trägst du mehrere ein, belegen sie ihre Plätze in der Reihenfolge der Liste: Zwei Einträge „Text unter dem Wert“ und „Soll-Wert“ setzen also den Text über den Wert. Zum Umsortieren nutzt du die Pfeile an den Einträgen. Was ein Element zeigt und wie es aussieht, stellst du weiter in seiner eigenen Gruppe ein, dort blendest du es auch aus; die Tasten gibt es nur mit **Bogen mit Plus-/Minus-Tasten**.

**Beispiel „links offen":** Startwinkel 315, Endwinkel 225, Plus-Taste frei bei X -40 / Y -20, Minus-Taste frei bei X -40 / Y 20.

### Farbzonen

Wie im [Radial Slider Widget](radial-slider-widget.md): Der Bogen ändert seine Farbe mit dem Wert, z. B. von blau nach orange. Optional übernimmt auch der Wert die Zonenfarbe.

---

### Aussehen

| Gruppe | Beschreibung |
|--------|--------------|
| **inventwo - Thermostat-Karte** | Hintergrund (auch Verläufe), Eckenradius, Innenabstand, Rahmen und Schatten der Karte. |
| **inventwo - Radial track / Radial thumb** | Spur, aktive Farbe, Breite, Regler und Schatten; gilt auch für den Schieberegler. Die Reglergröße ist standardmäßig 0 (kein Regler). |
| **inventwo - Thermostat-Texte** | Größe und Farbe von Wert, Text und Ist-Temperatur. |
| **inventwo - Thermostat-Tasten und Schieberegler** | Größe, Eckenradius und Farben der Plus-/Minus-Tasten; Höhe der Schieberegler-Bahn. |
| **inventwo - Thermostat-Buttons (Aussehen)** | Größe, Icongröße, Eckenradius, Abstand, Farben, Rahmen und Leuchten der kleinen Buttons (Modus, Fenster, Presets) sowie Größe und Farbe des Titels. |

**Von Widget:** Die Gruppen Karte, Bogen, Texte, Tasten und kleine Buttons können ihr Aussehen von einem anderen Thermostat Widget übernehmen. Der Bogen kann auch von einem Radial Slider Widget übernehmen. Solange ein Widget gewählt ist, sind die eigenen Felder der Gruppe ausgeblendet.

---

## Themes und Presets

Das Widget unterstützt [Themes](../themes.md) und [Design-Presets](../design-presets.md). Sieben mitgelieferte Presets sind dabei:

| Preset | Bedienung |
|--------|-----------|
| **Thermostat Tile** | Bogen, dunkle Karte wie im Bild oben |
| **Thermostat Plus/Minus** | Bogen mit Plus-/Minus-Tasten in der Mitte |
| **Thermostat Slider** | Horizontaler Schieberegler |
| **Thermostat Open Left** | Links offener Bogen, Plus und Minus in der Öffnung (eigenes Layout) |
| **Thermostat Buttons Bottom** | Plus/Minus unten in der Bogenöffnung (eigenes Layout) |
| **Thermostat Target/Actual** | Soll groß und Ist kleiner nebeneinander (eigenes Layout) |
| **Thermostat Half Circle** | Halbkreis-Bogen mit Plus-/Minus-Tasten |

Ein Preset enthält nur das Aussehen, nie Datenpunkte, Texte, Icons oder Werte.

---

## Tipps

- **Schnell hochheizen:** Lege neben der Wohlfühltemperatur ein Preset mit einem hohen Wert an, z. B. 25. Der passende Button leuchtet.
- **Aus-Button:** Gib einem Preset einen eigenen Datenpunkt (z. B. den Ein-/Aus-Zustand) und den Wert `false`.
- **Viele Kacheln, ein Look:** Gestalte ein Thermostat und wähle es in den anderen als **Von Widget**, oder nutze ein Preset oder ein Theme.
- **Heizleuchten:** Verbinde den Ventil-Datenpunkt und lasse die **Anzeige** auf **Leuchten um den Bogen**.

---

## Siehe auch

- [Radial Slider Widget](radial-slider-widget.md) — der Bogen allein, mit Skala und Zeiger
- [Slider Widget](slider-widget.md) — ein gerader Schieberegler
- [Presets](../design-presets.md) und [Themes](../themes.md)
