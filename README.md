# Syntax Highlighting Worker

WebWorker for the syntax highlighting functionality in Lvce Editor.

## Contributing

```sh
git clone git@github.com:lvce-editor/syntax-highlighting-worker.git &&
cd syntax-highlighting-worker &&
npm ci &&
npm test
```

## Bundled dependencies

The published worker inlines third-party npm packages such as vscode-textmate, so dependency scanners cannot see them in `package.json`. `npm run build` writes a CycloneDX SBOM of every bundled package to `dist/bundled-dependencies.cdx.json` in the published package, and the weekly `audit` workflow scans it with [osv-scanner](https://github.com/google/osv-scanner).
