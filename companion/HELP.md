# MOTU AVB

Controls the mixer of MOTU AVB audio interfaces over OSC.

## Setup

Enter the address of the interface. The OSC port is 37297 by default.

## Actions

| Action                                   | Channel | Main | Group | Monitor |
| ---------------------------------------- | ------- | ---- | ----- | ------- |
| Mute                                     | Yes     | Yes  | Yes   | Yes     |
| Fader level                              | Yes     | Yes  | Yes   | Yes     |
| Increase or decrease the level by a step | Yes     | Yes  | Yes   | Yes     |
| Increase or decrease continuously, stop  | Yes     | Yes  | Yes   | Yes     |
| Solo                                     | Yes     |      | Yes   |         |

**Aux Send Levels** sets how much of a channel goes to an aux.

## Moving a fader

The interface doesn't report its fader levels over OSC.
Set the level once with a fader level action before you increase or decrease it.
Do this again after Companion restarts or the connection settings change.

The ready-made buttons move a fader for as long as you hold them.
They control number 1. Change the number in both the press and the release action to control another one.

## Variables

`channel_N_faderlevel`, `main_N_faderlevel`, `group_N_faderlevel` and `monitor_N_faderlevel` hold the level as text, such as `-6 dB`.
Channels 1 to 8 are always listed. The others appear when you set their level.
Changes made outside Companion are not shown.
