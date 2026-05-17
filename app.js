// ============================================================
// Almacenamiento (localStorage)
// ============================================================
const STORAGE = {
  apiKey: 'analista.apiKey',
  settings: 'analista.settings',
  meals: 'analista.meals',
};

const DEFAULT_SETTINGS = {
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 200,
  fatGoal: 65,
  model: 'claude-sonnet-4-6',
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE.settings);
    return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(s) {
  localStorage.setItem(STORAGE.settings, JSON.stringify(s));
}

function loadMeals() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE.meals) || '[]');
  } catch {
    return [];
  }
}

function saveMeals(meals) {
  localStorage.setItem(STORAGE.meals, JSON.stringify(meals));
}

function getApiKey() {
  return localStorage.getItem(STORAGE.apiKey) || '';
}

function setApiKey(key) {
  localStorage.setItem(STORAGE.apiKey, key);
}

// ============================================================
// Utilidades
// ============================================================
function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}

function formatDayLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es', { weekday: 'short', day: 'numeric' });
}

// Redimensiona y comprime una imagen a JPEG base64
async function resizeImage(file, maxDim) {
  const img = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function dataUrlToBase64(dataUrl) {
  return dataUrl.split(',')[1];
}

// ============================================================
// Llamada a la API de Claude (visión + salida estructurada)
// ============================================================
async function analyzeFood(imageBase64, mediaType) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Falta la clave API. Añádela en Ajustes.');

  const settings = loadSettings();

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 1024,
      output_config: {
        format: {
          type: 'json_schema',
          schema: {
            type: 'object',
            properties: {
              nombre: { type: 'string', description: 'Nombre del plato o comida en español' },
              descripcion: { type: 'string', description: 'Descripción breve de los ingredientes y porción visibles' },
              calorias: { type: 'integer', description: 'Calorías totales estimadas en kcal' },
              proteinas: { type: 'number', description: 'Proteínas en gramos' },
              carbohidratos: { type: 'number', description: 'Carbohidratos en gramos' },
              grasas: { type: 'number', description: 'Grasas en gramos' },
              confianza: { type: 'string', enum: ['alta', 'media', 'baja'], description: 'Confianza de la estimación' },
            },
            required: ['nombre', 'descripcion', 'calorias', 'proteinas', 'carbohidratos', 'grasas', 'confianza'],
            additionalProperties: false,
          },
        },
      },
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: imageBase64 },
          },
          {
            type: 'text',
            text: 'Analiza esta foto de comida e identifica el plato. Estima los valores nutricionales para la porción visible. Si no detectas comida, devuelve "Sin comida detectada" con valores en 0 y confianza baja. Sé realista en tus estimaciones.',
          },
        ],
      }],
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const err = await response.json();
      detail = err.error?.message || JSON.stringify(err);
    } catch {
      detail = await response.text();
    }
    throw new Error(`Error ${response.status}: ${detail}`);
  }

  const data = await response.json();
  const textBlock = data.content.find(b => b.type === 'text');
  if (!textBlock) throw new Error('Respuesta vacía de la API.');
  return JSON.parse(textBlock.text);
}

