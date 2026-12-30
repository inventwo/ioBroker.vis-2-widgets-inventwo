> 🌐 [English](../en/index.md) | **Deutsch**

# inventwo Widgets für ioBroker VIS 2 — Benutzerhandbuch

Willkommen zur inventwo-Widget-Dokumentation. Dieser Leitfaden erklärt, wie du jedes Widget im VIS-2-Editor verwendest, um dein eigenes Smart-Home-Dashboard zu bauen.

## Was sind inventwo Widgets?

Das inventwo-Widget-Set fügt VIS 2 hochgradig anpassbare Kacheln, Steuerelemente und Anzeigeelemente hinzu. Das gesamte Styling wird direkt in der Seitenleiste des VIS-2-Editors vorgenommen — keine CSS-Kenntnisse erforderlich.

---

## Widget-Übersicht

### Universal Widget
**Das leistungsstärkste Widget im Set.** Eine Kachel, die als Schaltfläche, Schalter, Navigationslink, Dialog-Öffner oder reine Status-Anzeige fungieren kann — und ihr Aussehen je nach Datenpunktwert ändert.

→ [Universal Widget](widgets/universal-widget.md)

![Universal Widget](../en/img/widget-universal.png)

---

### Slider
**Ein horizontaler oder vertikaler Schieberegler für numerische Werte.** Ziehe den Regler, um einen Wert einzustellen, z. B. Helligkeit, Temperatur oder Lautstärke. Vollständig anpassbar — Schienen­farbe, aktive Farbe, Regler­form und Stufenmarkierungen.

→ [Slider Widget](widgets/slider-widget.md)

![Slider Widget](../en/img/widget-slider.png)

---

### Radial Slider
**Ein kreisförmiger Bogenschieberegler für numerische Werte.** Funktioniert genauso wie der normale Schieberegler, wird aber als rundes Drehregler-Element angezeigt — ideal für Thermostat-Kacheln.

→ [Radial Slider Widget](widgets/radial-slider-widget.md)

![Radial Slider Widget](../en/img/widget-radial-slider.png)

---

### Thermostat
**Eine komplette Heizungskachel.** Solltemperatur als Bogen, Schieberegler oder Plus-/Minus-Tasten, dazu Ist-Temperatur, Auto/Manuell-Button, Fensterkontakt, Preset-Buttons und Luftfeuchte — jedes Element ist optional.

→ [Thermostat Widget](widgets/thermostat-widget.md)

![Thermostat Widget](../en/img/widget-thermostat.png)

---

### Rollladen
**Ein Fenster mit Rollladen oder Jalousie.** Ein oder zwei Flügel mit Zustand geöffnet/gekippt, Position, Auf/Stopp/Zu und Positionstasten.

→ [Rollladen Widget](widgets/shutter-widget.md)

![Rollladen Widget](../en/img/widget-shutter.png)

---

### Markise
**Eine Markise in der Draufsicht**, drehbar für Grundrisse, mit Position, Einfahren/Stopp/Ausfahren, Positionstasten und Sperranzeige.

→ [Markise Widget](widgets/awning-widget.md)

---

### Diagramm
**Verläufe eines oder mehrerer Datenpunkte.** Linien, Flächen mit ausblendendem Verlauf oder Balken, Legende als Liste oder Tabelle, inklusive Themes.

→ [Diagramm Widget](widgets/chart-widget.md)

---

### Registerkarten
**Reiter, die je eine eigene View zeigen.** Leiste oben, unten, links oder rechts, mit Start-Reiter und eigenen Farben je Reiter.

→ [Registerkarten Widget](widgets/tabs-widget.md)

![Registerkarten Widget](../en/img/widget-tabs.png)

---

### Switch
**Ein Umschalter für Ein/Aus oder beliebige Zwei-Zustand-Datenpunkte.** Sieht aus wie ein klassischer Ein/Aus-Schalter. Track und Thumb sind unabhängig voneinander gestaltbar.

→ [Switch Widget](widgets/switch-widget.md)

![Switch Widget](../en/img/widget-switch.png)

---

### Checkbox
**Eine Checkbox für Ein/Aus oder beliebige Zwei-Zustand-Datenpunkte.** Einfacher als der Switch — nur eine Checkbox mit Label.

→ [Checkbox Widget](widgets/checkbox-widget.md)

![Checkbox Widget](../en/img/widget-checkbox.png)

---

### Table
**Zeigt einen JSON-Array-Datenpunkt als formatierte Tabelle an.** Spalten sortieren, Zeilen filtern, Zeilen farblich hervorheben und Zellen als Text, Zahlen, Datum/Uhrzeit oder Bilder formatieren.

→ [Table Widget](widgets/table-widget.md)

![Table Widget](../en/img/widget-table.png)

---

### Dropdown
**Ein Auswahlmenü, das seine Optionen aus der States-Liste eines ioBroker-Objekts lädt.** Wähle einen Wert aus und er wird zurück in den Datenpunkt geschrieben.

→ [Dropdown Widget](widgets/dropdown-widget.md)

![Dropdown Widget](../en/img/widget-dropdown.png)

---

### Eingabe
**Ein Eingabefeld für Text, Zahlen, Uhrzeit, Datum oder Datum und Uhrzeit.** Ein Widget, die Eingabeart wird gewählt; mit Präfix und Suffix, Grenzen, Formaten und Schreibschutz.

→ [Eingabe-Widget](widgets/input-widget.md)

---

### Marquee
**Laufschrift aus einem Datenpunkt oder manuell eingegebenem Text.** Nützlich für Nachrichten-Ticker, Status­meldungen oder lange Texte, die nicht in einen festen Bereich passen.

