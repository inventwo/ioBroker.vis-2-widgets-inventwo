> 🌐 **English** | [Deutsch](../../de/widgets/tabs-widget.md)

# Tabs Widget

The Tabs widget has a bar with tabs and a content area. Every tab shows its own view in the content area, the rest of the page stays where it is.

![Tabs Widget](../img/widget-tabs.png)

---

## Examples

The bar can be at the top, bottom, left or right:

![Positions of the tab bar](../img/widget-tabs-positions.png)

---

## Presets

**inventwo - Presets** has ready-made designs which you apply with one click. They change position, arrangement, sizes and colors, but never titles, views, icons or the datapoint.

| Preset | Look |
|--------|------|
| **Underline** | Bar at the top, line below the active tab |
| **Pills** | Round tabs in the center |
| **Folder Tabs** | Folder tabs which merge into the content |
| **Light** | Light bar |
| **Gradient** | Active tab with gradient, icon above the text |
| **Sidebar** | Bar on the left, left-aligned |
| **Bottom Bar** | Bar at the bottom over the full width |
| **Colored Tabs** | Own color per tab (for up to six tabs) |

You can save your own designs there as well, see [Presets](../design-presets.md).

---

## Themes

**inventwo - Theme** couples the widget to a [theme](../themes.md). The theme fills all empty fields, own values win. Coupling clears the affected fields.

| Field | Taken from the theme |
|-------|----------------------|
| Background of the tab bar, background of the tabs | Tiles & buttons |
| Background of the content, Background active | Card |
| Text color active, icon color active, indicator color | Accent |
| Text color | Secondary text |
| Icon color | Icons / content |
| Corner radius | Corner radius (small) |

Font and the remaining text color come from the theme as for every widget. Own colors of single tabs are kept.

---

## Adding the widget

1. Drag **Tabs** from the **inventwo design** widget list onto your view.
2. Set the **number of tabs**.
3. Give every tab a **title** and choose its **view**, optionally an icon or image.

---

## Settings

### Common

| Setting | Description |
|---------|-------------|
| **Number of tabs** | 1 to 20. |
| **Position of the tab bar** | **Top** (default), **Bottom**, **Left** or **Right**. |
| **Arrangement in the bar** | **Start**, **Center**, **End** or **Fill the bar**. |
| **Start tab** | Number of the tab which is active on opening. |
| **On opening** | **Always the start tab** (default) or **Remember the last tab** (stored in the browser). |
| **Object ID** | Optional. The number in the datapoint selects the tab, a click writes the number into it. A valid value wins over the start tab and the remembered tab. |

### inventwo - Tabs

| Setting | Description |
|---------|-------------|
| **Icon position** | Left of, right of, above or below the text. |
| **Alignment of the content** | Left, center or right. With the bar on the left or right, **Left** puts the icons neatly below each other. |
| **Width / Height** | Empty: automatic. |
| **Padding** | Space inside a tab, e.g. `8px 14px`. |
| **Space between the tabs** | In pixels. |
| **Corner radius** | E.g. `8` or `8px 8px 0 0`. |

### inventwo - Colors

The color fields for backgrounds and the indicator line also accept gradients, text and icon colors only plain colors.

| Setting | Description |
|---------|-------------|
| **Background / Background active** | Background of the tabs. |
| **Text color / Text color active** | If empty, the text color of the widget is used. |
| **Icon color / Icon color active** | Applies to icons, not to images. |
| **Show indicator line, color, thickness** | Line on the active tab, on the side facing the content. |
| **Background of the tab bar** | Area behind the tabs. |
| **Background of the content** | Visible if the embedded view has no background of its own. |

### Tab [n]

| Setting | Description |
|---------|-------------|
| **Title** | Label. Without title, icon and image it reads "Tab n". |
| **View** | View shown by this tab. |
| **Icon / Image** | One of the two. |
| **Icon size** | In pixels, default 24. |
| **Scrollable content** | If the view is larger than the content area, it can be scrolled. |
| **Colors** | Own colors of this tab. They win over the general colors. |

---

## Tips

- Only the view of the active tab is loaded.
- If the tabs do not fit into the bar, it can be scrolled, also by touch.
- The editor always shows the start tab and writes nothing.
- Font family, size and color are set with the CSS settings of the widget.
- Do not select the view which contains the widget itself.
- Do not show the same view in two widgets at the same time. vis-2 is not made for this.
