---
title: Rust roguelike
tab: software
kind: showcase
summary: A turn-based dungeon crawler written in Rust with libtcod, with procedural floors, monster AI, spells, equipment and saves.
cover: /media/work/rust-roguelike.webp
coverAlt: The player explores a procedurally generated dungeon floor, with the health bar and message log under the map
tags: [Rust, libtcod, Game dev]
repo: https://github.com/ulises-aragon/rust-roguelike
download: https://github.com/ulises-aragon/rust-roguelike/releases/latest
order: 0
media:
  - src: rust-roguelike/gameplay.mp4
    alt: "Gameplay of the roguelike: exploring dungeon floors, fighting orcs and going down the stairs"
    caption: "Gameplay"
    poster: rust-roguelike/gameplay.webp
    width: 1280
    height: 720
  - src: rust-roguelike/main-menu.webp
    alt: "The title screen: new game, continue and quit, over pixel art of a torch-lit dungeon corridor"
    caption: "Main menu"
    width: 1280
    height: 720
  - src: rust-roguelike/exploring.mp4
    alt: "The player explores a dungeon floor while the field of view reveals rooms and tunnels"
    caption: "Exploring the dungeon"
    poster: rust-roguelike/exploring.webp
    loop: true
    width: 960
    height: 540
  - src: rust-roguelike/combat-levelup.mp4
    alt: "The player fights monsters, then picks a stat to upgrade on levelling up"
    caption: "Combat and levelling up"
    poster: rust-roguelike/combat-levelup.webp
    loop: true
    width: 960
    height: 540
  - src: rust-roguelike/inventory-stairs.mp4
    alt: "The player opens the inventory, then takes the stairs down to the next floor"
    caption: "Inventory and stairs"
    poster: rust-roguelike/inventory-stairs.webp
    loop: true
    width: 960
    height: 540
---

A classic turn-based dungeon crawler written in Rust with [libtcod](https://github.com/libtcod/libtcod). Explore procedurally generated floors, fight orcs and trolls, read scrolls, find gear, and see how deep you can go.

I built it by following Tomas Sedovic's [Roguelike Tutorial in Rust + tcod](https://tomassedovic.github.io/roguelike-tutorial/) to learn and practise Rust, then reorganised the code into modules.

## Features

- **Procedural dungeons**: random rooms and tunnels on every floor, with stairs leading deeper.
- **Field of view**: explored areas are remembered, and items and stairs stay visible once seen.
- **Monsters with AI**: orcs and trolls chase and attack you; confused monsters stumble around.
- **Spells and items**: healing potions, plus lightning bolt, fireball and confusion scrolls with mouse targeting.
- **Equipment**: swords and shields with slots, auto-equipping and stat bonuses.
- **Levelling**: earn XP from kills and choose a stat to upgrade (HP, attack or defence).
- **Difficulty scaling**: deeper floors spawn more monsters, tougher enemies and better loot.
- **Save and continue**: the game saves when you quit, and you can pick it up again from the main menu.
