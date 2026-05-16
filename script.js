// ================================================
//  PANEL DE ASISTENCIAS — script.js
//  Cada sección está claramente separada con comentarios
// ================================================


// ── 1. REFERENCIAS A ELEMENTOS DEL HTML ─────────────
// Aquí guardamos los elementos que vamos a usar frecuentemente
const sidebar     = document.getElementById('sidebar');
const mainContent = document.getElementById('mainContent');
const toggleBtn   = document.getElementById('toggleBtn');


// ── 2. TOGGLE DEL SIDEBAR (colapsar / expandir) ──────
toggleBtn.addEventListener('click', () => {
  const colapsado = sidebar.classList.toggle('collapsed');
  mainContent.classList.toggle('expanded', colapsado);
  // Guardamos la preferencia para que se recuerde al recargar
  localStorage.setItem('sidebarColapsado', colapsado);
});

// Restaurar estado guardado al cargar la página
if (localStorage.getItem('sidebarColapsado') === 'true') {
  sidebar.classList.add('collapsed');
  mainContent.classList.add('expanded');
}


// ── 3. NAVEGACIÓN ENTRE SECCIONES ────────────────────
// Todos los ítems del menú
const navItems = document.querySelectorAll('.nav-item[data-section]');

navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();

    const seccionDestino = item.getAttribute('data-section');

    // 3a. Quitar "active" de todos los ítems
    navItems.forEach(i => i.classList.remove('active'));

    // 3b. Poner "active" al ítem clickeado
    item.classList.add('active');

    // 3c. Ocultar todas las secciones
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));

    // 3d. Mostrar la sección correspondiente
    const paginaDestino = document.getElementById('page-' + seccionDestino);
    if (paginaDestino) paginaDestino.classList.remove('hidden');
  });
});


// ── 4. FECHA ACTUAL EN EL DASHBOARD ──────────────────
const fechaEl = document.getElementById('currentDate');
if (fechaEl) {
  const hoy = new Date();
  // Formato: "Sábado, 17 de mayo de 2025"
  fechaEl.textContent = hoy.toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}


// ── 5. GRÁFICAS DEL DASHBOARD (Chart.js) ─────────────

// Colores que usaremos en las gráficas (deben coincidir con el CSS)
const COLOR_PRESENTE = '#34c759';
const COLOR_FALTA    = '#ff453a';
const COLOR_RETARDO  = '#ff9f0a';
const COLOR_ACENTO   = '#4f8ef7';

// Opciones base para todas las gráficas (fondo oscuro)
const opcionesBase = {
  responsive: true,
  plugins: {
    legend: {
      labels: { color: '#8b90a4', font: { family: 'DM Sans' } }
    }
  },
  scales: {
    x: {
      ticks: { color: '#8b90a4' },
      grid:  { color: '#1e2535' }
    },
    y: {
      ticks: { color: '#8b90a4' },
      grid:  { color: '#1e2535' }
    }
  }
};

// Gráfica de barras: asistencia de la semana
const ctxSemanal = document.getElementById('chartSemanal');
if (ctxSemanal) {
  new Chart(ctxSemanal, {
    type: 'bar',
    data: {
      labels: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
      datasets: [
        {
          label: 'Presentes',
          data: [210, 198, 215, 202, 210],
          backgroundColor: 'rgba(79,142,247,0.7)',
          borderRadius: 6
        },
        {
          label: 'Ausentes',
          data: [24, 36, 20, 30, 24],
          backgroundColor: 'rgba(255,69,58,0.7)',
          borderRadius: 6
        }
      ]
    },
    options: {
      ...opcionesBase,
      plugins: {
        ...opcionesBase.plugins,
        legend: { ...opcionesBase.plugins.legend }
      }
    }
  });
}

