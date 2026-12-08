> 🌐 **English** | [Deutsch](../../de/widgets/effects-widget.md)

# Effects Widget

Animated effects such as snow, rain or a matrix rain — inside a tile, in front of the whole screen or behind all widgets of a view. Effects never catch clicks: you can use everything underneath.

Effects can also be part of a [theme](../themes.md#effects), then no widget is needed.

---

## Settings

| Setting | Description |
|---|---|
| **Preset** | Snow, rain, autumn leaves, confetti, bubbles, fireflies, stars, matrix, aurora, flowing gradient |
| **Area** | **Inside the widget**, **Full screen (foreground)** or **Whole view (background)** |
| **Datapoint to switch on/off** | Optional. The effect only runs while the value is true (not `false`, `0`, `off` or empty), e.g. snow only while it is snowing outside |

In the editor the effect always runs inside the widget. Foreground and background apply at runtime. For those two areas the position and size of the widget do not matter; place it anywhere on the view.

For a background effect the view background stays visible behind the particles. **Aurora** and **flowing gradient** cover a whole area, so use them inside a widget or as a background.

---

## Own Values

Every preset can be changed. Empty fields keep the value of the preset.

| Setting | Description |
|---|---|
| **Intensity** | Number of particles in percent of the preset |
| **Color 1–3** | Own colors; theme variables such as `var(--iw-accent)` work |
| **Shape** | Dot, bubble, paper strip, line, snow crystal, characters / emoji or an own image |
| **Characters / emojis** | Every character is one variant, e.g. `🎄🎁⭐`. Also the characters of the matrix |
| **Smallest / largest size** | In pixels. Matrix: only the largest size (font size). Aurora: size of the lights in percent of the area |
| **Speed** | Pixels per second. Gradient: degrees per second |
| **Direction** | Down, up, left, right or wandering |
| **Wind, sway, spin** | Sideways drift, swinging movement and rotation |
| **Glow, twinkle, opacity** | Light around particles, fading in and out (0–1), transparency (0–1) |
| **Trail length** | Matrix only |

### Examples

- **Christmas:** preset *Snow*, shape *Characters / emoji*, characters `🎄🎁⭐`
- **Hearts:** preset *Bubbles*, shape *Characters / emoji*, characters `❤`, color 1 red
- **Birthday:** preset *Confetti*, area *Full screen*, with a datapoint that is true on that day

---

## Saving Own Effects

Adjust a preset and click **Save as own effect** below the **Preset** field. The effect contains all own values including the intensity and is then listed under **Own effects** — in every effects widget and as effect of a [theme](../themes.md#effects).

- **Change:** choose the own effect, adjust values, save again with the same name (**Overwrite**). All widgets and themes using it follow.
- **Rename / delete:** choose the own effect and use the corresponding button.

Every own effect is a datapoint under `vis-2-widgets-inventwo.0.effects` (e.g. `own_christmas`) holding its definition as JSON, so it is part of the ioBroker backup. Exporting a theme does not include the definition.

---

## Performance

All particles of an effect share one canvas, drawn with 30 to 45 frames per second, and effects pause on hidden views. On weak wall tablets reduce the **intensity** and use only one full-screen effect at a time.
