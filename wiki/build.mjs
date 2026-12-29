// Builds the wiki in docs/ from the mod's recipe files. No dependencies.
//   node wiki/build.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WIKI = dirname(fileURLToPath(import.meta.url));
const ROOT = join(WIKI, '..');
const OUT = join(ROOT, 'docs');
const DATA = join(ROOT, 'src/main/resources/data/arcane-forge');
const ASSETS = join(ROOT, 'src/client/resources/assets/arcane-forge');
const REPO = 'https://github.com/paulreitz/arcane-forge';
// Link previews need full addresses. Change this if the wiki ever moves.
const SITE = 'https://paulreitz.github.io/arcane-forge/';
const TAGLINE = 'A Fabric mod for Minecraft that adds an enchantment crafting system as an alternative to RNG based enchanting.';

const text = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const json = (path) => JSON.parse(text(path));
const version = text(join(ROOT, 'gradle.properties')).match(/^minecraft_version=(.+)$/m)[1].trim();

// ---------- names ----------

const lang = json(join(ASSETS, 'lang/en_us.json'));
const info = json(join(WIKI, 'enchantments.json'));

const NAMES = {
  beef: 'Raw Beef', porkchop: 'Raw Porkchop', chicken: 'Raw Chicken', mutton: 'Raw Mutton', rabbit: 'Raw Rabbit',
  cod: 'Raw Cod', salmon: 'Raw Salmon', redstone: 'Redstone Dust', quartz: 'Nether Quartz', rabbit_foot: "Rabbit's Foot",
  iron_block: 'Block of Iron', gold_block: 'Block of Gold', copper_block: 'Block of Copper', jack_o_lantern: "Jack o'Lantern",
};
const ENCHANTMENT_NAMES = { binding_curse: 'Curse of Binding', vanishing_curse: 'Curse of Vanishing' };

// Vanilla tags the recipes use. Logs shows a few of the many it accepts.
const VANILLA_TAGS = {
  'minecraft:fishes': ['cod', 'cooked_cod', 'salmon', 'cooked_salmon', 'tropical_fish', 'pufferfish'],
  'minecraft:logs': ['oak_log', 'spruce_log', 'birch_log'],
};
const GROUPS = {
  '#minecraft:fishes': { name: 'Any fish', note: 'raw or cooked' },
  '#minecraft:logs': { name: 'Any log', note: 'wood, stripped logs and Nether stems work too' },
  '#arcane-forge:light_blocks': { name: 'Any light block' },
  'minecraft:beef|minecraft:porkchop|minecraft:chicken|minecraft:mutton|minecraft:rabbit': { name: 'Any raw meat' },
  'minecraft:coal|minecraft:charcoal': { name: 'Coal or Charcoal', plain: true },
};

