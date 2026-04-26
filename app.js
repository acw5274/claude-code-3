const STORAGE_KEY = 'calendar_events';
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const today = new Date();
let currentYear  = today.getFullYear();
let currentMonth = today.getMonth();
let events       = [];

// ===== STORAGE =====

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveEvents(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

function generateId() {
  return crypto.randomUUID();
}

// ===== CALENDAR MATH =====

function getDaysInMonth(y, m) {
  return new Date(y, m + 1, 0).getDate();
}

function getFirstWeekday(y, m) {
  return new Date(y, m, 1).getDay();
}

function buildCalendarMatrix(y, m) {
  const firstDay  = getFirstWeekday(y, m);
  const daysInMonth = getDaysInMonth(y, m);
  const prevMonthDays = getDaysInMonth(y, m === 0 ? 11 : m - 1);

  const cells = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const prevM = m === 0 ? 11 : m - 1;
    const prevY = m === 0 ? y - 1 : y;
    cells.push({ year: prevY, month: prevM, day: prevMonthDays - i, isCurrentMonth: false });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ year: y, month: m, day: d, isCurrentMonth: true });
  }

  const nextM = m === 11 ? 0 : m + 1;
  const nextY = m === 11 ? y + 1 : y;
  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({ year: nextY, month: nextM, day: nextDay++, isCurrentMonth: false });
  }

  return cells;
}

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function isToday(year, month, day) {
  return year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
}

function getEventsForDate(dateStr) {
  return events.filter(e => e.date === dateStr);
}

// ===== RENDERING =====

function renderMonthLabel() {
  document.getElementById('month-label').textContent =
    `${MONTH_NAMES[currentMonth]} ${currentYear}`;
}

function buildChipEl(event) {
  const chip = document.createElement('div');
  chip.className = 'event-chip';
  chip.dataset.id = event.id;
  chip.style.background = event.color || '#4f7de8';
  chip.title = event.title;

  const dot = document.createElement('span');
  dot.className = 'chip-dot';

  const title = document.createElement('span');
  title.className = 'chip-title';
  title.textContent = event.title;

  chip.appendChild(dot);
  chip.appendChild(title);
  return chip;
}

function renderGrid(matrix) {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  for (const cell of matrix) {
    const dateStr = toDateStr(cell.year, cell.month, cell.day);
    const cellEl = document.createElement('div');
    cellEl.className = 'day-cell';
    cellEl.dataset.date = dateStr;

    if (!cell.isCurrentMonth) cellEl.classList.add('other-month');
    if (isToday(cell.year, cell.month, cell.day)) cellEl.classList.add('today');

    const numEl = document.createElement('span');
    numEl.className = 'day-number';
    numEl.textContent = cell.day;
    cellEl.appendChild(numEl);

    const dayEvents = getEventsForDate(dateStr);
    if (dayEvents.length > 0) {
      const listEl = document.createElement('div');
      listEl.className = 'event-list';
      for (const ev of dayEvents) {
        listEl.appendChild(buildChipEl(ev));
      }
      cellEl.appendChild(listEl);
    }

    grid.appendChild(cellEl);
  }
}

function render() {
  renderMonthLabel();
  renderGrid(buildCalendarMatrix(currentYear, currentMonth));
}

// ===== NAVIGATION =====

function prevMonth() {
  if (currentMonth === 0) { currentMonth = 11; currentYear--; }
  else { currentMonth--; }
  render();
}

function nextMonth() {
  if (currentMonth === 11) { currentMonth = 0; currentYear++; }
  else { currentMonth++; }
  render();
}

function goToToday() {
  currentYear  = today.getFullYear();
  currentMonth = today.getMonth();
  render();
}

// ===== MODAL =====

function openAddModal(dateStr) {
  resetForm();
  document.getElementById('modal-title').textContent = 'Add Event';
  document.getElementById('btn-delete').classList.add('hidden');
  if (dateStr) document.getElementById('f-date').value = dateStr;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('f-title').focus();
}

