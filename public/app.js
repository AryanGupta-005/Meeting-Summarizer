const form = document.querySelector('#upload-form');
const audio = form.elements.audio;
const status = document.querySelector('#status');
const meetingsEl = document.querySelector('#meetings');
const template = document.querySelector('#meeting-template');
const fileName = document.querySelector('#file-name');
const dropzone = document.querySelector('#dropzone');

audio.addEventListener('change', () => { fileName.textContent = audio.files[0]?.name || ''; });
['dragenter', 'dragover'].forEach(event => dropzone.addEventListener(event, e => { e.preventDefault(); dropzone.classList.add('dragging'); }));
['dragleave', 'drop'].forEach(event => dropzone.addEventListener(event, e => { e.preventDefault(); dropzone.classList.remove('dragging'); }));
dropzone.addEventListener('drop', e => { audio.files = e.dataTransfer.files; audio.dispatchEvent(new Event('change')); });

function list(items, empty) { return items?.length ? items.map(item => `<li>${escape(item)}</li>`).join('') : `<li class="muted">${empty}</li>`; }
function escape(value = '') { const node = document.createElement('span'); node.textContent = value; return node.innerHTML; }
function render(meeting, prepend = false) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector('.meeting');
  card.querySelector('.date').textContent = new Date(meeting.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  card.querySelector('.meeting-title').textContent = meeting.title;
  card.querySelector('.summary').textContent = meeting.summary;
  card.querySelector('.decisions').innerHTML = list(meeting.decisions, 'No explicit decisions recorded.');
  card.querySelector('.risks').innerHTML = list(meeting.risks, 'No risks or follow-ups identified.');
  card.querySelector('.transcript').textContent = meeting.transcript;
  const actions = card.querySelector('.actions');
  actions.innerHTML = meeting.actionItems?.length ? meeting.actionItems.map(item => `<div class="action"><strong>${escape(item.task)}</strong><span>${escape(item.owner)} · ${escape(item.dueDate)}</span></div>`).join('') : '<p class="muted">No action items identified.</p>';
  card.querySelector('.toggle').addEventListener('click', event => { const body = card.querySelector('.meeting-body'); const hidden = body.toggleAttribute('hidden'); event.currentTarget.textContent = hidden ? 'Show details' : 'Hide details'; event.currentTarget.setAttribute('aria-expanded', String(!hidden)); });
  if (prepend) meetingsEl.prepend(fragment); else meetingsEl.append(fragment);
}
async function load() {
  try { const response = await fetch('/api/meetings'); const meetings = await response.json(); if (meetings.length) { meetingsEl.innerHTML = ''; meetings.forEach(meeting => render(meeting)); } } catch { status.textContent = 'Could not load previous meetings.'; }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.querySelector('#submit');
  button.disabled = true; button.textContent = 'Working on your meeting…'; status.textContent = 'Transcribing audio and extracting decisions. This can take a minute.';
  try {
    const response = await fetch('/api/meetings', { method: 'POST', body: new FormData(form) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    meetingsEl.querySelector('.empty')?.remove(); render(data, true); form.reset(); fileName.textContent = ''; status.textContent = 'Meeting processed successfully.';
  } catch (error) { status.textContent = error.message || 'Something went wrong. Please try again.'; }
  finally { button.disabled = false; button.innerHTML = 'Transcribe & summarize <span>→</span>'; }
});
load();