const titleCase = (id) => id.split('_').map((w, i) => (i && /^(of|the|on|a)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');
const short = (id) => id.split(':')[1];
const isMod = (id) => id.startsWith('arcane-forge:');
const itemName = (id) => (isMod(id) ? lang[`item.arcane-forge.${short(id)}`] : NAMES[short(id)] ?? titleCase(short(id)));
const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V'][n];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fail = (message) => { throw new Error(message); };

// An ingredient is one id, a tag, or a list. Turn all three into { key, name, note, ids }.
function ingredient(raw) {
  const key = Array.isArray(raw) ? raw.join('|') : raw;
  if (Array.isArray(raw) || raw.startsWith('#')) {
    const group = GROUPS[key] ?? fail(`No name for the ingredient group ${key}. Add it to GROUPS.`);
    let ids = raw;
    if (!Array.isArray(raw)) {
      const tag = raw.slice(1);
      ids = isMod(tag)
        ? json(join(DATA, `tags/item/${short(tag)}.json`)).values
        : VANILLA_TAGS[tag].map((id) => `minecraft:${id}`);
    }
    const note = group.note ?? (group.plain ? '' : ids.map(itemName).join(', '));
    return { key, name: group.name, note, ids };
  }
  return { key, name: itemName(raw), note: '', ids: [raw] };
}

// ---------- recipes ----------

const items = new Map(); // full id -> recipe
const enchantments = new Map(); // enchantment id -> recipes by level

for (const file of readdirSync(join(DATA, 'recipe')).sort()) {
  const data = json(join(DATA, 'recipe', file));
  const shaped = data.type === 'minecraft:crafting_shaped';
  if (!shaped && data.type !== 'minecraft:crafting_shapeless') fail(`${file}: unknown recipe type ${data.type}`);
  let grid;
  if (shaped) {
    const rows = [...data.pattern];
    while (rows.length < 3) rows.push('');
    grid = rows.flatMap((row) => [...row.padEnd(3)].map((c) => (c === ' ' ? null : ingredient(data.key[c]))));
  } else {
    grid = data.ingredients.map(ingredient);
    grid.sort((a, b) => (b.key === 'minecraft:book') - (a.key === 'minecraft:book')); // book first
    while (grid.length < 9) grid.push(null);
  }
  const recipe = { file, shaped, grid, result: data.result.id, count: data.result.count ?? 1 };
  if (recipe.result === 'minecraft:enchanted_book') {
    const [[id, level]] = Object.entries(data.result.components['minecraft:stored_enchantments']);
    const key = short(id);
    if (!info[key]) fail(`${file}: ${key} is missing from wiki/enchantments.json`);
    if (!enchantments.has(key)) enchantments.set(key, []);
    enchantments.get(key).push({ ...recipe, level });
  } else {
    items.set(recipe.result, recipe);
  }
}

const books = [...enchantments].map(([id, levels]) => {
  levels.sort((a, b) => a.level - b.level);
  const parts = levels[0].grid.filter(Boolean).map((i) => i.key);
  return {
    id, levels,
    name: ENCHANTMENT_NAMES[id] ?? titleCase(id),
    slug: (ENCHANTMENT_NAMES[id] ?? id).toLowerCase().replace(/ /g, '_'),
    shard: parts.find((p) => p.includes(':shard_of_')),
    essence: parts.find((p) => p.includes(':essence_of_')),
    max: levels.at(-1).level,
    gear: info[id][0], group: info[id][1], about: info[id][2],
  };
}).sort((a, b) => a.name.localeCompare(b.name));

const count = (list) => {
  const totals = new Map();
  for (const { item, n } of list) totals.set(item.key, { item, n: (totals.get(item.key)?.n ?? 0) + n });
  return [...totals.values()];
};
const direct = (recipe) => count(recipe.grid.filter(Boolean).map((item) => ({ item, n: 1 })));
// Everything down to vanilla items.
const rawList = (recipe) => direct(recipe).flatMap(({ item, n }) => {
  const made = isMod(item.key) && items.get(item.key);
  return made ? rawList(made).map((r) => ({ item: r.item, n: (r.n * n) / made.count })) : [{ item, n }];
});
const raw = (recipe) => count(rawList(recipe)).sort((a, b) => b.n - a.n || a.item.name.localeCompare(b.item.name));

// ---------- html ----------

const CUBES = new Set();
const iconPath = (id) => `icons/${isMod(id) ? 'mod' : 'minecraft'}/${short(id)}.png`;
const wikiUrl = (id) => `https://minecraft.wiki/w/${encodeURIComponent(itemName(id).replace(/ /g, '_'))}`;

function site(depth) {
  const up = '../'.repeat(depth);
  const img = (id, cls = '', alt = '', hidden = false) => {
    const classes = [cls, CUBES.has(short(id)) && !isMod(id) ? 'cube' : ''].filter(Boolean).join(' ');
    return `<img src="${up}${iconPath(id)}" alt="${esc(alt)}"${classes ? ` class="${classes}"` : ''}${hidden ? ' hidden' : ''}>`;
  };
  const href = (item) => {
    const id = item.ids[0];
    if (item.key === '#minecraft:logs') return 'https://minecraft.wiki/w/Log';
    if (item.key === '#minecraft:fishes') return 'https://minecraft.wiki/w/Fish';
    return isMod(id) || id === 'minecraft:ancient_debris' ? `${up}items/${short(id)}.html` : wikiUrl(id);
  };
  const slot = (item) => {
    if (!item) return '<span class="slot"></span>';
    const many = item.ids.length > 1;
    const icons = item.ids.map((id, i) => img(id, '', i ? '' : item.name, i > 0)).join('');
    // Groups have no single page to link to; the list beside the grid names what fits.
    return many
      ? `<span class="slot" data-any title="${esc(item.name)}">${icons}</span>`
      : `<a class="slot" href="${href(item)}" title="${esc(item.name)}">${icons}</a>`;
  };
  const name = (item) => {
    if (item.ids.length === 1) return `<a href="${href(item)}">${esc(item.name)}</a>`;
    if (item.key.startsWith('#minecraft:')) return `<a href="${href(item)}">${item.name}</a>`;
    return item.note
      ? esc(item.name)
      : item.ids.map((id) => `<a href="${wikiUrl(id)}">${esc(itemName(id))}</a>`).join(' or ');
  };
  const need = (list) => `<ul class="need">${list.map(({ item, n }) =>
    `<li><b>${n}</b>${img(item.ids[0])}<span>${name(item)}${item.note ? ` <span class="any">(${esc(item.note)})</span>` : ''}</span></li>`).join('')}</ul>`;
  const arrow = '<svg class="arrow" viewBox="0 0 9 9" aria-hidden="true"><path d="M0 3h4V0h1v1h1v1h1v1h1v1h1v1H8v1H7v1H6v1H5v1H4V6H0z"/></svg>';
  const craft = (recipe, label) => `<div class="craft"><div class="table3">${recipe.grid.map(slot).join('')}</div>${arrow}<span class="slot">${img(recipe.result, '', label)}</span></div>`;
  const recipe = (r, heading, label, id) => {
    const deep = direct(r).some(({ item }) => isMod(item.key));
    return `<section class="recipe"${id ? ` id="${id}"` : ''}>${heading ? `<h3>${heading}</h3>` : ''}${craft(r, label)}<div>${need(direct(r))}
<p class="mute">${r.shaped ? 'Place it exactly like this.' : 'Any order works.'}</p>
${deep ? `<details><summary>Full list of base ingredients</summary>${need(raw(r))}</details>` : ''}</div></section>`;
  };
  return { up, img, slot, need, recipe };
}

const NAV = [['Enchantments', 'enchantments/'], ['Items', 'items/'], ['Install', 'install.html']];

function page(path, title, description, body) {
  const url = SITE + path.replace(/index\.html$/, '');
  const depth = path.split('/').length - 1;
  const up = '../'.repeat(depth);
  const nav = NAV.map(([label, to]) => {
    const target = to.endsWith('/') ? `${to}index.html` : to;
    return `<a href="${up}${target}"${path === target ? ' aria-current="page"' : ''}>${label}</a>`;
  }).join('');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Arcane Forge">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Arcane Forge: the mod's tome icon above a row of its crafting items">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e1a25">
<link rel="icon" href="${up}icons/mod/icon.png">
<link rel="stylesheet" href="${up}style.css">
<script src="${up}site.js" defer></script>
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="${up}index.html"><img src="${up}icons/mod/icon.png" alt="" width="40" height="40">Arcane Forge</a>
<nav>${nav}<a href="${REPO}">GitHub</a></nav></div></header>
<main><div class="wrap">
${body}
</div></main>
<footer><div class="wrap"><p>Recipes for Minecraft ${version}. <a href="${up}credits.html">Credits and icon license</a></p>
<p>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</p></div></footer>
</body>
</html>
`;
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// Enough Markdown for wiki/pages: headings, lists, paragraphs, bold, code, links.
function markdown(source) {
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  return source.trim().split(/\n{2,}/).map((block) => {
    if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`;
    const list = block.match(/^(-|\d+\.) /);
    if (list) {
      const tag = list[1] === '-' ? 'ul' : 'ol';
      return `<${tag}>${block.split('\n').map((l) => `<li>${inline(l.replace(/^(-|\d+\.) /, ''))}</li>`).join('')}</${tag}>`;
    }
    return `<p>${inline(block.replace(/\n/g, ' '))}</p>`;
  }).join('\n');
}
const written = (name) => markdown(text(join(WIKI, 'pages', `${name}.md`)));

