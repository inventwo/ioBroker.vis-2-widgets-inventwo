> 🌐 **English** | [Deutsch](../de/index.md)

# inventwo Widgets for ioBroker VIS 2 — User Guide

Welcome to the inventwo widget documentation. This guide explains how to use each widget in the VIS 2 editor to build your own smart home dashboards.

## What are inventwo widgets?

The inventwo widget set adds highly customizable tiles, controls, and display elements to VIS 2. All styling is done directly in the VIS 2 editor sidebar — no CSS knowledge required.

---

## Widget Overview

### Universal Widget
**The most powerful widget in the set.** One tile that can act as a button, switch, navigation link, dialog opener, or read-only status display — and changes its appearance depending on the datapoint value.

→ [Universal Widget](widgets/universal-widget.md)

![Universal Widget](img/widget-universal.png)

---

### Slider
**A horizontal or vertical slider for numeric values.** Drag the thumb to set a value, e.g. brightness, temperature, or volume. Fully styled — rail color, active color, thumb shape, and step marks.

→ [Slider Widget](widgets/slider-widget.md)

![Slider Widget](img/widget-slider.png)

---

### Radial Slider
**A circular arc slider for numeric values.** Works the same as the regular slider but is displayed as a round dial, great for thermostat-style tiles.

→ [Radial Slider Widget](widgets/radial-slider-widget.md)

![Radial Slider Widget](img/widget-radial-slider.png)

---

### Thermostat
**A complete heating tile.** Target temperature as dial, slider or plus/minus buttons, plus actual temperature, auto/manual button, window contact, preset buttons and humidity — every element is optional.

→ [Thermostat Widget](widgets/thermostat-widget.md)

![Thermostat Widget](img/widget-thermostat.png)

---

### Shutter
**A window with roller shutter or venetian blind.** One or two sashes with open and tilted state, position, up/stop/down and position buttons.

→ [Shutter Widget](widgets/shutter-widget.md)

![Shutter Widget](img/widget-shutter.png)

---

### Awning
**An awning seen from above**, can be turned for floor plans, with position, retract/stop/extend, position buttons and lock indicator.

→ [Awning Widget](widgets/awning-widget.md)

---

### Chart
**History charts of one or more datapoints.** Lines, areas with fading gradient or bars, legend as list or table, themes included.

→ [Chart Widget](widgets/chart-widget.md)

---

### Tabs
**Tabs which each show a view of their own.** Bar at the top, bottom, left or right, with a start tab and own colors per tab.

→ [Tabs Widget](widgets/tabs-widget.md)

![Tabs Widget](img/widget-tabs.png)

---

### Switch
**A toggle switch for on/off or any two-state datapoint.** Looks like a classic on/off switch. Track and thumb are independently styled.

→ [Switch Widget](widgets/switch-widget.md)

![Switch Widget](img/widget-switch.png)

---

### Checkbox
**A checkbox for on/off or any two-state datapoint.** Simpler than the switch — just a checkbox with a label.

→ [Checkbox Widget](widgets/checkbox-widget.md)

![Checkbox Widget](img/widget-checkbox.png)

---

### Table
**Displays a JSON array datapoint as a formatted table.** Sort columns, filter rows, highlight rows by value, and format cells as text, numbers, dates, or images.

→ [Table Widget](widgets/table-widget.md)

![Table Widget](img/widget-table.png)

---

### Dropdown
**A dropdown menu that reads its options from an ioBroker object's state list.** Select a value and it is written back to the datapoint.

→ [Dropdown Widget](widgets/dropdown-widget.md)

![Dropdown Widget](img/widget-dropdown.png)

---

### Input
**An input field for text, numbers, time, date or date and time.** One widget, one input type to choose; with prefix and suffix, limits, formats and read-only mode.

→ [Input Widget](widgets/input-widget.md)

---

### Marquee
**Scrolling text from a datapoint or manually entered text.** Useful for news tickers, status messages, or long labels that don't fit in a fixed space.

→ [Marquee Widget](widgets/marquee-widget.md)