→ [Marquee Widget](widgets/marquee-widget.md)

---

### Value List
**Teilt einen Textwert in eine formatierte Aufzählungsliste auf.** Ideal zum Anzeigen von komma- oder zeilenumbruch-getrennten Werten als lesbare Liste.

→ [Value List Widget](widgets/value-list-widget.md)

---

### Calendar
**Eine vollständige Monatskalenderansicht.** Funktioniert als Datepicker (Datum lesen und schreiben), als schreibgeschützte Datumsanzeige oder als "Heute"-Hervorhebung — frei kombinierbar, mit voller Farb- und Layout-Anpassung.

→ [Calendar Widget](widgets/calendar-widget.md)

---

### Terminkalender
**Zeigt Termine in einer Ansicht im Google-Calendar-Stil.** Monats-, Wochen-, Tages-, Mehrmonats- und Listen-Ansichten, mehrere Kalender gleichzeitig mit Legende und Farbregeln nach Termintitel. Liest das JSON des ioBroker-Adapters **ical** direkt.

→ [Terminkalender Widget](widgets/event-calendar-widget.md)

---

### Theme-Anpassung
**Lässt Nutzer das Aussehen zur Laufzeit ändern.** Theme-Karten für alle Themes, View-Hintergrund, Farben mit Vorschlägen und Farbwähler, Ecken, Rahmen, Schatten und Schrift, z. B. auf einem Wandtablet — für alle Geräte oder nur das aktuelle.

![Theme-Anpassung](../../img/theme_customizer_de.png)

→ [Widget Theme-Anpassung](widgets/theme-customizer-widget.md)

---

### Effekte
**Schnee, Regen, Konfetti, Matrix und mehr.** In einer Kachel, vor dem Bildschirm oder hinter den Widgets, mit eigenen Farben, Formen und Emojis.

→ [Effekte Widget](widgets/effects-widget.md)

---

## Presets

Fertige Formen für jedes Widget — Karten, Kacheln, Segment-Buttons, Uhren, Farbrad, Anzeigen, Ringe, Agenda und mehr. Der Eintrag **Presets** in der Widget-Palette zeigt sie mit Vorschaubild und fügt mit einem Klick ein neues Widget in die Ansicht ein; Vorlagen wie **Analog Clock** oder **Progress Ring** richten das Widget gleich mit ein, sodass du nur noch den Datenpunkt wählst. Speichere eigene Presets, wende sie auf mehrere Widgets auf einmal an, kopiere Designs oder exportiere und importiere sie als Datei. Datenpunkte, Texte und Aktionen werden nie übertragen.

![Preset-Galerie](../../img/presets_gallery_de.png)

→ [Presets](design-presets.md)

---

## Themes

Kopple Widgets an ein Theme — einen gemeinsamen Satz aus Farben, Ecken, Rahmen, Schatten und Schrift — und gestalte das ganze Dashboard an einer Stelle um. Dreizehn Themes sind mitgeliefert, im Theme-Manager legst du eigene an.

![Dasselbe Dashboard in den mitgelieferten Themes](../../img/themes_overview.png)

 Jeder Theme-Wert ist ein Datenpunkt, sodass Skripte zwischen einem hellen und einem dunklen Theme wechseln oder die Akzentfarbe ändern können. Die Werte stehen außerdem als CSS-Variablen bereit, z. B. `var(--iw-background)` als View-Hintergrund (siehe [View-Hintergrund mit dem Theme wechseln](themes.md#view-hintergrund-mit-dem-theme-wechseln)).

→ [Themes](themes.md)

---

## Umstieg von vis-1?

Die Adapter-Einstellungen enthalten einen Assistenten, der die alten Widgets des vis-1-Adapters **vis-inventwo** in einem importierten Projekt auf die Widgets dieses Sets umstellt.

→ [inventwo-vis-1-Widgets migrieren](migration.md)

---

## Wo anfangen?

- **Bedienfeld mit Schaltflächen aufbauen?** → [Universal Widget](widgets/universal-widget.md)
- **Dimmer oder Temperatur steuern?** → [Slider Widget](widgets/slider-widget.md) oder [Radial Slider Widget](widgets/radial-slider-widget.md)
- **Eine Heizungskachel bauen?** → [Thermostat Widget](widgets/thermostat-widget.md)
- **Rollläden, Jalousien und Fensterkontakte?** → [Rollladen Widget](widgets/shutter-widget.md)
- **Markise?** → [Markise Widget](widgets/awning-widget.md)
- **Temperaturen oder Verbrauch im Zeitverlauf?** → [Diagramm Widget](widgets/chart-widget.md)
- **Mehrere Views an einer Stelle?** → [Registerkarten Widget](widgets/tabs-widget.md)
- **Einfache Ein/Aus-Steuerung?** → [Switch Widget](widgets/switch-widget.md) oder [Checkbox Widget](widgets/checkbox-widget.md)
- **Tabellendaten anzeigen?** → [Table Widget](widgets/table-widget.md)
- **Ein Datum auswählen oder anzeigen?** → [Calendar Widget](widgets/calendar-widget.md)
- **Termine anzeigen?** → [Terminkalender Widget](widgets/event-calendar-widget.md)
- **Modus oder Szene auswählen?** → [Dropdown Widget](widgets/dropdown-widget.md)
- **Text, Zahl, Uhrzeit oder Datum eingeben?** → [Eingabe-Widget](widgets/input-widget.md)
- **Ein Look für alle Widgets, hell und dunkel?** → [Themes](themes.md)
