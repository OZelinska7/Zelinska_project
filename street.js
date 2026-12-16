function rect(x, y, width, height, color, extra = '') {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" ${extra}/>`;
}

function path(points, color, extra = '') {
  return `<path d="${points}" fill="${color}" ${extra}/>`;
}

function circle(x, y, radius, color, extra = '') {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" ${extra}/>`;
}

// Вулиця йде під нахилом, тому висота землі залежить від x
function ground(x) {
  return 390 + x * 0.07;
}

// ---------- Вікна та двері ----------

function drawWindow(x, y, isArched) {
  const frame = 'stroke="var(--card)" stroke-width="2.5"';
  let glass;

  if (isArched) {
    glass = path(`M${x} ${y + 34}V${y + 10}q10-18 20 0v24z`, 'var(--glass)', frame);
  } else {
    glass = rect(x, y, 20, 32, 'var(--glass)', frame);
  }

  const middleLine = rect(x + 9, y + 4, 2, 28, 'var(--card)');
  const sill = rect(x - 3, y + 34, 26, 4, 'var(--card)');
  return glass + middleLine + sill;
}

// Кілька рядів однакових вікон
function drawWindows(x, y, columns, rows, stepX, stepY, isArched) {
  let svg = '';
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      svg += drawWindow(x + column * stepX, y + row * stepY, isArched);
    }
  }
  return svg;
}

function drawDoor(x, width, bottom) {
  const middle = x + width / 2;
  return rect(middle - 16, bottom - 52, 32, 52, 'var(--roof)') +
    circle(middle + 8, bottom - 26, 2.5, 'var(--gold)');
}

// ---------- Будинки ----------

function drawHouse2(x, w, bottom) {
  const top = bottom - 230;
  let svg = rect(x, top, w, 230, 'var(--a)');
  svg += rect(x - 6, top - 12, w + 12, 14, 'var(--roof)');
  svg += path(`M${x + w / 2 - 42} ${top - 12}q42-46 84 0z`, 'var(--roof)');
  svg += drawWindows(x + 18, top + 20, 4, 3, 40, 52, true);
  svg += rect(x, top + 176, w, 5, 'var(--card)');
  svg += `<text x="${x + w / 2}" y="${top - 18}" text-anchor="middle"
    style="font: 700 15px 'Playfair Display'; fill: var(--gold)">АФ</text>`;
  return svg;
}

function drawHouse13(x, w, bottom) {
  const top = bottom - 160;
  let svg = rect(x, top, w, 160, 'var(--b)');
  svg += path(`M${x - 10} ${top}L${x + 22} ${top - 48}H${x + w - 22}L${x + w + 10} ${top}Z`, 'var(--roof)');
  svg += rect(x + 30, top - 70, 14, 30, 'var(--c)');
  svg += drawWindows(x + 20, top + 18, 4, 2, 34, 56, false);

  // балкон
  svg += rect(x + 14, top + 58, w - 28, 5, 'var(--roof)');
  for (let i = 0; i < 12; i++) {
    svg += rect(x + 18 + i * 11, top + 44, 2, 16, 'var(--roof)');
  }
  return svg;
}

function drawCastle(x, w, bottom) {
  const top = bottom - 220;
  let svg = rect(x + 24, top, w - 48, 220, 'var(--c)');
  svg += path(`M${x + 70} ${top}L${x + w / 2} ${top - 95}L${x + w - 70} ${top}Z`, 'var(--c)');
  svg += circle(x + w / 2, top - 32, 15, 'var(--glass)', 'stroke="var(--card)" stroke-width="3"');
  svg += drawWindows(x + 52, top + 22, 4, 3, 30, 50, true);

  // дві вежі з гострими дахами
  for (const towerX of [x, x + w - 40]) {
    svg += rect(towerX, top - 40, 40, 260, 'var(--c)');
    svg += path(`M${towerX - 6} ${top - 40}L${towerX + 20} ${top - 135}L${towerX + 46} ${top - 40}Z`, 'var(--roof)');
    svg += circle(towerX + 20, top - 138, 4, 'var(--gold)');
    svg += drawWindows(towerX + 10, top - 22, 1, 4, 0, 55, true);
  }
  return svg;
}

