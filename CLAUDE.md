# ArcaneForge — CLAUDE.md

## Project Overview

**ArcaneForge** is a Fabric mod for Minecraft 26.3 that adds an enchantment crafting system as an alternative to RNG based enchanting. Craft components from materials gathered across the world and the Nether to create any enchanted book at the level you want. Inspired by the legendary gear in Guild Wars 2. It also adds Nether Shards as a crafting path to Ancient Debris. Design notes: `design/`.

- **Mod ID**: `arcane-forge`
- **Package root**: `io.paulreitz.arcaneforge`
- **Java**: 25
- **Minecraft**: 26.3 (unobfuscated — no mappings)
- **Fabric Loader**: 0.20.1 in dev (`fabric.mod.json` requires >= 0.19.5)
- **Fabric API**: 0.169.0+26.3
- **Loom**: `net.fabricmc.fabric-loom` 1.17 (the non-remapping plugin), Gradle 9.6.0
- **License**: All rights reserved, but people may download and play it (see `LICENSE`)

Paul designs, balances and tests in game; Claude writes the code. Paul builds with `./gradlew build` on his PC.

## Git

- One branch per Minecraft version (`26.3` is the default), no `main`. Check the active branch with `git branch --show-current` before every edit and commit.
- Make changes on the newest branch first, then `git cherry-pick` to the older one. Keep version-specific changes in their own commits.
- Claude may commit locally; Paul pushes.
- Plan and todo list: `D:\vaults\Arcane Forge`.

## Source Set Layout

Split-environment mod (`splitEnvironmentSourceSets()`):

```
src/
  main/                       # Common code + data (runs on both sides)
    java/io/paulreitz/arcaneforge/
      ArcaneForge.java        # ModInitializer entrypoint
      ModItems.java           # all item registrations + creative tab
    resources/
      fabric.mod.json
      data/arcane-forge/
        recipe/               # recipes (singular folder)
        tags/item/            # item tags (singular folder)
  client/                     # Client-only code + assets
    java/io/paulreitz/arcaneforge/client/
      ArcaneForgeClient.java
      ArcaneForgeDataGenerator.java   # empty for now (see Ideas)
    resources/assets/arcane-forge/
      items/                  # item definitions (1.21.4+)
      models/item/
      textures/item/          # .png (the .kra Krita sources here are excluded from the jar)
      lang/en_us.json
```

**Rule**: item/recipe registration belongs in `main`; models, textures and lang in `client`. Never import client-only classes from `main`. No mixins — prefer Fabric API events.

## Build & Run

```powershell
./gradlew build              # jar in build/libs/
./gradlew runClient
./gradlew runDatagenClient   # datagen entrypoint is empty for now
```

## Code reference (26.x names)

| Concept | Use |
|---|---|
| Item / properties | `net.minecraft.world.item.Item`, `Item.Properties` |
| Registries | `BuiltInRegistries.ITEM`, `Registries.ITEM`, `net.minecraft.core.Registry` |
| Ids | `Identifier.fromNamespaceAndPath(ns, path)` (`net.minecraft.resources.Identifier`) |
| Creative tab event | `CreativeModeTabEvents.modifyOutputEvent(CreativeModeTabs.INGREDIENTS).register(output -> output.accept(item))` — package `net.fabricmc.fabric.api.creativetab.v1` (was `ItemGroupEvents.modifyEntriesEvent` before 26.1) |
| Item id | `Item.Properties` **must** have `.setId(ResourceKey)` or registration throws `Item id not set` |

Registration pattern (see `ModItems.java`):

```java
public static final Item ARCANE_COPPER_ROD = register("arcane_copper_rod", new Item.Properties());

private static Item register(String id, Item.Properties properties) {
    ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, Identifier.fromNamespaceAndPath(ArcaneForge.MOD_ID, id));
    return Registry.register(BuiltInRegistries.ITEM, key, new Item(properties.setId(key)));
}
```

## Data conventions

- Recipes: `data/arcane-forge/recipe/<id>.json` (singular). Ingredients are plain strings; a tag is `"#namespace:tag"`.
- Tags: `data/arcane-forge/tags/item/<tag>.json` (singular `item`). `tags/items/` is silently ignored.
- Enchanted-book results use `"components": {"minecraft:stored_enchantments": {"minecraft:<id>": <level>}}`. Curse ids are `binding_curse` and `vanishing_curse`. Only vanilla enchantment ids work — check new ones exist.
- Item models need two files: `items/<id>.json` (`{"model": {"type": "minecraft:model", "model": "arcane-forge:item/<id>"}}`) and `models/item/<id>.json` (`parent: item/generated`, `layer0: arcane-forge:item/<id>`).
- Recipe book unlocks: `data/arcane-forge/advancement/recipes/misc/<id>.json`, one per item recipe. An item unlocks once the player has had an Arcane Copper Rod **and** its key ingredient. Enchanted books have none on purpose (too many popups). Don't add the vanilla `has_the_recipe` criterion: its field is `recipe` in 1.21.11 and `recipes` in 26.3, and leaving it out keeps the files the same on every branch.
- See `RECIPE_GUIDE.md` for the step-by-step checklist when adding an item.

## Current recipes (as implemented)

- **Arcane Copper Rod** — shaped `C C / CRC / C C`, C = copper ingot, R = redstone.
- **Arcane Binding Agent** — shaped plus: `" A " / "AMA" / " A "`, A = arcane copper rod, M = amethyst shard. (The design notes' 9-rod version was dropped; 4 rods + amethyst is intentional.)
- **Nether Shards** — 8 biome items around an arcane copper rod.
- **Ancient Debris** — shapeless: one of each Nether shard + **Arcane Binding Agent**.
- **Essence of Clarity** — uses the `#arcane-forge:light_blocks` tag for its light-block slots.
- **Enchanted books** — shapeless: book + binding agent + shard + essence (per `design/Arcane Forge.txt`); levels II–V add Vital / Resonant / Potent / Eternal Arcane Catalyst. Every vanilla enchantment and level is covered (Cleaving from the design table was dropped — not a vanilla enchantment) (plus Projectile Protection, which isn't in the design table).

## Wiki

The public wiki is plain HTML in `docs/` (served by GitHub Pages), on the newest branch only. **Never edit `docs/` by hand**: it's generated from the recipe files.

- After changing a recipe, item name or item texture, run `node wiki/build.mjs` and commit `docs/` with it.
- `wiki/pages/*.md` are the written pages, `wiki/enchantments.json` has each enchantment's gear and one-line description, and `wiki/icons/` has the icons for vanilla items (CC BY-SA 4.0, see `CREDITS.md` there). No Mojang textures.
- `wiki/social.png` is the link preview image, made from `wiki/social.html`. The preview tags use the full address in `SITE` in `build.mjs`.
- The script stops with an error if an ingredient has no icon, or an item isn't in a section of the Items page.

## Recipe history

- **2026-12-12 — Ancient Debris** changed from shards + **Arcane Copper Rod** to shards + **Arcane Binding Agent** to match the design notes. To revert, swap `arcane-forge:arcane_binding_agent` back to `arcane-forge:arcane_copper_rod` in `recipe/ancient_debris_from_shards.json`.

- **2026-12-12 — Cleaving books removed.** `cleaving_i/ii/iii.json` (Shard of the Hunt + Essence of the Slayer) were deleted: Cleaving only existed in the old Combat Test snapshots and isn't a vanilla enchantment, so the recipes failed to load. That shard/essence pair is now free.

## Ideas / later

- Generate recipes, models and lang with datagen instead of hand-written JSON.