// ============================================================
// Renderizado de la pantalla "Hoy"
// ============================================================
function renderToday() {
  const settings = loadSettings();
  const meals = loadMeals();
  const today = todayKey();
  const todayMeals = meals.filter(m => m.date === today);

  // Totales del día
  const totals = todayMeals.reduce(
    (acc, m) => ({
      cal: acc.cal + m.calories,
      p: acc.p + m.protein,
      c: acc.c + m.carbs,
      f: acc.f + m.fat,
    }),
    { cal: 0, p: 0, c: 0, f: 0 }
  );

  // Anillo de calorías
  const ring = document.getElementById('ring-fg');
  const circumference = 2 * Math.PI * 52; // 326.7
  const pct = Math.min(totals.cal / settings.calorieGoal, 1.5);
  ring.style.strokeDasharray = circumference;
  ring.style.strokeDashoffset = circumference * (1 - Math.min(pct, 1));
  ring.classList.toggle('over', totals.cal > settings.calorieGoal);

  document.getElementById('ring-current').textContent = Math.round(totals.cal);
  document.getElementById('ring-goal').textContent = settings.calorieGoal;

  // Barras de macros
  function setBar(barId, valId, goalId, value, goal) {
    document.getElementById(barId).style.width = Math.min(100, (value / goal) * 100) + '%';
    document.getElementById(valId).textContent = Math.round(value);
    document.getElementById(goalId).textContent = goal;
  }
  setBar('bar-protein', 'val-protein', 'goal-protein', totals.p, settings.proteinGoal);
  setBar('bar-carbs', 'val-carbs', 'goal-carbs', totals.c, settings.carbsGoal);
  setBar('bar-fat', 'val-fat', 'goal-fat', totals.f, settings.fatGoal);

  // Lista de comidas
  const list = document.getElementById('meal-list');
  const empty = document.getElementById('meals-empty');

  list.querySelectorAll('.meal-item').forEach(el => el.remove());

  if (todayMeals.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    // Ordenadas por hora descendente
    todayMeals
      .slice()
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .forEach(meal => {
        const li = document.createElement('li');
        li.className = 'meal-item';
        li.innerHTML = `
          <img class="meal-thumb" src="${meal.thumb}" alt="">
          <div class="meal-info">
            <div class="meal-name">${escapeHtml(meal.name)}</div>
            <div class="meal-meta">
              <span class="kcal">${Math.round(meal.calories)} kcal</span>
              <span>P ${Math.round(meal.protein)}g</span>
              <span>C ${Math.round(meal.carbs)}g</span>
              <span>G ${Math.round(meal.fat)}g</span>
              <span>· ${formatTime(meal.timestamp)}</span>
            </div>
          </div>
          <button class="meal-delete" data-id="${meal.id}" title="Eliminar">×</button>
        `;
        list.appendChild(li);
      });
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============================================================
// Renderizado del historial
// ============================================================
let chartInstance = null;

function renderHistory() {
  const settings = loadSettings();
  const meals = loadMeals();

  // Últimos 7 días incluido hoy
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(todayKey(d));
  }

  const byDay = Object.fromEntries(days.map(d => [d, { cal: 0, p: 0, c: 0, f: 0 }]));
  meals.forEach(m => {
    if (m.date in byDay) {
      byDay[m.date].cal += m.calories;
      byDay[m.date].p += m.protein;
      byDay[m.date].c += m.carbs;
      byDay[m.date].f += m.fat;
    }
  });

  const labels = days.map(formatDayLabel);
  const calData = days.map(d => byDay[d].cal);

  const ctx = document.getElementById('history-chart');
  if (chartInstance) chartInstance.destroy();

  const goalLinePlugin = {
    id: 'goalLine',
    afterDraw: chart => {
      const yScale = chart.scales.y;
      if (!yScale) return;
      const y = yScale.getPixelForValue(settings.calorieGoal);
      if (y < chart.chartArea.top || y > chart.chartArea.bottom) return;
      const c = chart.ctx;
      c.save();
      c.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(chart.chartArea.left, y);
      c.lineTo(chart.chartArea.right, y);
      c.stroke();
      c.restore();
    },
  };

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Calorías',
        data: calData,
        backgroundColor: calData.map(v => v > settings.calorieGoal ? '#ef4444' : '#10b981'),
        borderRadius: 6,
      }],
    },
    plugins: [goalLinePlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${Math.round(ctx.parsed.y)} kcal`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#94a3b8' },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(148, 163, 184, 0.1)' },
          ticks: { color: '#94a3b8' },
        },
      },
    },
  });

  // Estadísticas
  const daysWithData = days.filter(d => byDay[d].cal > 0);
  const avgCal = daysWithData.length
    ? Math.round(daysWithData.reduce((s, d) => s + byDay[d].cal, 0) / daysWithData.length)
    : 0;
  const totalP = days.reduce((s, d) => s + byDay[d].p, 0);
  const totalC = days.reduce((s, d) => s + byDay[d].c, 0);
  const totalF = days.reduce((s, d) => s + byDay[d].f, 0);
  const avgP = daysWithData.length ? Math.round(totalP / daysWithData.length) : 0;
  const avgC = daysWithData.length ? Math.round(totalC / daysWithData.length) : 0;
  const avgF = daysWithData.length ? Math.round(totalF / daysWithData.length) : 0;

  document.getElementById('history-stats').innerHTML = `
    <div class="stat"><div class="stat-label">Media kcal</div><div class="stat-value">${avgCal}</div></div>
    <div class="stat"><div class="stat-label">Media P</div><div class="stat-value">${avgP}g</div></div>
    <div class="stat"><div class="stat-label">Media C</div><div class="stat-value">${avgC}g</div></div>
    <div class="stat"><div class="stat-label">Media G</div><div class="stat-value">${avgF}g</div></div>
  `;
}

// ============================================================
// Renderizado de Ajustes
// ============================================================
function renderSettings() {
  const s = loadSettings();
  document.getElementById('set-calories').value = s.calorieGoal;
  document.getElementById('set-protein').value = s.proteinGoal;
  document.getElementById('set-carbs').value = s.carbsGoal;
  document.getElementById('set-fat').value = s.fatGoal;
  document.getElementById('set-key').value = getApiKey();
  document.getElementById('set-model').value = s.model;
}

// ============================================================
// Eventos UI
// ============================================================

// Pestañas
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    if (tab.dataset.tab === 'historial') renderHistory();
    if (tab.dataset.tab === 'ajustes') renderSettings();
  });
});

// Onboarding (primera visita)
const onboarding = document.getElementById('onboarding');
if (!getApiKey()) {
  onboarding.showModal();
}
document.getElementById('onboarding').addEventListener('close', () => {
  const key = document.getElementById('onboarding-key').value.trim();
  if (key) setApiKey(key);
});

// Borrar comidas
document.getElementById('meal-list').addEventListener('click', e => {
  const btn = e.target.closest('.meal-delete');
  if (!btn) return;
  if (!confirm('¿Eliminar esta comida?')) return;
  const id = btn.dataset.id;
  saveMeals(loadMeals().filter(m => m.id !== id));
  renderToday();
});

// Subir foto
const fileInput = document.getElementById('file-input');
document.getElementById('add-meal-btn').addEventListener('click', () => {
  if (!getApiKey()) {
    alert('Configura tu clave API en Ajustes antes de añadir comidas.');
    return;
  }
  fileInput.click();
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file) return;
  fileInput.value = ''; // permite re-seleccionar el mismo archivo
  await handlePhoto(file);
});

// Diálogo de revisión
const reviewDialog = document.getElementById('review-dialog');
const reviewImage = document.getElementById('review-image');
const analysisStatus = document.getElementById('analysis-status');
const analysisResult = document.getElementById('analysis-result');
const analysisError = document.getElementById('analysis-error');
const reviewSave = document.getElementById('review-save');
const reviewCancel = document.getElementById('review-cancel');

let pendingMeal = null;

async function handlePhoto(file) {
  // Imagen para enviar a la API (mayor calidad) y miniatura para guardar
  const apiDataUrl = await resizeImage(file, 1024);
  const thumbDataUrl = await resizeImage(file, 240);

  reviewImage.src = thumbDataUrl;
  analysisStatus.hidden = false;
  analysisResult.hidden = true;
  analysisError.hidden = true;
  reviewSave.disabled = true;
  reviewDialog.showModal();

  try {
    const base64 = dataUrlToBase64(apiDataUrl);
    const result = await analyzeFood(base64, 'image/jpeg');

    document.getElementById('review-name').value = result.nombre;
    document.getElementById('review-description').value = result.descripcion;
    document.getElementById('review-calories').value = result.calorias;
    document.getElementById('review-protein').value = result.proteinas;
    document.getElementById('review-carbs').value = result.carbohidratos;
    document.getElementById('review-fat').value = result.grasas;

    const conf = document.getElementById('review-confidence');
    conf.textContent = `Confianza de la IA: ${result.confianza}`;
    conf.className = 'confidence ' + result.confianza;

    pendingMeal = { thumb: thumbDataUrl };
    analysisStatus.hidden = true;
    analysisResult.hidden = false;
    reviewSave.disabled = false;
  } catch (err) {
    analysisStatus.hidden = true;
    analysisError.hidden = false;
    analysisError.textContent = err.message;
  }
}

document.querySelector('.review-form').addEventListener('submit', e => {
  // El form usa method="dialog", así que se cierra solo
  if (!pendingMeal) return;
  const meal = {
    id: crypto.randomUUID(),
    date: todayKey(),
    timestamp: new Date().toISOString(),
    name: document.getElementById('review-name').value.trim(),
    description: document.getElementById('review-description').value.trim(),
    calories: parseFloat(document.getElementById('review-calories').value) || 0,
    protein: parseFloat(document.getElementById('review-protein').value) || 0,
    carbs: parseFloat(document.getElementById('review-carbs').value) || 0,
    fat: parseFloat(document.getElementById('review-fat').value) || 0,
    thumb: pendingMeal.thumb,
  };
  saveMeals([...loadMeals(), meal]);
  pendingMeal = null;
  renderToday();
});

reviewCancel.addEventListener('click', () => {
  pendingMeal = null;
  reviewDialog.close();
});

// Ajustes
document.getElementById('settings-form').addEventListener('submit', e => {
  e.preventDefault();
  const s = {
    calorieGoal: parseInt(document.getElementById('set-calories').value, 10),
    proteinGoal: parseInt(document.getElementById('set-protein').value, 10),
    carbsGoal: parseInt(document.getElementById('set-carbs').value, 10),
    fatGoal: parseInt(document.getElementById('set-fat').value, 10),
    model: document.getElementById('set-model').value,
  };
  saveSettings(s);
  const key = document.getElementById('set-key').value.trim();
  if (key) setApiKey(key);

  const fb = document.getElementById('save-feedback');
  fb.textContent = '✓ Guardado';
  setTimeout(() => { fb.textContent = ''; }, 2000);

  renderToday();
});

document.getElementById('clear-data').addEventListener('click', () => {
  if (!confirm('Esto borrará todas tus comidas, ajustes y la clave API. ¿Continuar?')) return;
  localStorage.removeItem(STORAGE.apiKey);
  localStorage.removeItem(STORAGE.settings);
  localStorage.removeItem(STORAGE.meals);
  location.reload();
});

// ============================================================
// Inicio
// ============================================================
renderToday();
renderSettings();