function drawHouse21(x, w, bottom) {
  const top = bottom - 145;
  let svg = rect(x, top, w, 145, 'var(--d)');
  svg += path(`M${x - 10} ${top}L${x + w / 2} ${top - 70}L${x + w + 10} ${top}Z`, 'var(--roof)');
  svg += circle(x + w / 2, top - 24, 11, 'var(--glass)');
  svg += drawWindows(x + 17, top + 20, 3, 1, 48, 0, true);
  svg += drawWindow(x + 17, top + 80) + drawWindow(x + 113, top + 80);
  return svg;
}

function drawHouse34(x, w, bottom) {
  const top = bottom - 150;
  let svg = rect(x, top, w, 150, 'var(--e)');
  svg += path(`M${x - 8} ${top}L${x + 30} ${top - 55}H${x + w - 30}L${x + w + 8} ${top}Z`, 'var(--roof)');
  svg += path(`M${x + w / 2 - 24} ${top - 18}v-30l24-18 24 18v30z`, 'var(--e)');
  svg += drawWindow(x + w / 2 - 10, top - 52);
  svg += drawWindows(x + 16, top + 22, 4, 2, 42, 55, false);
  svg += rect(x, top, w, 6, 'var(--accent)');
  return svg;
}

// Порядок такий самий, як у списку houses
const houseDrawings = [drawHouse2, drawHouse13, drawCastle, drawHouse21, drawHouse34];

// Будинок разом із підписом. На нього можна натиснути.
function drawClickableHouse(index, selectedIndex) {
  const house = houses[index];
  const bottom = ground(house.x + house.width);
  const middle = house.x + house.width / 2;
  const labelY = ground(middle) + 26;
  const selected = index === selectedIndex ? ' on' : '';

  const building = houseDrawings[index](house.x, house.width, bottom) +
    drawDoor(house.x, house.width, bottom);

  return `
    <g class="house${selected}" data-i="${index}" tabindex="0" role="button"
       aria-label="${house.title}, № ${house.number}">
      <g class="lift">${building}</g>
      <rect class="tag" x="${middle - 90}" y="${labelY}" width="180" height="30" rx="15"/>
      <text x="${middle}" y="${labelY + 21}" text-anchor="middle">${house.number} · ${house.title}</text>
    </g>`;
}

// ---------- Оточення ----------

function drawSky(svgId, era) {
  let svg = `
    <defs>
      <linearGradient id="sky-${svgId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--sky1)"/>
        <stop offset="1" style="stop-color: var(--sky2)"/>
      </linearGradient>
    </defs>`;
  svg += rect(0, 0, 1100, 520, `url(#sky-${svgId})`);

  if (era === 3) {
    // сьогодні на вулиці ніч: місяць і зірки
    svg += circle(150, 70, 28, 'var(--ink)') + circle(163, 61, 26, 'var(--sky1)');
    for (let i = 0; i < 40; i++) {
      const delay = `class="star" style="animation-delay: ${(i % 7) * 0.4}s"`;
      svg += circle((i * 173) % 1100, (i * 67) % 170, 1 + (i % 3) * 0.6, '#fff', delay);
    }
  } else {
    // сонце; у 1983 році вечір, тому воно нижче
    const sunY = era === 2 ? 130 : 80;
    svg += circle(150, sunY, 34, 'var(--gold)');
    svg += circle(150, sunY, 52, 'var(--gold)', 'opacity=".2"');
  }

  // хмари
  for (const [x, y] of [[260, 70], [620, 45]]) {
    svg += `<g class="cloud" opacity=".45">
      ${circle(x, y, 22, 'var(--card)')}
      ${circle(x + 28, y - 10, 28, 'var(--card)')}
      ${circle(x + 60, y, 20, 'var(--card)')}
    </g>`;
  }
  return svg;
}

function drawHill() {
  let svg = path('M0 330Q180 210 380 300T760 250Q920 170 1100 250V520H0Z', 'var(--hill)');
  for (let i = 0; i < 26; i++) {
    svg += circle(i * 44 + 10, 320 + ((i * 53) % 55), 20 + (i % 4) * 6, 'var(--leaf)');
  }
  return svg;
}

