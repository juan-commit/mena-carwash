const $ = id => document.getElementById(id);
const form = $('reservation');
const login = $('admin-login');
const packages = { exterior: 'Lavado y aspirado', interior: 'Interior profundo', brillo: 'Brillo exterior' };
const day = 86400000;
const key = 'mena-carwash-reservas-v1';
const session = 'mena-carwash-admin-demo-v1';
const dateInput = date => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const ago = days => dateInput(new Date(Date.now() - days * day));
const seeds = [
  { id: 'seed1', name: 'Lucía Demo', plate: 'DEMO030', phone: '00000003', package: 'interior', date: ago(42), time: '10:00', consent: true, state: 'completed' },
  { id: 'seed2', name: 'Nicolás Demo', plate: 'DEMO040', phone: '', package: 'exterior', date: ago(37), time: '09:00', consent: true, state: 'completed' },
  { id: 'seed3', name: 'Sofía Demo', plate: 'DEMO010', phone: '', package: 'exterior', date: ago(10), time: '11:00', consent: true, state: 'completed' },
  { id: 'seed4', name: 'Mario Demo', plate: 'DEMO060', phone: '', package: 'interior', date: ago(60), time: '14:00', consent: false, state: 'completed' },
];
const read = () => JSON.parse(localStorage.getItem(key) ?? JSON.stringify(seeds));
const write = records => localStorage.setItem(key, JSON.stringify(records));
const active = () => sessionStorage.getItem(session) === '1';
const plateKey = value => value.toUpperCase().replace(/[^A-Z0-9]/g, '');
const digits = value => value.replace(/\D/g, '');
const phoneKey = value => digits(value).replace(/^505(?=\d{8}$)/, '');
const when = record => new Date(record.date + 'T' + record.time).toLocaleString('es-NI', { dateStyle: 'medium', timeStyle: 'short' });
const stateNames = { pending: 'Por cotizar', quoted: 'Presupuesto registrado', confirmed: 'Confirmada', completed: 'Completada' };
const packageParam = new URLSearchParams(location.search).get('paquete');
const selectedPackage = Object.hasOwn(packages, packageParam) ? packageParam : '';
form.elements.package.value = selectedPackage;
form.elements.date.min = ago(0);

function item(title, detail) {
  const row = document.createElement('li');
  const heading = document.createElement('strong');
  heading.textContent = title;
  const description = document.createElement('p');
  description.textContent = detail;
  row.append(heading, description);
  return row;
}

function action(row, label, handler, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = primary ? 'button' : 'outline';
  button.textContent = label;
  button.addEventListener('click', handler);
  row.append(button);
}

function preview(record, returning) {
  const url = new URL('./demo.html', location.href);
  url.searchParams.set('paquete', record.package);
  url.hash = 'reserva';
  const liveLink = $('local-return');
  liveLink.href = url.href;
  liveLink.hidden = !returning;
  const messageUrl = url.protocol === 'file:' ? 'https://autolavado.example/demo.html' + url.search + url.hash : url.href;
  const greeting = 'Hola, ' + record.name + '. Te saludamos de ' + modernBusiness.name + '.';
  const appointment = packages[record.package] + ' para el ' + when(record) + '.';
  const budget = Number.isFinite(record.amount) ? ' Presupuesto de prueba: ' + money.format(record.amount) + '.' : '';
  const texts = {
    pending: 'Recibimos tu solicitud de ' + appointment + ' Te avisaremos cuando confirmemos el turno.',
    quoted: 'Preparamos tu presupuesto de ' + packages[record.package] + '.' + budget + ' Respondé para coordinar el turno.',
    confirmed: 'Te confirmamos tu reserva de ' + appointment + budget,
  };
  const message = returning
    ? greeting + ' ¿Querés volver a reservar ' + packages[record.package].toLowerCase() + '? Elegí tu próxima cita aquí: ' + messageUrl
    : greeting + ' ' + texts[record.state];
  const phone = phoneKey(record.phone);
  const recipient = /^0\d{7}$/.test(phone) ? '505' + phone : '';
  $('preview-title').textContent = returning ? 'Mensaje de retorno' : 'Mensaje de seguimiento';
  $('preview-recipient').textContent = recipient ? 'Número ficticio: +' + recipient : 'Destinatario sin número. WhatsApp permite elegir un contacto.';
  $('message').textContent = message;
  $('open-whatsapp').href = 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(message);
  $('preview').showModal();
}

