# Credits

Motion Craft is © 2026 Harun Yardimci, MIT licensed. It bundles no third-party code; `npm install` in `scripts/` fetches:

| Package | License | Used for |
| --- | --- | --- |
| [playwright-core](https://github.com/microsoft/playwright) | Apache-2.0 | Driving the installed Chrome or Edge to capture frames |
| [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static) | GPL-3.0-or-later (downloads a GPL FFmpeg build) | Encoding, audio mixing, sound synthesis. `FFMPEG_BIN` selects another build |
| [Phosphor Icons](https://phosphoricons.com) (`@phosphor-icons/core`) | MIT | The `icon` element |
| [MathJax](https://www.mathjax.org) (`mathjax-full`) | Apache-2.0 | Typesetting LaTeX for the `formula` element |
| Fraunces, Kalam, Anton, Space Grotesk, JetBrains Mono, Inter (via [Fontsource](https://fontsource.org)) | SIL OFL 1.1 | Display, hand, poster, geometric, mono and sans fonts, embedded only when used |

Example images are public-domain NASA images (NASA/SDO; NASA, Mariner 10; NASA/JPL, Magellan). The example music loop was synthesized with FFmpeg for this repository.
