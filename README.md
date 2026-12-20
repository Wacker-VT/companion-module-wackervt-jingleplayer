# companion-module-wackervt-jingleplayer

Bitfocus Companion module for the **Wacker-VT Jingle Player** (version 0.2.0).

- Connects via TCP (default port 61012) and discovers the buttons automatically.
- Presets for every button (by bank), panic, stop all jingles, master volume, bank switching and the list player.
- Actions, feedbacks and variables, see `companion/HELP.md`.

Target: Companion 5.1, module API 2.2 (`@companion-module/base` ~2.0.4), Node 22, TypeScript.

## Build

```
yarn install
yarn build
yarn package
```

## Before publishing


License: MIT
