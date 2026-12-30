# Older changes
## 3.4.0 (2026-12-09)
- Fixed: Universal widget "view in dialog": releasing the press that opened the dialog could trigger a button lying under the finger/cursor inside the dialog
- Fixed: the selection frame of the Dropdown and Marquee widgets could stay behind in the editor
- New widget **Effects**: snow, rain, autumn leaves, confetti, bubbles, fireflies, stars, matrix, embers, hearts, warp, scanlines and the backgrounds aurora, flowing gradient, sunset, waves, synthwave grid, fog and lava lamp inside a tile, in front of the screen or behind the view, with own colors, shapes, emojis, size and movement
- Effects: save own effects under a name, rename and delete them, and use them in every effects widget and as effect of a theme
- Theme manager: new tab **Effects** with an editor for own effects, up to three layers (e.g. for animated backgrounds), live preview on a theme, import and export; theme exports include the own effects they use
- Themes: existing themes get the datapoints of values added by an update when the theme manager is opened
- Themes: new values for a foreground and a background effect (datapoints), shown automatically at runtime for the active theme
- Themes: new built-in theme **Frost** with falling snow
- Universal widget: new group **Animated border** with a rotating gradient, a running spark, marching ants, a pulse or a color shift, optionally only while the tile is active or hovered; works for rectangles and every shape

## 3.3.0 (2026-12-08)
- Instance settings: fixed the missing texts on the vis-1 migration page (translation keys were shown instead, since 3.0.0)
- Universal: new content type "Digital clock" as text or flip clock, with time zone, 12/24 hours, seconds, date line and automatic scaling to the tile
- Universal: the analog clock has a time zone setting
- Migration: vis-1 digital clocks are converted to the new digital clock, the time zone of vis-1 clocks is taken over
- Universal: "Reset value after (ms)" now writes back the value the datapoint had before the click instead of "Value false"
- Universal: a newly added switch or button now works with a boolean datapoint without filling in "Value true" / "Value false"; empty value fields (also the value of a state) mean `true` / `false` for boolean datapoints and an empty text for string datapoints, for other types (e.g. numbers) nothing is written
- Switch and Checkbox: the same rule applies; a value field that was filled in and cleared again no longer writes an invalid value, and empty fields no longer write `true` / `false` to string or number datapoints

## 3.2.0 (2026-12-03)
- Themes: a single Universal button with several states now applies the theme to all states (background, icon, text, border and shadow color, like the active state); before, only a button with exactly one state was themed
- Dropdown: the corners no longer become rounded while the dropdown has focus (e.g. on iOS after tapping it); the configured border radius is now also used in the focused state

## 3.1.0 (2026-11-30)
- Themes: three new values "Font size" (default for all widgets) and "Font size (cards)" (Universal widget with background "Card") and "Line height"; widgets coupled to a theme take their font size from the theme if they have none of their own; also available in the Theme Customizer and as CSS variables `--iw-font-size`, `--iw-font-size-card` and `--iw-line-height`
- Universal: in the "separated buttons" mode, shadows and glow of the buttons are no longer cut off at the edge of the widget

## 3.0.1 (2026-11-27)
- Marquee widget: border radius, border and outer shadow (also usable via themes and presets), so it can look like the Universal widget
- Universal: an empty outer shadow color now means no shadow (before, the default card shadow of MUI was shown)
- Presets on theme-coupled widgets: values that use the theme CSS variables (`var(--iw-…)`, e.g. a shadow color with `color-mix(...)`) are applied now instead of being left out; empty theme fields of a coupled widget are no longer stored as "not set", so applying the preset does not clear them in other widgets
- **Themes:** new theme color **Icons / content** (`icon`, CSS variable `--iw-icon`) for the icons and content of the Universal widget and the calendar header arrows, separate from **Secondary text**; built-in themes start with their previous secondary text color, themes without the value fall back to it
- **Themes:** new theme colors **Icons on accent** (`onAccentIcon`), **Shadow color (tiles & buttons)** (`shadowTile`, the previous shadow color is now for cards; in the built-in themes both start with the same value) and **Glow** (`glow`, defaults to the accent color with 40 % opacity); Universal widget: new settings **Active state** (accent fill or subtle with accent icon), **Glow in active state** and **Label** (text or secondary text) in the group "inventwo - Theme"; with theme background "None" the theme sets no shadow; Universal presets save and apply these settings (never the theme coupling itself)