// Gráfica de dona: distribución del día de hoy
const ctxDia = document.getElementById('chartDia');
if (ctxDia) {
  new Chart(ctxDia, {
    type: 'doughnut',
    data: {
      labels: ['Presentes', 'Ausentes', 'Retardos'],
      datasets: [{
        data: [210, 24, 14],
        backgroundColor: [
          'rgba(52,199,89,0.8)',
          'rgba(255,69,58,0.8)',
          'rgba(255,159,10,0.8)'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#8b90a4', font: { family: 'DM Sans' }, padding: 16 }
        }
      },
      cutout: '68%'
    }
  });
}


// ── 6. TABLA DE REPORTES ──────────────────────────────
// Datos de ejemplo (cuando conectes el backend, vendrán de la API)
const datosReportes = [
  { alumno: 'García López, Ana',       grupo: '2° A', materia: 'Matemáticas', hora: '08:02', estatus: 'Puntual' },
  { alumno: 'Martínez Ruiz, Carlos',   grupo: '2° A', materia: 'Matemáticas', hora: '08:14', estatus: 'Retardo' },
  { alumno: 'Hernández Díaz, Sofía',   grupo: '1° B', materia: 'Español',      hora: '—',     estatus: 'Falta'   },
  { alumno: 'López Torres, Miguel',    grupo: '3° A', materia: 'Ciencias',     hora: '09:01', estatus: 'Puntual' },
  { alumno: 'Ramírez Soto, Valeria',   grupo: '1° A', materia: 'Español',      hora: '09:22', estatus: 'Retardo' },
  { alumno: 'Flores Mendoza, Diego',   grupo: '3° A', materia: 'Ciencias',     hora: '—',     estatus: 'Falta'   },
  { alumno: 'Jiménez Vera, Paola',     grupo: '1° A', materia: 'Matemáticas', hora: '07:58', estatus: 'Puntual' },
  { alumno: 'Cruz Navarro, Roberto',   grupo: '2° A', materia: 'Historia',     hora: '10:05', estatus: 'Puntual' },
];

// Función para mostrar la tabla de reportes
function renderizarReportes(datos) {
  const tbody = document.getElementById('reportesBody');
  if (!tbody) return;

  tbody.innerHTML = ''; // Limpiar tabla

  datos.forEach(fila => {
    // Elegir el badge según el estatus
    let badgeClass = '';
    if (fila.estatus === 'Puntual') badgeClass = 'badge-puntual';
    if (fila.estatus === 'Retardo') badgeClass = 'badge-retardo';
    if (fila.estatus === 'Falta')   badgeClass = 'badge-falta';

    tbody.innerHTML += `
      <tr>
        <td>${fila.alumno}</td>
        <td>${fila.grupo}</td>
        <td>${fila.materia}</td>
        <td>${fila.hora}</td>
        <td><span class="${badgeClass}">${fila.estatus}</span></td>
      </tr>
    `;
  });
}

// Llamar la función al cargar
renderizarReportes(datosReportes);


// ── 7. TABLA DE HORARIOS ──────────────────────────────
const datosHorarios = [
  { grupo: '1° A', materia: 'Matemáticas', docente: 'Lic. Ramírez',  dias: 'Lun, Mié, Vie', inicio: '07:00', fin: '08:30' },
  { grupo: '1° A', materia: 'Español',      docente: 'Mtra. López',   dias: 'Mar, Jue',       inicio: '08:30', fin: '10:00' },
  { grupo: '2° A', materia: 'Ciencias',     docente: 'Dr. Hernández', dias: 'Lun, Mié',       inicio: '09:00', fin: '10:30' },
  { grupo: '3° A', materia: 'Historia',     docente: 'Mtra. Torres',  dias: 'Mar, Vie',        inicio: '10:00', fin: '11:30' },
  { grupo: '1° B', materia: 'Matemáticas', docente: 'Lic. Ramírez',  dias: 'Lun, Jue',       inicio: '07:00', fin: '08:30' },
];

function renderizarHorarios() {
  const tbody = document.getElementById('horariosBody');
  if (!tbody) return;

  tbody.innerHTML = '';
  datosHorarios.forEach(fila => {
    tbody.innerHTML += `
      <tr>
        <td>${fila.grupo}</td>
        <td>${fila.materia}</td>
        <td>${fila.docente}</td>
        <td>${fila.dias}</td>
        <td>${fila.inicio}</td>
        <td>${fila.fin}</td>
        <td>
          <button class="btn-secondary" style="padding:5px 12px;font-size:12px;">Editar</button>
        </td>
      </tr>
    `;
  });
}
renderizarHorarios();


// ── 8. MODAL DE NUEVO HORARIO ─────────────────────────
const btnNuevoHorario = document.getElementById('btnNuevoHorario');
const modalHorario    = document.getElementById('modalHorario');
const btnCerrarModal  = document.getElementById('btnCerrarModal');
const btnCancelar     = document.getElementById('btnCancelar');

// Abrir modal
if (btnNuevoHorario) {
  btnNuevoHorario.addEventListener('click', () => {
    modalHorario.classList.remove('hidden');
  });
}

// Cerrar modal con la X o el botón Cancelar
function cerrarModal() {
  modalHorario.classList.add('hidden');
}
if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);
if (btnCancelar)    btnCancelar.addEventListener('click', cerrarModal);

