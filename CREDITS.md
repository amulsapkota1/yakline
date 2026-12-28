# Yakline: Himalaya Caravan · Phase 1

28 December 2026 · Kathmandu to Dhunche · Asset and software register

## Distributed content

| Content | Creator and evidence | Use and terms |
| --- | --- | --- |
| Monsoon Pass prototype | User-provided Yakline.html, byte-identical to the copy in Yakline-Kit.zip. SHA-256 ce49cf34ca1b041dbf235b283e01b4ceaed5847de4c4069d168119c2dc2e7e96 | Adapted for this project. Original rows, speeds, height samples, score, controls, saddle themes and perfect replay retained. No separate public licence assumed. |
| Three.js 0.180.0 with GLTFLoader and bundled utilities | [Three.js authors](https://github.com/mrdoob/three.js/blob/r180/LICENSE) | MIT, 2010–2025. Full licence in notices/three.txt and embedded in the HTML. No external decoders. |
| Domestic Yak, animated | [Mint](https://mint.gg/free-3d-models/domestic-yak) · [Animation catalogue](https://mint.gg/animated-3d-animals) · [Free file](https://mint.gg/api/moving-packs/free/domestic-yak) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), confirmed in the binary asset metadata and catalogue for models and motions. Downloaded via the free single-model offer on 28 December 2026. The unmodified 2,694,548-byte GLB contains geometry, 3 JPEG textures, 24 joints and 11 clips. The game uses Idle, Trot and Run. Material tuning, tack, Nima and gait blending are runtime additions. |
| Cinzel, 600 Latin WOFF2 | [Cinzel Project Authors](https://github.com/NDISCOVER/Cinzel), via @fontsource/cinzel 6.0.0 | SIL Open Font License 1.1, unchanged. See notices/cinzel.txt and the embedded notice. |
| DM Sans, 600 Latin WOFF2 | [DM Sans Project Authors](https://github.com/googlefonts/dm-fonts), via @fontsource/dm-sans 6.0.0 | SIL Open Font License 1.1, unchanged. See notices/dm-sans.txt and the embedded notice. |
| Ridge data | Original kit reports [FastNoise Lite](https://github.com/Auburn/FastNoiseLite/blob/master/LICENSE) 1.1.1, Jordan Peck and contributors, MIT | The 96 supplied numerical samples are reused. No FastNoise source or runtime shipped. |
| Art and story | Original work created for this project | Nima, rider geometry, tack, animated scarf, panoramas, light, terrain, river, bridge, garlands, buildings, bell, interface and icons. Generated locally from geometry and mathematical noise. No survey data, film assets, external textures, sacred texts or audio used. |

## Asset checksums

SHA-256 of source files before bundling into dist/index.html

    afa879d49745aa40b08b884c6586024d5f2ea115f48ade330a5a4471b54bd907  assets/cinzel.woff2
    101753b43281b063e821b973bb8173e9c7c2851c0cfbff2d769331fdac7c9cca  assets/dawn.webp
    821d16de7d42017fbb5f252ba0d19c0eb6462e42a5d42bfdbb98a6b70a889a6e  assets/dm-sans.woff2
    12e039727120961d6df6232c0397a2cb4630f987c30b96d2b20c8c7c71c8cb7f  assets/yak.glb

## Development and verification only

These tools are free. Their binaries are not distributed with the game.

| Tool | Licence and purpose |
| --- | --- |
| [Node.js 24.24.0](https://github.com/nodejs/node/blob/main/LICENSE) | MIT for Node.js with separate dependency notices. Builds and tests. |
| [esbuild 0.25.11](https://github.com/evanw/esbuild/blob/main/LICENSE.md) | MIT. Bundler and platform binary. |
| [GCC 14.2](https://gcc.gnu.org/onlinedocs/gcc/Copying.html) | GPLv3 or later, applicable runtime exceptions. Compiles the offline procedural mountain generator. |
| [ImageMagick 7.1.1-43](https://imagemagick.org/script/license.php) | ImageMagick License. Encodes the generated panorama to WebP and prepares previews for review. |
| [Python 3.12.16](https://docs.python.org/3/license.html) | Python Software Foundation License Version 2, with upstream component notices. Local test and packaging scripts. |
| [Playwright 1.62.0](https://github.com/microsoft/playwright/blob/main/LICENSE) | Apache-2.0. Chromium automation. |
| [Chromium](https://chromium.googlesource.com/chromium/src/+/main/LICENSE) 158.0.8127.0 | BSD-style project licence with separate component notices. Software WebGL via [SwiftShader](https://github.com/google/swiftshader/blob/master/LICENSE.txt), Apache-2.0. Test binary packaged by [@sparticuz/chromium](https://github.com/Sparticuz/chromium) 158.0.1, MIT for the package. |

The HTML works offline after download. Opening the optional attribution link visits Mint. No login, tracking, music service or paid API is required by the game.
