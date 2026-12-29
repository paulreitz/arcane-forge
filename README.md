<img src="src/main/resources/assets/arcane-forge/icon.png" alt="" width="128">

# Arcane Forge

A Fabric mod for Minecraft that adds an enchantment crafting system as an alternative to RNG based enchanting. Craft components from materials gathered across the world and the Nether to create any enchanted book at the level you want.

> **This is a preview release.** The mod is still in active development, so some recipes may change.

**[Recipes and install guide](https://paulreitz.github.io/arcane-forge/)** · **[Download](https://github.com/paulreitz/arcane-forge/releases)**

## What it does

- **Enchanted books:** combine a book, an Arcane Binding Agent, a shard and an essence. The shard and essence decide the enchantment. Add a catalyst for a higher level. It covers all 43 enchantments, at every level.
- **Ancient Debris:** craft a shard from each Nether biome, then combine all five with a Binding Agent.

This mod was inspired by the legendary gear in Guild Wars 2. High level gear still takes work, but you always know what you're working toward.

## Versions

| Minecraft | Fabric Loader | Branch |
| --- | --- | --- |
| 26.3 | 0.19.5 or newer | `26.3` |
| 1.21.11 | 0.19.2 or newer | `1.21.11` |

Both need [Fabric API](https://modrinth.com/mod/fabric-api), and both have the same recipes.

## How this was made

I made this mod for my own worlds, but I'm releasing it mainly to show what AI assisted development looks like on a finished product. I had no real modding experience when I started, and I hadn't used Java since 2012.

- **My part:** the idea, the recipe design, balancing, play testing, and deciding what got built.
- **AI's part (Claude):** most of the code, the item and mod icons, moving the mod between Minecraft versions, and the wiki.

My original planning notes are in [`design/`](design/). [`CLAUDE.md`](CLAUDE.md) has the instructions the AI works from.

## Why it's not on the mod sites

Some mod sites don't accept mods where AI did most of the work, and others have their own rules for them. Since showing that work is the point of this project, I'm hosting it here myself.

## Building it

Run `./gradlew build`. The jar ends up in `build/libs/`. The `26.3` branch needs Java 25, and `1.21.11` needs Java 21.

## License

You're free to download the mod, play it, and share screenshots and videos of it. Please don't upload it anywhere else or publish changed versions without asking. The full terms are in [`LICENSE`](LICENSE). The wiki's Minecraft item icons have their own license, see [`wiki/icons/CREDITS.md`](https://github.com/paulreitz/arcane-forge/blob/26.3/wiki/icons/CREDITS.md).

Arcane Forge is not an official Minecraft product. It is not approved by or associated with Mojang or Microsoft.
