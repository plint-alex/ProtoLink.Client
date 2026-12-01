/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = 'http://localhost:5000';
const DEV_PORT = 3000;

const pkg = JSON.parse(
    readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8')
) as { version: string };

export default defineConfig({
    define: {
        'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version ?? '0.0.0')
    },
    plugins: [react()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    build: {
        outDir: 'build',
        emptyOutDir: true,
        rollupOptions: {
            external: ['aspnet_client'],
            output: {
                /**
                 * Split vendor + keep public entity hosts (e.g. /communicator GetView)
                 * from waiting on a single ~1.1MB index-*.js. Admin/auth stay route-lazy.
                 */
                manualChunks(id) {
                    if (!id.includes('node_modules')) return undefined;
                    // Leave @mui/@emotion to Rollup so Layout tree-shake ≠ full dynamic import.
                    if (id.includes('@mui') || id.includes('@emotion')) return undefined;
                    if (id.includes('@microsoft/signalr')) return 'signalr';
                    // Keep the React runtime graph in one chunk. Do NOT also force a catch-all
                    // "vendor" bucket: formik/yup/moment/etc. importing React while that bucket
                    // is pulled into react-vendor init creates a circular chunk graph and blank
                    // #root (TypeError: Cannot set properties of undefined (setting 'Children')).
                    if (
                        id.includes('react-dom') ||
                        id.includes('react-router') ||
                        id.includes('react-redux') ||
                        id.includes('react-hook-form') ||
                        id.includes('react-copy-to-clipboard') ||
                        id.includes('react-is') ||
                        id.includes('scheduler') ||
                        id.includes('use-sync-external-store') ||
                        id.includes('hoist-non-react-statics') ||
                        id.includes('prop-types') ||
                        /[/\\]react[/\\]/.test(id)
                    ) {
                        return 'react-vendor';
                    }
                    if (id.includes('@reduxjs') || id.includes('redux-persist')) return 'redux';
                    if (id.includes('axios')) return 'axios';
                    return undefined;
                }
            }
        }
    },
    server: {
        port: DEV_PORT,
        proxy: {
            '/api': {
                target: API_TARGET,
                changeOrigin: true,
                secure: false
            },
            '/hubs': {
                target: API_TARGET,
                changeOrigin: true,
                secure: false,
                ws: true
            },
            '/scalar': {
                target: API_TARGET,
                changeOrigin: true,
                secure: false,
                rewrite: path => path.replace(/^\//, '')
            }
        }
    },
    test: {
        environment: 'jsdom',
        globals: false,
        setupFiles: ['./src/test/setup.ts'],
    },
});
