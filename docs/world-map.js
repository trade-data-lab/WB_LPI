const width = 960;
const height = 440;
const neutral = [230, 234, 230];
const lightGreen = [210, 234, 224];
const darkGreen = [14, 96, 75];
const decrease = [165, 77, 45];
const increase = [20, 106, 89];
const noData = '#d8e2dc';

// Equal Earth projection in a fixed drawing coordinate system.
function project(longitude, latitude) {
  const a1 = 1.340264;
  const a2 = -0.081106;
  const a3 = 0.000893;
  const a4 = 0.003796;
  const theta = Math.asin(Math.sqrt(3) / 2 * Math.sin(latitude * Math.PI / 180));
  const squared = theta ** 2;
  const sixth = squared ** 3;
  const derivative = a1 + 3 * a2 * squared + sixth * (7 * a3 + 9 * a4 * squared);
  const x = 2 * Math.sqrt(3) * (longitude * Math.PI / 180) * Math.cos(theta) / (3 * derivative);
  const y = theta * (a1 + a2 * squared + sixth * (a3 + a4 * squared));
  return [width / 2 + 169 * x, 233 - 169 * y];
}

function mapPaths(asset) {
  if (!asset.coordinateScale || !asset.points?.length || !asset.geometries) throw new Error('Invalid map geometry');
  const scale = asset.coordinateScale;
  const land = Object.entries(asset.geometries).map(([code, polygons]) => {
    const path = new Path2D();
    const bounds = [Infinity, Infinity, -Infinity, -Infinity];
    for (const polygon of polygons) {
      for (const ring of polygon) {
        let longitude = 0;
        let latitude = 0;
        for (let i = 0; i < ring.length; i += 2) {
          longitude += ring[i];
          latitude += ring[i + 1];
          const [x, y] = project(longitude / scale, latitude / scale);
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
          bounds[0] = Math.min(bounds[0], x);
          bounds[1] = Math.min(bounds[1], y);
          bounds[2] = Math.max(bounds[2], x);
          bounds[3] = Math.max(bounds[3], y);
        }
        path.closePath();
      }
    }
    return {code, path, bounds};
  });
  const points = asset.points.map(([code, longitude, latitude]) => {
    const [x, y] = project(longitude / scale, latitude / scale);
    return {code, x, y};
  });
  return {land, points, codes: new Set([...land, ...points].map(item => item.code))};
}

function gridPath() {
  const path = new Path2D();
  for (const latitude of [-60, -30, 0, 30, 60]) {
    path.moveTo(...project(-180, latitude));
    for (let longitude = -175; longitude <= 180; longitude += 5) path.lineTo(...project(longitude, latitude));
  }
  for (const longitude of [-180, -120, -60, 0, 60, 120, 180]) {
    path.moveTo(...project(longitude, -60));
    for (let latitude = -55; latitude <= 85; latitude += 5) path.lineTo(...project(longitude, latitude));
  }
  return path;
}

function color(from, to, weight) {
  const position = Math.max(0, Math.min(1, weight));
  return `rgb(${from.map((n, i) => Math.round(n + (to[i] - n) * position)).join(',')})`;
}

