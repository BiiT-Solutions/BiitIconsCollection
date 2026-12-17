# Biit Icons

This project helps to integrate BiiT icons into your projects.

Install the published package with `npm install @biit-solutions/biit-icons-collection`.
For development, use `npm ci` to install the locked dependencies.

```js
import {completeIconSet} from '@biit-solutions/biit-icons-collection';
```

## Add or remove icons

You can use ./icons directory to add or remove SVG files.
As well, you can group them on different folders.

Any SVG file under icons directory it will be automatically added.

``` NOTE: Icon will be automatically centered. Check if svg canvas is fit to the icon```


## Test your icons

To check how icons are going to be shown. Run the next command:

`npm run dev`

All icons will be processed and a web server will start on the next address: http://localhost:5173

You will se a landing page containing all the icons processed. A search box is available on the page to find icons if needed.

## Build

Use `npm run build` to compile the project. ./dist directory will be created.

Run `npm test` to build and verify the generated catalog, package entry point,
licenses and search behavior.

## Publishing

To publish the dist folder run `npm publish ./dist/icons`

A script facility has been added to make publishing easy. Whether running `npm run auto-publish`. It automatically will compile the project and publish dist folder.

## Dependencies:

`vite:` It's a web server to show the landing page. Configuration is located on ./vite.config.js

`svg-to-ts:` Process SVG files and creates TypeScript files to be used on Angular projects. Configuration file is located on: ./.svg-to-tsrc

## Further documentation
[SVG-TO-TS project](https://github.com/kreuzerk/svg-to-ts)

[How to build your own tree shakable SVG icons library in less than 30 minutes!](https://kevinkreuzer.medium.com/how-to-build-your-own-tree-shakable-svg-icons-library-in-less-than-30-minutes-9f7a4a324d29)

`svg-to-ts` 12 depends on the obsolete `glob` 7 callback API. Until upstream
supports a newer version, an npm override installs `glob` 14 and
`scripts/patch-svg-to-ts.mjs` adapts its file-discovery call before generation.
The adapter preserves the former sorted order and relative path prefixes, is
idempotent, and fails explicitly if the upstream helper changes. Reassess and
remove the patch and override when upgrading to a compatible `svg-to-ts`.