function openEditModal(event) {
  resetForm();
  document.getElementById('modal-title').textContent = 'Edit Event';
  document.getElementById('btn-delete').classList.remove('hidden');
  document.getElementById('f-id').value    = event.id;
  document.getElementById('f-title').value = event.title;
  document.getElementById('f-date').value  = event.date;
  document.getElementById('f-start').value = event.start || '';
  document.getElementById('f-end').value   = event.end   || '';
  document.getElementById('f-color').value = event.color || '#4f7de8';
  document.getElementById('f-notes').value = event.notes || '';
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('f-title').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  resetForm();
}

function resetForm() {
  document.getElementById('event-form').reset();
  document.getElementById('f-id').value    = '';
  document.getElementById('f-color').value = '#4f7de8';
  document.getElementById('err-title').textContent = '';
  document.getElementById('err-time').textContent  = '';
}

// ===== VALIDATION =====

function validateForm() {
  const title = document.getElementById('f-title').value.trim();
  const start = document.getElementById('f-start').value;
  const end   = document.getElementById('f-end').value;
  const errors = {};

  if (!title) errors.title = 'Title is required.';
  if (start && end && end <= start) errors.time = 'End time must be after start time.';

  return { valid: Object.keys(errors).length === 0, errors };
}

function showErrors(errors) {
  document.getElementById('err-title').textContent = errors.title || '';
  document.getElementById('err-time').textContent  = errors.time  || '';
}

// ===== CRUD =====

function createEvent() {
  return {
    id:    generateId(),
    title: document.getElementById('f-title').value.trim(),
    date:  document.getElementById('f-date').value,
    start: document.getElementById('f-start').value,
    end:   document.getElementById('f-end').value,
    color: document.getElementById('f-color').value,
    notes: document.getElementById('f-notes').value.trim(),
  };
}

function updateEvent(id) {
  const idx = events.findIndex(e => e.id === id);
  if (idx === -1) return;
  events[idx] = {
    id,
    title: document.getElementById('f-title').value.trim(),
    date:  document.getElementById('f-date').value,
    start: document.getElementById('f-start').value,
    end:   document.getElementById('f-end').value,
    color: document.getElementById('f-color').value,
    notes: document.getElementById('f-notes').value.trim(),
  };
}

function removeEvent(id) {
  events = events.filter(e => e.id !== id);
}

function handleSave(e) {
  e.preventDefault();
  const { valid, errors } = validateForm();
  if (!valid) { showErrors(errors); return; }

  const id = document.getElementById('f-id').value;
  if (id) {
    updateEvent(id);
  } else {
    events.push(createEvent());
  }

  saveEvents(events);
  closeModal();
  render();
}

function handleDelete() {
  const id = document.getElementById('f-id').value;
  if (!id) return;
  if (!confirm('Delete this event?')) return;
  removeEvent(id);
  saveEvents(events);
  closeModal();
  render();
}

// ===== EVENT WIRING =====

function handleGridClick(e) {
  const chip = e.target.closest('.event-chip');
  if (chip) {
    e.stopPropagation();
    const event = events.find(ev => ev.id === chip.dataset.id);
    if (event) openEditModal(event);
    return;
  }
  const cell = e.target.closest('.day-cell');
  if (cell) openAddModal(cell.dataset.date);
}

function init() {
  events = loadEvents();
  render();

  document.getElementById('btn-prev').addEventListener('click', prevMonth);
  document.getElementById('btn-next').addEventListener('click', nextMonth);
  document.getElementById('btn-today').addEventListener('click', goToToday);
  document.getElementById('btn-add-event').addEventListener('click', () => openAddModal());
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-delete').addEventListener('click', handleDelete);
  document.getElementById('event-form').addEventListener('submit', handleSave);
  document.getElementById('grid').addEventListener('click', handleGridClick);

  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

document.addEventListener('DOMContentLoaded', init);
