(function (global) {
  const layouts = {
    'Tầng 1': [
      ['B01',180,258,0],['B02',350,285,90],['B03',185,430,0],['B04',375,445,0],
      ['B05',555,260,90],['B06',680,285,90],['B07',550,445,0],['B08',685,445,0],
      ['B09',1030,245,0],['B10',1100,425,0],['B11',970,445,90],['B12',1290,255,90],
      ['B13',1390,420,90],['B14',1260,450,0],['B15',500,720,90],['B16',665,750,0],
      ['B17',490,915,0],['B18',680,915,0],['B19',865,700,0],['B20',1050,755,90],
      ['B21',875,910,90],['B22',1060,915,0],['B23',1380,815,90],['B24',1520,905,0]
    ],
    'Tầng 2': [
      ['B25',180,258,0],['B26',350,285,90],['B27',185,430,0],['B28',375,445,0],
      ['B29',555,260,90],['B30',680,285,90],['B31',550,445,0],['B32',685,445,0],
      ['B33',1030,245,0],['B34',1100,425,0],['B35',970,445,90],['B36',1290,255,90],
      ['B37',1390,420,90],['B38',1260,450,0],['B39',500,720,90],['B40',490,915,0],
      ['B41',865,700,0],['B42',1050,755,90],['B43',875,910,90],['B44',1060,915,0],
      ['B45',1380,815,90],['B46',1520,905,0]
    ]
  };

  const shell = floor => {
    const counter = floor === 'Tầng 1' ? `
    <rect x="85" y="755" width="300" height="240" rx="12" fill="#fff3d9" stroke="#c9a86c" stroke-width="4"/>
    <path d="M85 805h300" stroke="#c9a86c" stroke-width="3"/>
    <text x="235" y="790" text-anchor="middle" class="plan-label">QUẦY</text>
    <text x="235" y="875" text-anchor="middle" class="plan-label">ĐẶT MÓN / NHẬN MÓN</text>
    <text x="235" y="908" text-anchor="middle" class="plan-sub-label">KHU PHỤC VỤ</text>` : '';
    return `
    <rect x="80" y="165" width="1540" height="835" rx="20" fill="#fffdfa" stroke="#d9d1c7" stroke-width="8"/>
    <path d="M80 165V520 M80 650V1000 M1620 165V1000 M80 1000H1620" fill="none" stroke="#d9d1c7" stroke-width="8"/>
    <path d="M80 520h85 M80 650h85" fill="none" stroke="#d9d1c7" stroke-width="3"/>
    <path d="M165 520a85 85 0 0 1-85 85" fill="none" stroke="#a89d90" stroke-width="3"/>
    <text x="138" y="620" text-anchor="middle" class="plan-label">LỐI VÀO</text>
    <path d="M460 165V340 M1185 165V340 M1220 690V1000 M1220 690H1330" fill="none" stroke="#d9d1c7" stroke-width="8"/>
    <path d="M110 165h310 M490 165h245 M960 165h195 M1215 165h205 M420 1000h300 M780 1000h380 M1270 1000h310" fill="none" stroke="#fffdfa" stroke-width="12"/>
    <rect x="770" y="170" width="160" height="190" rx="12" fill="#fff3d9" stroke="#c9a86c" stroke-width="4"/>
    <path d="M790 200h120M790 222h120M790 244h120M790 266h120M790 288h120M790 310h120" stroke="#d8bf91" stroke-width="3"/>
    <path d="M850 335V210m-10 14 10-15 10 15" fill="none" stroke="#9a6d2e" stroke-width="4"/>
    <text x="850" y="390" text-anchor="middle" class="plan-label">CẦU THANG</text>
    <text x="850" y="417" text-anchor="middle" class="plan-sub-label">${floor === 'Tầng 1' ? 'LÊN TẦNG 2' : 'XUỐNG TẦNG 1'}</text>
    <rect x="1460" y="170" width="155" height="185" rx="12" fill="#f1f5f9" stroke="#aab8c5" stroke-width="4"/>
    <text x="1537" y="270" text-anchor="middle" class="plan-label">WC</text>
    ${counter}
    <rect x="430" y="535" width="820" height="78" rx="39" fill="#f6f2ec"/>
    <text x="840" y="582" text-anchor="middle" class="plan-aisle-label">LỐI ĐI CHÍNH</text>
    <text x="250" y="180" text-anchor="middle" class="plan-zone-label">KHU A</text>
    <text x="1330" y="180" text-anchor="middle" class="plan-zone-label">KHU B</text>
  `;
  };

  function seat(x, y, rotation) {
    return `<g transform="translate(${x} ${y}) rotate(${rotation})"><rect x="-13" y="-12" width="26" height="24" rx="6" class="plan-chair"/><path d="M-8 -7h16" class="plan-chair-back"/></g>`;
  }

  function tableSvg(table, position, selectedId, dimmed) {
    const [id,x,y,rotation] = position;
    const state = table.trangThaiBan === 'Trống' ? 'free' : table.trangThaiBan === 'Đang phục vụ' ? 'busy' : 'inactive';
    const selected = id === selectedId ? ' is-selected' : '';
    const muted = dimmed ? ' is-dimmed' : '';
    const label = `${table.tenBan || `Bàn ${id.slice(1)}`}, ${table.trangThaiBan}, ${table.sucChua} ghế`;
    return `<g class="plan-table plan-table--${state}${selected}${muted}" data-table-id="${id}" role="button" tabindex="0" aria-label="${label}">
      <rect x="${x-64}" y="${y-64}" width="128" height="128" rx="16" class="plan-hit-area"/>
      <g transform="translate(${x} ${y}) rotate(${rotation})">
        ${seat(-24,-43,0)}${seat(24,-43,0)}${seat(-24,43,180)}${seat(24,43,180)}
        <rect x="-48" y="-28" width="96" height="56" rx="10" class="plan-tabletop"/>
        <text x="0" y="6" text-anchor="middle" class="plan-table-code">${id}</text>
      </g>
      <circle cx="${x+42}" cy="${y-39}" r="13" class="plan-status-dot"/>
    </g>`;
  }

  function render(container, tables, floor, options = {}) {
    const positions = [...(layouts[floor] || layouts['Tầng 1'])];
    const positionedIds = new Set(positions.map(position => position[0]));
    const extraTables = tables.filter(table => !positionedIds.has(table.maBan));
    const extraPositions = extraTables.map((table, index) => [
      table.maBan,
      160 + (index % 8) * 190,
      1110 + Math.floor(index / 8) * 150,
      0
    ]);
    positions.push(...extraPositions);
    const extraRows = Math.ceil(extraTables.length / 8);
    const extraBottom = extraRows ? 1110 + (extraRows - 1) * 150 + 76 : 1000;
    const viewHeight = Math.max(885, extraBottom - 140 + 20);
    const byId = new Map(tables.map(table => [table.maBan, table]));
    const visible = positions.map(position => {
      const table = byId.get(position[0]);
      return table?.viTri && Number.isFinite(Number(table.viTri.x)) && Number.isFinite(Number(table.viTri.y))
        ? [position[0], Number(table.viTri.x), Number(table.viTri.y), Number(table.viTri.rotation ?? position[3])]
        : position;
    }).filter(position => byId.has(position[0]));
    const extraArea = extraRows ? `<rect x="80" y="1035" width="1540" height="${extraBottom - 1020}" rx="18" class="plan-extra-area"/>
      <text x="110" y="1072" class="plan-extra-label">BÀN BỔ SUNG · CHƯA CÓ VỊ TRÍ CỐ ĐỊNH</text>` : '';
    const svg = `<svg class="floor-plan-svg" viewBox="50 140 1600 ${viewHeight}" role="group" aria-label="Sơ đồ ${floor}">
      ${shell(floor)}${extraArea}${visible.map(position => {
        const table = byId.get(position[0]);
        return table ? tableSvg(table, position, options.selectedId, options.filterStatus && options.filterStatus !== 'all' && table.trangThaiBan !== options.filterStatus) : '';
      }).join('')}
    </svg>`;
    container.innerHTML = `<div class="floor-plan-scroll">${svg}</div><div class="floor-plan-caption"><span>${floor} · ${visible.length} bàn trong sơ đồ</span><span>Khu A · Khu B · Lối đi chính</span></div>`;
    container.querySelectorAll('.plan-table').forEach(node => {
      const activate = () => options.onSelect?.(node.dataset.tableId);
      let drag = null;
      const svgEl = container.querySelector('.floor-plan-svg');
      const toSvgPoint = event => {
        const point = svgEl.createSVGPoint();
        point.x = event.clientX; point.y = event.clientY;
        return point.matrixTransform(svgEl.getScreenCTM().inverse());
      };
      if (options.editable) {
        node.classList.add('is-draggable');
        node.addEventListener('pointerdown', event => {
          if (event.button !== 0) return;
          const position = visible.find(item => item[0] === node.dataset.tableId);
          if (!position) return;
          const point = toSvgPoint(event);
          drag = { startX: point.x, startY: point.y, x: position[1], y: position[2], moved: false };
          node.setPointerCapture(event.pointerId);
        });
        node.addEventListener('pointermove', event => {
          if (!drag) return;
          const point = toSvgPoint(event);
          const dx = point.x - drag.startX, dy = point.y - drag.startY;
          if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
          if (drag.moved) node.setAttribute('transform', `translate(${dx} ${dy})`);
        });
        node.addEventListener('pointerup', event => {
          if (!drag) return;
          const current = drag;
          drag = null;
          if (!current.moved) return;
          node.dataset.justDragged = 'true';
          const point = toSvgPoint(event);
          options.onMove?.(node.dataset.tableId, {
            x: Math.round(Math.max(135, Math.min(1565, current.x + point.x - current.startX))),
            y: Math.round(Math.max(220, Math.min(viewHeight - 70, current.y + point.y - current.startY)))
          });
        });
      }
      node.addEventListener('click', event => {
        if (node.dataset.justDragged === 'true') { node.dataset.justDragged = 'false'; event.preventDefault(); return; }
        activate();
      });
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
      });
    });
    return visible;
  }

  function getPosition(maBan, floor, table) {
    if (table?.viTri && Number.isFinite(Number(table.viTri.x)) && Number.isFinite(Number(table.viTri.y))) {
      return { x: Number(table.viTri.x), y: Number(table.viTri.y), rotation: Number(table.viTri.rotation || 0) };
    }
    const position = (layouts[floor] || []).find(item => item[0] === maBan);
    return position ? { x: position[1], y: position[2], rotation: position[3] } : null;
  }

  global.FloorPlan = { render, getPosition };
})(window);