// ---------- files ----------

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'icons/mod'), { recursive: true });
writeFileSync(join(OUT, '.nojekyll'), '');
cpSync(join(WIKI, 'icons'), join(OUT, 'icons/minecraft'), { recursive: true });
cpSync(join(WIKI, 'fonts'), join(OUT, 'fonts'), { recursive: true });
for (const file of ['style.css', 'site.js', 'social.png']) cpSync(join(WIKI, file), join(OUT, file));
cpSync(join(ROOT, 'src/main/resources/assets/arcane-forge/icon.png'), join(OUT, 'icons/mod/icon.png'));
for (const id of items.keys()) if (isMod(id)) cpSync(join(ASSETS, `textures/item/${short(id)}.png`), join(OUT, iconPath(id)));
for (const file of readdirSync(join(WIKI, 'icons'))) {
  if (file.endsWith('.png') && readFileSync(join(WIKI, 'icons', file)).readUInt32BE(16) === 64) CUBES.add(file.slice(0, -4));
}
for (const r of [...items.values(), ...books.flatMap((b) => b.levels)]) {
  for (const id of [r.result, ...r.grid.filter(Boolean).flatMap((i) => i.ids)]) {
    if (!existsSync(join(OUT, iconPath(id)))) fail(`No icon for ${id} (${r.file})`);
  }
}

