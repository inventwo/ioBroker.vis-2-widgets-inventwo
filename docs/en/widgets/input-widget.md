> 🌐 **English** | [Deutsch](../../de/widgets/input-widget.md)

# Input Widget

The Input Widget is an input field for a datapoint. One widget covers **text**, **numbers**, **time**, **date** and **date and time** — you choose the input type in the settings. The look is as freely adjustable as in the other widgets, and it works with [Themes](../themes.md) and [Presets](../design-presets.md).

---

## How to Add the Widget

1. Drag **Input** from the **inventwo design** widget list onto your view.
2. Click **Object ID** and select your datapoint.
3. Choose the **Input type**.
4. Optionally enter a **Title**, a **Prefix** or a **Suffix** (e.g. `°C`).
5. Style the widget in the **inventwo - Input** group.

---

## Settings

### Common

| Setting | What it does |
|---------|-------------|
| **Object ID** | The datapoint this field reads from and writes to. |
| **Input type** | **Text**, **Number**, **Time**, **Date** or **Date and time**. |
| **Read only** | Shows the value only; it cannot be changed. |
| **Lock datapoint** | Optional datapoint that blocks the operation while it is `true` (or any value other than `false`, `0`, `off` or empty). The value is still shown. A datapoint without a value does not lock. |
| **Invert lock** | *(Only with a lock datapoint)* Blocks the operation while the datapoint is `false`. |
| **Title** | Optional label above the field. |
| **Placeholder** | Text shown while the field is empty. |
| **Prefix** / **Suffix** | Fixed text in front of or behind the value, e.g. `€` or `°C`. It is not written to the datapoint. |

### Text and number

| Setting | What it does |
|---------|-------------|
| **Maximum length (characters)** | Maximum number of characters that can be entered. Empty or `0`: no limit. |
| **Minimum** / **Maximum** | (Number only) Limits of the value. An entry outside is set to the nearest limit. |
| **Step** | (Number only) Change per press of the arrow keys up/down and of the plus/minus buttons. Default `1`. |
| **Plus and minus buttons** | (Number only) **None**, **Minus on the left, plus on the right**, **Both on the left** or **Both on the right**. A press changes the value by the step and writes it at once, within minimum and maximum. |
| **Decimals** | (Number only) Number of decimal places shown and written. Empty: as entered. |

Text and numbers are written when you press **Enter** or leave the field. **Esc** discards the entry. Numbers accept a comma or a dot as decimal separator. If the datapoint is a string, the number is written as text.

### Date and time

| Setting | What it does |
|---------|-------------|
| **Format in the datapoint** | How the value is stored. Time: text `HH:mm`, text `HH:mm:ss`, seconds since midnight, or timestamp in ms. Date: text `YYYY-MM-DD` or timestamp in ms. Date and time: text `YYYY-MM-DDTHH:mm:ss` or timestamp in ms. |
| **Time selection** | (Time, date and time) **Lists**: hours and minutes are scrolled in columns, like the picker of the browser. **Dial**: a clock face; the chosen time is shown above it, so you can see which minute was hit between the marks. |
| **Show and select seconds** | (Time, date and time) Seconds can be selected and are shown. |
| **Display format** | Format of the shown value, e.g. `DD.MM.YYYY hh:mm`. Empty: `hh:mm`, `DD.MM.YYYY` or `DD.MM.YYYY hh:mm`. |

Placeholders of the display format: `YYYY` `YY` year, `MM` `M` month, `DD` `D` day, `hh` `h` hour (24 h), `mm` `m` minute, `ss` `s` second, `WDL` weekday long, `WD` weekday short, `KW` `K` calendar week.

A tap or click on the field opens a picker (calendar and/or clock) in the colors of the widget; the choice is written with **OK**. With *date and time*, use the two icons at the bottom to switch between calendar and clock. The texts of the picker follow the language of the browser. With the formats *timestamp*, the part that is not selected stays unchanged: a time keeps the date of the old value (today if there is none), a date keeps the time.

---

### inventwo — Input

| Setting | What it does |
|---------|-------------|
| **From widget** | Copy all style settings from another Input Widget. |
| **Text align** | Left, centered or right. |
| **Font size**, **Text color** | Look of the value. |
| **Prefix and suffix color**, **Placeholder color**, **Button color** | Colors of the fixed texts and the plus/minus buttons. |
| **Background**, **Border color**, **Border width**, **Border radius** | The field. |
| **Highlight color** | Border color while the field has the focus. |
| **Inner spacing left/right** | Distance between the border and the content. |
| **Title** settings | Size, color and spacing of the title. |
| **Input field shadow** / **Widget shadow** | Shadow of the field and of the whole widget. |

---

## Themes and presets

All colors, the border width, the corner radius and the font size follow a coupled [Theme](../themes.md) as long as you leave them empty. The whole **inventwo - Input** group can be saved as a [Preset](../design-presets.md); the datapoint, type, limits, formats and texts are not part of a preset.

---

## See Also

- [Dropdown Widget](dropdown-widget.md) — select a value from a list
- [Calendar Widget](calendar-widget.md) — pick a date in a calendar
- [Slider Widget](slider-widget.md) — set a number with a slider
