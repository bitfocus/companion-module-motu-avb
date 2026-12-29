# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Channel, main, group, monitor and aux numbers can come from variables.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.

### Fixed

- Increasing or decreasing the level continuously did not work for mains, groups and monitors, and could not be stopped. Existing ready-made buttons are corrected.
- Starting a continuous change twice no longer leaves one running.
- The actions to increase or decrease a level mentioned fader 1, but work for any number.

## [1.0.7]

- Last release for Companion 2.
