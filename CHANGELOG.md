# Changelog

## 0.2.2
- **Volume in dB:** master and playlist volume actions (set / step) now use dB (0 to -60, -60 = mute). Existing actions are converted automatically: "set" keeps its loudness, 5 % steps become 1 dB steps.
- New variables `master_db` and `pl_volume_db`. `master` and `pl_volume` still give the level in percent.
- Presets: volume display in dB, steps of 1 and 3 dB.
- "List player" is now called **Playlist**. Action, feedback and variable IDs are unchanged.
- dB commands need Jingle Player 0.16.0 or newer. With older players the module converts to percent.

## 0.2.1
- Publication: placeholders filled (repository, issues, maintainer), GitHub Actions release workflow (fixed file names `companion-module-wackervt-jingleplayer.tgz`, `SHA256SUMS.txt`), `THIRD-PARTY-LICENSES.txt`, bilingual README with license and liability section.
- No functional changes. Fits Jingle Player 0.11.0 or newer; the public player release (GPLv3, with ASIO output) is the intended counterpart.

## 0.2.0
- New actions (player 0.10.4 or newer): **List player: select track (does not play)** (`PLAYLIST PICK`), **jump to position (seconds)** (`PLAYLIST SEEK`) and **jump forward/back (seconds)**.
- New feedbacks: **crossfade in progress** and **track is selected / queued next** (player 0.11.0 for the crossfade).
- New variables: `pl_crossfading` (1/0) and `pl_fading_out` (track numbers fading out); `pl_next` now also holds the selected track while playing and in continuous mode.
- The preset "List player current track" turns orange during a crossfade.
- `modul-bauen.bat` (Windows build helper) is now part of the package.
- Older players keep working; the new actions and feedbacks simply need the player versions named above.

## 0.1.1
- Panic and stop all swapped to match player 0.7.1: **Panic** stops everything immediately (jingle buttons and list player, no fade time); **Stop all jingles** (preset `STOP ALL JINGLES`) fades out all jingle buttons with an optional fade time and leaves the list player alone. Needs player 0.7.1 or newer (older players have the two commands the other way round).

## 0.1.0
- First version: TCP connection to the Wacker-VT Jingle Player (player 0.7.0 or newer; 0.6.1 works too), automatic button discovery with presets per bank, actions, feedbacks and variables for buttons, banks, master volume and the list player.