## 3.0.0 (2026-11-26)
- **Themes:** couple any inventwo widget to a theme (colors, corners, border, shadow, font) in the new attribute group "inventwo - Theme"; own values always win, decoupling keeps the current look. Twelve built-in themes: Graphite, Linen, Ocean, Glass, Retro 98, Neo Brutal, Synthwave, Terminal, Soft Pastel, Night Vision, High Contrast, Forest
- Every theme value is a datapoint under `vis-2-widgets-inventwo.0.themes` (active theme in `themes.active`), so scripts can switch themes or change single values; the active theme is also available as CSS variables (`--iw-*`, e.g. `var(--iw-background)` as view background)
- New theme manager (palette entry "Themes"): create, duplicate, rename and delete themes, edit all values with live preview, set the active theme, export and import theme files; built-in themes are marked "Built-in" (or "Built-in · modified") and can be reset to the original
- New widget **Theme Customizer**: switch the theme and adjust every theme value at runtime (colors with suggestions and a color picker, corners, border incl. 3D styles, shadow, font), for all devices or only the current device
- **Presets** for all inventwo widgets: save, apply, copy/paste, export and import the design of a widget with a preview picture; stored on the server and available in all projects; datapoints, texts, actions and passwords are never transferred; on theme-coupled widgets the fields controlled by the theme are left out
- New palette entry "Presets": gallery of all presets by widget type, inserts a new widget with the preset into the current view, imports preset files
- Built-in presets for all widget types (one per form, e.g. Card, Tile, Segmented Buttons, Hexagon, Thermostat, Needle Gauge, Striped Table), read-only; templates also set up the widget and its size: Analog Clock, Minimal Clock, Color Wheel, White Tone, Plus/Minus Buttons, Popup Tile, Shutter, Half Gauge, Progress Ring, Dimmer Ring, Vertical Ticker, Agenda
- Universal and Table: the border style "outset" can be selected again (the option set "inset" before)
- Marquee, Table and Universal widgets: subscriptions are cleaned up correctly when the widget is removed

## 2.4.1 (2026-11-25)
- Dropdown Widget: the opened option list looked different on Safari/iPadOS (rounded, inset and blue selected item); items now span the full width with square corners and use the configured highlight color