// Cerrar modal al hacer clic fuera de él
if (modalHorario) {
  modalHorario.addEventListener('click', (e) => {
    if (e.target === modalHorario) cerrarModal();
  });
}


// ── 9. HORARIO ESCOLAR SEMANAL ────────────────────────
// Datos por grupo: cada entrada es [hora, materia, docente] para cada día
// null = sin clase en ese bloque
const horariosPorGrupo = {
  '1A': {
    horas: ['07:00–08:30', '08:30–10:00', '10:00–10:20', '10:20–11:50', '11:50–13:20'],
    clases: [
      // [Lunes, Martes, Miércoles, Jueves, Viernes]
      ['Matemáticas|Lic. Ramírez', 'Español|Mtra. López',  'Matemáticas|Lic. Ramírez', 'Español|Mtra. López',  'Matemáticas|Lic. Ramírez'],
      ['Español|Mtra. López',      'Ciencias|Dr. Mora',    'Español|Mtra. López',      'Ciencias|Dr. Mora',    'Ed. Física|Prof. Soto'],
      ['☕ Receso',                 '☕ Receso',              '☕ Receso',                 '☕ Receso',              '☕ Receso'],
      ['Historia|Mtra. Torres',    'Matemáticas|Lic. Ramírez', 'Historia|Mtra. Torres', 'Matemáticas|Lic. Ramírez', 'Ciencias|Dr. Mora'],
      ['Ed. Física|Prof. Soto',    'Historia|Mtra. Torres', 'Tecnología|Ing. Cruz',    'Ed. Física|Prof. Soto', 'Historia|Mtra. Torres'],
    ]
  },
  '1B': {
    horas: ['07:00–08:30', '08:30–10:00', '10:00–10:20', '10:20–11:50', '11:50–13:20'],
    clases: [
      ['Matemáticas|Lic. Ramírez', 'Historia|Mtra. Torres', 'Matemáticas|Lic. Ramírez', 'Ciencias|Dr. Mora',    'Español|Mtra. López'],
      ['Ciencias|Dr. Mora',        'Español|Mtra. López',   'Historia|Mtra. Torres',    'Español|Mtra. López',  'Matemáticas|Lic. Ramírez'],
      ['☕ Receso',                  '☕ Receso',              '☕ Receso',                 '☕ Receso',              '☕ Receso'],
      ['Español|Mtra. López',      'Matemáticas|Lic. Ramírez', 'Ciencias|Dr. Mora',    'Historia|Mtra. Torres', 'Ciencias|Dr. Mora'],
      ['Ed. Física|Prof. Soto',    'Tecnología|Ing. Cruz',  'Ed. Física|Prof. Soto',   'Matemáticas|Lic. Ramírez', 'Historia|Mtra. Torres'],
    ]
  },
  '2A': {
    horas: ['07:00–08:30', '08:30–10:00', '10:00–10:20', '10:20–11:50', '11:50–13:20'],
    clases: [
      ['Ciencias|Dr. Hernández',   'Matemáticas|Mtro. Vega', 'Ciencias|Dr. Hernández',  'Español|Lic. Reyes',   'Matemáticas|Mtro. Vega'],
      ['Español|Lic. Reyes',       'Historia|Prof. Sánchez', 'Matemáticas|Mtro. Vega',  'Ciencias|Dr. Hernández','Historia|Prof. Sánchez'],
      ['☕ Receso',                  '☕ Receso',               '☕ Receso',                '☕ Receso',              '☕ Receso'],
      ['Historia|Prof. Sánchez',   'Ciencias|Dr. Hernández', 'Español|Lic. Reyes',      'Historia|Prof. Sánchez','Español|Lic. Reyes'],
      ['Tecnología|Ing. Cruz',     'Ed. Física|Prof. Soto',  'Historia|Prof. Sánchez',  'Tecnología|Ing. Cruz',  'Ciencias|Dr. Hernández'],
    ]
  },
  '3A': {
    horas: ['07:00–08:30', '08:30–10:00', '10:00–10:20', '10:20–11:50', '11:50–13:20'],
    clases: [
      ['Historia|Mtra. Torres',    'Ciencias|Dra. Medina',   'Historia|Mtra. Torres',   'Matemáticas|Lic. Fuentes','Español|Mtra. Gil'],
      ['Matemáticas|Lic. Fuentes', 'Español|Mtra. Gil',      'Ciencias|Dra. Medina',    'Historia|Mtra. Torres',   'Ciencias|Dra. Medina'],
      ['☕ Receso',                  '☕ Receso',               '☕ Receso',                '☕ Receso',                '☕ Receso'],
      ['Español|Mtra. Gil',        'Historia|Mtra. Torres',  'Matemáticas|Lic. Fuentes','Ciencias|Dra. Medina',    'Historia|Mtra. Torres'],
      ['Tecnología|Ing. Cruz',     'Matemáticas|Lic. Fuentes','Español|Mtra. Gil',      'Ed. Física|Prof. Soto',   'Matemáticas|Lic. Fuentes'],
    ]
  }
};

