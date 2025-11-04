(function(){
  const out = document.getElementById('adm-output');
  const apiBaseEl = document.getElementById('adm-api-base');
  const API = window.SHIP24_API_BASE || 'http://localhost:4000';
  apiBaseEl.textContent = API;

  // Simple client-side auth
  const LOGIN_USER = 'ship24v@gmail.com';
  const LOGIN_PASS = 'alutahgh1@';
  const overlay = document.getElementById('admin-login');
  const loginBtn = document.getElementById('login-submit');
  const loginErr = document.getElementById('login-error');
  const logoutBtn = document.getElementById('btn-logout');

  function isAuthed(){ return sessionStorage.getItem('ship24_admin') === '1'; }
  function requireAuth(){ if(!isAuthed()){ overlay.style.display = 'flex'; throw new Error('Not authenticated'); } }
  function hideOverlay(){ overlay.style.display = 'none'; }

  function initAuth(){
    if(isAuthed()) hideOverlay();
    loginBtn.addEventListener('click', ()=>{
      const u = /** @type {HTMLInputElement} */(document.getElementById('login-user')).value.trim();
      const p = /** @type {HTMLInputElement} */(document.getElementById('login-pass')).value;
      if(u === LOGIN_USER && p === LOGIN_PASS){
        sessionStorage.setItem('ship24_admin', '1');
        hideOverlay();
        loginErr.textContent = '';
        log('Logged in.');
      } else {
        loginErr.textContent = 'Invalid credentials';
      }
    });
    logoutBtn.addEventListener('click', ()=>{
      sessionStorage.removeItem('ship24_admin');
      overlay.style.display = 'flex';
      log('Logged out.');
    });
  }
  initAuth();

  function log(obj){
    out.textContent = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
  }
  function err(e){
    log({ error: e.message || e.toString() });
  }
  async function post(path, body){
    const r = await fetch(`${API}${path}`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body)});
    if(!r.ok){ throw new Error(`${r.status} ${r.statusText}`); }
    return r.json();
  }
  async function patch(path, body){
    const r = await fetch(`${API}${path}`, { method:'PATCH', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body)});
    if(!r.ok){ throw new Error(`${r.status} ${r.statusText}`); }
    return r.json();
  }
  async function get(path){
    const r = await fetch(`${API}${path}`);
    if(r.status === 404) return null;
    if(!r.ok){ throw new Error(`${r.status} ${r.statusText}`); }
    return r.json();
  }
  async function del(path){
    const r = await fetch(`${API}${path}`, { method:'DELETE' });
    if(!r.ok){ throw new Error(`${r.status} ${r.statusText}`); }
    return r.json();
  }

  // Create
  document.getElementById('btn-create').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const trackingNumber = document.getElementById('adm-create-tn').value.trim();
      const origin = document.getElementById('adm-create-origin').value.trim();
      const destination = document.getElementById('adm-create-dest').value.trim();
      const service = document.getElementById('adm-create-service').value;
      if(!trackingNumber) return log('Provide tracking number');
      const res = await post('/api/track', { trackingNumber, origin, destination, service });
      log(res);
    }catch(e){ err(e); }
  });

  // Update
  document.getElementById('btn-update').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const id = document.getElementById('adm-update-tn').value.trim();
      const status = document.getElementById('adm-update-status').value.trim();
      const eta = document.getElementById('adm-update-eta').value.trim();
      if(!id) return log('Provide tracking number');
      const res = await patch(`/api/track/${encodeURIComponent(id)}`, { status: status || undefined, eta: eta || undefined });
      log(res);
    }catch(e){ err(e); }
  });

  // Add Event
  document.getElementById('btn-add-event').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const id = document.getElementById('adm-event-tn').value.trim();
      const text = document.getElementById('adm-event-text').value.trim();
      const code = document.getElementById('adm-event-code').value.trim();
      if(!id || !text) return log('Provide tracking number and event text');
      const res = await post(`/api/track/${encodeURIComponent(id)}/events`, { text, code: code || undefined });
      log(res);
    }catch(e){ err(e); }
  });

  // Get
  document.getElementById('btn-get').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const id = document.getElementById('adm-get-tn').value.trim();
      if(!id) return log('Provide tracking number');
      const res = await get(`/api/track/${encodeURIComponent(id)}`);
      log(res || 'Not found');
    }catch(e){ err(e); }
  });

  // List
  document.getElementById('btn-list').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const res = await get('/api/track');
      log(res);
    }catch(e){ err(e); }
  });

  // Delete
  document.getElementById('btn-delete').addEventListener('click', async ()=>{
    try{
      requireAuth();
      const id = document.getElementById('adm-get-tn').value.trim();
      if(!id) return log('Provide tracking number');
      const res = await del(`/api/track/${encodeURIComponent(id)}`);
      log(res);
    }catch(e){ err(e); }
  });
})();