// ---------- pages ----------

const mod = (id) => `arcane-forge:${id}`;
const shards = ['sea', 'hunt', 'guardian', 'fortune', 'inferno', 'void'].map((s) => mod(s === 'fortune' ? 'shard_of_fortune' : `shard_of_the_${s}`));
const essences = [...items.keys()].filter((id) => id.includes(':essence_of_'));
const catalysts = ['vital', 'resonant', 'potent', 'eternal'].map((c) => mod(`${c}_arcane_catalyst`));
const base = [mod('arcane_copper_rod'), mod('arcane_binding_agent')];
const nether = [...items.keys()].filter((id) => id.includes(':shard_of_') && !shards.includes(id));
const debris = 'minecraft:ancient_debris';
const sections = [['Base parts', base], ['Shards', shards], ['Essences', essences], ['Catalysts', catalysts], ['Nether shards and Ancient Debris', [...nether, debris]]];
const listed = new Set(sections.flatMap(([, ids]) => ids));
for (const id of items.keys()) if (!listed.has(id)) fail(`${id} isn't in any section of the Items page`);
for (const id of listed) if (!items.has(id)) fail(`${id} has no recipe`);

{
  const { img, slot } = site(0);
  const one = (id) => ingredient(id);
  const fig = (id, label, cls = '') => `<li${cls}><figure>${slot(one(id))}<figcaption>${label}</figcaption></figure></li>`;
  page('index.html', 'Arcane Forge', TAGLINE, `<div class="hero"><img src="icons/mod/icon.png" alt=""><div>
<h1>Arcane Forge</h1>
<p class="lead">${TAGLINE} Craft components from materials gathered across the world and the Nether to create any enchanted book at the level you want.</p>
<a class="btn" href="install.html">Get the mod</a><a class="btn" href="enchantments/index.html">Find an enchantment</a>
</div></div>
<p class="notice">This is a preview release. The mod is still in active development, so some recipes may change.</p>
<h2>Every book is one craft</h2>
<ul class="sum">${fig('minecraft:book', 'Book')}${fig(mod('arcane_binding_agent'), 'Binding Agent')}${fig(mod('shard_of_the_guardian'), 'Shard of the Guardian')}${fig(mod('essence_of_clarity'), 'Essence of Clarity')}${fig(mod('eternal_arcane_catalyst'), 'Eternal Catalyst')}<li class="eq"><figure><a class="slot" href="enchantments/sharpness.html#level-5">${img('minecraft:enchanted_book', '', 'Enchanted book')}</a><figcaption>Sharpness V</figcaption></figure></li></ul>
${written('home')}`);
}
page('install.html', 'Install · Arcane Forge', 'How to install Arcane Forge for Minecraft 26.3 and 1.21.11.', `<h1>Install</h1>\n${written('install')}`);
page('credits.html', 'Credits · Arcane Forge', 'Who made Arcane Forge, and where the icons and fonts on its wiki come from.', `<h1>Credits</h1>\n${written('credits')}`);

