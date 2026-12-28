import React from 'react';
import { Icon } from '@iobroker/gui-components';

import InventwoGeneric from './InventwoGeneric';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetState } from '@iobroker/types-vis-2';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';

type BarPosition = 'top' | 'bottom' | 'left' | 'right';
type BarAlign = 'start' | 'center' | 'end' | 'stretch';

interface TabsRxData {
    tabCount: number;
    barPosition: BarPosition;
    barAlign: BarAlign;
    startTab: number;
    openMode: 'start' | 'remember';
    oid: null | string;

    iconPosition: 'left' | 'right' | 'top' | 'bottom';
    contentAlign: 'left' | 'center' | 'right';
    tabWidth: number;
    tabHeight: number;
    tabPadding: string;
    tabGap: number;
    tabRadius: string;

    tabBackground: string;
    tabBackgroundActive: string;
    textColor: string;
    textColorActive: string;
    iconColor: string;
    iconColorActive: string;
    showIndicator: boolean;
    indicatorColor: string;
    indicatorSize: number;
    barBackground: string;
    contentBackground: string;

    [key: `tabTitle${number}`]: string;
    [key: `tabView${number}`]: string;
    [key: `tabIcon${number}`]: string;
    [key: `tabImage${number}`]: string;
    [key: `tabIconSize${number}`]: number;
    [key: `tabScroll${number}`]: boolean;
    [key: `tabColorBackground${number}`]: string;
    [key: `tabColorBackgroundActive${number}`]: string;
    [key: `tabColorText${number}`]: string;
    [key: `tabColorTextActive${number}`]: string;
    [key: `tabColorIcon${number}`]: string;
    [key: `tabColorIconActive${number}`]: string;
}

interface TabsState extends VisRxWidgetState {
    /** Tab chosen by the user since the widget was loaded */
    selectedTab: number | null;
}

const MAX_TABS = 20;

const FLEX_POSITION = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
} as const;

/**
 * Design attributes of the Tabs widget for design presets: position of the bar, layout and colors, also the own colors
 * and icon sizes of the single tabs. Never the number of tabs, titles, views, icons or the datapoint.
 */
export const TABS_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        common: ['barPosition', 'barAlign'],
        attr_group_tabs_layout: true,
        attr_group_tabs_colors: true,
        tabCount: [
            'tabIconSize',
            'tabColorBackground',
            'tabColorBackgroundActive',
            'tabColorText',
            'tabColorTextActive',
            'tabColorIcon',
            'tabColorIconActive',
        ],
    },
};

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getTabsWidgetInfo = (): RxWidgetInfo => InventwoWidgetTabs.getWidgetInfo();

