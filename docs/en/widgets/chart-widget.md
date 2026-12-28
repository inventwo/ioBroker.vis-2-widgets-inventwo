> 🌐 **English** | [Deutsch](../../de/widgets/chart-widget.md)

# Chart Widget

Shows the history of one or more datapoints as lines, areas or bars. It reads the history directly from your history adapter (**history**, **sql** or **influxdb**); no preset and no iframe are needed.

---

## Add the widget

1. Drag **Chart** from the widget list **inventwo design** onto your view.
2. Set the **Number of series** in the group **Data**.
3. Pick a **Datapoint** for every series. It must be recorded by a history adapter.

While no datapoint is selected, the editor shows example lines, so you can set up the look first.

---

## Data

| Setting | Description |
|---|---|
| **Time range** | The last 1 hour to 1 year or an own number of hours, or a calendar period: **Today** (since midnight), **Yesterday**, **This week** (since Monday), **Last week**, **This month**, **Last month**, **This year** |
| **History instance** | Empty: the instance that records the datapoint, otherwise the default history instance |
| **Aggregation** | How values are summarized per interval. **Min/max** keeps peaks, **None** shows the raw values (at most 10,000) |
| **Intervals** | Number of intervals of the time range (bars: at most 48) |
| **Append new values** | Lines follow new values immediately |
| **Reload every** | Reads the history again, `0` turns this off |

## Series

Every series has its own settings:

| Setting | Description |
|---|---|
| **Datapoint**, **Name**, **Unit** | Name and unit are taken from the object if empty |
| **Color** | Empty: the first series uses the accent color of the theme, further series get colors derived from it. Gradients (`linear-gradient(...)`) work too |
| **Type** | Line, smooth line, step or bar. On/off datapoints are always drawn as steps |
| **Line width** | Thickness of the line |
| **Gradient** | Area below the line, or bars, that fade out downwards; with adjustable strength |
| **Y axis** | Automatic: the first unit on the left, other units on the right |

## Controls in the widget

| Setting | Description |
|---|---|
| **Time range buttons** | Switch the range in the widget; choose which buttons are shown |
| **Arrows to page back** | One period back or forward, e.g. yesterday or last week |
| **Zoom** | Zoom with the mouse wheel or two fingers, drag to move. The page cannot be scrolled over the chart then |
| **Fullscreen button** | Shows the chart filling the screen |

## Consumption from counters

Set **Show** of a series to **Consumption from counter** to turn a continuously rising meter (e.g. kWh, m³) into bars with the consumption per **hour**, **day**, **week** or **month** (group **Data → Consumption interval**, **Automatic** fits the interval to the time range). A reset of the counter is detected. The **Sum** column and the large value show the consumption of the whole range.

## Thresholds and markers

- **Number of thresholds** (group **Y axis**): a line per threshold, or with **Up to** a colored band, each with color and label
- **Color change above / below** (per series): colors the line differently beyond a value
- **Mark min and max** (per series)

## Large value

**Large value** shows a big number of one series beside the title: current value, sum, min, max or average.

## Legend

The legend can be **above**, **below**, **right** of the chart or hidden.

- **List**: name and, optionally, the current value
- **Table**: columns **Current**, **Min**, **Max**, **Average** and **Sum** can be chosen

A click on a legend entry hides or shows the series.

Min, max, average and sum refer to the loaded points of the time range: with the aggregation **Average**, max is the highest average, not the highest recorded value. The average is weighted by time.

## Design

Title, legend, grid, axes, tooltip and the card (background, padding, corners, border, outer and inner shadow) can be styled; every style group can also be taken over **From widget**. A transparent background removes the card.

The widget supports [themes](../themes.md) and [design presets](../design-presets.md). With a theme, empty settings follow the theme: background, texts, grid, border, corners, shadow, font and the line colors.

Built-in design presets: **Chart Card**, **Light Chart**, **Table Below**, **Table Right**, **Mini Chart** (curve only), **Transparent Chart**, **Soft Chart** and **Gradient Chart**. A preset only changes the look, never datapoints, series or the time range.

Three more also switch functions on: **Value Card** (large current value), **Consumption** (first series as consumption from a counter, large sum, buttons Today / Week / Month / Year; sets the range to **This month**) and **Explorer** (time range buttons, paging, zoom, fullscreen). These functions stay on when you apply a design-only preset afterwards.