{
  const { img } = site(1);
  const part = (id) => `<span class="pair">${img(id, 'ico')}<a href="../items/${short(id)}.html">${itemName(id)}</a></span>`;
  const label = (id) => itemName(id).replace(/^(Shard|Essence) of (the )?/, '');
  const rows = books.map((b) => `<tr data-gear="${b.group}"><td><a href="${b.slug}.html">${b.name}</a></td><td class="mute">${b.gear}</td><td>${b.max === 1 ? 'I' : `I–${roman(b.max)}`}</td><td>${part(b.shard)}</td><td>${part(b.essence)}</td></tr>`).join('\n');
  const matrix = `<table class="matrix"><thead><tr><th scope="col">Essence \\ Shard</th>${shards.map((s) => `<th scope="col"><a href="../items/${short(s)}.html">${img(s, 'ico')}${label(s)}</a></th>`).join('')}</tr></thead><tbody>
${essences.map((e) => `<tr><th scope="row"><a href="../items/${short(e)}.html">${img(e, 'ico')}${label(e)}</a></th>${shards.map((s) => `<td>${books.filter((b) => b.shard === s && b.essence === e).map((b) => `<a href="${b.slug}.html">${b.name}</a>`).join('<br>')}</td>`).join('')}</tr>`).join('\n')}</tbody></table>`;
  page('enchantments/index.html', 'Enchantments · Arcane Forge', `How to craft all ${books.length} enchantments in Arcane Forge, at every level.`, `<h1>Enchantments</h1>
<p class="lead">All ${books.length} of them, up to their highest level.</p>
<div class="tools"><label>Search <input id="search" type="search" autocomplete="off"></label>
<label>Gear <select id="gear"><option value="">Everything</option><option value="armor">Armor</option><option value="melee">Melee weapons</option><option value="ranged">Bows, crossbows and tridents</option><option value="tools">Tools and fishing rods</option></select></label></div>
<table class="list"><thead><tr><th>Enchantment</th><th>Goes on</th><th>Levels</th><th>Shard</th><th>Essence</th></tr></thead><tbody>
${rows}</tbody></table>
<p id="none" hidden>Nothing matches. Try a shorter search or set Gear to Everything.</p>
<h2 id="by-parts">What a shard and essence make</h2>
<p>Got a spare shard or essence? Find where they meet.</p>
<div class="scroll">${matrix}</div>`);

  for (const b of books) {
    const { img: icon, recipe } = site(1);
    const jump = b.max > 1 ? `<nav class="jump" aria-label="Levels">${b.levels.map((r) => `<a href="#level-${r.level}">Level ${roman(r.level)}</a>`).join('')}</nav>` : '';
    page(`enchantments/${b.slug}.html`, `${b.name} · Arcane Forge`, `How to craft ${b.name}${b.max > 1 ? ` I to ${roman(b.max)}` : ''} in Arcane Forge. ${b.about}`, `<div class="title">${icon('minecraft:enchanted_book')}<h1>${b.name}</h1></div>
<p class="lead">${esc(b.about)}</p>
<p><strong>Goes on:</strong> ${b.gear}. <a href="https://minecraft.wiki/w/${b.name.replace(/ /g, '_')}">More on the Minecraft Wiki</a></p>${jump}
${b.levels.map((r) => {
    const label = b.max > 1 ? `${b.name} ${roman(r.level)}` : b.name;
    return recipe(r, label, label, `level-${r.level}`);
  }).join('\n')}`);
  }
}