---

### Value List
**Splits a text value into a formatted bullet list.** Great for displaying comma-separated or newline-separated values as a readable list.

→ [Value List Widget](widgets/value-list-widget.md)

---

### Calendar
**A full month calendar view.** Works as a datepicker (read and write a date), a read-only date display, or a today-highlighter — freely combinable, with full color and layout customization.

→ [Calendar Widget](widgets/calendar-widget.md)

---

### Event Calendar
**Shows events in a Google-Calendar-style view.** Month, week, day, multi-month and list views, several calendars at once with a legend, and color rules by event title. Reads the JSON of the ioBroker **ical** adapter directly.

→ [Event Calendar Widget](widgets/event-calendar-widget.md)

---

### Theme Customizer
**Lets users change the look at runtime.** Theme cards for all themes, view background, colors with suggestions and a color picker, corners, border, shadow and font, e.g. on a wall tablet — for all devices or only the current one.

![Theme Customizer](../../img/theme_customizer_en.png)

→ [Theme Customizer Widget](widgets/theme-customizer-widget.md)

---

### Effects
**Snow, rain, confetti, matrix and more.** Inside a tile, in front of the screen or behind the widgets, with own colors, shapes and emojis.

→ [Effects Widget](widgets/effects-widget.md)

---

## Presets

Ready-made forms for every widget — cards, tiles, segmented buttons, clocks, color wheel, gauges, rings, agenda and more. The **Presets** entry in the widget palette shows them with preview pictures and adds a new widget to the view with one click; templates such as **Analog Clock** or **Progress Ring** also set up the widget, so you only pick the datapoint. Save your own presets, apply them to many widgets at once, copy and paste designs, or export and import them as a file. Datapoints, texts and actions are never transferred.

![Preset gallery](../../img/presets_gallery_en.png)

→ [Presets](design-presets.md)

---

## Themes

Couple widgets to a theme — a shared set of colors, corners, border, shadow and font — and restyle the whole dashboard in one place. Thirteen themes are built in, and the theme manager lets you create your own.

![The same dashboard in the built-in themes](../../img/themes_overview.png)

 Every theme value is a datapoint, so scripts can switch between a light and a dark theme or change the accent color. The values are also available as CSS variables, e.g. `var(--iw-background)` as view background (see [View background that follows the theme](themes.md#view-background-that-follows-the-theme)).

→ [Themes](themes.md)

---

## Coming from vis-1?

The adapter settings contain an assistant that converts the old widgets of the vis-1 adapter **vis-inventwo** in an imported project into the widgets of this set.

→ [Migrating inventwo vis-1 widgets](migration.md)

---

## Where to Start

- **Building a control panel with buttons?** → [Universal Widget](widgets/universal-widget.md)
- **Controlling a dimmer or temperature?** → [Slider Widget](widgets/slider-widget.md) or [Radial Slider Widget](widgets/radial-slider-widget.md)
- **Building a heating tile?** → [Thermostat Widget](widgets/thermostat-widget.md)
- **Shutters, blinds and window contacts?** → [Shutter Widget](widgets/shutter-widget.md)
- **An awning?** → [Awning Widget](widgets/awning-widget.md)
- **Temperatures or consumption over time?** → [Chart Widget](widgets/chart-widget.md)
- **Several views in one place?** → [Tabs Widget](widgets/tabs-widget.md)
- **Simple on/off controls?** → [Switch Widget](widgets/switch-widget.md) or [Checkbox Widget](widgets/checkbox-widget.md)
- **Displaying tabular data?** → [Table Widget](widgets/table-widget.md)
- **Picking or displaying a date?** → [Calendar Widget](widgets/calendar-widget.md)
- **Showing events or appointments?** → [Event Calendar Widget](widgets/event-calendar-widget.md)
- **Selecting a mode or scene?** → [Dropdown Widget](widgets/dropdown-widget.md)
- **Entering text, a number, a time or a date?** → [Input Widget](widgets/input-widget.md)
- **One look for all widgets, light and dark?** → [Themes](themes.md)