const money = new Intl.NumberFormat('es-NI', { style: 'currency', currency: 'NIO' });
function itemAmount(amount) {
  const detail = document.createElement('p');
  detail.textContent = 'Presupuesto de prueba: ' + money.format(amount);
  return detail;
}

function budgetForm(id) {
  const budget = document.createElement('form');
  const label = document.createElement('label');
  label.textContent = 'Presupuesto ficticio en córdobas';
  const amount = document.createElement('input');
  Object.assign(amount, { type: 'number', min: '1', max: '999999', step: '0.01', required: true });
  label.append(amount);
  const save = document.createElement('button');
  save.className = 'button';
  save.textContent = 'Registrar presupuesto';
  budget.append(label, save);
  budget.addEventListener('submit', event => {
    event.preventDefault();
    transition(id, 'pending', 'quoted', amount.valueAsNumber);
  });
  return budget;
}

function transition(id, from, to, amount) {
  if (!active()) return;
  try {
    const records = read();
    const record = records.find(entry => entry.id === id);
    if (record?.state !== from) return render();
    if (to === 'confirmed' && records.some(entry => entry.id !== id && entry.state === 'confirmed' && entry.date === record.date && entry.time === record.time)) {
      $('agenda-status').textContent = 'Ya hay una cita confirmada para esa fecha y hora.';
      return;
    }
    if (to === 'quoted') {
      if (!Number.isFinite(amount) || amount <= 0 || amount > 999999) return;
      record.amount = amount;
    }
    record.state = to;
    if (to === 'completed') record.completedDate = ago(0);
    write(records);
    render();
    $('agenda-status').textContent = record.plate + ' · ' + stateNames[to] + '.';
  } catch {
    $('agenda-status').textContent = 'El navegador no pudo actualizar la agenda.';
  }
}

function lastVisits(records) {
  const latest = new Map();
  const sorted = records.filter(record => record.state === 'completed')
    .sort((a, b) => ((b.completedDate || b.date) + b.time).localeCompare((a.completedDate || a.date) + a.time));
  for (const record of sorted) {
    if (!latest.has(record.plate)) latest.set(record.plate, record);
  }
  return [...latest.values()];
}

