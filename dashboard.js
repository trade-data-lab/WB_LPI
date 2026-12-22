import { mountWorldMap } from './world-map.js?v=1';

const datasets = {
  tracking: {
    id: 'WB_LPI_20', title: 'LPI 2.0 · 운송 추적', year: 2024, indicator: 'CT_DT_M',
    description: '해상·항공·우편의 연결성과 운송 시간을 실제 화물 이동 기록으로 측정합니다.',
  },
  survey: {
    id: 'WB_LPI', title: '설문형 LPI', year: 2023, indicator: 'LPI_OVR',
    description: '국제 물류 종사자의 설문을 바탕으로 종합점수와 6개 부문을 비교합니다.',
  },
};

const indicators = {
  CT_MC: ['해상 직결 상대 경제권', '개 경제권', '해운 · 핵심', '직항 정기선 서비스로 연결되는 상대 경제권 수입니다.'],
  CT_DT_M: ['해상 수입 컨테이너 체류시간', '일', '해운 · 핵심', '컨테이너가 선박에서 하역된 때부터 수입 항만을 반출할 때까지 걸린 시간입니다.'],
  AV_PRTN: ['항공화물 직결 상대 경제권', '개 경제권', '항공 · 핵심', '직접 항공 화물편으로 연결되는 상대 경제권 수입니다.'],
  AV_DT: ['항공화물 수입 체류시간', '일', '항공 · 핵심', '화물 인수가 가능해진 시점부터 통관 후 공항을 떠날 때까지 걸린 시간입니다.'],
  PC_B2B: ['기업 간 우편 직결 상대 경제권', '개 경제권', '우편 · 핵심', '기업 간 거래(B2B) 우편물의 직결 상대 경제권 수입니다.'],
  PO_B2B: ['기업 간 우편 배송시간', '일', '우편 · 핵심', '기업 간 거래(B2B) 우편물이 수입국 교환국에 도착한 시점부터 배송 또는 최초 배송 시도까지 걸린 시간입니다.'],
  CT_SERV: ['직결 정기 컨테이너선 서비스', '개', '해운 · 보조', '경제권에 기항하는 직결 정기 컨테이너선 서비스 수입니다.'],
  CT_ALLI: ['직결 정기선 해운 동맹', '개', '해운 · 보조', '경제권에 기항하는 직결 정기 컨테이너선 해운 동맹 수입니다.'],
  CT_DT_X: ['해상 수출 컨테이너 체류시간', '일', '해운 · 보조', '수출 컨테이너가 출발 항만에 들어온 때부터 선박 적재 완료까지 걸린 시간입니다.'],
  CT_TAT_PT: ['컨테이너선 항만 체류시간', '일', '해운 · 보조', '컨테이너선이 항만에 머무르는 시간이며 외항 정박 대기는 제외합니다.'],
  TRS_NUM: ['수입 컨테이너 환적 횟수', '회', '해운 · 보조', '수입 컨테이너가 출발 항만에서 도착 항만까지 이동하며 거치는 환적 횟수입니다.'],
  TRS_T: ['수입 컨테이너 환적 소요시간', '일', '해운 · 보조', '수입 컨테이너가 중간 환적 항만에 머무른 시간입니다.'],
  LT_M: ['수입 컨테이너 해상 운송시간', '일', '해운 · 보조', '출발 항만 적재부터 도착 항만 하역까지 걸린 시간에서 환적 체류를 제외한 값입니다.'],
  SC_START: ['수출 공급망 시작 소요시간', '일', '해운 · 보조', '빈 수출 컨테이너가 발송된 때부터 적재된 컨테이너를 선사가 인수하기까지 걸린 시간입니다.'],
  SC_END: ['수입 공급망 종료 소요시간', '일', '해운 · 보조', '적재 컨테이너가 수입자에게 발송된 때부터 빈 컨테이너가 선사로 돌아오기까지 걸린 시간입니다.'],
  DT_POA_LLDC: ['내륙 개발도상국행 화물의 도착 항만 체류시간', '일', '내륙국 · 보조', '내륙 개발도상국이 목적지인 컨테이너가 연안국 도착 항만에서 하역과 반출 사이에 머문 시간입니다.'],
  LT_CORR: ['내륙 개발도상국행 회랑 운송시간', '일', '내륙국 · 보조', '연안국 항만 반출부터 내륙 개발도상국의 통관시설 도착까지 걸린 시간입니다.'],
  DT_DST_LLDC: ['내륙 개발도상국의 통관시설 체류시간', '일', '내륙국 · 보조', '수입 컨테이너가 목적지 내륙 개발도상국의 통관시설에 머무르는 시간입니다.'],
  DT_REF_POA: ['내륙국 대조용 연안국 항만 체류시간', '일', '내륙국 · 보조', '내륙국행 화물이 주로 도착하는 연안국 항만에서 연안국 자체가 목적지인 화물의 체류시간입니다.'],
  PC_B2C: ['소비자 우편 직결 상대 경제권', '개 경제권', '우편 · 보조', '기업에서 소비자에게 보내는(B2C) 우편물의 직결 상대 경제권 수입니다.'],
  PO_B2C: ['소비자 우편 배송시간', '일', '우편 · 보조', '소비자 우편물이 수입국 교환국에 도착한 시점부터 배송 또는 최초 배송 시도까지 걸린 시간입니다.'],
  LPI_OVR: ['종합 LPI', '점', '종합', '6개 설문 부문을 주성분분석으로 결합한 종합점수입니다.'],
  LPI_CTMS: ['통관 효율성', '점', '설문 부문', '통관 등 국경기관의 처리 효율성에 대한 평가입니다.'],
  LPI_INF: ['무역·운송 인프라', '점', '설문 부문', '무역과 운송에 필요한 인프라의 품질 평가입니다.'],
  LPI_IS: ['국제운송 주선', '점', '설문 부문', '경쟁력 있는 운임으로 국제운송을 주선하기 쉬운 정도입니다.'],
  LPI_LOG: ['물류 서비스 역량·품질', '점', '설문 부문', '운송사와 관세사 등 물류 서비스 제공자의 역량과 서비스 품질 평가입니다.'],
  LPI_TRC: ['화물 추적·조회', '점', '설문 부문', '화물의 이동을 추적하고 조회할 수 있는 정도입니다.'],
  LPI_TML: ['정시 도착', '점', '설문 부문', '화물이 약속된 기간 안에 목적지에 도착하는 빈도에 대한 평가입니다.'],
};

