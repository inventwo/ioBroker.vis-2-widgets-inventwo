/** The parts of ECharts the Chart widget needs; imported lazily, so other widgets do not load them */
import * as echarts from 'echarts/core';
import { BarChart, CustomChart, LineChart } from 'echarts/charts';
import {
    DataZoomInsideComponent,
    GridComponent,
    MarkAreaComponent,
    MarkLineComponent,
    MarkPointComponent,
    TooltipComponent,
    VisualMapPiecewiseComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
    LineChart,
    BarChart,
    CustomChart,
    GridComponent,
    TooltipComponent,
    MarkLineComponent,
    MarkAreaComponent,
    MarkPointComponent,
    VisualMapPiecewiseComponent,
    DataZoomInsideComponent,
    CanvasRenderer,
]);

export const init = echarts.init;
export type Chart = ReturnType<typeof echarts.init>;
