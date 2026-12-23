> 🌐 [English](../../en/widgets/input-widget.md) | **Deutsch**

# Eingabe-Widget

Das Eingabe-Widget ist ein Eingabefeld für einen Datenpunkt. Ein Widget deckt **Text**, **Zahlen**, **Uhrzeit**, **Datum** sowie **Datum und Uhrzeit** ab – die Eingabeart wählst du in den Einstellungen. Das Aussehen ist wie bei den anderen Widgets frei einstellbar, und das Widget funktioniert mit [Themes](../themes.md) und [Presets](../design-presets.md).

---

## Widget hinzufügen

1. Ziehe **Eingabe** aus der Widget-Liste **inventwo design** in deine Ansicht.
2. Klicke auf **Objekt-ID** und wähle deinen Datenpunkt.
3. Wähle die **Eingabeart**.
4. Gib optional einen **Titel**, ein **Präfix** oder ein **Suffix** (z. B. `°C`) an.
5. Gestalte das Widget in der Gruppe **inventwo - Eingabe**.

---

## Einstellungen

### Allgemein

| Einstellung | Was sie macht |
|-------------|---------------|
| **Objekt-ID** | Der Datenpunkt, den das Feld liest und schreibt. |
| **Eingabeart** | **Text**, **Zahl**, **Uhrzeit**, **Datum** oder **Datum und Uhrzeit**. |
| **Schreibgeschützt** | Zeigt den Wert nur an; er kann nicht geändert werden. |
| **Sperr-Datenpunkt** | Optionaler Datenpunkt, der die Bedienung sperrt, solange er `true` ist (bzw. einen anderen Wert als `false`, `0`, `off` oder leer hat). Der Wert wird weiterhin angezeigt. Ein Datenpunkt ohne Wert sperrt nicht. |
| **Sperre invertieren** | *(Nur mit Sperr-Datenpunkt)* Sperrt die Bedienung, solange der Datenpunkt `false` ist. |
| **Titel** | Optionale Beschriftung über dem Feld. |
| **Platzhalter** | Text, der angezeigt wird, solange das Feld leer ist. |
| **Präfix** / **Suffix** | Fester Text vor oder hinter dem Wert, z. B. `€` oder `°C`. Wird nicht in den Datenpunkt geschrieben. |

### Text und Zahl

| Einstellung | Was sie macht |
|-------------|---------------|
| **Maximale Länge (Zeichen)** | Maximale Anzahl der Zeichen, die eingegeben werden können. Leer oder `0`: keine Begrenzung. |
| **Minimum** / **Maximum** | (nur Zahl) Grenzen des Wertes. Eine Eingabe außerhalb wird auf die nächste Grenze gesetzt. |
| **Schritt** | (nur Zahl) Änderung pro Druck auf die Pfeiltasten hoch/runter und auf die Plus-/Minus-Buttons. Standard `1`. |
| **Plus- und Minus-Buttons** | (nur Zahl) **Keine**, **Minus links, Plus rechts**, **Beide links** oder **Beide rechts**. Ein Druck ändert den Wert um die Schrittweite und schreibt ihn sofort, innerhalb von Minimum und Maximum. |
| **Nachkommastellen** | (nur Zahl) Anzahl der angezeigten und geschriebenen Nachkommastellen. Leer: wie eingegeben. |

Text und Zahlen werden bei **Enter** oder beim Verlassen des Feldes geschrieben. **Esc** verwirft die Eingabe. Zahlen akzeptieren Komma oder Punkt als Dezimaltrenner. Ist der Datenpunkt ein String, wird die Zahl als Text geschrieben.

### Datum und Uhrzeit

| Einstellung | Was sie macht |
|-------------|---------------|
| **Format im Datenpunkt** | Wie der Wert gespeichert wird. Uhrzeit: Text `HH:mm`, Text `HH:mm:ss`, Sekunden seit Mitternacht oder Zeitstempel in ms. Datum: Text `YYYY-MM-DD` oder Zeitstempel in ms. Datum und Uhrzeit: Text `YYYY-MM-DDTHH:mm:ss` oder Zeitstempel in ms. |
| **Uhrzeit-Auswahl** | (Uhrzeit, Datum und Uhrzeit) **Listen**: Stunden und Minuten werden in Spalten gescrollt, wie beim Picker des Browsers. **Ziffernblatt**: eine Uhr; darüber steht die gewählte Uhrzeit, sodass man auch zwischen den Strichen sieht, welche Minute getroffen wurde. |
| **Sekunden anzeigen und auswählen** | (Uhrzeit, Datum und Uhrzeit) Sekunden können gewählt werden und werden angezeigt. |
| **Anzeigeformat** | Format des angezeigten Wertes, z. B. `DD.MM.YYYY hh:mm`. Leer: `hh:mm`, `DD.MM.YYYY` bzw. `DD.MM.YYYY hh:mm`. |

Platzhalter des Anzeigeformats: `YYYY` `YY` Jahr, `MM` `M` Monat, `DD` `D` Tag, `hh` `h` Stunde (24 h), `mm` `m` Minute, `ss` `s` Sekunde, `WDL` Wochentag lang, `WD` Wochentag kurz, `KW` `K` Kalenderwoche.

Ein Tippen oder Klicken auf das Feld öffnet eine Auswahl (Kalender und/oder Uhrzeit) in den Farben des Widgets; mit **OK** wird die Auswahl geschrieben. Bei *Datum und Uhrzeit* wechselst du über die beiden Symbole unten zwischen Kalender und Uhrzeit. Die Texte der Auswahl folgen der Sprache des Browsers. Beim Format *Zeitstempel* bleibt der nicht gewählte Teil unverändert: Eine Uhrzeit behält das Datum des alten Wertes (sonst heute), ein Datum behält die Uhrzeit.

---

### inventwo — Eingabe

| Einstellung | Was sie macht |
|-------------|---------------|
| **Aus Widget** | Übernimmt alle Gestaltungseinstellungen von einem anderen Eingabe-Widget. |
| **Textausrichtung** | Links, zentriert oder rechts. |
| **Schriftgröße**, **Textfarbe** | Aussehen des Wertes. |
| **Farbe von Präfix und Suffix**, **Farbe des Platzhalters**, **Farbe der Buttons** | Farben der festen Texte und der Plus-/Minus-Buttons. |
| **Hintergrund**, **Rahmenfarbe**, **Rahmenbreite**, **Eckenradius** | Das Feld. |
| **Hervorhebungsfarbe** | Rahmenfarbe, solange das Feld den Fokus hat. |
| **Innenabstand links/rechts** | Abstand zwischen Rahmen und Inhalt. |
| **Titel**-Einstellungen | Größe, Farbe und Abstände des Titels. |
| **Schatten des Eingabefelds** / **Widget-Schatten** | Schatten des Feldes und des ganzen Widgets. |

---

## Themes und Presets

Alle Farben, die Rahmenbreite, der Eckenradius und die Schriftgröße folgen einem gekoppelten [Theme](../themes.md), solange du sie leer lässt. Die ganze Gruppe **inventwo - Eingabe** lässt sich als [Preset](../design-presets.md) speichern; Datenpunkt, Eingabeart, Grenzen, Formate und Texte gehören nicht zu einem Preset.

---

## Siehe auch

- [Dropdown-Widget](dropdown-widget.md) — einen Wert aus einer Liste wählen
- [Kalender-Widget](calendar-widget.md) — ein Datum im Kalender wählen
- [Slider-Widget](slider-widget.md) — eine Zahl mit einem Schieberegler einstellen