const statistics = {
  _Z: '세계은행 공표값', MD: '화물별 중앙값', M: '화물별 평균',
  IQR_75_25: '화물별 P75−P25', IQR_80_20: '화물별 P80−P20',
  P20: '화물별 20백분위수', Q1: '화물별 25백분위수', Q3: '화물별 75백분위수', P80: '화물별 80백분위수',
  MD_TEU: 'TEU 가중 중앙값', M_TEU: 'TEU 가중 평균',
  WB_LPI_SC: '공표 점수', WB_LPI_RK: '공식 순위', WB_LPI_RK_HP: '공식 순위 · 세부 정밀도',
  WB_LPI_SC_LB: '점수 신뢰구간 하한', WB_LPI_SC_UB: '점수 신뢰구간 상한',
  WB_LPI_RK_LB: '순위 신뢰구간 하한', WB_LPI_RK_UB: '순위 신뢰구간 상한',
  WB_LPI_CI: '공표 신뢰구간 값',
};
const territoryCodes = {AIA:'AI', BES:'BQ', COK:'CK', GLP:'GP', GUF:'GF', JEY:'JE', MSR:'MS', MTQ:'MQ', MYT:'YT', REU:'RE', TWN:'TW', VAT:'VA', WLF:'WF'};
const unitNames = {D:'일', PRTN:'개 경제권', ALLIANC:'개', SERV:'개', TRANS:'회', SCORE:'점'};
const format = new Intl.NumberFormat('ko-KR', {maximumFractionDigits: 2});
const namesKo = new Intl.DisplayNames(['ko'], {type:'region', fallback:'none'});
const namesEn = new Intl.DisplayNames(['en'], {type:'region', fallback:'none'});
const $ = id => document.getElementById(id);
const number = value => Number.isFinite(value) ? format.format(Math.abs(value) < .005 ? 0 : value) : '—';
const delta = value => Number.isFinite(value) && value >= .005 ? `+${number(value)}` : number(value);
const pageSize = 15;
let areas = {};
let manifest = {};
let mode = 'tracking';
let current;
let page = 0;
let activeRows = [];
const countryPreferences = {'country-a': 'KOR', 'country-b': 'JPN'};
const cache = new Map();
const rawCache = new Map();
const worldMap = mountWorldMap({
  fetchGeometry: () => readJson('world-map'),
  countryName, number, delta,
  onSelect(code) {
    const selector = $('country-a');
    if (![...selector.options].some(option => option.value === code)) return;
    selector.value = code;
    selector.dispatchEvent(new Event('change'));
  },
});

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function countryName(code, locale = 'ko') {
  if (code === 'YUG') return locale === 'ko' ? '유고슬라비아(과거 코드)' : 'Yugoslavia (historical code)';
  const area = areas[code];
  const iso2 = area?.iso2 || territoryCodes[code];
  return (locale === 'en' ? area?.name : null) || (iso2 && (locale === 'ko' ? namesKo : namesEn).of(iso2)) || area?.name || code;
}