function render() {
  const signedIn = active();
  login.hidden = signedIn;
  $('admin').hidden = !signedIn;
  $('follow-up').hidden = !signedIn;
  if (!signedIn) return;
  const records = read();
  const agenda = records.filter(record => !record.id.startsWith('seed')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $('appointments').replaceChildren(...agenda.map(record => {
    const row = item(packages[record.package] + ' · ' + stateNames[record.state], when(record) + ' · ' + (record.vehicle || 'Vehículo de prueba') + ' · ' + record.name + ' · ' + record.plate);
    if (Number.isFinite(record.amount)) row.append(itemAmount(record.amount));
    if (record.state === 'pending') row.append(budgetForm(record.id));
    if (record.state === 'quoted') action(row, 'Confirmar turno', () => transition(record.id, 'quoted', 'confirmed'), true);
    if (record.state === 'confirmed') action(row, 'Completar visita', () => transition(record.id, 'confirmed', 'completed'), true);
    if (record.state !== 'completed') action(row, 'Preparar WhatsApp', () => preview(record, false));
    return row;
  }));
  if (!agenda.length) $('appointments').append(item('Aún no hay solicitudes', 'Creá una solicitud desde el formulario.'));
  const candidates = lastVisits(records).filter(record => record.consent && (record.completedDate || record.date) <= ago(30) &&
    !records.some(other => other.plate === record.plate && other.state !== 'completed'));
  $('campaign').replaceChildren(...candidates.map(record => {
    const lastDate = record.completedDate || record.date;
    const days = Math.round((Date.parse(ago(0)) - Date.parse(lastDate)) / day);
    const row = item(record.name + ' · ' + record.plate, packages[record.package] + ' · Última visita hace ' + days + ' días');
    action(row, 'Preparar mensaje de retorno', () => preview(record, true));
    return row;
  }));
  if (!candidates.length) $('campaign').append(item('Sin clientes elegibles', 'No hay visitas que cumplan las condiciones de la campaña.'));
  if ($('search').elements.query.value.trim()) showHistory(records);
}

function showHistory(records) {
  const query = $('search').elements.query.value.trim();
  const normalizedPhone = /^[+\d ()-]+$/.test(query) ? phoneKey(query) : '';
  const matches = records.filter(record => record.state === 'completed' && (record.plate === plateKey(query) ||
    (normalizedPhone && phoneKey(record.phone) === normalizedPhone)));
  $('search-status').textContent = matches.length ? 'Visitas encontradas: ' + matches.length : 'No hay visitas completadas para esta búsqueda.';
  $('history-results').replaceChildren(...matches.reverse().map(record => item(packages[record.package],
    record.name + ' · ' + record.plate + ' · ' + (record.completedDate || record.date))));
}

$('fill-example').addEventListener('click', () => {
  const { elements } = form;
  elements.package.value ||= selectedPackage || 'exterior';
  elements.date.value = dateInput(new Date(Date.now() + day));
  elements.time.value = '10:00';
  elements.vehicle.value = 'SUV';
  elements.name.value = 'Ana Demo';
  elements.plate.value = 'DEMO123';
  elements.phone.value = '0000 0001';
  elements.consent.checked = true;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(form));
  entry.name = entry.name.trim();
  entry.plate = plateKey(entry.plate);
  entry.phone = phoneKey(entry.phone);
  const status = $('reservation-status');
  if (!entry.name || !entry.plate || !Object.hasOwn(packages, entry.package) ||
      new Date(entry.date + 'T' + entry.time) <= new Date()) {
    status.textContent = 'Revisá el nombre, la placa, el paquete y la fecha y hora futuras.';
    return;
  }
  if (entry.phone && !/^0\d{7}$/.test(entry.phone)) {
    status.textContent = 'Usá un número ficticio de ocho dígitos que empiece por 0.';
    return;
  }
  try {
    const records = read();
    if (records.some(record => record.state !== 'completed' && record.plate === entry.plate &&
        record.package === entry.package && record.date === entry.date && record.time === entry.time)) {
      status.textContent = 'Ya existe esa solicitud en la agenda.';
      return;
    }
    write([...records, { ...entry, id: crypto.randomUUID(), consent: Boolean(entry.consent), state: 'pending' }]);
    status.textContent = 'Solicitud de presupuesto en agenda para ' + entry.plate + '.';
    form.reset();
    form.elements.package.value = selectedPackage;
    render();
  } catch {
    status.textContent = 'El navegador no pudo guardar la solicitud.';
  }
});

$('fill-admin').addEventListener('click', () => {
  login.elements.user.value = 'admin';
  login.elements.password.value = 'mena-demo';
  $('login-status').textContent = '';
  login.elements.password.focus();
});

login.addEventListener('submit', event => {
  event.preventDefault();
  if (login.elements.user.value.trim() !== 'admin' || login.elements.password.value !== 'mena-demo') {
    $('login-status').textContent = 'Revisá el usuario y la contraseña de prueba.';
    login.elements.password.select();
    return;
  }
  login.reset();
  $('login-status').textContent = '';
  sessionStorage.setItem(session, '1');
  render();
  $('exit').focus();
});
$('exit').addEventListener('click', () => {
  sessionStorage.removeItem(session);
  $('search').reset();
  $('history-results').replaceChildren();
  $('search-status').textContent = '';
  $('agenda-status').textContent = '';
  render();
  login.elements.user.focus();
});
$('search').addEventListener('submit', event => {
  event.preventDefault();
  if (active()) showHistory(read());
});
window.addEventListener('storage', event => {
  if (event.key === key) render();
});
render();


