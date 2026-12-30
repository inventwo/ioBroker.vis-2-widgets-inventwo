// @ts-expect-error no types
import react from '@vitejs/plugin-react';
import commonjs from 'vite-plugin-commonjs';
import { federation } from '@module-federation/vite';
import { moduleFederationShared } from '@iobroker/types-vis-2/modulefederation.vis.config';
import { readFileSync } from 'node:fs';

const pack = JSON.parse(readFileSync('./package.json').toString());

const config = {
    // vis-2 ships the production build of React 19, whose `react/jsx-dev-runtime` has no `jsxDEV` export.
    // So the dev server must not emit `jsxDEV` calls either.
    oxc: {
        jsx: {
            development: false,
        },
    },
    plugins: [
        federation({
            manifest: true,
            name: 'vis2Inventwo',
            filename: 'customWidgets.js',
            exposes: {
                './InventwoWidgetUniversal': './src/InventwoWidgetUniversal',
                './InventwoWidgetSlider': './src/InventwoWidgetSlider',
                './InventwoWidgetRadialSlider': './src/InventwoWidgetRadialSlider',
                './InventwoWidgetThermostat': './src/InventwoWidgetThermostat',
                './InventwoWidgetShutter': './src/InventwoWidgetShutter',
                './InventwoWidgetAwning': './src/InventwoWidgetAwning',
                './InventwoWidgetChart': './src/InventwoWidgetChart',
                './InventwoWidgetSwitch': './src/InventwoWidgetSwitch',
                './InventwoWidgetCheckbox': './src/InventwoWidgetCheckbox',
                './InventwoWidgetTable': './src/InventwoWidgetTable',
                './InventwoWidgetDropdown': './src/InventwoWidgetDropdown',
                './InventwoWidgetInput': './src/InventwoWidgetInput',
                './InventwoWidgetMarquee': './src/InventwoWidgetMarquee',
                './InventwoWidgetValueList': './src/InventwoWidgetValueList',
                './InventwoWidgetCalendar': './src/InventwoWidgetCalendar',
                './InventwoWidgetEventCalendar': './src/InventwoWidgetEventCalendar',
                './InventwoWidgetDesignPresets': './src/InventwoWidgetDesignPresets',
                './InventwoWidgetThemeCustomizer': './src/InventwoWidgetThemeCustomizer',
                './InventwoWidgetEffects': './src/InventwoWidgetEffects',
                './InventwoWidgetTabs': './src/InventwoWidgetTabs',
                './translations': './src/translations',
            },
            remotes: {},
            shared: moduleFederationShared(pack),
        }),
        // vis-2 loads the widgets via module federation, so the page never runs the React Fast Refresh preamble.
        // Every module that Fast Refresh treats as a component would fail in the dev server with "can't detect
        // preamble": helper modules with own components, and since @vitejs/plugin-react 6 the widget classes too.
        react({ exclude: [/\/node_modules\//, /\/src\//] }),
        commonjs(),
    ],
    resolve: {
        tsconfigPaths: true,
    },
    server: {
        port: 3000,
        proxy: {
            '/_socket': 'http://localhost:8082',
            '/vis.0': 'http://localhost:8082',
            '/adapter': 'http://localhost:8082',
            '/habpanel': 'http://localhost:8082',
            '/vis': 'http://localhost:8082',
            '/widgets': 'http://localhost:8082/vis',
            '/widgets.html': 'http://localhost:8082/vis',
            '/web': 'http://localhost:8082',
            '/state': 'http://localhost:8082',
        },
    },
    base: './',
    build: {
        target: 'chrome89',
        outDir: './build',
        rollupOptions: {
            onwarn(warning: { code: string }, warn: (warning: { code: string }) => void): void {
                // Suppress "Module level directives cause errors when bundled" warnings
                if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
                    return;
                }
                warn(warning);
            },
        },
    },
};

export default config;
