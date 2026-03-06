// School Planning App - Matrix view: groups (rows) x time blocks (columns), teacher in each cell

const GROUPS = [
  '1A',
  '2A',
  '1B',
  '2B',
  'individuele trajecten en TOAH',
  'COACH 2e graad',
  'TIME-IN 2e graad',
  'permanentie',
  'beleidsondersteuning',
  'overleg',
  'vrij',
  'halve dag'
];

const DEFAULT_TEACHERS = [
  'VICTOR', 'NICO', 'JASMIEN', 'LIESBETH', 'PHIL', 'KATRIEN', 'ERIK', 'EVA', 'JULIE', 'KOBE',
  'ISABEL', 'TIM', 'NIELS', 'TOAH', 'ELS', 'TINE',
  'KT (ISABEL)', 'KT (ERIK)', 'KT (EVA)', 'KT (JULIE)',
  'WIS', 'FRA', 'ECO', 'NED', 'PAV 1', 'ENG', 'AV', 'PAV 2', 'LO', 'TEC', 'LLAB', 'FLEX',
  'GOD', 'N&R', 'GOD 2B', 'PAV', 'AAR',
  'ATELIER (VICTOR)', 'ATELIER (KOBE)', 'ATELIER (NIELS)'
];

const LABELS_STORAGE_KEY = 'schoolLabels';
let labels = [];

const DAYS = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'];

const TIME_BLOCKS = [
  'O',
  '1',
  '2',
  '3',
  '4',
  'M',
  '5',
  '6',
  '7'
];

const STORAGE_KEY = 'schoolSchedule';
const TITULARIS_STORAGE_KEY = 'schoolTitularis';
const LABEL_COLORS_STORAGE_KEY = 'schoolLabelColors';
const MAX_SELECTIONS_PER_CELL = 2;

const DEFAULT_LABEL_COLORS = {
  'VICTOR': { bg: '#e67e22', hoofd: 'VICTOR' },
  'LLAB': { bg: '#e67e22', hoofd: 'VICTOR' },
  'N&R': { bg: '#e67e22', hoofd: 'VICTOR' },
  'ATELIER (VICTOR)': { bg: '#e67e22', hoofd: 'VICTOR' },
  'NICO': { bg: '#8b4513', hoofd: 'NICO' },
  'FRA': { bg: '#8b4513', hoofd: 'NICO' },
  'ENG': { bg: '#8b4513', hoofd: 'NICO' },
  'JASMIEN': { bg: '#98d8aa', hoofd: 'JASMIEN' },
  'LIESBETH': { bg: '#87ceeb', hoofd: 'LIESBETH' },
  'PHIL': { bg: '#27ae60', hoofd: 'PHIL' },
  'KOBE': { bg: '#27ae60', hoofd: 'KOBE' },
  'TEC': { bg: '#27ae60', hoofd: 'KOBE' },
  'ATELIER (KOBE)': { bg: '#27ae60', hoofd: 'KOBE' },
  'KATRIEN': { bg: '#e6e6fa', hoofd: 'KATRIEN' },
  'PAV 2': { bg: '#e6e6fa', hoofd: 'KATRIEN' },
  'ERIK': { bg: '#e74c3c', hoofd: 'ERIK' },
  'KT (ERIK)': { bg: '#e74c3c', hoofd: 'ERIK' },
  'NED': { bg: '#e74c3c', hoofd: 'ERIK' },
  'EVA': { bg: '#e91e8c', hoofd: 'EVA' },
  'KT (EVA)': { bg: '#e91e8c', hoofd: 'EVA' },
  'PAV 1': { bg: '#e91e8c', hoofd: 'EVA' },
  'GOD 2B': { bg: '#e91e8c', hoofd: 'EVA' },
  'JULIE': { bg: '#3498db', hoofd: 'JULIE' },
  'ECO': { bg: '#3498db', hoofd: 'JULIE' },
  'PAV': { bg: '#3498db', hoofd: 'JULIE' },
  'ISABEL': { bg: '#daa520', hoofd: 'ISABEL' },
  'KT (ISABEL)': { bg: '#daa520', hoofd: 'ISABEL' },
  'WIS': { bg: '#daa520', hoofd: 'ISABEL' },
  'TIM': { bg: '#f7dc6f', hoofd: 'TIM' },
  'AV': { bg: '#f7dc6f', hoofd: 'TIM' },
  'LO': { bg: '#f7dc6f', hoofd: 'TIM' },
  'AAR': { bg: '#f7dc6f', hoofd: 'TIM' },
  'NIELS': { bg: '#1abc9c', hoofd: 'NIELS' },
  'GOD': { bg: '#1abc9c', hoofd: 'NIELS' },
  'ATELIER (NIELS)': { bg: '#1abc9c', hoofd: 'NIELS' },
  'TOAH': { bg: '#95a5a6', hoofd: 'TOAH' },
  'ELS': { bg: '#8e44ad', hoofd: 'ELS' },
  'TINE': { bg: '#f5a9a9', hoofd: 'TINE' },
  'FLEX': { bg: '#ecf0f1', hoofd: 'VARIOUS' }
};

