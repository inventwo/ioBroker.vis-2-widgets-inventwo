> 🌐 **English** | [Deutsch](../../de/widgets/thermostat-widget.md)

# Thermostat Widget

The Thermostat Widget is a complete heating tile in one widget: a dial (or slider, or plus/minus buttons) for the target temperature, the actual temperature, an auto/manual button, a window or door indicator, preset buttons for fixed temperatures, humidity and a "heating" indicator.

**Every element is optional.** Only the setpoint datapoint is required. An element whose datapoint (or text) is not set is not shown, and the others use the free space.

![Thermostat Widget](../img/widget-thermostat.png)

---

## How to Add the Widget

1. Drag **Thermostat** from the **inventwo design** widget list onto your view.
2. Select the **Setpoint** datapoint. Min, max and step are taken from the object if it defines them; otherwise the defaults are 5 – 30 in steps of 0.5.
3. Optionally set the **Actual temperature**, the **Mode**, the **Window/door** and the other datapoints.
4. Set the number of **Presets** and fill in one entry per button.
5. Style the card, arc and buttons, or apply a built-in [preset](../design-presets.md) such as **Thermostat Tile**.

---

## Layout

```
┌──────────────────────────────┐
│ [window] title [boost][mode] │   header, only if one of them is set
│                              │
│          ╭─────────╮         │
│         │    20°    │        │   control: arc, slider or +/-
│         │  Living   │        │   with value, text, actual value,
│         │ Actual 22°│        │   humidity
│          ╰─────────╯         │
│                              │
│   [ ]  [ ]  [ ]  [ ]         │   presets, only if the number is > 0
└──────────────────────────────┘
```

The arc takes the space that is left by the header and the preset row.

---

## Settings

### Common

| Setting | What it does |
|---------|-------------|
| **Setpoint (target temperature)** | The datapoint that is shown and changed. Min, max and step are filled in from the object when you select it. |
| **Min value / Max value / Step** | Range and step of the setpoint. Default: 5, 30, 0.5. |
| **Control** | **Arc**, **Arc with plus/minus buttons**, **Slider**, **Plus/minus buttons** or **Display only**. |
| **Start angle / End angle** | *(Arc)* Shape of the arc. Default 225 / 135 is the classic 270° dial. |
| **Delay before writing (ms)** | *(Plus/minus)* After the last click the value is written once after this time, so fast clicks cause only one write. Default: 800. |
| **Read only** | Shows everything but changes nothing: no dragging, no buttons, no presets, no mode switch. |
| **Lock datapoint** | Optional datapoint that blocks the operation while it is `true` (or any value other than `false`, `0`, `off` or empty). The value is still shown. A datapoint without a value does not lock. |
| **Invert lock** | *(Only with a lock datapoint)* Blocks the operation while the datapoint is `false`. |
| **Show value** | Shows the setpoint. |
| **Decimals / Decimal separator / Unit** | Format of the shown values. Without decimals the number of decimals of the step is used. Default unit: `°`. |
| **Show label / Text below the value** | Free text, for example the room name. Bindings are supported. |
| **Actual temperature (optional)** | Datapoint of the measured temperature. Without a datapoint it is not shown. |
| **Actual temperature text** | Text with `#` for the value, e.g. `Actual: #°`. |

While you drag the arc or click plus/minus, the chosen value is shown at once. It stays until the datapoint confirms it (at most 4 seconds), so the display does not jump back.

On touch devices, drag the thumb or tap the arc; swiping across the arc or its center scrolls the page and changes nothing.

In edit mode nothing is written.

---

### inventwo - Thermostat mode (auto/manual)

Optional button at the top right. Without a datapoint it is not shown.

| Setting | What it does |
|---------|-------------|
| **Mode datapoint** | The datapoint of the mode. |
| **Value for "auto" / "manual"** | The two values, compared as text without regard to case (`true`, `1`, `auto`, …). Numbers are also compared as numbers. |
| **Switch by click** | A click on the button writes the other value. Off: the button is only an indicator. |
| **Show mode text as title** | Shows the text of the active mode at the top center. |
| **Text / Icon for "auto" and "manual"** | Look of each mode. A button without an icon shows its text. The button is highlighted in the "auto" state. |

### inventwo - Thermostat window/door contact

Optional indicator at the top left. It does not block the setpoint.

| Setting | What it does |
|---------|-------------|
| **Window/door datapoint** | Without a datapoint the indicator is not shown. |
| **Value for "open"** | Compared like the mode values. |
| **Show** | **Always** or **Only when open**. |
| **Icon when closed / open** | Icons for the two states. |
| **Color / Background when open** | Colors of the open state. Default: orange. |

### inventwo - Thermostat boost

Optional switch top right, next to the mode button, e.g. for the boost of Homematic IP thermostats. Hidden without datapoint.

| Setting | Description |
|---------|-------------|
| **Boost datapoint** | The datapoint of the boost mode. |
| **Value for "on" / "off"** | The two values a click writes in turn. Default: `true` / `false`. The button is active while the datapoint has the "on" value, also if the device ends the boost itself. |
| **Text / Icon** | Look of the button. Without an icon it shows its text. |
| **Active color / background** | Colors while boost is on. Empty: like the other small buttons. |

### inventwo - Thermostat presets

Buttons at the bottom that set a fixed value, e.g. for the comfort temperature or a quick boost.

