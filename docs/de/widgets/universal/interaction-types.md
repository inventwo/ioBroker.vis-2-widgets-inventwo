> 🌐 [English](../../../en/widgets/universal/interaction-types.md) | **Deutsch**

# Universal Widget — Interaktionstypen

Die **Typ**-Einstellung in der Gruppe **Common** legt fest, was passiert, wenn ein Benutzer auf die Universal-Widget-Kachel klickt. Wähle den Typ, der zu deinem Anwendungsfall passt.

---

## Leere Wertefelder

Bei **Switch**, **Button** und **View in dialog** dürfen **Wert true**, **Wert false** und der **Wert** eines Zustands leer bleiben. Was dann gilt, hängt vom Typ des Datenpunkts ab:

| Datenpunkt | Leeres **Wert true** / **Wert** eines Zustands | Leeres **Wert false** |
|------------|------------------------------------------------|-----------------------|
| Boolean | `true` | `false` |
| String | leerer Text | leerer Text |
| Zahl und andere | es wird nichts geschrieben | es wird nichts geschrieben |

Auch die Anzeige berücksichtigt das: Ein Zustand ohne **Wert** (bei leerem **Wert true**) ist bei einem Boolean-Datenpunkt aktiv, wenn dieser `true` ist. Trifft gleichzeitig ein Zustand mit eingetragenem Wert zu, hat dieser Vorrang. Das gilt nur für den Vergleich **gleich**.

---

## Switch

**Einsatz:** Einen Datenpunkt zwischen zwei Werten umschalten — Ein/Aus, Offen/Geschlossen, Auto/Manuell oder jedes andere Wertepaar.

**Funktionsweise:** Jeder Klick wechselt zwischen **Wert true** und **Wert false**. Wenn der aktuelle Datenpunktwert **Wert true** entspricht, schreibt ein Klick **Wert false**, und umgekehrt.

**Einstellungen:**
- **Objekt-ID** — Der Datenpunkt, in den geschrieben wird.
- **Wert true** — Wert, der für den "Ein"-Zustand geschrieben wird.
- **Wert false** — Wert, der für den "Aus"-Zustand geschrieben wird.

**Tipp:** Im **Separated buttons**-Modus schreibt jede Schaltfläche den Wert ihres eigenen Zustands — das macht das Universal Widget zu einem Mehrfach-Optionsselektor.

---

## Button

**Einsatz:** Eine Aktion auslösen — eine Szene aktivieren, einen Befehl senden, einen bestimmten Wert setzen.

**Funktionsweise:** Jeder Klick schreibt **Wert true** in den Datenpunkt.

**Einstellungen:**
- **Objekt-ID** — Der Datenpunkt, in den geschrieben wird.
- **Wert true** — Der beim Klick geschriebene Wert.
- **Wert zurücksetzen nach (ms)** — Schreibt nach dieser Zeit in Millisekunden den Wert zurück, den der Datenpunkt vor dem Klick hatte, z. B. um einen Dimmer wieder auf die vorherige Helligkeit zu setzen. Erneute Klicks während der laufenden Zeit starten sie neu, der gemerkte Wert bleibt erhalten. `0` schaltet es ab. Nicht zusammen mit **Wert halten** verfügbar.
- **Wert halten** — Bei Aktivierung wird der Wert geschrieben, wenn die Schaltfläche gedrückt wird, und der Datenpunkt wird auf seinen vorherigen Wert zurückgesetzt, wenn die Schaltfläche losgelassen wird. Das erzeugt ein "Halten zum Aktivieren"-Verhalten (z. B. für Aktionen, die so lange andauern, wie die Taste gedrückt wird).

  > **Touchscreens:** Nur bei aktivem **Wert halten** blockiert das Widget Touch-Gesten (Scrollen, Zoomen), damit das Halten nicht vom Browser abgebrochen wird. In allen anderen Fällen lässt sich die Seite auch mit dem Finger über dem Widget scrollen und zoomen; eine Wischgeste löst dabei keine Aktion aus.

