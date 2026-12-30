> 🌐 **English** | [Deutsch](../../de/widgets/awning-widget.md)

# Awning Widget

An awning seen from above: it shows how far the awning is extended and moves it. The drawing can be turned in any direction, to match a floor plan.

**Every element is optional.** A position datapoint is enough to display it.

---

## Add the Widget

1. Drag **Awning** from the widget list **inventwo design** onto your view.
2. Select **Position (actual)**. Min and max are taken from the object if it defines them (default 0 – 100).
3. Check the direction: by default the **maximum value means extended**. If your device reports 100 % = retracted, enable **Invert position**.
4. Set the **Extending direction**.
5. Optionally set the target position, command datapoints and lock datapoint.
6. Style it or apply a built-in [preset](../design-presets.md): **Awning Card**, **Awning Soft Light** or **Awning Floor Plan** (for floor plans, without status and buttons).

---

## Operation

| Action | What happens |
|---|---|
| **Drag** on the awning | Sets the position; it is written once when you let go. On touch devices drag at the front bar, swiping elsewhere still scrolls the page. |
| **Retract / Stop / Extend** | Write their command datapoint. Without a retract or extend datapoint the position 0 % or 100 % is written. **Stop** only appears with a datapoint. The arrows turn with the awning. In the editor all controls are always shown. |
| **Position buttons** | Move to a fixed position. |

A dashed line marks the target position until it is reached.

---

## Settings

### General

| Setting | Function |
|---|---|
| **Position (actual)** | Datapoint of the current position |
| **Invert position (100 % = retracted)** | Reading direction of the position |
| **Target position (optional)** | New positions are written here instead of the actual position |
| **Invert target position** | Direction of the target position, independent of the actual position |
| **Min value / Max value** | Value range of the device, e.g. 0 – 255 |
| **Moving (optional)** | Shows an arrow while moving and highlights the matching button |
| **Extending direction (degrees)** | In steps of 15°, clockwise: 0 = downwards, 90 = to the left, 180 = upwards, 270 = to the right. Texts and buttons stay upright. |
| **Set position by dragging** | Turns dragging on the awning off |
| **Read only** | Nothing can be changed |
| **Lock datapoint** | Blocks the operation while it is true, e.g. with rain or wind (can be inverted) |
| **Allow retracting while locked** | The **Retract** button stays usable while the lock datapoint locks (off by default) |

### Lock

While the **Lock datapoint** locks, the widget shows a lock on the awning and a text in the status line, and all controls are disabled. With **Allow retracting while locked** only the **Retract** button stays usable; stop, extend, position buttons and dragging stay blocked. **Read only** always blocks everything. Under **Content** you can turn this off or enter your own text such as *Wind alarm*.

The lock only affects this widget, not automations or wall switches. It does not replace the wind or rain protection of the control system.

### Commands

**Extend**, **Stop** and **Retract** each have a datapoint and a value (empty = `true`). With one common command datapoint, select it three times and enter e.g. `out`, `stop`, `in`.

### Content

| Setting | Function |
|---|---|
| **Title** | For example "Terrace" |
| **Show position**, **Position text** | `#` is replaced by the percentage, e.g. `# % extended` |
| **Text when fully extended / retracted** | Own texts instead of the default ones |
| **Show lock**, **Text when locked** | Lock and text while the operation is blocked |
| **Show buttons**, **Button position**, **Icons** | Buttons below or to the right of the awning, with own icons |
| **Number of position buttons** | Up to 10 buttons with value, text and icon |

---

## Styling

Area colors also accept gradients such as `linear-gradient(...)`.

| Group | Settings |
|---|---|
| **Awning** | **Striped** or **plain**, fabric and stripe color, stripe width, valance, cassette, front bar, target marker, lock color, shadow |
| **Texts** | Size and color of title and status |
| **Buttons** | Size, radius, gap, colors including the active state, border, shadow |
| **Card** | Background (`transparent` removes the card), padding, gap between the elements |
| **Border radius, border, outer and inner shadow** | As in the other inventwo widgets |

For a floor plan: leave the title empty, hide position and buttons, set the card background to `transparent`, clear the border and shadow.

Every style group has **From widget** to take over the look of another Awning widget. The widget also works with [themes](../themes.md) and [design presets](../design-presets.md).
