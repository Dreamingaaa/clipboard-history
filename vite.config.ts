import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'src/main/index.ts',
        onstart(args) {
          args.startup()
        },
        vite: {
          build: {
            outDir: 'dist-electron/main',
            rollupOptions: {
              external: ['electron', 'path', 'sql.js'],
              output: {
                entryFileNames: 'index.js'
              }
            }
          },
          resolve: {
            alias: {
              '@shared': resolve('src/shared')
            }
          }
        }
      },
      {
        entry: 'src/preload/index.ts',
        onstart(args) {
          args.reload()
        },
        vite: {
          build: {
            outDir: 'dist-electron/preload',
            rollupOptions: {
              external: ['electron'],
              output: {
                entryFileNames: 'index.js'
              }
            }
          },
          resolve: {
            alias: {
              '@shared': resolve('src/shared')
            }
          }
        }
      }
    ]),
    renderer()
  ],
  build: {
    outDir: 'dist-electron/renderer'
  },
  resolve: {
    alias: {
      '@shared': resolve('src/shared')
    }
  }
})
