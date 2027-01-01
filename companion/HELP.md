# Wacker-VT Jingle Player

Controls the **Wacker-VT Jingle Player** (jingle buttons and background-music playlist) over its TCP port.

## Setup

1. In the Jingle Player, open *Settings > Info* to see the TCP port (default **61012**).
2. In Companion, add the connection and enter the IP address of the computer running the player (`127.0.0.1` if it is the same computer) and the port.

The Jingle Player and the Wacker-VT Countdown Timer use different ports and can run side by side.

## Presets are created automatically

The module asks the player for its button list and builds one preset per button (grouped by bank), with the button name, the remaining time and the colour of the button. The presets update by themselves (within a few seconds) when you change buttons in the player. There are also presets for panic (stops everything immediately), stop all jingles (fades out the jingle buttons), master volume, switching banks and the playlist (play/pause, next, previous, shuffle, single mode, repeat, volume, current track).

## Addressing buttons

Every button can be addressed by its **ID** (e.g. `gong`) or by **Bank/Row/Column** (e.g. `1/2/3`: bank 1, row 2 from the top, column 3 from the left). In actions you can pick a button from the list or type either form.

## Actions

Button: play, stop (with optional fade time), toggle, leave loop region. Panic (stop everything immediately, including the playlist), stop all jingles (optional fade time; the playlist keeps playing), master volume in dB (set / step), switch bank (number, name, NEXT or PREV). Playlist: play (optionally a track number), select track (marks it as next without playing; player 0.10.4+), jump to position or forward/back by seconds (player 0.10.4+), pause, play/pause, stop, next, previous, select playlist, volume in dB (set / step), repeat, shuffle, single mode. Raw command (any text command of the player).

## Feedbacks

Button playing / fading out / file missing, any button playing, bank is current, playlist state, playlist option (shuffle, single mode, repeat, ducked), playlist track is current.

## Variables

`connected`, `version`, `master_db` (dB), `master` (level in %), `bank`, `bank_name`, `playing_count`, `pl_state`, `pl_list`, `pl_track`, `pl_index`, `pl_next`, `pl_pos`, `pl_dur`, `pl_remaining`, `pl_volume_db` (dB), `pl_volume` (level in %), `pl_repeat`, `pl_shuffle`, `pl_mode`. For each button: `btn_<bank>_<row>_<col>_name` and `btn_<bank>_<row>_<col>_time` (remaining time while playing, otherwise length).

## Notes

- The player sends status events over TCP; the module additionally refreshes the state every 500 ms (setting *Status refresh*), which is how remaining times and fading are shown.
- Button changes in the player are picked up about every 5 seconds.
