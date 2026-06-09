// Gestor de notas completo - almacenamiento en localStorage
const notesListEl = document.getElementById('notesList');
const titleEl = document.getElementById('title');
const contentEl = document.getElementById('content');
const addNoteBtn = document.getElementById('addNoteBtn');
const pinnedEl = document.getElementById('pinned');
const tagsEl = document.getElementById('tags');
const searchEl = document.getElementById('search');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const previewModal = document.getElementById('previewModal');
const previewContent = document.getElementById('previewContent');
const closePreview = document.getElementById('closePreview');

const STORAGE_KEY = 'notes_app_v1';
let notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let editId = null;

function saveNotes(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  renderNotes();
}

function uid(){return Date.now()+Math.floor(Math.random()*999)}

function createNote(title, content, pinned=false, tags=[]) {
  const n = {id: uid(), title, content, pinned, tags, created: new Date().toISOString(), updated: new Date().toISOString()};
  notes.unshift(n);
  saveNotes();
}

function deleteNote(id){
  if(!confirm('¿Eliminar nota?')) return;
  notes = notes.filter(n=>n.id!==id);
  saveNotes();
}

function startEdit(id){
  const n = notes.find(x=>x.id===id); if(!n) return;
  editId = id; titleEl.value = n.title; contentEl.value = n.content; pinnedEl.checked = n.pinned; tagsEl.value = n.tags.join(',');
  addNoteBtn.textContent = 'Guardar cambios';
}

function applyEdit(){
  if(!editId) return;
  const n = notes.find(x=>x.id===editId); if(!n) return;
  n.title = titleEl.value.trim(); n.content = contentEl.value.trim(); n.pinned = pinnedEl.checked; n.tags = tagsEl.value.split(',').map(s=>s.trim()).filter(Boolean); n.updated = new Date().toISOString();
  editId = null; addNoteBtn.textContent = 'Guardar nota'; saveNotes();
}

function exportNotes(){
  const blob = new Blob([JSON.stringify(notes, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'notes_export.json'; a.click(); URL.revokeObjectURL(url);
}

function importNotes(){
  const input = document.createElement('input'); input.type='file'; input.accept='.json';
  input.onchange = ()=>{
    const f = input.files[0]; if(!f) return; const reader = new FileReader(); reader.onload = ()=>{
      try{ const imported = JSON.parse(reader.result); if(!Array.isArray(imported)) throw new Error('Formato inválido'); notes = imported.concat(notes); saveNotes(); alert('Importado con éxito'); }catch(e){alert('Error importando: '+e.message)}
    }; reader.readAsText(f);
  };
  input.click();
}

function renderNotes(){
  const q = searchEl.value.trim().toLowerCase();
  let list = notes.slice();
  if(q) list = list.filter(n=> (n.title||'').toLowerCase().includes(q) || (n.content||'').toLowerCase().includes(q) || (n.tags||[]).join(',').toLowerCase().includes(q));
  // Orden: pinned primero, luego por updated
  list.sort((a,b)=> (b.pinned - a.pinned) || (new Date(b.updated) - new Date(a.updated)));
  notesListEl.innerHTML = '';
  if(list.length===0){ notesListEl.innerHTML = '<div class="small">No hay notas.</div>'; return; }
  list.forEach(n=>{
    const el = document.createElement('article'); el.className='note';
    el.innerHTML = `<div class="meta"><div><div class="title">${escapeHtml(n.title||'(sin título)')}</div><div class="tags">${(n.tags||[]).map(t=>'<span>#'+escapeHtml(t)+'</span>').join(' ')}</div></div><div class="small">${n.pinned? '📌':''} ${new Date(n.updated).toLocaleString()}</div></div><div class="body">${escapeHtml(n.content)}</div><div class="note-actions"><button class="muted edit" data-id="${n.id}">Editar</button><button class="muted delete" data-id="${n.id}">Borrar</button><button class="muted preview" data-id="${n.id}">Ver</button></div>`;
    notesListEl.appendChild(el);
    el.querySelector('.delete').addEventListener('click', ()=> deleteNote(n.id));
    el.querySelector('.edit').addEventListener('click', ()=> startEdit(n.id));
    el.querySelector('.preview').addEventListener('click', ()=> showPreview(n.id));
  });
}

function showPreview(id){
  const n = notes.find(x=>x.id===id); if(!n) return; previewContent.innerHTML = `<h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.content).replace(/\n/g,'<br>')}</p>`; previewModal.classList.remove('hidden');
}

closePreview.addEventListener('click', ()=> previewModal.classList.add('hidden'));

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m];}); }

addNoteBtn.addEventListener('click', ()=>{
  const title = titleEl.value.trim(); const content = contentEl.value.trim(); const tags = tagsEl.value.split(',').map(s=>s.trim()).filter(Boolean);
  const pinned = pinnedEl.checked;
  if(editId){ applyEdit(); return; }
  if(!title && !content){ alert('Añade título o contenido'); return; }
  createNote(title, content, pinned, tags);
  titleEl.value=''; contentEl.value=''; tagsEl.value=''; pinnedEl.checked=false; titleEl.focus();
});

searchEl.addEventListener('input', renderNotes);
exportBtn.addEventListener('click', exportNotes);
importBtn.addEventListener('click', importNotes);
clearAllBtn.addEventListener('click', ()=>{ if(confirm('¿Borrar todas las notas?')){ notes = []; saveNotes(); } });

renderNotes();