async function readJson(path, timeout = 18000) {
  const response = await fetch(`./data/${path}.json`, { cache: 'no-cache', signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

function getRawData(tab) {
  if (!rawCache.has(tab)) {
    rawCache.set(tab, readJson(datasets[tab].id, 40000).catch(error => {
      rawCache.delete(tab);
      throw error;
    }));
  }
  return rawCache.get(tab);
}

async function loadDataset(tab) {
  const id = datasets[tab].id;
  const view = readJson(`${id}-view`).catch(() => null);
  await startup;
  const compact = await view;
  const expectedHash = manifest[id]?.sha256;
  const valid = compact?.fields?.length && compact?.rows?.length && (!expectedHash || compact.sourceSha256 === expectedHash);
  const result = valid ? compact : await getRawData(tab);
  if (!result.fields?.length || !result.rows?.length) throw new Error('빈 데이터 스냅숏');
  const fields = Object.fromEntries(result.fields.map((field, index) => [field, index]));
  const byIndicator = new Map();
  const codes = new Set();
  for (const row of result.rows) {
    const code = row[fields.REF_AREA];
    const raw = row[fields.OBS_VALUE];
    const value = Number(raw) * 10 ** Number(row[fields.UNIT_MULT] || 0);
    if (!code || areas[code]?.aggregate || code.startsWith('G_') || raw == null || raw === '' || !Number.isFinite(value)) continue;
    codes.add(code);
    const id = row[fields.INDICATOR];
    const first = row[fields.COMP_BREAKDOWN_1];
    if (tab === 'survey' && id === 'LPI_OVR' && first !== '_T') continue;
    const variant = tab === 'tracking' ? row[fields.METRIC] || '_Z' : id === 'LPI_OVR' ? row[fields.COMP_BREAKDOWN_2] : first;
    const year = Number(row[fields.TIME_PERIOD]);
    if (!byIndicator.has(id)) byIndicator.set(id, new Map());
    const variants = byIndicator.get(id);
    if (!variants.has(variant)) variants.set(variant, {unit: row[fields.UNIT_MEASURE], years: new Map()});
    const years = variants.get(variant).years;
    if (!years.has(year)) years.set(year, new Map());
    const observations = years.get(year);
    if (observations.has(code) && observations.get(code) !== value) throw new Error(`중복 관측값 · ${id}, ${variant}, ${code}, ${year}`);
    observations.set(code, value);
  }
  const years = [...new Set([...byIndicator.values()].flatMap(variants => [...variants.values()].flatMap(entry => [...entry.years.keys()])))].sort((a,b) => b-a);
  return {byIndicator, codes, years};
}

function options(select, entries, preferred) {
  select.replaceChildren(...entries.map(([value, label]) => new Option(label, value)));
  if (entries.some(([value]) => String(value) === String(preferred))) select.value = preferred;
}

function showDataset(data, tab) {
  current = data;
  const config = datasets[tab];
  const years = data.years;
  $('scope').textContent = `${years.at(-1)}–${years[0]} · ${data.codes.size}개 경제권 · ${data.byIndicator.size}개 지표`;
  const indicatorSelect = $('indicator');
  const groups = new Map();
  for (const id of new Set([...Object.keys(indicators), ...data.byIndicator.keys()])) {
    if (!data.byIndicator.has(id)) continue;
    const [name, , group] = indicators[id] || [id, '', '기타'];
    if (!groups.has(group)) groups.set(group, optionGroup(group));
    groups.get(group).append(new Option(name, id));
  }
  indicatorSelect.replaceChildren(...groups.values());
  if (data.byIndicator.has(config.indicator)) indicatorSelect.value = config.indicator;
  $('country-search').value = '';
  populateVariants();
  populateYears(config.year);
  updateAnalysis();
}

function optionGroup(label) {
  const group = document.createElement('optgroup');
  group.label = label;
  return group;
}

function populateVariants() {
  const variants = current.byIndicator.get($('indicator').value);
  const preferred = ['WB_LPI_SC', 'MD', '_Z', 'M'].find(value => variants.has(value));
  options($('variant'), [...variants.keys()].map(value => [value, statistics[value] || value]), preferred);
  $('variant-field').hidden = variants.size === 1;
}

function populateYears(preferred = $('year').value) {
  const entry = current.byIndicator.get($('indicator').value).get($('variant').value);
  const years = [...entry.years.keys()].sort((a,b) => b-a);
  options($('year'), years.map(year => [year, year]), preferred);
}

function selection() {
  const id = $('indicator').value;
  const variant = $('variant').value;
  const year = Number($('year').value);
  const entry = current.byIndicator.get(id).get(variant);
  const [label, unit, , description] = indicators[id] || [id, unitNames[entry.unit] || entry.unit, '', ''];
  const isRank = variant.startsWith('WB_LPI_RK');
  return {id, variant, year, label, unit: isRank ? '위' : unit, description, isRank, entry};
}

function quantile(sorted, p) {
  if (!sorted.length) return null;
  const index = p * (sorted.length - 1);
  return sorted[Math.floor(index)] + (index % 1) * (sorted[Math.ceil(index)] - sorted[Math.floor(index)]);
}

function metric(id, value, unit) {
  const node = $(id);
  node.textContent = value;
  if (unit) node.append(element('small', unit));
}

function drawBars(rows, scale, unit) {
  const box = $('bars');
  box.replaceChildren();
  if (!rows.length) {
    box.append(element('p', '이 기준의 관측값이 없습니다.', 'definition'));
    return;
  }
  const top = rows.slice(0, 9);
  const max = scale || Math.max(...top.map(row => row.value), 1);
  for (const {code, value} of top) {
    const name = countryName(code);
    const bar = element('div', null, `bar-row${code === 'KOR' ? ' highlight' : ''}`);
    const track = element('span', null, 'bar-track');
    const fill = element('span', null, 'bar-fill');
    fill.style.width = `${Math.max(0, value / max) * 100}%`;
    track.setAttribute('aria-hidden', 'true');
    track.append(fill);
    bar.title = `${name} (${code}) ${number(value)} ${unit}`;
    bar.append(element('span', name, 'bar-label'), track, element('span', number(value), 'bar-value'));
    box.append(bar);
  }
}

function drawDistribution(sorted, unit) {
  const box = $('histogram');
  box.replaceChildren();
  const min = sorted[0];
  const max = sorted.at(-1);
  const median = quantile(sorted, .5);
  const bins = Array(min === max ? 1 : 10).fill(0);
  const binOf = value => min === max ? 0 : Math.min(bins.length - 1, Math.floor((value - min) / (max - min) * bins.length));
  for (const value of sorted) bins[binOf(value)]++;
  const largest = Math.max(...bins, 1);
  const labels = [];
  bins.forEach((count, index) => {
    const lower = min + (max - min) * index / bins.length;
    const upper = min + (max - min) * (index + 1) / bins.length;
    const bar = element('div', null, index === binOf(median) ? 'median-bin' : '');
    bar.style.height = `${100 * count / largest}%`;
    if (sorted.length) {
      bar.title = `${number(lower)}–${number(upper)} ${unit} · ${count}개 경제권`;
      labels.push(bar.title);
    }
    box.append(bar);
  });
  box.setAttribute('aria-label', labels.join(', ') || '관측값 없음');
  $('distribution-scale').replaceChildren(element('span', number(min)), element('span', unit || '값'), element('span', number(max)));
  $('quartiles').replaceChildren(...[[.25, '25백분위수'], [.5, '중앙값'], [.75, '75백분위수']].map(([q, label]) => {
    const item = element('div');
    item.append(element('dt', label), element('dd', number(quantile(sorted, q))));
    return item;
  }));
}

function mapScales(years, surveyScale) {
  const releases = [...years].sort(([a], [b]) => a - b);
  const all = releases.flatMap(([, values]) => [...values.values()]);
  let changeExtent = 0;
  for (let i = 1; i < releases.length; i++) {
    const previous = releases[i - 1][1];
    for (const [code, value] of releases[i][1]) {
      if (previous.has(code)) changeExtent = Math.max(changeExtent, Math.abs(value - previous.get(code)));
    }
  }
  return {domain: surveyScale ? [1, 5] : [Math.min(...all), Math.max(...all)], changeExtent};
}

function updateAnalysis() {
  const {entry, variant, id, year, unit, label, description, isRank} = selection();
  const scale = mode === 'survey' && !isRank && variant !== 'WB_LPI_CI' ? 5 : null;
  const ascending = isRank || unit === '일' || id === 'TRS_NUM';
  const values = entry.years.get(year) || new Map();
  const previous = [...entry.years.keys()].filter(period => period < year).sort((a,b) => b-a)[0];
  const earlier = entry.years.get(previous);
  const rows = [...values].map(([code, value]) => ({code, value, change: earlier?.has(code) ? value - earlier.get(code) : null}));
  rows.sort((a,b) => (ascending ? a.value - b.value : b.value - a.value) || countryName(a.code).localeCompare(countryName(b.code), 'ko'));
  let rank = 1;
  activeRows = rows.map((row, index) => {
    if (index && rows[index - 1].value !== row.value) rank = index + 1;
    return {...row, rank: isRank ? row.value : rank};
  });
  const sorted = rows.map(row => row.value).sort((a,b) => a-b);
  $('definition').textContent = `${description || `${label}의 World Bank Data360 관측값입니다.`}${variant !== '_Z' ? ` · ${statistics[variant] || variant}` : ''}`;
  metric('metric-count', number(rows.length), '개');
  metric('metric-median', number(quantile(sorted, .5)), sorted.length && unit);
  metric('metric-mean', number(sorted.length ? sorted.reduce((sum, n) => sum + n, 0) / sorted.length : null), sorted.length && unit);
  metric('metric-range', sorted.length ? `${number(sorted[0])}–${number(sorted.at(-1))}` : '—', sorted.length && unit);
  $('top-title').textContent = ascending ? '값이 작은 경제권' : '값이 큰 경제권';
  $('ranking-direction').textContent = isRank ? '세계은행 공표 순위' : `${label} · ${ascending ? '오름차순' : '내림차순'}`;
  $('distribution-caption').textContent = '구간별 경제권 수 · 초록 막대는 중앙값 구간';
  drawBars(rows, scale, unit);
  drawDistribution(sorted, unit);
  const matched = rows.filter(row => Number.isFinite(row.change)).map(row => row.change).sort((a,b) => a-b);
  $('change-caption').textContent = matched.length ? `${previous}→${year}년 · 공통 ${matched.length}개 경제권 · 변화 중앙값 ${delta(quantile(matched, .5))} ${unit}` : `${year}년 · ${label}`;
  const available = new Set([...entry.years.values()].flatMap(yearValues => [...yearValues.keys()]));
  const countryOptions = [...available].sort((a,b) => countryName(a).localeCompare(countryName(b), 'ko')).map(code => [code, `${countryName(code)} (${code})`]);
  const selectA = $('country-a');
  const selectB = $('country-b');
  options(selectA, countryOptions, countryPreferences['country-a']);
  const preferredB = countryPreferences['country-b'];
  const alternativeB = countryOptions.find(([code]) => code !== selectA.value)?.[0];
  options(selectB, countryOptions, available.has(preferredB) ? preferredB : alternativeB);
  const mapLabel = variant === '_Z' ? label : `${label} · ${statistics[variant] || variant}`;
  worldMap.show({
    ...mapScales(entry.years, scale), year, previousYear: previous, unit, label: mapLabel, values,
    changes: new Map(rows.filter(row => Number.isFinite(row.change)).map(row => [row.code, row.change])),
    selected: selectA.value,
  });
  page = 0;
  drawCompare();
  drawTable();
}

function fillTable(table, headers, rows) {
  const header = element('thead');
  const headerRow = element('tr');
  headers.forEach(([name, cls]) => {
    const cell = element('th', name, cls);
    cell.scope = 'col';
    headerRow.append(cell);
  });
  header.append(headerRow);
  const body = element('tbody');
  body.append(...rows);
  table.replaceChildren(header, body);
}

function drawCompare() {
  const {entry, unit, year} = selection();
  const codeA = $('country-a').value;
  const codeB = $('country-b').value;
  $('compare-caption').textContent = `연도별 동일 지표 비교 · ${unit} · —는 공개 관측값 없음`;
  const period = [...entry.years.keys()].sort((a,b) => b-a);
  const comparison = period.map(y => {
    const values = entry.years.get(y);
    const first = values.get(codeA);
    const second = values.get(codeB);
    const row = element('tr', null, y === year ? 'highlight' : '');
    row.append(element('td', y), element('td', number(first), 'number'), element('td', number(second), 'number'), element('td', delta(first - second), 'number'));
    return row;
  });
  fillTable($('compare-table'), [['연도'], [countryName(codeA), 'number'], [countryName(codeB), 'number'], ['기준 − 비교', 'number']], comparison);
}

function drawTable() {
  const query = $('country-search').value.trim().toLowerCase();
  const rows = activeRows.filter(({code}) => [code, countryName(code), countryName(code, 'en')].some(name => name.toLowerCase().includes(query)));
  const first = page * pageSize;
  const displayRows = rows.slice(first, first + pageSize).map(({code, rank, value, change}) => {
    const row = element('tr', null, code === 'KOR' ? 'highlight' : '');
    const name = element('td', countryName(code), 'name-code');
    name.append(element('small', code));
    row.append(element('td', number(rank), 'number'), name, element('td', number(value), 'number'), element('td', delta(change), 'number'));
    return row;
  });
  if (!displayRows.length) {
    const row = element('tr');
    const cell = element('td', query ? '검색 결과가 없습니다.' : '공개된 관측값이 없습니다.');
    cell.colSpan = 4;
    row.append(cell);
    displayRows.push(row);
  }
  const {unit, isRank} = selection();
  fillTable($('observation-table'), [[isRank ? '공식 순위' : '표시 순위', 'number'], ['경제권'], [`관측값 (${unit})`, 'number'], ['직전 공개 연도 대비', 'number']], displayRows);
  $('page-summary').textContent = rows.length ? `${first + 1}–${Math.min(first + pageSize, rows.length)} / ${rows.length}개 경제권` : '0개 경제권';
  $('previous-page').disabled = page === 0;
  $('next-page').disabled = first + pageSize >= rows.length;
}

function downloadCsv(filename, columns, rows) {
  const cell = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [columns, ...rows].map(row => row.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getData(tab) {
  if (!cache.has(tab)) {
    cache.set(tab, loadDataset(tab).catch(error => {
      cache.delete(tab);
      throw error;
    }));
  }
  return cache.get(tab);
}

let navigation = 0;
async function navigate(moveFocus = false) {
  const sequence = ++navigation;
  const tab = location.hash.slice(1);
  mode = tab === 'survey' || tab === 'sources' ? tab : 'tracking';
  for (const link of document.querySelectorAll('[data-tab]')) {
    if (link.dataset.tab === mode) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  $('explore').hidden = mode === 'sources';
  $('sources').hidden = mode !== 'sources';
  $('survey-questionnaires').hidden = mode !== 'survey';
  if (mode === 'sources') {
    if (moveFocus) $('sources-title').focus();
    return;
  }
  const config = datasets[mode];
  $('dataset-title').textContent = config.title;
  $('dataset-description').textContent = config.description;
  $('status').hidden = false;
  $('retry-data').hidden = true;
  $('data-fallback').hidden = true;
  $('load-message').textContent = '데이터를 불러오는 중입니다.';
  $('scope').textContent = '';
  $('controls-and-results').hidden = true;
  try {
    const data = await getData(mode);
    if (sequence !== navigation) return;
    showDataset(data, mode);
    $('status').hidden = true;
    $('controls-and-results').hidden = false;
    const date = manifest[config.id]?.retrievedAt?.slice(0, 10);
    if (date) $('scope').title = `World Bank Data360 수집일 ${date}`;
  } catch (error) {
    if (sequence !== navigation) return;
    $('load-message').textContent = '데이터를 불러올 수 없습니다.';
    $('retry-data').hidden = false;
    $('data-fallback').hidden = false;
    console.error(error);
  }
  if (moveFocus) $('dataset-title').focus();
}

$('indicator').addEventListener('change', () => { populateVariants(); populateYears(); updateAnalysis(); });
$('variant').addEventListener('change', () => { populateYears(); updateAnalysis(); });
$('year').addEventListener('change', updateAnalysis);
$('retry-data').addEventListener('click', () => navigate());
for (const id of Object.keys(countryPreferences)) {
  $(id).addEventListener('change', event => {
    countryPreferences[id] = event.target.value;
    drawCompare();
    if (id === 'country-a') worldMap.select(event.target.value);
  });
}
$('country-search').addEventListener('input', () => { page = 0; drawTable(); });
$('next-page').addEventListener('click', () => { page++; drawTable(); });
$('previous-page').addEventListener('click', () => { page--; drawTable(); });
$('slice-csv').addEventListener('click', () => {
  const {id, variant, year, unit} = selection();
  downloadCsv(`${id}_${variant}_${year}.csv`, ['indicator','statistic','year','economy_code','economy','value','unit','rank','change_from_previous_release'],
    activeRows.map(row => [id, variant, year, row.code, countryName(row.code, 'en'), row.value, unit, row.rank, row.change == null ? '' : Number(row.change.toFixed(9))]));
});

const startup = Promise.allSettled([readJson('world-bank-areas', 7000), readJson('manifest', 7000)]).then(([classified, version]) => {
  if (classified.status === 'fulfilled') areas = classified.value;
  if (version.status === 'fulfilled') manifest = version.value;
});
window.addEventListener('hashchange', () => navigate(true));
for (const button of document.querySelectorAll('.raw-csv')) {
  const tab = button.dataset.dataset;
  button.disabled = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const raw = await getRawData(tab);
      downloadCsv(`${datasets[tab].id}_World_Bank.csv`, raw.fields, raw.rows);
      button.textContent = '전체 관측값 CSV';
    } catch (error) {
      button.textContent = 'CSV를 불러오지 못했습니다. 다시 시도';
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });
}
navigate();
