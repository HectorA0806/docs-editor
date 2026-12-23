const $ = (id) => document.getElementById(id);
const quill = new Quill('#editor', { theme: 'snow',
  formats: ['header', 'bold', 'italic', 'underline', 'list', 'indent'],
  modules: { toolbar: [[{ header: [1, 2, 3, false] }], ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }]] } });
let current = null, timer = null, dirty = false, queue = Promise.resolve(), user = $('user').value;
const say = (text) => ($('status').textContent = text);

async function api(path, method = 'GET', body) {
  const res = await fetch('/api/docs' + path, { method, body: body && JSON.stringify(body),
    headers: { 'x-user': user, 'content-type': 'application/json' } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
const guard = (fn) => async (...a) => { try { await fn(...a); } catch (e) { say(e.message); } };

async function list() {
  const docs = await api('');
  $('list').replaceChildren();
  for (const [label, mine] of [['My documents', true], ['Shared with me', false]]) {
    const h = document.createElement('h3'); h.textContent = label; $('list').append(h);
    const group = docs.filter((d) => (d.owner === user) === mine);
    if (!group.length) $('list').append('Nothing here yet.');
    for (const d of group) {
      const b = document.createElement('button');
      b.textContent = mine ? d.title : `${d.title} (by ${d.owner})`;
      b.onclick = guard(() => open(d.id));
      $('list').append(b);
    }
  }
}
// Salva o que estiver pendente antes de trocar de documento ou usuário.
function save() {
  clearTimeout(timer);
  if (!dirty) return queue;
  dirty = false;
  const id = current, body = { title: $('title').value.trim() || 'Untitled', content: quill.getContents() };
  queue = queue.catch(() => {}).then(() => api('/' + id, 'PUT', body))
    .then(() => { say('Saved.'); return list(); })
    .catch((e) => { dirty = true; say('Not saved: ' + e.message); throw e; });
  return queue;
}
function changed() { dirty = true; say('Saving…'); clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 700); }
async function open(id) {
  await save();
  const d = await api('/' + id);
  current = id; $('doc').hidden = false; $('title').value = d.title;
  quill.setContents(d.content, 'silent'); quill.history.clear();
  const owner = d.owner === user;
  $('share').hidden = !owner;
  $('who').replaceChildren(...['ana', 'bruno', 'carla'].filter((u) => u !== d.owner).map((u) => new Option(u)));
  $('with').textContent = d.shares.length ? 'Has access: ' + d.shares.join(', ') : '';
  say(owner ? 'You are the owner.' : `Shared by ${d.owner}. You can edit.`);
}
async function create(body) { await save(); const { id } = await api('', 'POST', body); await open(id); await list(); }

quill.on('text-change', (_d, _o, source) => source === 'user' && changed());
$('title').oninput = changed;
$('new').onclick = guard(() => create({}));
$('give').onclick = guard(async () => { await save(); await api(`/${current}/share`, 'POST', { username: $('who').value }); await open(current); say('Shared.'); });
$('user').onchange = guard(async () => {
  try { await save(); } catch (e) { $('user').value = user; throw e; }
  user = $('user').value; current = null; $('doc').hidden = true;
  say('Create or open a document.'); await list();
});
$('file').onchange = guard(async () => {
  const f = $('file').files[0]; $('file').value = '';
  if (!f) return;
  const ext = f.name.split('.').pop().toLowerCase();
  if (!['txt', 'md', 'docx'].includes(ext)) throw new Error('Use .txt, .md or .docx.');
  if (f.size > 1e6) throw new Error('The file is larger than 1 MB.');
  let content;
  if (ext === 'txt') content = { ops: [{ insert: await f.text() }] };
  else {
    const html = ext === 'md' ? marked.parse(await f.text())
      : (await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() })).value;
    content = quill.clipboard.convert({ html });
  }
  await create({ title: f.name.slice(0, 120), content });
});
window.onbeforeunload = () => (dirty ? true : undefined);
list().catch((e) => say(e.message));
