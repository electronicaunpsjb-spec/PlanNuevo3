const $ = (s) => document.querySelector(s);
const curriculum = $('#curriculum');
const modal = $('#modal');
const modalContent = $('#modalContent');
const search = $('#search');
const yearFilter = $('#yearFilter');

[1,2,3,4,5].forEach(y => yearFilter.insertAdjacentHTML('beforeend', `<option value="${y}">${y}º año</option>`));

function normalize(text){ return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

function courseMatches(c){
  const q = normalize(search.value.trim());
  const yearOk = yearFilter.value === 'all' || String(c.year) === yearFilter.value;
  const text = normalize(c.name + ' ' + (c.contents || []).join(' '));
  return yearOk && (!q || text.includes(q));
}

function labelForTerm(term){
  if(String(term).startsWith('1')) return '1º cuatrimestre';
  if(term === '2') return '2º cuatrimestre';
  if(term === '-') return 'Requisito de egreso';
  return term || '—';
}

function kpi(label, value){
  return `<div class="kpi"><span>${label}</span><strong>${value ?? '—'}</strong></div>`;
}

function openCourse(c){
  modalContent.innerHTML = `
    <div class="modal-title">
      <p class="eyebrow">${c.year ? c.year + 'º año · ' + labelForTerm(c.term) : 'Trayecto optativo'}</p>
      <h2>${c.name}</h2>
    </div>
    <div class="modal-kpis">
      ${kpi('Año', c.year ? c.year + 'º' : '—')}
      ${kpi('Cuatrimestre', labelForTerm(c.term))}
      ${kpi('Horas semanales', c.weekly ?? '—')}
      ${kpi('Horas totales', c.hours)}
    </div>
    ${c.note ? `<p class="note">${c.note}</p>` : ''}
    <h3>Contenidos mínimos</h3>
    <ul class="content-list">${(c.contents || []).map(x => `<li>${x}</li>`).join('')}</ul>`;
  modal.showModal();
}

function accentForYear(year){
  const colors = {1:'#1e73be', 2:'#0f93bd', 3:'#315fd0', 4:'#6438b7', 5:'#0c6657'};
  return colors[year] || '#1e73be';
}

function card(c){
  const btn = document.createElement('button');
  btn.className = 'course-card';
  btn.style.setProperty('--accent', accentForYear(c.year));
  btn.innerHTML = `
    <div class="course-icon" aria-hidden="true">${c.name.startsWith('Optativa') ? '★' : c.term === '-' ? '✓' : '✦'}</div>
    <div class="course-info">
      <b>${c.name}</b>
      <div class="meta">
        <span>${c.hours} h totales</span>
        ${c.weekly ? `<span>${c.weekly} h/sem</span>` : ''}
      </div>
    </div>
    <span class="chevron" aria-hidden="true">›</span>`;
  btn.addEventListener('click', () => openCourse(c));
  return btn;
}

function render(){
  curriculum.innerHTML = '';
  const filtered = COURSES.filter(courseMatches);

  [1,2,3,4,5].forEach(year => {
    const yearCourses = filtered.filter(c => c.year === year);
    if(!yearCourses.length) return;

    const box = document.createElement('article');
    box.className = 'year';
    const total = yearCourses.reduce((a,c) => a + (c.hours || 0), 0);
    box.innerHTML = `
      <div class="year-head">
        <div><span class="year-badge">${year}º</span><h3>${year} año</h3></div>
        <strong>${total} h</strong>
      </div>
      <div class="terms"></div>`;

    const terms = box.querySelector('.terms');
    [['1','Primer cuatrimestre'], ['2','Segundo cuatrimestre'], ['-','Requisitos de egreso']].forEach(([term,label]) => {
      const termCourses = yearCourses.filter(c => term === '1' ? String(c.term).startsWith('1') : c.term === term);
      if(!termCourses.length) return;
      const t = document.createElement('section');
      t.className = 'term';
      t.innerHTML = `<h4>${label}</h4><div class="course-list"></div>`;
      termCourses.forEach(c => t.querySelector('.course-list').appendChild(card(c)));
      terms.appendChild(t);
    });

    curriculum.appendChild(box);
  });

  if(!curriculum.children.length) curriculum.innerHTML = '<p class="empty">No se encontraron asignaturas con esa búsqueda.</p>';
}

[search, yearFilter].forEach(el => el.addEventListener('input', render));
$('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if(e.target === modal) modal.close(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && modal.open) modal.close(); });
render();
