# MuPiBox-NG Plugins

<p align="center">
  <img src="https://raw.githubusercontent.com/splitti/MuPiBox-NG/767011be1fa93cc726ec422ec48395ee757c90a7/webui/static/admin/assets/mupi-loading-wordmark.png" alt="MuPiBox logo" width="620">
</p>

[![Preview release](https://img.shields.io/github/v/release/splitti/MuPiBox-NG-Plugins?include_prereleases&style=flat-square&label=preview%20release&color=orange)](https://github.com/splitti/MuPiBox-NG-Plugins/releases)
[![GitHub Issues](https://img.shields.io/github/issues/splitti/MuPiBox-NG-Plugins?style=flat-square&label=Issues&color=d77982)](https://github.com/splitti/MuPiBox-NG-Plugins/issues)
[![License](https://img.shields.io/github/license/splitti/MuPiBox-NG-Plugins?style=flat-square&color=blue)](LICENSE)

[![Discord](https://img.shields.io/discord/879874342203306005?logo=discord&style=flat-square)](https://discord.gg/4EjCgpCbbe)
[![Website](https://img.shields.io/badge/Website-mupibox.de-4285F4?logo=googlechrome&logoColor=white&style=flat-square)](https://mupibox.de)
[![Documentation](https://img.shields.io/badge/Docs-Documentation-0A7EA4?logo=readthedocs&logoColor=white&style=flat-square)](https://docs.mupibox.de/ng/en/)
[![YouTube](https://img.shields.io/badge/YouTube-MuPiBox-FF0000?logo=youtube&logoColor=white&style=flat-square)](https://www.youtube.com/channel/UCiqTXPBQLYgTB4uPBKzLENA)
[![Facebook](https://img.shields.io/badge/Facebook-MuPiBox-0866FF?logo=facebook&logoColor=white&style=flat-square)](https://www.facebook.com/mupibox)
[![Community Map](https://img.shields.io/badge/Community-Map-2E7D32?logo=openstreetmap&logoColor=white&style=flat-square)](https://mupibox.de/community-map/)
[![Donate](https://img.shields.io/badge/PayPal-Donate-003087?logo=paypal&logoColor=white&style=flat-square)](https://paypal.me/DonateMuPiBox)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-FFDD00?logo=buymeacoffee&logoColor=black&style=flat-square)](https://buymeacoffee.com/mupibox)
[![Bitcoin](https://img.shields.io/badge/Bitcoin-Donate-F7931A?logo=bitcoin&logoColor=white&style=flat-square)](https://mupibox.de/spenden/#bitcoin-spende)

**Independent apps for MuPiBox-NG, without access to the private core repository.**

This public repository provides a **developer-preview v1 app contract**, a web SDK, `.mupiapp` packaging and validation utilities, independent examples including **MuPi Kreuz & Kreis**, **MuPi 4er-Reihe**, **MuPi Krümelwurm**, **Klang-Memory**, and the **FotoSpaß** community photo booth.

> **Developer preview.** MuPiBox-NG **0.2.0-alpha.18** introduces the Admin app manager and isolated browser preview for `.mupiapp` files. Native Qt touchscreen rendering and the curated, verified catalog are now available. Complete audio focus, automatic store updates and independent publisher signatures are not implemented yet. Earlier NG versions cannot install these packages.

## Quick start

Install Python 3.10+ and Go 1.24+ (Go is only required for the Go example).

```bash
git clone https://github.com/splitti/MuPiBox-NG-Plugins.git
cd MuPiBox-NG-Plugins
python3 tools/build_example.py
python3 tools/mupiapp.py validate dist/mupi-kreuz-kreis.mupiapp
# For a browser preview, follow docs/quickstart.md (host APIs are unavailable)
```

Static HTML/JS apps do not need Go:

```bash
python3 tools/mupiapp.py pack ./my-app ./dist/my-app.mupiapp
```

Read [`GETTING_STARTED.en.md`](GETTING_STARTED.en.md), [`ai.md`](ai.md), [`docs/quickstart.md`](docs/quickstart.md), [`docs/manifest-v1.md`](docs/manifest-v1.md), [`docs/architecture.md`](docs/architecture.md), and the SDK [`sdk/mupibox-sdk.js`](sdk/mupibox-sdk.js).

The browser fallback is for local development only; the experimental host integration is not a replacement for the existing native Qt touch apps. A manifest permission **does not** enforce sandboxing. No core code or assets are distributed by this repository.

The SDK and repository code are MIT licensed (see [`LICENSE`](LICENSE)). Third-party apps may use independent licenses. See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md).

## Native app presentation (NG alpha.30+)

Community apps can specify their preferred native menu `category`, Back/title group, system information, fullscreen and background in their manifest. Each setting can be overridden per app in the Admin UI without changing the package, and saved preferences survive app updates. The current `showBackButton: false` setting hides the **native Back and title together**; no independent `showTitle` flag is available.

Apps hiding host Back should offer their own touch-friendly exit button calling `window.MuPiBoxSDK.exit()` (existing trusted `app.exit` bridge). See [manifest specification and example](docs/manifest-v1.md#native-app-appearance-and-navigation-ng-020-alpha30) and [integration quickstart](GETTING_STARTED.en.md#integrate-with-the-native-mupibox-interface-ng-alpha30).

## Official app catalog

Starting with **MuPiBox-NG 0.2.0-alpha.19**, the curated [app catalog](catalog/apps.json) allows compatible MuPiBox-NG hosts to install verified packages directly from this repository’s GitHub Releases. Manual upload stays available for development. To propose a catalog app, read [catalog contribution rules](catalog/README.md) and submit a Pull Request after the reviewed release artifact is published.

## Klang-Memory 0.1.1: native touchscreen notes

With NG **0.2.0-alpha.22** or later, Klang-Memory uses the permission-gated `MuPiBoxSDK.audio.playNote()` call for real appliance audio through PipeWire. The game layout fits below the native MuPiBox status bar without scrolling. The new version appears as an Update in the official catalog; the original QML game remains installed.

## Plugin sound settings and experimental USB webcam support

With NG **0.2.0-alpha.23+**, Klang-Memory v0.1.2 offers its own saved 0–100% sound slider with a test tone, always respecting the parent's device limits. New `camera`-permission plugins may use the opt-in USB webcam API. The `examples/webcam-preview/` app demonstrates local, in-memory still previews with a separate **on-device** user consent dialog and visible Stop control. It does not record or upload video. **Physical webcam capture has not yet been tested on Pi box 85**, where no camera was attached.

## FotoSpaß community contribution

[FotoSpaß](examples/fotospass) v0.4.2 was contributed by [@Striker62](https://github.com/Striker62) in [PR #4](https://github.com/splitti/MuPiBox-NG-Plugins/pull/4). The app captures camera frames after on-device approval, edits images locally and stores them via the host photo API. Its only permissions are `camera` and `photo-save`; no `network` permission is requested. The source was reviewed for network/data exfiltration behavior. See [CONTRIBUTORS.md](CONTRIBUTORS.md) for attribution and review scope. Source inclusion is separate from official catalog/release approval.

Legacy internal directory names and app IDs remain for build and upgrade compatibility; the visible game titles are **MuPi Kreuz & Kreis**, **MuPi 4er-Reihe** and **MuPi Krümelwurm**.