// Андріївська церква
function drawChurch() {
  const gold = 'stroke="var(--gold)" stroke-width="3"';
  let svg = rect(20, 110, 110, 120, 'var(--card)');

  // бічні башточки
  for (const [x, y] of [[0, 95], [118, 95]]) {
    svg += rect(x, y, 32, 130, 'var(--card)');
    svg += path(`M${x} ${y}q16-46 32 0z`, 'var(--leaf)');
    svg += circle(x + 16, y - 26, 5, 'var(--gold)');
  }

  // головний купол і хрест
  svg += rect(45, 70, 60, 50, 'var(--card)');
  svg += path('M38 72C28 20 68 22 75-6 82 22 122 20 112 72z', 'var(--leaf)');
  svg += path('M75-4V72M55 22q-6 25-4 50M95 22q6 25 4 50', 'none', gold);
  svg += path('M75-26v22M67-19h16', 'none', gold);

  for (const x of [35, 65, 95]) {
    svg += path(`M${x} 190v-35q10-18 20 0v35z`, 'var(--glass)');
  }
  return `<g transform="translate(905 30)">${svg}</g>`;
}

function drawRoad() {
  let svg = path(`M0 ${ground(0)}L1100 ${ground(1100)}V520H0Z`, 'var(--road)');
  // бруківка
  for (let i = 0; i < 150; i++) {
    const x = (i * 97) % 1100;
    const y = ground(x) + 10 + ((i * 29) % 55);
    svg += `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="var(--card)" opacity=".16"/>`;
  }
  return svg;
}

function drawLamp(x) {
  const bottom = ground(x) + 12;
  return `<g pointer-events="none">
    ${rect(x, bottom - 92, 4, 92, 'var(--roof)')}
    ${circle(x + 2, bottom - 98, 22, 'var(--glass)', 'opacity=".22"')}
    ${path(`M${x - 7} ${bottom - 92}l3-16h12l3 16z`, 'var(--glass)', 'stroke="var(--roof)" stroke-width="3"')}
  </g>`;
}

// У кожну епоху свій транспорт
function drawTransport(era) {
  function wheel(x) {
    return circle(x, 431, 10, 'var(--roof)', 'stroke="var(--gold)" stroke-width="3"');
  }
  let svg = '';

  if (era === 0) {
    // трамвай
    svg += rect(0, 386, 95, 40, 'var(--accent)', 'rx="8"');
    for (let i = 0; i < 4; i++) {
      svg += rect(8 + i * 21, 392, 15, 16, 'var(--card)');
    }
    svg += path('M48 386l-14-26h34', 'none', 'stroke="var(--roof)" stroke-width="3"');
    svg += wheel(20) + wheel(75);
  } else if (era === 1 || era === 2) {
    // автомобіль
    const color = era === 1 ? 'var(--b)' : 'var(--d)';
    svg += path('M0 426v-18l24-6 18-20h44l16 22 20 6v16z', color, 'stroke="var(--roof)" stroke-width="2"');
    svg += wheel(28) + wheel(96);
  } else {
    // велосипед
    svg += `<g fill="none" stroke="var(--gold)" stroke-width="4">
      <circle cx="20" cy="424" r="16"/>
      <circle cx="78" cy="424" r="16"/>
      <path d="M20 424l20-28h28l10 28M40 396l12 28H20M52 424l16-28-3-9h10"/>
    </g>`;
  }
  return `<g class="ride">${svg}</g>`;
}

// ---------- Уся картина ----------

function drawStreet(svgElement, era, selectedIndex) {
  let svg = drawSky(svgElement.id, era);
  svg += drawHill();
  svg += drawChurch();
  svg += drawRoad();

  for (let i = 0; i < houses.length; i++) {
    svg += drawClickableHouse(i, selectedIndex);
  }
  for (const x of [225, 420, 655, 845]) {
    svg += drawLamp(x);
  }
  svg += drawTransport(era);

  svgElement.innerHTML = svg;
}
