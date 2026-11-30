# Bundled KaTeX

Version: **0.19.1**. Source: the published `katex` npm package at the URL recorded in [manifest.json](manifest.json).

This directory includes the minified renderer, stylesheet, fonts, and upstream [MIT license](LICENSE). It lets lessons render LaTeX while offline, without loading scripts or fonts from a CDN.

The downloaded package was checked against its published SHA-512 integrity value before selecting these files. The manifest records the package integrity and SHA-256 hashes of the copied files. Upstream assets are unmodified.

Use the renderer's `renderToString` API with strict parsing during verification, `trust: false`, and HTML plus MathML output. Cache rendered expressions when only a diagram's numerical state changes.

See [KaTeX browser setup](https://katex.org/docs/browser.html) and [API documentation](https://katex.org/docs/api.html).