export default class InventwoWidgetTabs extends InventwoGeneric<TabsRxData, TabsState> {
    constructor(props: any) {
        super(props);
        this.state = { ...this.state, selectedTab: null };
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetTabs',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_tabs',
            visName: 'widget_tabs',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/tabs-widget.md') as any,
                        {
                            name: 'tabCount',
                            type: 'slider',
                            min: 1,
                            max: MAX_TABS,
                            step: 1,
                            default: 3,
                            label: 'tabs_count',
                        },
                        {
                            name: 'barPosition',
                            type: 'select',
                            options: [
                                { value: 'top', label: 'top' },
                                { value: 'bottom', label: 'bottom' },
                                { value: 'left', label: 'left' },
                                { value: 'right', label: 'right' },
                            ],
                            default: 'top',
                            label: 'tabs_bar_position',
                        },
                        {
                            name: 'barAlign',
                            type: 'select',
                            options: [
                                { value: 'start', label: 'start' },
                                { value: 'center', label: 'tabs_align_center' },
                                { value: 'end', label: 'end' },
                                { value: 'stretch', label: 'tabs_align_stretch' },
                            ],
                            default: 'start',
                            label: 'tabs_bar_align',
                        },
                        {
                            name: 'startTab',
                            type: 'number',
                            min: 1,
                            max: MAX_TABS,
                            default: 1,
                            label: 'tabs_start_tab',
                        },
                        {
                            name: 'openMode',
                            type: 'select',
                            options: [
                                { value: 'start', label: 'tabs_open_start' },
                                { value: 'remember', label: 'tabs_open_remember' },
                            ],
                            default: 'start',
                            label: 'tabs_open_mode',
                        },
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                            tooltip: 'tabs_oid_tooltip',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getTabsWidgetInfo) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        { name: '', type: 'help', text: 'vis_2_widgets_inventwo_design_presets_help_generic' },
                        createDesignPresetField(getTabsWidgetInfo, TABS_DESIGN_SPEC) as any,
                    ],
                },
                {
                    name: 'attr_group_tabs_layout',
                    label: 'attr_group_tabs_layout',
                    fields: [
                        {
                            name: 'iconPosition',
                            type: 'select',
                            options: [
                                { value: 'left', label: 'left' },
                                { value: 'right', label: 'right' },
                                { value: 'top', label: 'top' },
                                { value: 'bottom', label: 'bottom' },
                            ],
                            default: 'left',
                            label: 'tabs_icon_position',
                        },
                        {
                            name: 'contentAlign',
                            type: 'select',
                            options: [
                                { value: 'left', label: 'left' },
                                { value: 'center', label: 'tabs_align_center' },
                                { value: 'right', label: 'right' },
                            ],
                            default: 'center',
                            label: 'tabs_content_align',
                        },
                        { name: 'tabWidth', type: 'number', min: 0, label: 'tabs_tab_width' },
                        { name: 'tabHeight', type: 'number', min: 0, label: 'tabs_tab_height' },
                        { name: 'tabPadding', type: 'text', default: '8px 14px', label: 'tabs_tab_padding' },
                        { name: 'tabGap', type: 'number', min: 0, default: 2, label: 'tabs_tab_gap' },
                        { name: 'tabRadius', type: 'text', default: '0', label: 'tabs_tab_radius' },
                    ],
                },
                {
                    name: 'attr_group_tabs_colors',
                    label: 'attr_group_tabs_colors',
                    fields: [
                        { name: 'tabBackground', type: 'color', label: 'tabs_background' },
                        {
                            name: 'tabBackgroundActive',
                            type: 'color',
                            default: 'rgba(33, 150, 243, 0.15)',
                            label: 'tabs_background_active',
                        },
                        { name: 'textColor', type: 'color', label: 'tabs_text_color' },
                        {
                            name: 'textColorActive',
                            type: 'color',
                            default: '#2196f3',
                            label: 'tabs_text_color_active',
                        },
                        { name: 'iconColor', type: 'color', label: 'tabs_icon_color' },
                        { name: 'iconColorActive', type: 'color', label: 'tabs_icon_color_active' },
                        { name: 'showIndicator', type: 'checkbox', default: true, label: 'tabs_show_indicator' },
                        {
                            name: 'indicatorColor',
                            type: 'color',
                            default: '#2196f3',
                            label: 'tabs_indicator_color',
                            hidden: '!data.showIndicator',
                        },
                        {
                            name: 'indicatorSize',
                            type: 'slider',
                            min: 1,
                            max: 10,
                            default: 3,
                            label: 'tabs_indicator_size',
                            hidden: '!data.showIndicator',
                        },
                        { name: 'barBackground', type: 'color', label: 'tabs_bar_background' },
                        { name: 'contentBackground', type: 'color', label: 'tabs_content_background' },
                    ],
                },
                {
                    name: 'tabCount',
                    indexFrom: 1,
                    indexTo: 'tabCount',
                    label: 'attr_group_tab',
                    fields: [
                        { name: 'tabTitle', type: 'text', label: 'title' },
                        { name: 'tabView', type: 'views', label: 'view' },
                        {
                            name: 'tabIcon',
                            type: 'icon64',
                            label: 'icon',
                            hidden: '!!data["tabImage" + index]',
                        },
                        {
                            name: 'tabImage',
                            type: 'image',
                            label: 'image',
                            hidden: '!!data["tabIcon" + index]',
                        },
                        {
                            name: 'tabIconSize',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            default: 24,
                            label: 'tabs_icon_size',
                            hidden: '!data["tabIcon" + index] && !data["tabImage" + index]',
                        },
                        { name: 'tabScroll', type: 'checkbox', default: true, label: 'tabs_scroll' },
                        { name: 'tabColorBackground', type: 'color', label: 'tabs_background' },
                        { name: 'tabColorBackgroundActive', type: 'color', label: 'tabs_background_active' },
                        { name: 'tabColorText', type: 'color', label: 'tabs_text_color' },
                        { name: 'tabColorTextActive', type: 'color', label: 'tabs_text_color_active' },
                        { name: 'tabColorIcon', type: 'color', label: 'tabs_icon_color' },
                        { name: 'tabColorIconActive', type: 'color', label: 'tabs_icon_color_active' },
                    ],
                },
            ],
            visDefaultStyle: {
                width: 400,
                height: 300,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-tabs.png',
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.
    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetTabs.getWidgetInfo();
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    private getTabCount(): number {
        return Math.min(MAX_TABS, Math.max(1, Math.floor(Number(this.state.rxData.tabCount)) || 1));
    }

    /** The number if it names an existing tab, else null */
    private toTab(value: unknown): number | null {
        const tab = Number(value);
        return Number.isInteger(tab) && tab >= 1 && tab <= this.getTabCount() ? tab : null;
    }

    private getStorageKey(): string {
        const { adapterName, instance, projectName } = this.props.context;
        return `inventwo-tabs.${adapterName}.${instance}.${projectName}.${this.props.view}.${this.props.id}`;
    }

    private getRememberedTab(): number | null {
        if (this.state.rxData.openMode !== 'remember') {
            return null;
        }
        try {
            return this.toTab(window.localStorage.getItem(this.getStorageKey()));
        } catch {
            // the browser blocks the local storage
            return null;
        }
    }

    /**
     * The editor always shows the start tab. At runtime a valid datapoint value wins over the choice of the user, the
     * remembered tab and the start tab.
     */
    private getActiveTab(): number {
        const startTab = this.toTab(this.state.rxData.startTab) ?? 1;
        if (this.props.editMode) {
            return startTab;
        }
        const { oid } = this.state.rxData;
        return (
            (this.validOid(oid) ? this.toTab(this.getValue(oid)) : null) ??
            this.toTab(this.state.selectedTab) ??
            this.getRememberedTab() ??
            startTab
        );
    }

    private selectTab(tab: number): void {
        if (this.props.editMode) {
            return;
        }
        this.setState({ selectedTab: tab });
        if (this.state.rxData.openMode === 'remember') {
            try {
                window.localStorage.setItem(this.getStorageKey(), String(tab));
            } catch {
                // the browser blocks the local storage
            }
        }
        const { oid } = this.state.rxData;
        if (oid && this.validOid(oid)) {
            this.props.context.setValue(oid, tab);
        }
    }

    private getImagePath(path: string): string {
        const { adapterName, instance, projectName } = this.props.context;
        return path.replace(/^_PRJ_NAME\//, `../${adapterName}.${instance}/${projectName}/`);
    }

    private renderTab(tab: number, active: boolean): React.JSX.Element {
        const data = this.state.rxData;
        const position: BarPosition = data.barPosition || 'top';
        const vertical = position === 'left' || position === 'right';
        const stretch = data.barAlign === 'stretch';

        const icon = data[`tabIcon${tab}`];
        const image = data[`tabImage${tab}`];
        const title = data[`tabTitle${tab}`];
        const iconSize = Number(data[`tabIconSize${tab}`] ?? 24);

        // a color of the single tab wins over the general one, the active state over the normal one
        const background = active
            ? data[`tabColorBackgroundActive${tab}`] || data.tabBackgroundActive || data[`tabColorBackground${tab}`]
            : data[`tabColorBackground${tab}`];
        const textColor = active
            ? data[`tabColorTextActive${tab}`] || data.textColorActive || data[`tabColorText${tab}`]
            : data[`tabColorText${tab}`];
        const usedTextColor = textColor || data.textColor || undefined;
        const iconColor = active
            ? data[`tabColorIconActive${tab}`] || data.iconColorActive || data[`tabColorIcon${tab}`]
            : data[`tabColorIcon${tab}`];

        const iconPosition = data.iconPosition || 'left';
        const iconStacked = iconPosition === 'top' || iconPosition === 'bottom';
        const align = FLEX_POSITION[data.contentAlign] || 'center';

        // the indicator sits on the side of the tab which faces the content
        const indicatorSize = Number(data.indicatorSize) || 3;
        const indicatorStyle: React.CSSProperties = {
            position: 'absolute',
            background: data.indicatorColor || 'currentColor',
            ...(vertical
                ? { top: 0, bottom: 0, width: indicatorSize, [position === 'left' ? 'right' : 'left']: 0 }
                : { left: 0, right: 0, height: indicatorSize, [position === 'top' ? 'bottom' : 'top']: 0 }),
        };

        return (
            <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => this.selectTab(tab)}
                style={{
                    position: 'relative',
                    display: 'flex',
                    flex: stretch ? '1 0 auto' : '0 0 auto',
                    flexDirection: iconStacked
                        ? iconPosition === 'top'
                            ? 'column'
                            : 'column-reverse'
                        : iconPosition === 'left'
                          ? 'row'
                          : 'row-reverse',
                    alignItems: iconStacked ? align : 'center',
                    // "row-reverse" and "column-reverse" also turn around the direction of justifyContent
                    justifyContent: iconStacked
                        ? 'center'
                        : iconPosition === 'right' && align !== 'center'
                          ? align === 'flex-start'
                              ? 'flex-end'
                              : 'flex-start'
                          : align,
                    gap: 8,
                    boxSizing: 'border-box',
                    width: Number(data.tabWidth) || undefined,
                    minHeight: Number(data.tabHeight) || undefined,
                    padding: data.tabPadding ? this.valWithUnit(data.tabPadding) : '8px 14px',
                    borderRadius: data.tabRadius ? this.valWithUnit(data.tabRadius) : 0,
                    border: 'none',
                    margin: 0,
                    background: background || data.tabBackground || 'transparent',
                    color: usedTextColor || 'inherit',
                    font: 'inherit',
                    letterSpacing: 'inherit',
                    textShadow: 'inherit',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                }}
            >
                {icon || image ? (
                    <Icon
                        src={icon || this.getImagePath(image)}
                        style={{
                            width: iconSize,
                            height: iconSize,
                            flexShrink: 0,
                            color: iconColor || data.iconColor || undefined,
                        }}
                    />
                ) : null}
                {title || (icon || image ? null : `Tab ${tab}`)}
                {active && this.isTrue(data.showIndicator ?? true) ? <span style={indicatorStyle} /> : null}
            </button>
        );
    }

    private renderContent(tab: number): React.JSX.Element {
        const view = this.state.rxData[`tabView${tab}`];
        const scroll = this.isTrue(this.state.rxData[`tabScroll${tab}`] ?? true);

        let content: React.ReactNode = null;
        if (view && view === this.props.view) {
            content = <div>Cannot use recursive views</div>;
        } else if (view && this.props.context.views[view]) {
            content = this.getWidgetView(view);
        }

        return (
            <div
                className="inventwo-view-in-widget-wrapper"
                style={{
                    position: 'relative',
                    flex: 1,
                    minWidth: 0,
                    minHeight: 0,
                    // the edit mode helper must not add scrollbars in the editor
                    overflow: scroll && !this.state.editMode ? 'auto' : 'hidden',
                    background: this.state.rxData.contentBackground || undefined,
                }}
            >
                {this.state.editMode ? <div className="vis-editmode-helper" /> : null}
                {content}
            </div>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const data = this.state.rxData;
        const position: BarPosition = data.barPosition || 'top';
        const vertical = position === 'left' || position === 'right';
        const activeTab = this.getActiveTab();

        const tabs: React.JSX.Element[] = [];
        for (let tab = 1; tab <= this.getTabCount(); tab++) {
            tabs.push(this.renderTab(tab, tab === activeTab));
        }

        return (
            <div
                style={{
                    display: 'flex',
                    flexDirection:
                        position === 'top'
                            ? 'column'
                            : position === 'bottom'
                              ? 'column-reverse'
                              : position === 'left'
                                ? 'row'
                                : 'row-reverse',
                    width: '100%',
                    height: '100%',
                    overflow: 'hidden',
                }}
            >
                <div
                    role="tablist"
                    aria-orientation={vertical ? 'vertical' : 'horizontal'}
                    style={{
                        display: 'flex',
                        flexDirection: vertical ? 'column' : 'row',
                        flex: '0 0 auto',
                        // "safe" keeps the first tab reachable if the tabs do not fit and have to be scrolled
                        justifyContent:
                            data.barAlign === 'center'
                                ? 'safe center'
                                : data.barAlign === 'end'
                                  ? 'safe flex-end'
                                  : 'flex-start',
                        gap: Number(data.tabGap ?? 2),
                        maxWidth: vertical ? '70%' : undefined,
                        overflow: 'auto',
                        scrollbarWidth: 'thin',
                        background: data.barBackground || undefined,
                    }}
                >
                    {tabs}
                </div>
                {this.renderContent(activeTab)}
            </div>
        );
    }
}
