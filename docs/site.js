// Slots that accept several items show each one in turn. Without JS they show the first.
const cycling = document.querySelectorAll('[data-any]');
if (cycling.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let tick = 0;
  setInterval(() => {
    tick++;
    for (const slot of cycling) {
      const imgs = slot.querySelectorAll('img');
      imgs.forEach((img, i) => { img.hidden = i !== tick % imgs.length; });
    }
  }, 1500);
}

const search = document.querySelector('#search');
if (search) {
  const gear = document.querySelector('#gear');
  const none = document.querySelector('#none');
  const rows = [...document.querySelectorAll('[data-gear]')];
  const filter = () => {
    const words = search.value.toLowerCase().trim();
    let shown = 0;
    for (const row of rows) {
      const inGear = !gear.value || row.dataset.gear === gear.value || row.dataset.gear === 'any';
      row.hidden = !(inGear && row.textContent.toLowerCase().includes(words));
      if (!row.hidden) shown++;
    }
    none.hidden = shown > 0;
  };
  search.addEventListener('input', filter);
  gear.addEventListener('change', filter);
}
