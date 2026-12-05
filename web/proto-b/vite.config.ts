import { defineConfig } from 'vite'
export default defineConfig({ root: __dirname, base: './', publicDir: '../public', build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 0 } })