export function mountWorldMap({fetchGeometry, countryName, number, delta, onSelect}) {
  const canvas = document.getElementById('world-map');
  const context = canvas.getContext('2d');
  const stage = document.getElementById('map-stage');
  const status = document.getElementById('map-loading');
  const tooltip = document.getElementById('map-tooltip');
  const observationsButton = document.getElementById('map-observations');
  const changesButton = document.getElementById('map-changes');
  const grid = gridPath();
  let geography;
  let geometryRequest;
  let data;
  let kind = 'value';

  const values = () => kind === 'change' ? data.changes : data.values;

  function fill(value) {
    if (!Number.isFinite(value)) return noData;
    if (kind === 'change') return color(neutral, value < 0 ? decrease : increase, Math.abs(value) / (data.changeExtent || 1));
    const [min, max] = data.domain;
    return color(lightGreen, darkGreen, max > min ? (value - min) / (max - min) : .55);
  }

  function draw() {
    if (!geography || !data) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(rect.width * ratio);
    const pixelsHigh = Math.round(rect.height * ratio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    context.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    context.clearRect(0, 0, width, height);
    context.strokeStyle = '#d6e6e1';
    context.lineWidth = .75;
    context.stroke(grid);
    const observations = values();
    for (const {code, path} of geography.land) {
      context.fillStyle = fill(observations.get(code));
      context.fill(path, 'evenodd');
      context.strokeStyle = '#f6faf8';
      context.lineWidth = .7;
      context.stroke(path);
    }
    const selectedLand = geography.land.find(item => item.code === data.selected);
    if (selectedLand) {
      context.strokeStyle = '#183b32';
      context.lineWidth = 1.6;
      context.stroke(selectedLand.path);
    }
    // Small islands remain visible even when their polygons occupy less than a pixel.
    for (const {code, x, y} of geography.points) {
      const observed = observations.get(code);
      if (!Number.isFinite(observed) && code !== data.selected) continue;
      context.beginPath();
      context.arc(x, y, code === data.selected ? 3.4 : 2.5, 0, 2 * Math.PI);
      context.fillStyle = fill(observed);
      context.fill();
      context.strokeStyle = code === data.selected ? '#183b32' : '#fff';
      context.lineWidth = code === data.selected ? 1.3 : .75;
      context.stroke();
    }
    context.resetTransform();
  }

  function updateLegend() {
    const changes = kind === 'change';
    const period = changes ? `${data.previousYear}→${data.year}년` : `${data.year}년`;
    document.getElementById('map-indicator').textContent = `${period} · ${data.label} · ${data.unit}`;
    document.getElementById('map-gradient').classList.toggle('change', changes);
    const ticks = changes
      ? [delta(-data.changeExtent), '0', delta(data.changeExtent)]
      : [number(data.domain[0]), number(data.domain[1])];
    document.getElementById('map-ticks').replaceChildren(...ticks.map(value => {
      const tick = document.createElement('span');
      tick.textContent = value;
      return tick;
    }));
    const shown = geography ? [...values().keys()].filter(code => geography.codes.has(code)).length : 0;
    document.getElementById('map-coverage').textContent = geography ? `지도 표시 ${shown} / ${values().size}개 경제권` : '';
    observationsButton.setAttribute('aria-pressed', String(!changes));
    changesButton.setAttribute('aria-pressed', String(changes));
    changesButton.disabled = !data.changes.size;
    const value = values().get(data.selected);
    const text = Number.isFinite(value) ? `${changes ? delta(value) : number(value)} ${data.unit}` : '공개값 없음';
    document.getElementById('map-selection').textContent = data.selected ? `${countryName(data.selected)} (${data.selected}) · ${text}` : '';
  }

  function refresh() {
    tooltip.hidden = true;
    updateLegend();
    draw();
  }

  function economyAt(event) {
    if (!geography || !data) return null;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * width / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    const observations = values();
    let marker;
    let distance = 5;
    for (const point of geography.points) {
      if (!observations.has(point.code) && point.code !== data.selected) continue;
      const gap = Math.hypot(point.x - x, point.y - y);
      if (gap < distance) {
        marker = point;
        distance = gap;
      }
    }
    if (marker) return marker.code;
    for (const {code, path, bounds} of geography.land) {
      if (x >= bounds[0] && x <= bounds[2] && y >= bounds[1] && y <= bounds[3] && context.isPointInPath(path, x, y, 'evenodd')) return code;
    }
    return null;
  }

  canvas.addEventListener('pointermove', event => {
    const code = economyAt(event);
    tooltip.hidden = !code;
    if (!code) return;
    const value = values().get(code);
    const text = Number.isFinite(value) ? `${kind === 'change' ? delta(value) : number(value)} ${data.unit}` : '공개값 없음';
    tooltip.textContent = `${countryName(code)} (${code})\n${text}`;
    const rect = stage.getBoundingClientRect();
    const x = Math.min(rect.width - tooltip.offsetWidth - 6, event.clientX - rect.left + 11);
    const y = Math.min(rect.height - tooltip.offsetHeight - 6, event.clientY - rect.top + 11);
    tooltip.style.transform = `translate(${Math.max(6, x)}px, ${Math.max(6, y)}px)`;
  });
  canvas.addEventListener('pointerleave', () => { tooltip.hidden = true; });
  canvas.addEventListener('click', event => {
    const code = economyAt(event);
    if (code) onSelect(code);
  });
  observationsButton.addEventListener('click', () => { kind = 'value'; refresh(); });
  changesButton.addEventListener('click', () => { kind = 'change'; refresh(); });
  new ResizeObserver(draw).observe(canvas);

  return {
    show(selection) {
      data = selection;
      if (!data.changes.size) kind = 'value';
      refresh();
      if (geography || geometryRequest) return;
      status.hidden = false;
      status.textContent = '지도 경계를 불러오는 중입니다.';
      geometryRequest = fetchGeometry().then(asset => {
        geography = mapPaths(asset);
        status.hidden = true;
        refresh();
      }).catch(error => {
        status.textContent = '지도 경계를 불러올 수 없습니다. 지표를 선택하면 다시 시도합니다.';
        console.error(error);
      }).finally(() => { geometryRequest = null; });
    },
    select(code) {
      data.selected = code;
      refresh();
    },
  };
}