// Función que dibuja la tabla del horario escolar
function renderizarHorarioEscolar(grupoKey) {
  const tbody = document.getElementById('scheduleBody');
  if (!tbody) return;

  const datos = horariosPorGrupo[grupoKey];
  if (!datos) return;

  tbody.innerHTML = '';

  datos.horas.forEach((hora, i) => {
    let fila = `<tr><td>${hora}</td>`;

    datos.clases[i].forEach(celda => {
      if (celda.includes('Receso')) {
        // Fila de receso especial
        fila += `<td style="color:var(--text-muted);font-size:12px;">${celda}</td>`;
      } else {
        // Separar "Materia|Docente"
        const partes   = celda.split('|');
        const materia  = partes[0] || '';
        const docente  = partes[1] || '';
        fila += `
          <td>
            <span class="cell-class">
              ${materia}
              <small>${docente}</small>
            </span>
          </td>
        `;
      }
    });

    fila += '</tr>';
    tbody.innerHTML += fila;
  });
}

// Renderizar el horario del grupo seleccionado por defecto
renderizarHorarioEscolar('1A');

// Cambiar horario cuando el usuario cambia el selector de grupo
const grupoSelector = document.getElementById('grupoSelector');
if (grupoSelector) {
  grupoSelector.addEventListener('change', () => {
    renderizarHorarioEscolar(grupoSelector.value);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const graficaBtn = document.getElementById("graficaBtn");

  graficaBtn.addEventListener("click", (event) => {
    event.preventDefault();

    // Alternar clase para cambiar el fondo a imagen
    document.body.classList.toggle("fondo-imagen");
  });
});

