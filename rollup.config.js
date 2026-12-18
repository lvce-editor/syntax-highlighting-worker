import { nodeResolve } from '@rollup/plugin-node-resolve'
import { babel } from '@rollup/plugin-babel'
import commonjs from '@rollup/plugin-commonjs'
import pluginTypeScript from '@babel/preset-typescript'

/** Ids of the modules whose code is rendered into the bundle, read by scripts/build.js to write the SBOM. */
export const bundledModuleIds = new Set()

/**
 * @type {import('rollup').Plugin}
 */
const collectBundledModuleIds = {
  name: 'collect-bundled-module-ids',
  generateBundle(outputOptions, bundle) {
    for (const item of Object.values(bundle)) {
      if (item.type === 'chunk') {
        for (const [moduleId, renderedModule] of Object.entries(item.modules)) {
          if (renderedModule.renderedLength > 0) {
            bundledModuleIds.add(moduleId)
          }
        }
      }
    }
  },
}

/**
 * @type {import('rollup').RollupOptions}
 */
const options = {
  input: 'src/syntaxHighlightingWorkerMain.ts',
  preserveEntrySignatures: 'strict',
  treeshake: {
    propertyReadSideEffects: false,
  },
  output: {
    file: 'dist/dist/syntaxHighlightingWorkerMain.js',
    format: 'es',
    freeze: false,
    generatedCode: {
      constBindings: true,
      objectShorthand: true,
    },
  },
  external: ['ws', 'electron'],
  plugins: [
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      presets: [pluginTypeScript],
    }),
    nodeResolve(),
    // vscode-textmate/wasm is published as a UMD module
    commonjs(),
    collectBundledModuleIds,
  ],
}

export default options
