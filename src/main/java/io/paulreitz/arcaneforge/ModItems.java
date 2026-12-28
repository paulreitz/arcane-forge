package io.paulreitz.arcaneforge;

import net.fabricmc.fabric.api.creativetab.v1.CreativeModeTabEvents;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.CreativeModeTabs;
import net.minecraft.world.item.Item;

public class ModItems {

    public static final Item ARCANE_COPPER_ROD = register("arcane_copper_rod", new Item.Properties());
    public static final Item ARCANE_BINDING_AGENT = register("arcane_binding_agent", new Item.Properties());
    public static final Item SHARD_OF_WARPED_FOREST = register("shard_of_warped_forest", new Item.Properties());
    public static final Item SHARD_OF_CRIMSON_FOREST = register("shard_of_crimson_forest", new Item.Properties());
    public static final Item SHARD_OF_SOUL_SAND_VALLEY = register("shard_of_soul_sand_valley", new Item.Properties());
    public static final Item SHARD_OF_BASALT_DELTAS = register("shard_of_basalt_deltas", new Item.Properties());
    public static final Item SHARD_OF_NETHER_WASTES = register("shard_of_nether_wastes", new Item.Properties());
    public static final Item SHARD_OF_THE_SEA = register("shard_of_the_sea", new Item.Properties());
    public static final Item ESSENCE_OF_CLARITY = register("essence_of_clarity", new Item.Properties());
    public static final Item SHARD_OF_THE_HUNT = register("shard_of_the_hunt", new Item.Properties());
    public static final Item VITAL_ARCANE_CATALYST = register("vital_arcane_catalyst", new Item.Properties());
    public static final Item RESONANT_ARCANE_CATALYST = register("resonant_arcane_catalyst", new Item.Properties());
    public static final Item POTENT_ARCANE_CATALYST = register("potent_arcane_catalyst", new Item.Properties());
    public static final Item ETERNAL_ARCANE_CATALYST = register("eternal_arcane_catalyst", new Item.Properties());
    public static final Item SHARD_OF_THE_GUARDIAN = register("shard_of_the_guardian", new Item.Properties());
    public static final Item SHARD_OF_FORTUNE = register("shard_of_fortune", new Item.Properties());
    public static final Item SHARD_OF_THE_INFERNO = register("shard_of_the_inferno", new Item.Properties());
    public static final Item SHARD_OF_THE_VOID = register("shard_of_the_void", new Item.Properties());
    public static final Item ESSENCE_OF_RUIN = register("essence_of_ruin", new Item.Properties());
    public static final Item ESSENCE_OF_DEFENSE = register("essence_of_defense", new Item.Properties());
    public static final Item ESSENCE_OF_ENDURANCE = register("essence_of_endurance", new Item.Properties());
    public static final Item ESSENCE_OF_PRESERVATION = register("essence_of_preservation", new Item.Properties());
    public static final Item ESSENCE_OF_THE_SLAYER = register("essence_of_the_slayer", new Item.Properties());
    public static final Item ESSENCE_OF_MOMENTUM = register("essence_of_momentum", new Item.Properties());
    public static final Item ESSENCE_OF_THE_STORM = register("essence_of_the_storm", new Item.Properties());
    public static final Item ESSENCE_OF_THE_ABYSS = register("essence_of_the_abyss", new Item.Properties());

    private static Item register(String id, Item.Properties properties) {
        ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, Identifier.fromNamespaceAndPath(ArcaneForge.MOD_ID, id));
        return Registry.register(BuiltInRegistries.ITEM, key, new Item(properties.setId(key)));
    }

    public static void register() {
        CreativeModeTabEvents.modifyOutputEvent(CreativeModeTabs.INGREDIENTS).register(output -> {
            output.accept(ARCANE_COPPER_ROD);
            output.accept(ARCANE_BINDING_AGENT);
            output.accept(SHARD_OF_WARPED_FOREST);
            output.accept(SHARD_OF_CRIMSON_FOREST);
            output.accept(SHARD_OF_SOUL_SAND_VALLEY);
            output.accept(SHARD_OF_BASALT_DELTAS);
            output.accept(SHARD_OF_NETHER_WASTES);
            output.accept(SHARD_OF_THE_SEA);
            output.accept(ESSENCE_OF_CLARITY);
            output.accept(SHARD_OF_THE_HUNT);
            output.accept(VITAL_ARCANE_CATALYST);
            output.accept(RESONANT_ARCANE_CATALYST);
            output.accept(POTENT_ARCANE_CATALYST);
            output.accept(ETERNAL_ARCANE_CATALYST);
            output.accept(SHARD_OF_THE_GUARDIAN);
            output.accept(SHARD_OF_FORTUNE);
            output.accept(SHARD_OF_THE_INFERNO);
            output.accept(SHARD_OF_THE_VOID);
            output.accept(ESSENCE_OF_RUIN);
            output.accept(ESSENCE_OF_DEFENSE);
            output.accept(ESSENCE_OF_ENDURANCE);
            output.accept(ESSENCE_OF_PRESERVATION);
            output.accept(ESSENCE_OF_THE_SLAYER);
            output.accept(ESSENCE_OF_MOMENTUM);
            output.accept(ESSENCE_OF_THE_STORM);
            output.accept(ESSENCE_OF_THE_ABYSS);
        });
    }
}