| Setting | What it does |
|---------|-------------|
| **Number of preset buttons** | How many buttons. **0** hides the row. Afterwards the number is changed in the group of the presets. |
| **Value** *(per preset)* | Written to the setpoint at once, without the delay of the plus/minus buttons. |
| **Own datapoint (optional)** *(per preset)* | If set, the value is written here instead, e.g. for an **off** button with `false`. The button is active while this datapoint has the value. |
| **Icon / Text** *(per preset)* | Look of the button. With both, the text is shown below the icon. |

Without an own datapoint a preset is **active** while the setpoint equals its value (half a step of tolerance). That highlights the matching button.

### inventwo - Thermostat humidity

| Setting | What it does |
|---------|-------------|
| **Humidity datapoint (optional)** | Without a datapoint no humidity is shown. |
| **Humidity text** | Text with `#`, e.g. `#%` or `#% humidity`. |
| **Humidity icon / size / color** | Look of the humidity line below the actual temperature. |

### inventwo - Thermostat heating indicator

| Setting | What it does |
|---------|-------------|
| **Valve / heating datapoint** | Without a datapoint nothing is shown. |
| **Value for "heating"** | Empty: active while the datapoint is `true` or above 0 (valve position in percent). Otherwise only this value counts. |
| **Display** | **Glow around the arc**, **Icon** or **Glow and icon**. |
| **Icon / size / color, Glow color / blur** | Look of the indicator. |

### inventwo - Thermostat layout

Only for **Arc** and **Arc with plus/minus buttons**. With **Standard** everything stays as described above.

| Setting | Description |
|---------|-------------|
| **Layout** | **Standard** or **Custom**. |
| **Number of elements** | How many entries the list has. With 0 the standard layout is shown. |
| **Element** *(per entry)* | Target value, text below the value, actual temperature, humidity, heating icon, plus/minus buttons, minus button, plus button, mode title, mode button, window/door indicator or boost button. |
| **Placement** *(per entry)* | **In the stack**: in the center, at one of the places of the listed elements. **Free**: own position, moves no other element. |
| **X / Y offset** *(free only)* | Distance from the center of the arc in percent of its size. Negative values: left or up. |

With **Custom** you only add the elements you want to move or reorder. All others stay in place, mode title, mode button, window and boost in the header. A listed element **in the stack** keeps its place. If you list several, they fill their places in list order: the two entries "text below the value" and "target value" put the text above the value. To reorder, use the arrows of the entries. What an element shows and how it looks is still set in its own group, which is also where you hide it; the buttons only exist with **Arc with plus/minus buttons**.

**Example "open to the left":** start angle 315, end angle 225, plus button free at X -40 / Y -20, minus button free at X -40 / Y 20.

### Color zones

Like in the [Radial Slider Widget](radial-slider-widget.md#color-zones): the arc changes its color with the value, for example from blue to orange. Optionally the value takes the zone color too.

---

### Look

| Group | What it does |
|-------|-------------|
| **inventwo - Thermostat card** | Background (also gradients), corner radius, inner spacing, border and shadow of the card. |
| **inventwo - Radial track / Radial thumb** | Track, active color, width, thumb and shadows, also used by the slider. The thumb size is 0 by default (no thumb). |
| **inventwo - Thermostat texts** | Size and color of value, text and actual temperature. |
| **inventwo - Thermostat buttons and slider** | Size, corner radius and colors of the plus/minus buttons; height of the slider track. |
| **inventwo - Thermostat buttons (look)** | Size, icon size, corner radius, spacing, colors, border and glow of the small buttons (mode, window, presets), plus size and color of the title. |

**From widget:** the groups card, arc, texts, buttons and small buttons can copy their look from another Thermostat Widget. The arc can also copy from a Radial Slider Widget. While a widget is chosen, the own fields of the group are hidden.

---

## Themes and Presets

The widget supports [themes](../themes.md) and [design presets](../design-presets.md). Seven built-in presets are included:

| Preset | Control |
|--------|---------|
| **Thermostat Tile** | Arc, dark card as in the picture above |
| **Thermostat Plus/Minus** | Arc with plus/minus buttons in the center |
| **Thermostat Slider** | Horizontal slider |
| **Thermostat Open Left** | Arc open to the left, plus and minus in the gap (custom layout) |
| **Thermostat Buttons Bottom** | Plus/minus at the bottom in the gap of the arc (custom layout) |
| **Thermostat Target/Actual** | Target large and actual smaller side by side (custom layout) |
| **Thermostat Half Circle** | Half circle arc with plus/minus buttons |

A preset contains only the look, never datapoints, texts, icons or values.

---

## Tips

- **Quick boost:** add a preset with a high value, e.g. 25, next to the comfort temperature. The matching button lights up.
- **Off button:** give a preset an own datapoint (e.g. the power state) and the value `false`.
- **Many tiles, one look:** style one Thermostat, then choose it as **From widget** in the others, or use a preset or a theme.
- **Heating glow:** connect the valve datapoint and keep **Display** at **Glow around the arc**.

---

## See Also

- [Radial Slider Widget](radial-slider-widget.md) — the dial alone, with scale and needle
- [Slider Widget](slider-widget.md) — a straight slider
- [Presets](../design-presets.md) and [Themes](../themes.md)