## 2.4.0 (2026-11-24)
- Calendar Widget: the day, today, selected and month/year colors had no effect with the current MUI X version (renamed CSS classes), so the theme text color was used instead; fixed
- Checkbox Widget: true/false values default to `true`/`false` when left empty (like the Switch Widget), so a checkbox without custom values reflects and toggles boolean datapoints
- Universal Widget: no more white border when the border color is left empty (border is now transparent instead of falling back to the text color) (#353)
- Dropdown Widget: the opened list no longer shows a rounded border on iOS (explicit square paper without border/outline) (#350)
- Build: `mf-manifest.json` and `mf-stats.json` are now copied into `widgets/` and thus included in the npm package (fixes 404 errors in the browser) (#349)
- README: new overview with showcase screenshots
- New preview images for all widgets in the vis-2 editor, rendered from real widgets (Radial Slider now shows the gauge look with color zones and scale); the Marquee Widget got a preview image for the first time
- Fixed order of the widgets in the vis-2 editor palette (`visOrder`); before, the order depended on which widget finished loading first
- Universal Widget: new optional hover colors (content, background incl. gradients, text, border, outer/inner shadow) with "From widget" support; empty fields leave the color unchanged, mouse only (no sticky hover on touch devices); the migration assistant now takes over the vis-1 hover colors

## 2.3.0 (2026-11-23)
- Universal Widget: Password/PIN protection is now available for all types that trigger an action (switch, button, view in dialog, increase/decrease, HTTP), not only for navigation
- Universal Widget: Type button can reset the value after a configurable time; the migration assistant takes over the reset time of vis-1
- Slider & Radial Slider: New color zones – the active part changes its color depending on the value (e.g. green/yellow/red), either as a whole, per zone segment or as a fixed scale along the whole track, with a hard cut or a gradient between the zones
- Radial Slider: Decimals, decimal separator and unit for the displayed value; the thumb can be hidden (thumb size 0) to use the widget as a gauge
- Radial Slider: Optional scale ticks with labels, a needle, a second value (e.g. setpoint) and the time of the last change
- Slider: Fixed min/max not being taken over from the object when selecting the object ID
- Universal Widget: Scrolling and pinch-zoom with the finger on touchscreens now also work over the widget; only a button with **Hold value** still blocks touch gestures. A gesture that turns into scrolling no longer triggers the action

## 2.2.0 (2026-11-17)
- Adapter settings: New migration assistant that converts the old vis-1 widgets of the adapter vis-inventwo (`i-vis-*`) in a vis-2 project into the widgets of this adapter – with preview, a list of widgets to check manually and either an automatic backup or a converted copy as new project. It can also restore widgets shown in several views, which vis-2 drops when importing a vis-1 project. Based on the community tool [inventwo-vis1-to-vis2](https://github.com/crunchip77/inventwo-vis1-to-vis2) by crunchip77

## 2.1.1 (2026-11-03)
- Universal Widget: Fixed content color of images not being applied for `rgb()` colors and colors given as hex (`#rgb`, `#rrggbb`, with optional alpha)

## 2.1.0 (2026-11-03)
- Universal Widget: Up to 5 additional inner and outer shadows per widget; X/Y offsets of shadows may now be negative (#286)
- Universal Widget (View in dialog): New option "Set value false on close" – closing the dialog (close button, click outside, timeout) writes "Value false" to the object ID, as long as it still holds "Value true" (#309)

## 2.0.2 (2026-10-17)
- Removed default react 19 border on universal widget

## 2.0.1 (2026-10-17)
- Breaking: Requires vis-2 >= 2.20.0 (React 19 / MUI 9). Older vis-2 versions (React 18) are no longer supported
- Updated dependencies to React 19 and MUI 9

## 1.10.0 (2026-09-01)
- Event Calendar Widget: Added support for showing multiple calendars at once via a new "Additional calendars" group (datapoint + color + label per calendar, e.g. one iCal calendar per family member), merged into a single view with an optional color/label legend below the calendar and a persistent per-event colored left border showing which calendar an event belongs to (kept even when an Event color rule overrides the tile's fill color). The original single "Events (datapoint)" field keeps working unchanged when no additional calendars are configured; once at least one is added, that field is ignored
- Event Calendar Widget: Added "Max. events per day" setting (Month/Multi-month views) to cap how many event tiles are shown per day cell before the rest collapse behind FullCalendar's "+N more" popover link, instead of day cells always growing with the number of events
- Universal Widget: Fixed the dialog title "Size" setting, which was configurable but had no effect on the rendered dialog title font size

## 1.9.0 (2026-07-29)
- Added new Event Calendar Widget: Google-Calendar-style view for events/appointments based on FullCalendar, fed from a datapoint holding a JSON list of events (either a simple custom shape or the native JSON produced by the ioBroker "ical" adapter). Supports all FullCalendar free/MIT views (Month, Week, Day, Multi-month, List day/week/month/year), optional calendar week numbers, optional header bar/navigation, live resizing in the vis editor, and fully configurable header/weekday/day/today/event-tile/border styling (colors, font sizes, border radius/width, hover states, now-indicator), each with independent "From widget" style reuse

## 1.8.1 (2026-07-23)
- Added preview image for calendar and value list widgets

## 1.8.0 (2026-07-16)
- Radial Slider Widget: Added "Read only" option to prevent value changes, matching the Slider widget's behavior
- Table Widget: Added pagination support ("Pagination" / "Rows per page") to split large tables across pages instead of showing all rows at once
- Table Widget: Added weekday (WD/WDL) and calendar week (KW/K) tokens
- Added new Calendar Widget: month calendar based on MUI's Date Calendar, usable as a datepicker (read/write a date), a read-only date display, and/or a today-highlighter, with configurable first day of week, ISO/simple calendar week numbers, and full color/size customization

## 1.7.0 (2026-06-24)
- Dropdown Widget: Added support for manually defined value/label pairs as an alternative to OID-based state enumeration

## 1.6.0 (2026-06-19)
- Universal Widget: Fixed navigation active state not updating correctly when nav buttons are placed inside a "View in Widget"
- Table Widget: Empty JSON array now renders a "No data" row regardless of column configuration, instead of an empty or broken table structure
- Marquee Widget: Added vertical scroll directions "Up" and "Down" in addition to the existing "Left" and "Right"

## 1.5.0 (2026-06-13)
- Table Widget: Added "URL" column format for clickable links with configurable target
- Table Widget: Added "Sum row" option to visually separate the last row with a double border
- Universal Widget: Added "Corner style" – switch between rounded and chamfered (45 degree bevel) corners
- Table Widget: Added "Formula" field per column to compute values from row fields (e.g. price * qty)
- Slider Widget: Added "Title" and "Unit" fields
- Dropdown Widget: Fixed border radius; added "Widget shadow" for the entire widget container

## 1.4.0 (2026-06-04)
- Universal Widget: Added "RGB (Scaled)" color model for the color picker – supports configurable value ranges (e.g. 0–1023 for 10-bit RGB controllers)
- Universal Widget: Added optional password/PIN protection for navigation buttons
- Universal Widget: Added per-state content mirror option (inherit from content style / yes / no)
- Table Widget: Added configurable decimal and thousand separators for number format columns
- Table Widget: Added value color to row conditions (in addition to row background color)
- Table Widget: Added boolean column format displaying a readonly checkbox with optional configurable checked/unchecked colors
- Table Widget: Added comparison operator selection to row conditions (equal, not equal, greater, less, greater/less equal)
- Table Widget: Added value color per row condition – applicable to the whole row or to the condition column only

## 1.3.0 (2026-06-03)
- Slider: Added configurable value label display (always/on drag/never) and step marks position (above/below)
- Universal: Added "Disable click when active" option per state
- Universal: Fixed color picker components not updating when toggled in the editor
- Added links to widget documentation in widget settings

## 1.2.0 (2026-06-02)
- Radial Slider: Support gradient colors for rail and active rail
- Dropdown: Added shadow spread option
- Table: Added ip-address column format for correct sorting

## 1.0.0 (2026-05-17)
- Universal Widget: Add polygon shape support (triangle, diamond, pentagon, hexagon, heptagon, octagon, star) with configurable rotation and corner radius

## 0.9.0 (2026-05-17)
- Added document with example designs for universal widget
- Marquee widget: new scrolling text widget with configurable speed, direction, loop count, gap and pause-on-hover (#5)
- Dropdown widget: optional conditional background color on title, configurable title padding (top, bottom, left, right) (#246)
- Value List widget: new widget that renders a bullet-point list from a text value (datapoint or manual), with configurable separator, bullet type, colors, spacing and padding (#2)

## 0.8.0 (2026-05-15)
- Slider widget: added read-only mode, gradient support for colors and an option to place steps inside the slider bar (#244)
- Dropdown widget: added conditional background color (#198), read-only mode (#201) and option to show value without text (#201)
- Table widget: added multi-column sort (#234)

## 0.7.2 (2026-04-26)
- Fix button click and hold for mobile devices (#192)

## 0.7.1 (2026-04-24)
- Fixed table widget fixed header not working

## 0.7.0 (2026-04-21)
- Table widget added fixed header option (#234)
- Table widget added conditional row color (#234)
- Table widget added column filter (#234)

## 0.6.5 (2026-04-11)
- Changed click behavior to fix click and hold for mobile devices (#192)
- Fixed dropdown border on focus visible even though border with is 0 (#200)

## 0.6.4 (2026-03-19)
- Fixed touch triggers twice on universal state widget

[Older changelogs can be found there](CHANGELOG_OLD.md)

## 0.6.3 (2026-03-19)
- Fixed HTML support for table widget without configured columns

## 0.6.2 (2026-03-18)
- Fixed button not working on touchscreens (#192)
- Added HTML support for table widget cells (#196)

## 0.6.1 (2026-03-04)
- Fixed background label in editor for dropdown widget
- Added sort option for table widget (#191)

## 0.6.0 (2026-03-01)
- Added new widget: Dropdown (#178)
- Fixed issue table widget width isn't applied when header is hidden (#177)

## 0.5.8 (2026-01-27)
- Fixed switch widget text alignment

## 0.5.7 (2026-01-27)
- Fixed issue caused by multi-views widgets and check for inside view in widget (#176)
- Fixed font size and other styles not applied on switch widget (#172)

## 0.5.5 (2026-01-11)
- Fixed increase/decrease not working correctly for separate buttons

## 0.5.4 (2026-01-10)
- Added option to set dialog position (#158)
- Fixed nav click feedback not working correctly (#41)

## 0.5.3 (2026-01-10)
- Added radial slider widget in io-package.json

## 0.5.2 (2026-01-09)
- Added configurable ring thickness and number visibility for analog clock (#161)

## 0.5.1 (2025-12-24)
- Added missing translations for the previous version

## 0.5.0 (2025-12-24)
- Added radial slider widget (#17)
- Added analog clock content type to universal widget (#100)
- Changed german translation for "custom"

## 0.4.2 (2025-12-22)
- Vite downgrade

## 0.4.1 (2025-12-18)
- Added image type to column for table widget (#97)
- Added custom datetime format support for table widget (#97)
- Fix issue in slider widget when steps is active but value is empty
- Changed module federation version to match vis 2.0 stable

## 0.4.0 (2025-12-13)
- Switched to TypeScript

## 0.3.12 (2025-12-06)
- Fixed content position caused by previous version

## 0.3.11 (2025-12-04)
- Added padding options for dialog titlebar (#102, #153)
- Added "close after x seconds" option for dialog (#102)
- Added option to hide dialog titlebar (#102)
- Added image resize and position options (#101)

## 0.3.10 (2025-11-20)
- Updated dependencies

## 0.3.9 (2025-09-20)
- Fixed border color label in universal widget states (#120)

## 0.3.8 (2025-09-19)
- Fix issue with table border radius and added option to set border radius (#99)
- Fix issue with universal widget and comparison other than "equal" (#109)
- Added option to inherit state colors from other widgets (#120

## 0.3.7 (2025-09-10)
- Removed code to print console logs to a widget for debugging purposes

## 0.3.6 (2025-09-01)
- Extended debugging by printing source file with line number

## 0.3.5 (2025-08-10)
- Fix for previous version

## 0.3.4 (2025-08-09)
- Added code to print console logs to a widget for debugging purposes

## 0.3.3 (2025-07-16)
- Added option to click through universal widget
- Fixed state not used then oid is left empty
- Added options to control table row line width and color
- Removed table background color to allow transparency

## 0.3.2 (2025-07-11)
* Support font styles in table widget (#78)
* Added border and shadow options for table widget (#78)

## 0.3.1 (2025-07-08)
* Change build to vite

## 0.3.0 (2025-07-08)
* Added new widget: Checkbox
* Fixed issue with table widget and object values (#77)
* Fixed translated text (#79)

## 0.2.2 (2025-05-24)
* Fixed build issue

## 0.2.1 (2025-05-23)
* Fixed build issue

## 0.2.0 (2025-05-22)
* Fixed dialog is opened on page load and view change
* New widget: Table

## 0.1.12 (2025-03-31)
* Fixed view in dialog is not triggered on state change and state value is not set when opened (#30)
* Added function to color images (#38)
* Allow custom size for dialog by using binding (#39)
* Fix dialog "close on click from outside" checkbox was inverted (#42)

## 0.1.11 (2024-07-18)
* Fixed issues mentioned by eslint

## 0.1.10 (2024-07-18)
* Removed styles libraries as they are not compatible with vis 2.0
* Fixed compare by for widget type view in dialog (#24)
* Fixed text color not working in slider and added other font styles (#25)
* Fixed switch doesn't toggle without defining values (#28)

## 0.1.9 (2024-05-24)
* Fixed missing object id if a type is nav (#14)
* Fixed content color for icons not working (#22)

## 0.1.7 (2024-05-22)
* Fixed missing object id if a type is nav (#14)
* Fixed image aspect ratio (#15)
* Added options to customize dialog

## 0.1.5 (2024-04-14)
* Added optional button click feedback options
* Added widget type to send http requests and open urls

## 0.1.4 (2024-04-14)
* Fixed issue in workflow

## 0.1.3 (2024-04-14)
* Fixed issue in widget state check. Also includes #12
* Removed second unused field 'button width' (#10)
* Added widget type Increase/Decrease value (#7)
* Added more info to readme
* Removed iobroker/adapter-core dependency
* Added node 20 to test-and-release workflow

## 0.1.2 (2024-04-08)
* Fixed issue editor crashes when changing "Comparison operator" or "Compare by" on multiple states.
* Fixesd issue state settings not used if condition is true.

## 0.1.1 (2024-04-05)
* Fixed wrong default value for comparison operator

## 0.1.0 (2024-04-05)
* Added new widget: Switch
* Added comparison operator and option to check for value or view for each state in universal widget
* Added steps to slider widget
* Fixed issue states not working if type is button or readonly
* Fixed issue value is set with wrong data type

## 0.0.7 (2024-04-03)
* Bug fix

## 0.0.6 (2024-04-03)
* Bug fix

## 0.0.5 (2024-04-02)
* Bug fix

## 0.0.4 (2024-04-01)
* Bug fix
* Added new widget: Table, still work in progress
* CSS settings divided into single groups

## 0.0.3 (2024-03-14)
* Bug fix

## 0.0.2 (2024-03-14)
* Bug fix

## 0.0.1 (2024-03-11)
* (jkvarel) Init