---

## Nav

**Einsatz:** Zwischen VIS-Ansichten navigieren — Raumauswahl-Kacheln, Menükacheln.

**Funktionsweise:** Ein Klick auf die Kachel wechselt VIS zur konfigurierten **View**.

**Einstellungen:**
- **Sicht** — Die VIS-Ansicht, die beim Klick geöffnet wird. (Sichtbar, wenn nicht im **Separated buttons**-Modus.)
- **Wert true** — Optional. Wenn gesetzt, verwendet der Zustandsvergleich dieses Werts, um zu erkennen, wann die Zielansicht die aktuell aktive ist (für visuelle Hervorhebung).
- **Passwortschutz** — Wenn aktiviert, muss der Benutzer vor der Navigation ein Passwort oder eine PIN eingeben. Siehe [Passwort- / PIN-Schutz](#passwort---pin-schutz).

**Tipp:** Konfiguriere einen zweiten Zustand, der zutrifft, wenn die Zielansicht aktiv ist (Vergleich nach Ansicht oder Wert), und gib ihm eine andere Hintergrund-/Rahmenfarbe. Damit wird die aktive Raumkachel in deiner Navigationsleiste hervorgehoben.

---

## Read only

**Einsatz:** Statusanzeigen, die einen Wert anzeigen, aber nicht auf Klicks reagieren dürfen.

**Funktionsweise:** Die Kachel liest den Datenpunktwert und wechselt zwischen den konfigurierten visuellen Zuständen — aber alle Klick-Interaktionen werden vollständig ignoriert.

**Einstellungen:**
- **Objekt-ID** — Der Datenpunkt, der gelesen wird.

---

## View in dialog

**Einsatz:** Eine Detailansicht als Overlay-Popup öffnen, ohne die aktuelle Dashboard-Seite zu verlassen.

**Funktionsweise:** Ein Klick auf die Kachel öffnet ein Dialogfenster mit der konfigurierten VIS-Ansicht darin.

**Einstellungen (in der Common-Gruppe):**
- **Sicht** — Die VIS-Ansicht, die im Dialog angezeigt werden soll.
- **Objekt-ID** — Optional. Damit kann ein Skript oder ein anderes Widget den Dialog öffnen und schließen (siehe unten).
- **Wert true** — Der Wert der Objekt-ID, bei dem der Dialog geöffnet ist.

**Öffnen und Schließen per Datenpunkt:** Ist eine **Objekt-ID** gesetzt, folgt der Dialog ihrem Wert: Er öffnet sich, sobald der Datenpunkt **Wert true** enthält, und schließt sich bei jedem anderen Wert. So kann ein Skript den Dialog öffnen (z. B. wenn es an der Tür klingelt) und wieder schließen — auf allen Geräten, die die Ansicht anzeigen. Ein Klick auf die Kachel öffnet den Dialog weiterhin lokal.

**Dialog-Einstellungen (in der Gruppe "Type — View in dialog"):**

| Einstellung | Beschreibung |
|-------------|--------------|
| **Dialog Vollbild** | Dehnt den Dialog auf den gesamten Bildschirm aus. |
| **Durch Klicken von außen schließen** | Ein Klick außerhalb des Dialogs schließt ihn. (Im Vollbildmodus nicht verfügbar.) |
| **Beim Schließen Wert false setzen** | Wird der Dialog lokal geschlossen (Schließen-Schaltfläche, Klick außerhalb / Escape, *Nach x Sekunden schließen*), wird *Wert false* auf die Objekt-ID geschrieben – aber nur, wenn sie noch *Wert true* enthält. Von Skripten gesetzte Werte werden nie überschrieben. Für ein leeres *Wert false* siehe [Leere Wertefelder](#leere-wertefelder). |
| **Dialogbreite** | Breite des Dialogs in Pixeln. |
| **Dialoghöhe** | Höhe des Dialogs in Pixeln. |
| **Innenabstand** | Abstand zwischen dem Dialog-Rahmen und der eingebetteten Ansicht darin. |
| **Nach x Sekunden schließen** | Schließt den Dialog automatisch nach dieser Anzahl von Sekunden. Bei 0 deaktiviert. |
| **Hintergrund** | Hintergrundfarbe hinter der eingebetteten Ansicht im Dialog. |
| **Position** | Wo der Dialog erscheint: Center, Top, Bottom, Left, Right, Top left, Top right, Bottom left, Bottom right oder benutzerdefinierte X/Y-Koordinaten. |

**Titelleisten-Einstellungen:**

| Einstellung | Beschreibung |
|-------------|--------------|
| **Verstecken** | Versteckt die Titelleiste vollständig. |
| **Dialogtitel** | Text, der in der Titelleiste angezeigt wird. |
| **Titelfarbe** | Farbe des Titeltexts. |
| **Titel Schriftgröße** | Schriftgröße des Titeltexts. |
| **Titel Abstand oben/unten/links/rechts** | Abstand um den Titeltext herum. |

**Schließen-Schaltfläche-Einstellungen:**

| Einstellung | Beschreibung |
|-------------|--------------|
| **Hintergrund Schließen-Schaltfläche** | Hintergrundfarbe der × Schließen-Schaltfläche. |
| **Farbe Schließen-Schaltfläche** | Icon-Farbe der × Schließen-Schaltfläche. |
| **Größe Schließen-Schaltfläche** | Größe der Schließen-Schaltfläche. |

**Dialog border radius:** Runde jede Ecke des Dialogfelds unabhängig (oben links, oben rechts, unten rechts, unten links).

---

## Increase/decrease value

**Einsatz:** Plus- und Minus-Schrittschaltflächen — einen Temperatursollwert, Helligkeitswert oder ähnlichen numerischen Wert schrittweise anpassen.

**Funktionsweise:** Ein Klick liest den aktuellen Datenpunktwert und addiert das konfigurierte Delta. Verwende ein positives Delta zum Erhöhen (+), ein negatives Delta zum Verringern (–).

**Einstellungen:**
- **Objekt-ID** — Der numerische Datenpunkt, der erhöht/verringert werden soll.
- **Wert true** — Das Delta, das bei jedem Klick zum aktuellen Wert addiert wird. Gib eine negative Zahl ein, um zu verringern.

**Beispiel:** Um ein +/–-Schaltflächen-Paar für einen Sollwert zu erstellen:
1. Füge zwei Universal-Widget-Kacheln nebeneinander ein.
2. Erste Kachel: Type = Increase/decrease value, Value true = `0.5`
3. Zweite Kachel: Type = Increase/decrease value, Value true = `-0.5`

---

## Send HTTP request / Open URL

**Einsatz:** HTTP-Aktionen auslösen — Geräte über ihre lokale Web-API steuern, einen Kamera-Stream öffnen oder zu einer externen Seite navigieren.

**Einstellungen:**
- **URL** — Die vollständige URL, die aufgerufen oder geöffnet werden soll.
- **HTTP-Typ:**
  - **Send request** — Sendet eine HTTP-GET-Anfrage im Hintergrund. Die Seite navigiert nicht. Damit wird ein API-Endpunkt ausgelöst.
  - **Open URL** — Navigiert den aktuellen Browser-Tab zur URL.
  - **Open URL in new tab** — Öffnet die URL in einem neuen Browser-Tab.

---

## Passwort- / PIN-Schutz

**Einsatz:** Kacheln, die nicht versehentlich oder nicht von jedem ausgelöst werden sollen — Alarmanlage unscharf schalten, Türschloss oder Garagentor öffnen, Heizung abschalten.

**Funktionsweise:** Ein Klick auf die Kachel öffnet zuerst einen Eingabedialog. Erst nach dem richtigen Passwort bzw. der richtigen PIN wird die Aktion der Kachel ausgeführt: Der Wert wird geschrieben, die Ansicht gewechselt, der Dialog geöffnet oder die HTTP-Anfrage gesendet. Eine falsche Eingabe oder **Abbrechen** bewirkt nichts.

Verfügbar für alle Typen außer **Read only** und nicht für eine **Taste** mit **Wert halten**.

**Einstellungen (in der Common-Gruppe):**
- **Passwortschutz** — Schaltet den Schutz ein.
- **Eingabetyp** — Wähle zwischen **Password** (verdeckte Texteingabe) und **PIN** (numerisches PIN-Feld).
- **Passwort / PIN** — Das Passwort oder die PIN, die der Benutzer eingeben muss. Ohne Wert ist der Schutz nicht aktiv.

> **Sicherheitshinweis:** Das Passwort liegt im Klartext im vis-Projekt und wird im Browser geprüft. Es verhindert versehentliches oder beiläufiges Bedienen an einem Wandpanel, ist aber kein echter Zugriffsschutz — wer Zugriff auf ioBroker hat, kann den Datenpunkt weiterhin schreiben.

---

## Kachel sperren

**Einsatz:** Eine Kachel zur Laufzeit sperren, etwa als Kindersicherung oder an einem Wandpanel.

**Einstellungen (in der Common-Gruppe, für alle Typen außer Read only):**
- **Schreibgeschützt** — Die Kachel zeigt ihre Zustände, reagiert aber auf keinen Klick. Funktioniert auch mit einem Binding.
- **Sperr-Datenpunkt** — Sperrt die Kachel, solange der Datenpunkt `true` ist (bzw. einen anderen Wert als `false`, `0`, `off` oder leer hat). Ein Datenpunkt ohne Wert sperrt nicht.
- **Sperre invertieren** — Sperrt die Kachel, solange der Datenpunkt `false` ist.

Eine gesperrte Kachel schreibt nichts, navigiert nicht, öffnet keinen Dialog, sendet keine HTTP-Anfrage und ihr Farbwähler ist inaktiv. Eine **Taste** mit **Wert halten**, die während des Drückens gesperrt wird, stellt den Wert beim Loslassen trotzdem wieder her, und ein Dialog, der beim Schließen zurücksetzt, schreibt weiterhin **Wert false**.

---

## Single Button vs. Separated Buttons

Die **Modus**-Einstellung ändert, wie Zustände angezeigt werden:

### Single button (Standard)
Eine Kachel, eine Aktion. Das Aussehen der Kachel ändert sich je nachdem, welcher Zustand aktuell aktiv ist (basierend auf dem Datenpunktwert). Ein Klick führt immer dieselbe Aktion aus (definiert durch **Type**).

### Separated buttons
Jeder Zustand wird zu einer eigenen unabhängigen Schaltflächen-Kachel, nebeneinander (oder übereinander) angeordnet. Jede Schaltfläche zeigt den Inhalt und den Stil ihres eigenen Zustands. Ein Klick auf eine Schaltfläche schreibt den konfigurierten Wert dieses Zustands in den Datenpunkt.

Das entspricht einer Radio-Button-Liste — ideal für Modusselektoren wie `Aus / Niedrig / Mittel / Hoch`.

Zusätzliche Einstellungen für Separated buttons:
- **Richtung** — Schaltflächen in einer **Row** (nebeneinander) oder **Column** (übereinander) anordnen.
- **Knopfgröße** — Breite (Row) oder Höhe (Column) jeder einzelnen Schaltflächen-Kachel in Pixeln.
- **Tastenabstand** — Abstand zwischen den Schaltflächen in Pixeln.

---

## Zurück zu

- [Universal Widget Übersicht](../universal-widget.md)
- [Inhaltstypen](content-types.md)
- [Styling und Formen](styling-and-shapes.md)