{
  const { img, recipe } = site(1);
  page('items/index.html', 'Items · Arcane Forge', 'How to craft every rod, shard, essence and catalyst in Arcane Forge.', `<h1>Items</h1>
<p class="lead">Everything you craft on the way to a book.</p>
${sections.map(([title, ids]) => `<h2>${title}</h2><ul class="cards">${ids.map((id) => `<li><a href="${short(id)}.html">${img(id, 'm')}${itemName(id)}</a></li>`).join('')}</ul>`).join('\n')}`);

  for (const [id, r] of items) {
    const usedItems = [...items].filter(([, other]) => other.grid.some((i) => i?.ids.includes(id))).map(([other]) => other);
    const usedBooks = books.filter((b) => b.levels.some((l) => l.grid.some((i) => i?.key === id)));
    const cards = usedItems.map((other) => `<li><a href="${short(other)}.html">${img(other, 'm')}${itemName(other)}</a></li>`).join('');
    let used = '';
    if (id === base[1]) used = `<p>Every enchanted book, and Ancient Debris. <a href="../enchantments/index.html">See all enchantments</a></p>`;
    else {
      if (cards) used += `<ul class="cards">${cards}</ul>`;
      if (usedBooks.length) used += `<ul class="cards">${usedBooks.map((b) => {
        const at = b.levels.filter((l) => l.grid.some((i) => i?.key === id)).map((l) => l.level);
        const one = at.length === 1 && b.max > 1;
        return `<li><a href="../enchantments/${b.slug}.html${one ? `#level-${at[0]}` : ''}">${img('minecraft:enchanted_book')}${b.name}${one ? ` ${roman(at[0])}` : ''}</a></li>`;
      }).join('')}</ul>`;
    }
    const more = id === debris ? `<p><a href="${wikiUrl(id)}">More on the Minecraft Wiki</a></p>` : '';
    page(`items/${short(id)}.html`, `${itemName(id)} · Arcane Forge`, `How to craft ${id === debris ? '' : 'the '}${itemName(id)} in Arcane Forge.`, `<div class="title">${img(id)}<h1>${itemName(id)}</h1></div>${more}
${recipe(r, '', itemName(id))}
${used ? `<h2>Used in</h2>${used}` : ''}`);
  }
}

// Recipe data by Minecraft version, for a version picker if the versions ever differ.
mkdirSync(join(OUT, 'data'), { recursive: true });
const plain = (r) => ({ shaped: r.shaped, grid: r.grid.map((i) => i?.key ?? null), count: r.count });
writeFileSync(join(OUT, `data/${version}.json`), `${JSON.stringify({
  items: Object.fromEntries([...items].map(([id, r]) => [id, plain(r)])),
  enchantments: Object.fromEntries(books.map((b) => [b.id, b.levels.map((r) => ({ level: r.level, ...plain(r) }))])),
}, null, 1)}\n`);

const total = count(books.flatMap((b) => rawList(b.levels.at(-1))));
const amount = (key) => total.find((t) => t.item.key === `minecraft:${key}`).n;
console.log(`Minecraft ${version}: ${items.size} items, ${books.length} enchantments, ${books.reduce((n, b) => n + b.levels.length, 0)} books`);
console.log(`One max-level book of each: ${amount('copper_ingot')} copper, ${amount('redstone')} redstone, ${amount('breeze_rod')} breeze rods, ${amount('echo_shard')} echo shards`);