let labelColors = {};

function getTextColorForBg(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#1a1a1a' : '#ffffff';
}

const DEFAULT_TITULARIS = {
  '1A': { t1: 'ISABEL', t2: 'TIM' },
  '2A': { t1: 'ERIK', t2: 'KATRIEN' },
  '1B': { t1: 'EVA', t2: 'VICTOR' },
  '2B': { t1: 'JULIE', t2: 'KOBE' }
};

let titularisByGroup = {};
let classViewMode = false;
let selectedClass = null;
let teacherViewMode = false;
let selectedTeacher = null;

function init() {
  loadTitularis();
  loadLabels();
  loadLabelColors();
  renderCurrentView();
  renderTeacherList();
  renderTitularisEditor();
  renderLabelsEditor();
  renderColorEditor();
  loadSavedSchedule();
  applyCellColors();
  bindEvents();
}

function renderCurrentView() {
  if (teacherViewMode && selectedTeacher) {
    renderTeacherView(selectedTeacher);
  } else if (classViewMode && selectedClass !== null) {
    renderClassView(selectedClass);
  } else {
    renderAllMatrices();
  }
}

function renderAllMatrices() {
  const container = document.getElementById('schedules-container');
  if (!container) return;
  container.innerHTML = '';
  const schedule = getScheduleFromStorage();
  
  DAYS.forEach((day, dayIdx) => {
    const daySection = document.createElement('section');
    daySection.className = 'day-schedule';
    daySection.innerHTML = `<h2 class="day-title">${day}</h2>`;
    
    const matrixWrapper = document.createElement('div');
    matrixWrapper.className = 'matrix-wrapper';
    
    const table = document.createElement('table');
    table.className = 'schedule-matrix';
    table.id = `schedule-matrix-${dayIdx}`;
    
    // Header row
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    headerRow.innerHTML = '<th class="corner">Groep</th>';
    TIME_BLOCKS.forEach((t, i) => {
      headerRow.innerHTML += `<th class="time-slot" data-slot="${i}">${t}</th>`;
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Data rows
    const tbody = document.createElement('tbody');
    GROUPS.forEach((group, rowIdx) => {
      const tr = document.createElement('tr');
      const groupCell = document.createElement('td');
      groupCell.className = 'group-name clickable';
      groupCell.dataset.group = String(rowIdx);
      groupCell.dataset.groupName = group;
      groupCell.textContent = group;
      groupCell.title = formatTitularisTooltip(group) + '\nKlik om weekoverzicht te zien';
      groupCell.style.cursor = 'pointer';
      tr.appendChild(groupCell);
      for (let colIdx = 0; colIdx < 9; colIdx++) {
        const td = document.createElement('td');
        const currentTeachers = getTeachersForCell(schedule, dayIdx, rowIdx, colIdx);
        td.innerHTML = renderCellSelectors(dayIdx, rowIdx, colIdx, currentTeachers);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    
    matrixWrapper.appendChild(table);
    daySection.appendChild(matrixWrapper);
    container.appendChild(daySection);
  });
}

function renderTeacherView(teacherName) {
  const container = document.getElementById('schedules-container');
  if (!container) return;
  
  container.innerHTML = '';
  
  const teacherSection = document.createElement('section');
  teacherSection.className = 'day-schedule';
  teacherSection.innerHTML = `<h2 class="day-title">${escapeHtml(teacherName)}</h2>`;
  
  const matrixWrapper = document.createElement('div');
  matrixWrapper.className = 'matrix-wrapper';
  
  const table = document.createElement('table');
  table.className = 'schedule-matrix';
  
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.innerHTML = '<th class="corner">Dag</th>';
  TIME_BLOCKS.forEach((t, i) => {
    headerRow.innerHTML += `<th class="time-slot" data-slot="${i}">${t}</th>`;
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);
  
  const tbody = document.createElement('tbody');
  const schedule = getScheduleFromStorage();
  
  DAYS.forEach((day, dayIdx) => {
    const tr = document.createElement('tr');
    const dayCell = document.createElement('td');
    dayCell.className = 'group-name';
    dayCell.textContent = day;
    tr.appendChild(dayCell);
    
    TIME_BLOCKS.forEach((slot, slotIdx) => {
      const td = document.createElement('td');
      const assignments = schedule.filter(s => 
        s.day === dayIdx && s.col === slotIdx && s.teacher === teacherName
      );
      const groups = [...new Set(assignments.map(a => GROUPS[a.row]))].join(', ');
      td.textContent = groups || '—';
      if (groups) {
        const bg = getColorForLabel(teacherName);
        const textColor = getTextColorForLabel(teacherName);
        if (bg) {
          td.style.backgroundColor = bg;
          td.style.color = textColor;
        }
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  matrixWrapper.appendChild(table);
  teacherSection.appendChild(matrixWrapper);
  container.appendChild(teacherSection);
}

function renderClassView(groupName) {
  const container = document.getElementById('schedules-container');
  if (!container) return;
  const groupIdx = GROUPS.indexOf(groupName);
  if (groupIdx === -1) return;
  
  container.innerHTML = '';
  const schedule = getScheduleFromStorage();
  
  const classSection = document.createElement('section');
  classSection.className = 'day-schedule';
  classSection.innerHTML = `<h2 class="day-title">${groupName}</h2>`;
  
  const matrixWrapper = document.createElement('div');
  matrixWrapper.className = 'matrix-wrapper';
  
  const table = document.createElement('table');
  table.className = 'schedule-matrix';
  table.id = 'schedule-matrix-class';
  
  // Header row: Day + time slots
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.innerHTML = '<th class="corner">Dag</th>';
  TIME_BLOCKS.forEach((t, i) => {
    headerRow.innerHTML += `<th class="time-slot" data-slot="${i}">${t}</th>`;
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);
  
  // Data rows: one row per day
  const tbody = document.createElement('tbody');
  DAYS.forEach((day, dayIdx) => {
    const tr = document.createElement('tr');
    const dayCell = document.createElement('td');
    dayCell.className = 'group-name';
    dayCell.textContent = day;
    tr.appendChild(dayCell);
    
    TIME_BLOCKS.forEach((slot, slotIdx) => {
      const td = document.createElement('td');
      const currentTeachers = getTeachersForCell(schedule, dayIdx, groupIdx, slotIdx);
      td.innerHTML = renderCellSelectors(dayIdx, groupIdx, slotIdx, currentTeachers);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  
  matrixWrapper.appendChild(table);
  classSection.appendChild(matrixWrapper);
  container.appendChild(classSection);
}

function getColorForLabel(label) {
  const entry = labelColors[label] || DEFAULT_LABEL_COLORS[label];
  return entry ? entry.bg : null;
}

function getTextColorForLabel(label) {
  const entry = labelColors[label] || DEFAULT_LABEL_COLORS[label];
  if (!entry) return null;
  return getTextColorForBg(entry.bg);
}

function getTeachersForCell(schedule, day, row, col) {
  const teachers = [];
  schedule.forEach((item) => {
    if (item.day === day && item.row === row && item.col === col && typeof item.teacher === 'string' && item.teacher) {
      if (!teachers.includes(item.teacher)) teachers.push(item.teacher);
    }
  });
  return teachers.slice(0, MAX_SELECTIONS_PER_CELL);
}

function renderCellSelectors(dayIdx, rowIdx, colIdx, currentTeachers = []) {
  const values = Array.from({ length: MAX_SELECTIONS_PER_CELL }, (_, idx) => currentTeachers[idx] || '');
  const selects = values.map((currentValue, selectIndex) => {
    const available = getAvailableLabelsForSlot(dayIdx, colIdx, rowIdx, values, selectIndex);
    return `
      <select class="cell-select" data-day="${dayIdx}" data-row="${rowIdx}" data-col="${colIdx}" data-select-index="${selectIndex}">
        <option value="">—</option>
        ${available.map((l) => {
          const selected = l === currentValue ? ' selected' : '';
          return `<option value="${escapeAttr(l)}"${selected}>${escapeHtml(l)}</option>`;
        }).join('')}
      </select>
    `;
  }).join('');

  return `<div class="cell-select-stack">${selects}</div>`;
}

function applyCellColors() {
  document.querySelectorAll('td').forEach((td) => {
    const selects = Array.from(td.querySelectorAll('.cell-select'));
    if (selects.length === 0) return;
    const label = selects.find((sel) => sel.value)?.value || '';
    if (label === '') {
      td.style.backgroundColor = '';
      td.style.color = '';
      return;
    }
    const bg = getColorForLabel(label);
    if (bg) {
      td.style.backgroundColor = bg;
      td.style.color = getTextColorForLabel(label);
    } else {
      td.style.backgroundColor = '';
      td.style.color = '';
    }
  });
}

function renderTeacherList() {
  const list = document.getElementById('teacher-list');
  list.innerHTML = labels.map(l => {
    const bg = getColorForLabel(l);
    const textColor = bg ? getTextColorForLabel(l) : '';
    const style = bg ? `style="background: ${bg}; color: ${textColor};"` : '';
    return `<li class="teacher-list-item clickable" data-teacher="${escapeAttr(l)}" ${style} title="Klik om weekoverzicht te zien">${escapeHtml(l)}</li>`;
  }).join('');
}

function renderTitularisEditor() {
  const table = document.getElementById('titularis-table');
  if (!table) return;

  const rows = GROUPS.map(group => {
    const entry = titularisByGroup[group] || {};
    const t1 = entry.t1 || '';
    const t2 = entry.t2 || '';
    return `
      <tr>
        <td>${group}</td>
        <td>
          <input
            class="titularis-input"
            data-group="${group}"
            data-role="t1"
            type="text"
            value="${t1.replace(/"/g, '&quot;')}"
          />
        </td>
        <td>
          <input
            class="titularis-input"
            data-group="${group}"
            data-role="t2"
            type="text"
            value="${t2.replace(/"/g, '&quot;')}"
          />
        </td>
      </tr>
    `;
  }).join('');

  table.innerHTML = `
    <thead>
      <tr>
        <th>Klas</th>
        <th>Titularis 1</th>
        <th>Titularis 2</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  `;
}

function getSchedule() {
  const data = [];
  const seen = new Set();
  document.querySelectorAll('.cell-select').forEach(sel => {
    const day = parseInt(sel.dataset.day, 10);
    const row = parseInt(sel.dataset.row, 10);
    const col = parseInt(sel.dataset.col, 10);
    const teacher = sel.value || '';
    if (teacher) {
      const key = `${day}|${row}|${col}|${teacher}`;
      if (!seen.has(key)) {
        seen.add(key);
        data.push({ day, row, col, teacher });
      }
    }
  });
  return data;
}

function getScheduleFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return [];
}

function getUsedLabelsForSlot(dayIdx, slotIdx, excludeRow, useDom = false) {
  const used = [];
  if (useDom) {
    document.querySelectorAll('.cell-select').forEach(sel => {
      const d = parseInt(sel.dataset.day, 10);
      const r = parseInt(sel.dataset.row, 10);
      const c = parseInt(sel.dataset.col, 10);
      const val = sel.value || '';
      if (d === dayIdx && c === slotIdx && val && (excludeRow === undefined || r !== excludeRow)) {
        if (!used.includes(val)) used.push(val);
      }
    });
  } else {
    const schedule = getScheduleFromStorage();
    schedule.forEach(({ day, row, col, teacher }) => {
      if (day === dayIdx && col === slotIdx && teacher) {
        if (excludeRow === undefined || row !== excludeRow) {
          used.push(teacher);
        }
      }
    });
  }
  return used;
}

function getAvailableLabelsForSlot(dayIdx, slotIdx, currentRow, currentValues = [], currentSelectIndex = 0, useDom = false) {
  const used = getUsedLabelsForSlot(dayIdx, slotIdx, currentRow, useDom);
  const values = Array.isArray(currentValues)
    ? currentValues
    : [currentValues || ''];
  const currentValue = values[currentSelectIndex] || '';
  const selectedInCell = values.filter(Boolean);

  return labels.filter((l) => {
    if (l === currentValue) return true;
    if (used.includes(l)) return false;
    if (selectedInCell.includes(l)) return false;
    return true;
  });
}

function refreshOptionsForSlot(dayIdx, slotIdx) {
  document.querySelectorAll(`.cell-select[data-day="${dayIdx}"][data-col="${slotIdx}"]`).forEach(sel => {
    const row = parseInt(sel.dataset.row, 10);
    const selectIndex = parseInt(sel.dataset.selectIndex || '0', 10);
    const cellSelects = Array.from(
      document.querySelectorAll(`.cell-select[data-day="${dayIdx}"][data-row="${row}"][data-col="${slotIdx}"]`)
    );
    const currentValues = cellSelects.map((cellSel) => cellSel.value || '');
    const currentVal = currentValues[selectIndex] || '';
    const available = getAvailableLabelsForSlot(dayIdx, slotIdx, row, currentValues, selectIndex, true);
    
    const options = [document.createElement('option')];
    options[0].value = '';
    options[0].textContent = '—';
    
    available.forEach(l => {
      const opt = document.createElement('option');
      opt.value = l;
      opt.textContent = l;
      if (l === currentVal) opt.selected = true;
      options.push(opt);
    });
    
    sel.innerHTML = '';
    options.forEach(o => sel.appendChild(o));
  });
}

function setSchedule(data) {
  document.querySelectorAll('.cell-select').forEach((sel) => {
    sel.value = '';
  });

  const byCell = new Map();
  data.forEach(({ day, row, col, teacher }) => {
    const key = `${day}|${row}|${col}`;
    if (!byCell.has(key)) byCell.set(key, []);
    const teachers = byCell.get(key);

    let normalizedTeacher = '';
    if (teacher === '' || teacher == null) {
      normalizedTeacher = '';
    } else if (typeof teacher === 'number') {
      const legacyLabel = DEFAULT_TEACHERS[teacher];
      normalizedTeacher = labels.includes(legacyLabel) ? legacyLabel : '';
    } else {
      normalizedTeacher = labels.includes(teacher) ? teacher : '';
    }

    if (normalizedTeacher && !teachers.includes(normalizedTeacher) && teachers.length < MAX_SELECTIONS_PER_CELL) {
      teachers.push(normalizedTeacher);
    }
  });

  byCell.forEach((teachers, key) => {
    const [day, row, col] = key.split('|');
    const selectors = Array.from(
      document.querySelectorAll(`.cell-select[data-day="${day}"][data-row="${row}"][data-col="${col}"]`)
    );
    selectors.forEach((sel, idx) => {
      sel.value = teachers[idx] || '';
    });
  });

  applyCellColors();
}

function saveSchedule() {
  const schedule = getSchedule();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
  showStatus('Rooster opgeslagen!');
}

function loadSavedSchedule() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data.length > 0 && data[0].day === undefined) {
        migrateOldSchedule(data);
      } else {
        setSchedule(data);
      }
    }
  } catch (e) {
    console.warn('Could not load saved schedule', e);
  }
}

function migrateOldSchedule(oldData) {
  const newData = [];
  oldData.forEach(({ row, col, teacher }) => {
    if (teacher) {
      newData.push({ day: 0, row, col, teacher });
    }
  });
  setSchedule(newData);
  saveSchedule();
}

function clearSchedule() {
  if (confirm('Weet je zeker dat je alle roosters wilt wissen?')) {
    document.querySelectorAll('.cell-select').forEach(sel => { sel.value = ''; });
    localStorage.removeItem(STORAGE_KEY);
    saveSchedule();
    showStatus('Roosters gewist.');
  }
}

function loadTitularis() {
  titularisByGroup = { ...DEFAULT_TITULARIS };
  try {
    const raw = localStorage.getItem(TITULARIS_STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      Object.keys(data).forEach(group => {
        const entry = data[group];
        if (!entry) return;
        titularisByGroup[group] = {
          t1: entry.t1 || '',
          t2: entry.t2 || ''
        };
      });
    }
  } catch (e) {
    console.warn('Could not load titularis info', e);
  }
}

function saveTitularis() {
  localStorage.setItem(TITULARIS_STORAGE_KEY, JSON.stringify(titularisByGroup));
}

function loadLabelColors() {
  labelColors = {};
  try {
    const raw = localStorage.getItem(LABEL_COLORS_STORAGE_KEY);
    if (raw) {
      labelColors = JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Could not load label colors', e);
  }
}

function saveLabelColors() {
  localStorage.setItem(LABEL_COLORS_STORAGE_KEY, JSON.stringify(labelColors));
}

function loadLabels() {
  try {
    const raw = localStorage.getItem(LABELS_STORAGE_KEY);
    if (raw) {
      labels = JSON.parse(raw);
      if (Array.isArray(labels) && labels.length > 0) return;
    }
  } catch (e) {
    console.warn('Could not load labels', e);
  }
  labels = [...DEFAULT_TEACHERS];
}

function saveLabels() {
  localStorage.setItem(LABELS_STORAGE_KEY, JSON.stringify(labels));
}

function renderLabelsEditor() {
  const container = document.getElementById('labels-editor-list');
  if (!container) return;

  const rows = labels.map((label, idx) => `
    <div class="label-editor-row" data-index="${idx}">
      <input type="text" class="label-edit-input" data-index="${idx}" value="${escapeAttr(label)}" />
      <button type="button" class="btn btn-icon btn-delete" data-index="${idx}" title="Verwijderen">✕</button>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="labels-add-row">
      <input type="text" id="new-label-input" class="label-add-input" placeholder="Nieuw label..." />
      <button type="button" id="add-label-btn" class="btn btn-primary btn-sm">Toevoegen</button>
    </div>
    <div class="labels-list">
      ${rows}
    </div>
    <button type="button" id="reset-labels-btn" class="btn btn-secondary btn-sm">Reset naar standaard</button>
  `;
}

function renderColorEditor() {
  const container = document.getElementById('color-editor-list');
  if (!container) return;

  const allLabels = [...new Set([...Object.keys(DEFAULT_LABEL_COLORS), ...Object.keys(labelColors), ...labels])];
  allLabels.sort((a, b) => a.localeCompare(b));

  const rows = allLabels.map(label => {
    const entry = labelColors[label] || DEFAULT_LABEL_COLORS[label];
    const bg = entry ? entry.bg : '#4a5568';
    const hoofd = entry ? (entry.hoofd || '') : '';
    return `
      <div class="color-editor-row" data-label="${escapeAttr(label)}">
        <span class="color-label">${escapeHtml(label)}</span>
        <input type="text" class="color-hoofd-input" data-label="${escapeAttr(label)}" value="${escapeAttr(hoofd)}" placeholder="HOOFD" />
        <input type="color" class="color-picker" data-label="${escapeAttr(label)}" value="${bg}" />
        <span class="color-hex">${bg}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = rows;
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatTitularisTooltip(group) {
  const entry = titularisByGroup[group];
  if (!entry || (!entry.t1 && !entry.t2)) {
    return 'Geen titularis ingesteld';
  }
  const parts = [];
  if (entry.t1) parts.push(`Titularis 1: ${entry.t1}`);
  if (entry.t2) parts.push(`Titularis 2: ${entry.t2}`);
  return parts.join('\n');
}

function showStatus(msg) {
  const el = document.getElementById('status');
  el.textContent = msg;
  setTimeout(() => { el.textContent = ''; }, 2000);
}

function bindEvents() {
  document.getElementById('save-btn')?.addEventListener('click', saveSchedule);
  document.getElementById('clear-btn')?.addEventListener('click', clearSchedule);
  document.getElementById('toggle-options-btn')?.addEventListener('click', toggleOptions);
  document.getElementById('close-options-btn')?.addEventListener('click', closeOptionsModal);
  document.getElementById('toggle-class-view-btn')?.addEventListener('click', toggleClassView);
  document.getElementById('class-selector')?.addEventListener('change', handleClassSelection);
  
  const modal = document.getElementById('options-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal')) {
        closeOptionsModal();
      }
    });
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display !== 'none') {
        closeOptionsModal();
      }
    });
  }

  document.getElementById('titularis-table')?.addEventListener('input', handleTitularisInput);

  const schedulesContainer = document.getElementById('schedules-container');
  if (schedulesContainer) {
    schedulesContainer.addEventListener('change', (e) => {
      if (e.target.classList.contains('cell-select')) {
        refreshOptionsForSlot(
          parseInt(e.target.dataset.day, 10),
          parseInt(e.target.dataset.col, 10)
        );
        applyCellColors();
        saveSchedule();
      }
    });
    
    schedulesContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('group-name') && e.target.classList.contains('clickable')) {
        const groupName = e.target.dataset.groupName;
        if (groupName && GROUPS.includes(groupName)) {
          showClassView(groupName);
        }
      }
    });
  }

  document.getElementById('color-editor-list')?.addEventListener('change', handleColorChange);
  document.getElementById('color-editor-list')?.addEventListener('input', handleColorChange);
  document.getElementById('reset-colors-btn')?.addEventListener('click', resetLabelColors);

  bindLabelsEvents();

  document.getElementById('labels-editor-list')?.addEventListener('blur', handleLabelEdit);
  document.getElementById('labels-editor-list')?.addEventListener('click', handleLabelClick);
  
  document.getElementById('teacher-list')?.addEventListener('click', (e) => {
    const item = e.target.closest('.teacher-list-item.clickable');
    if (item) {
      const teacher = item.dataset.teacher;
      if (teacher && labels.includes(teacher)) {
        showTeacherView(teacher);
      }
    }
  });
}

function showTeacherView(teacherName) {
  teacherViewMode = true;
  selectedTeacher = teacherName;
  classViewMode = false;
  selectedClass = null;
  
  const btn = document.getElementById('toggle-class-view-btn');
  const selectorContainer = document.getElementById('class-selector-container');
  
  if (btn) btn.textContent = 'Alle dagen weergave';
  if (selectorContainer) selectorContainer.style.display = 'none';
  
  renderTeacherView(teacherName);
  applyCellColors();
}

function showClassView(groupName) {
  classViewMode = true;
  selectedClass = groupName;
  teacherViewMode = false;
  selectedTeacher = null;
  
  const btn = document.getElementById('toggle-class-view-btn');
  const selectorContainer = document.getElementById('class-selector-container');
  const selector = document.getElementById('class-selector');
  
  if (btn) btn.textContent = 'Alle dagen weergave';
  if (selectorContainer) selectorContainer.style.display = 'block';
  
  if (selector) {
    selector.innerHTML = '<option value="">Selecteer klas...</option>';
    GROUPS.forEach(group => {
      const option = document.createElement('option');
      option.value = group;
      option.textContent = group;
      if (group === groupName) option.selected = true;
      selector.appendChild(option);
    });
  }
  
  renderClassView(groupName);
  loadSavedSchedule();
  applyCellColors();
}

function toggleClassView() {
  if (classViewMode || teacherViewMode) {
    classViewMode = false;
    selectedClass = null;
    teacherViewMode = false;
    selectedTeacher = null;
    
    const btn = document.getElementById('toggle-class-view-btn');
    const selectorContainer = document.getElementById('class-selector-container');
    
    if (btn) btn.textContent = 'Per klas weergave';
    if (selectorContainer) selectorContainer.style.display = 'none';
    
    renderAllMatrices();
    loadSavedSchedule();
    applyCellColors();
  } else {
    classViewMode = true;
    const btn = document.getElementById('toggle-class-view-btn');
    const selectorContainer = document.getElementById('class-selector-container');
    const selector = document.getElementById('class-selector');
    
    if (btn) btn.textContent = 'Alle dagen weergave';
    if (selectorContainer) selectorContainer.style.display = 'block';
    
    if (selector) {
      selector.innerHTML = '<option value="">Selecteer klas...</option>';
      GROUPS.forEach(group => {
        const option = document.createElement('option');
        option.value = group;
        option.textContent = group;
        if (selectedClass === group) option.selected = true;
        selector.appendChild(option);
      });
    }
    
    if (selectedClass) {
      renderClassView(selectedClass);
    } else {
      renderAllMatrices();
    }
    
    loadSavedSchedule();
    applyCellColors();
  }
}

function handleClassSelection(event) {
  const selected = event.target.value;
  if (selected && GROUPS.includes(selected)) {
    selectedClass = selected;
    renderClassView(selected);
    loadSavedSchedule();
    applyCellColors();
  } else {
    selectedClass = null;
    renderAllMatrices();
  }
}

function toggleOptions() {
  const modal = document.getElementById('options-modal');
  if (modal) {
    const isHidden = modal.style.display === 'none';
    modal.style.display = isHidden ? 'flex' : 'none';
    if (isHidden) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
}

function closeOptionsModal() {
  const modal = document.getElementById('options-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

function addLabel() {
  const input = document.getElementById('new-label-input');
  if (!input) return;
  const name = input.value.trim();
  if (!name || labels.includes(name)) {
    if (labels.includes(name)) showStatus('Dit label bestaat al.');
    return;
  }
  labels.push(name);
  labels.sort((a, b) => a.localeCompare(b));
  saveLabels();
  refreshAfterLabelsChange();
  input.value = '';
  showStatus('Label toegevoegd.');
}

function resetLabels() {
  labels = [...DEFAULT_TEACHERS];
  saveLabels();
  refreshAfterLabelsChange();
  showStatus('Labels gereset naar standaard.');
}

function handleLabelEdit(event) {
  const target = event.target;
  if (!target.classList.contains('label-edit-input') || event.type === 'click') return;
  const idx = parseInt(target.dataset.index, 10);
  if (isNaN(idx)) return;
  const newName = target.value.trim();
  const oldName = labels[idx];
  if (newName === oldName || !newName) return;
  if (labels.includes(newName)) {
    showStatus('Dit label bestaat al.');
    target.value = oldName;
    return;
  }
  labels[idx] = newName;
  labels.sort((a, b) => a.localeCompare(b));
  updateLabelReferences(oldName, newName);
  saveLabels();
  refreshAfterLabelsChange();
  showStatus('Label aangepast.');
}

function handleLabelClick(event) {
  const target = event.target;
  if (!target.classList.contains('btn-delete')) return;
  const idx = parseInt(target.dataset.index, 10);
  if (isNaN(idx)) return;
  const label = labels[idx];
  if (!confirm(`Label "${label}" verwijderen? Cellen met dit label worden geleegd.`)) return;
  labels.splice(idx, 1);
  clearScheduleCellsWithLabel(label);
  if (labelColors[label]) {
    delete labelColors[label];
    saveLabelColors();
  }
  saveLabels();
  refreshAfterLabelsChange();
  showStatus('Label verwijderd.');
}

function updateLabelReferences(oldName, newName) {
  if (labelColors[oldName]) {
    labelColors[newName] = labelColors[oldName];
    delete labelColors[oldName];
    saveLabelColors();
  }
  const schedule = getSchedule();
  schedule.forEach((item) => {
    if (item.teacher === oldName) item.teacher = newName;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
}

function clearScheduleCellsWithLabel(label) {
  const schedule = getSchedule();
  schedule.forEach((item) => {
    if (item.teacher === label) item.teacher = '';
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
}

function bindLabelsEvents() {
  document.getElementById('add-label-btn')?.addEventListener('click', addLabel);
  document.getElementById('new-label-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addLabel();
  });
  document.getElementById('reset-labels-btn')?.addEventListener('click', resetLabels);
}

function refreshAfterLabelsChange() {
  renderCurrentView();
  renderTeacherList();
  renderLabelsEditor();
  renderColorEditor();
  loadSavedSchedule();
  applyCellColors();
  bindLabelsEvents();
  bindEvents();
  
  if (teacherViewMode && selectedTeacher) {
    const btn = document.getElementById('toggle-class-view-btn');
    if (btn) btn.textContent = 'Alle dagen weergave';
  }
}

function handleColorChange(event) {
  const target = event.target;
  const label = target.dataset.label;
  if (!label) return;

  const prev = labelColors[label] || DEFAULT_LABEL_COLORS[label] || {};
  if (!labelColors[label]) labelColors[label] = { bg: prev.bg || '#4a5568', hoofd: prev.hoofd || '' };

  if (target.classList.contains('color-picker')) {
    labelColors[label].bg = target.value;
    target.closest('.color-editor-row').querySelector('.color-hex').textContent = target.value;
  } else if (target.classList.contains('color-hoofd-input')) {
    labelColors[label].hoofd = target.value.trim();
  }
  saveLabelColors();
  applyCellColors();
}

function resetLabelColors() {
  labelColors = {};
  saveLabelColors();
  renderColorEditor();
  applyCellColors();
  showStatus('Kleuren gereset naar standaard.');
}

function handleTitularisInput(event) {
  const target = event.target;
  if (!target.classList.contains('titularis-input')) return;

  const group = target.dataset.group;
  const role = target.dataset.role;
  if (!group || !role) return;

  if (!titularisByGroup[group]) {
    titularisByGroup[group] = { t1: '', t2: '' };
  }
  titularisByGroup[group][role] = target.value.trim();
  saveTitularis();

  const rowIdx = GROUPS.indexOf(group);
  if (rowIdx !== -1) {
    document.querySelectorAll(`.group-name[data-group="${rowIdx}"]`).forEach(cell => {
      cell.title = formatTitularisTooltip(group);
    });
  }
}

init();
