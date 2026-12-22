> 🌐 **English** | [Deutsch](../../de/widgets/switch-widget.md)

# Switch Widget

The Switch Widget displays a classic toggle switch that turns a datapoint on or off. You define which value counts as "on" and which as "off" — so it works with boolean datapoints (`true`/`false`) as well as numeric ones (`0`/`1`) or any other pair of values.

![Switch Widget](../img/widget-switch.png)

---

## How to Add the Widget

1. Open the VIS 2 editor and switch to your view.
2. In the widget list on the left, find **inventwo design** and drag **Switch** onto the canvas.
3. In the sidebar on the right, click on **Object ID** and select the datapoint you want to control.
4. Set **Value true** and **Value false** to match the values your datapoint uses.
5. Switch to the runtime view to test the widget.

---

## Settings

### Common

| Setting | What it does |
|---------|-------------|
| **Object ID** | The datapoint this switch reads from and writes to. |
| **Value true** | The value that is written when the switch is turned on. Empty: `true` for boolean datapoints, empty text for string datapoints, otherwise nothing is written. |
| **Value false** | The value that is written when the switch is turned off. Empty: `false` for boolean datapoints, empty text for string datapoints, otherwise nothing is written. |
| **Text false** | Label shown next to the switch when it is off. Leave empty for no label. |
| **Text true** | Label shown next to the switch when it is on. Leave empty for no label. |
| **Text position** | Where the label appears relative to the switch: **End** (right), **Start** (left), **Top**, or **Bottom**. Default is **End**. |
| **Read only** | Shows the value but blocks every operation. |
| **Lock datapoint** | Optional datapoint that blocks the operation while it is `true` (or any value other than `false`, `0`, `off` or empty). The value is still shown. A datapoint without a value does not lock. |
| **Invert lock** | *(Only with a lock datapoint)* Blocks the operation while the datapoint is `false`. |

---

### inventwo — Track

The track is the elongated background of the switch.

| Setting | What it does |
|---------|-------------|
| **From widget** | Copy all track settings from another Switch Widget. Useful to keep multiple switches visually consistent. |
| **Track color** | Track color when the switch is off. |
| **Track color true** | Track color when the switch is on. |
| **Track width** | Height of the track in pixels (1–50). |
| **Track border radius** | How round the track ends are (1–100 %). At 100 % the track is fully rounded (pill shape). |
| **Track shadow** | Drop shadow below the track. Set X offset, Y offset, blur, size, and color. **Shadow color true** is the shadow color used when the switch is on. |

---

### inventwo — Thumb

The thumb is the round handle that slides back and forth.

| Setting | What it does |
|---------|-------------|
| **From widget** | Copy all thumb settings from another Switch Widget. |
| **Thumb color** | Thumb color when the switch is off. |
| **Thumb color true** | Thumb color when the switch is on. |
| **ThumbSize** | Diameter of the thumb in pixels. Should be slightly larger than the track width. |
| **Thumb border radius** | How round the thumb is (1–100 %). At 100 % the thumb is a perfect circle. |
| **Thumb shadow** | Drop shadow on the thumb. Same settings as the track shadow. |

---

## Tips

- **Custom values:** If your device uses `"on"`/`"off"` strings instead of `true`/`false`, just enter those in **Value true** and **Value false**.
- **Style reuse:** Create one "template" Switch Widget, style it exactly how you want, then use **From widget** in all other switch widgets to copy those settings — saves a lot of time.
- **Font styling:** Text color, size, and font family of the label are controlled by the standard VIS widget style settings (CSS tab in the sidebar), not by the inventwo settings.

---

## See Also

- [Presets](../design-presets.md) — save, apply, copy and share the design of this widget
- [Themes](../themes.md) — couple the design of this widget to a shared theme (colors, corners, border, shadow, font)
- [Checkbox Widget](checkbox-widget.md) — similar behavior, displayed as a checkbox instead of a toggle
- [Universal Widget](universal-widget.md) — fully custom tile with the same toggle behavior plus icons and shapes
