# Adding a New Recipe — Step by Step

## 1. Register the Item (`ModItems.java`)

Add a field alongside the existing items:

```java
public static final Item YOUR_ITEM = register("your_item_id", new Item.Properties());
```

Add it to the creative tab inside `register()`:

```java
output.accept(YOUR_ITEM);
```

---

## 2. Recipe JSON

Create `src/main/resources/data/arcane-forge/recipe/<your_item_id>.json`

### Shaped recipe
```json
{
  "type": "minecraft:crafting_shaped",
  "category": "misc",
  "pattern": [
    "AAA",
    "ABA",
    "AAA"
  ],
  "key": {
    "A": "minecraft:copper_ingot",
    "B": "arcane-forge:arcane_copper_rod"
  },
  "result": {
    "count": 1,
    "id": "arcane-forge:your_item_id"
  }
}
```

### Shapeless recipe
```json
{
  "type": "minecraft:crafting_shapeless",
  "category": "misc",
  "ingredients": [
    "arcane-forge:arcane_copper_rod",
    "minecraft:amethyst_shard"
  ],
  "result": {
    "count": 1,
    "id": "arcane-forge:your_item_id"
  }
}
```

**Rules:**
- Folder is `recipe/` — singular. `recipes/` does not work in 1.21.x.
- Ingredient values are plain strings — not `{ "item": "..." }` objects.
- Spaces in the pattern represent empty slots.
- Each letter in the key must appear in the pattern.

---

## 3. Item Definition (`items/`)

Create `src/client/resources/assets/arcane-forge/items/<your_item_id>.json`

```json
{
  "model": {
    "type": "minecraft:model",
    "model": "arcane-forge:item/<your_item_id>"
  }
}
```

> **Common mistake:** The model path must include `item/` — `arcane-forge:item/your_id`, not `arcane-forge:your_id`. A missing or misspelled path here causes a broken texture with no other obvious error.

---

## 4. Item Model (`models/item/`)

Create `src/client/resources/assets/arcane-forge/models/item/<your_item_id>.json`

```json
{
  "parent": "item/generated",
  "textures": {
    "layer0": "arcane-forge:item/<your_item_id>"
  }
}
```

---

## 5. Texture

Drop a PNG (32×32 or any power-of-2) at:

```
src/client/resources/assets/arcane-forge/textures/item/<your_item_id>.png
```

---

## 6. Display Name (`lang/en_us.json`)

Add a line to `src/client/resources/assets/arcane-forge/lang/en_us.json`:

```json
{
  "item.arcane-forge.existing_item": "Existing Item",
  "item.arcane-forge.your_item_id": "Your Item Name"
}
```

---

## Checklist

- [ ] `ModItems.java` — new field + `output.accept()` in `register()`
- [ ] `data/arcane-forge/recipe/<id>.json` — crafting recipe
- [ ] `data/arcane-forge/advancement/recipes/misc/<id>.json` — recipe book unlock (not for enchanted books)
- [ ] `assets/arcane-forge/items/<id>.json` — item definition
- [ ] `assets/arcane-forge/models/item/<id>.json` — item model
- [ ] `assets/arcane-forge/textures/item/<id>.png` — texture
- [ ] `assets/arcane-forge/lang/en_us.json` — display name