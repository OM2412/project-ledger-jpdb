import { controls, validateId, validate, durationDays, normalize } from './domain.js?v=0.1.1';
import { createClient, createDemoClient } from './api.js?v=0.4.0';

const $ = id => document.getElementById(id);
const inputIds = ['project-id','project-name','assigned-to','assignment-date','deadline'];
const inputs = inputIds.map($);
const details = inputs.slice(1);
const params = new URLSearchParams(window.location.search);
const startInDemo = params.get('mode') === 'demo';
const demoDraft = {
  'Project-Name': 'Campus workshop',
  'Assigned-To': 'Demo team',
  'Assignment-Date': '2026-12-10',
  'Deadline': '2026-12-20'
};
let mode = 'idle', busy = false, liveToken = '', demo = startInDemo;
let activeId = '', lastSnapshot = '', operation = 0;
let pendingWrite = null;
let nextSampleId = 1;
const demoClient = createDemoClient();
function data() { return Object.fromEntries(inputs.map(el => [el.name,el.value])); }
function client() { return demo ? demoClient : createClient({token:liveToken}); }
function notify(message,kind='info') {
  $('status').textContent = message;
  $('status').className = `status ${kind === 'error' ? 'error-status' : kind}`;
}
function clearErrors() {
  for (const el of inputs) { el.removeAttribute('aria-invalid'); const label=$(el.id+'-error'); label.hidden=true; label.textContent=''; }
}
function render() {
  const enabled = controls(mode,busy);
  inputs[0].disabled = !enabled.id;
  $('lookup').disabled = !enabled.id || !inputs[0].value.trim();
  $('sample-actions').hidden = !demo || mode !== 'idle';
  $('sample-load').disabled = busy;
  $('sample-create').disabled = busy;
  details.forEach(el => el.disabled = !enabled.details);
  $('save').disabled = !enabled.save || pendingWrite !== null;
  $('update').disabled = !enabled.update || pendingWrite !== null;
  $('reset-form').disabled = !enabled.reset;
  $('recheck-write').hidden = pendingWrite === null;
  $('recheck-write').disabled = busy;
  $('recheck-write').textContent = busy ? 'Checking stored record…' : 'Check stored record';
  $('project-form').setAttribute('aria-busy', String(busy));
  $('mode-toggle').disabled=busy; $('settings-open').disabled=busy;
  const displayMode = busy || pendingWrite ? 'busy' : mode;
  $('state-badge').textContent = busy ? 'Working…' : pendingWrite ? 'Check required' : ({idle:'Lookup',create:'New project',edit:'Existing project'})[mode];
  $('state-badge').dataset.mode = displayMode;
  $('lookup').textContent = busy && mode === 'idle' ? 'Looking up…' : 'Look up';
  $('save').textContent = busy && !pendingWrite && mode === 'create' ? 'Saving…' : 'Save project';
  $('update').textContent = busy && !pendingWrite && mode === 'edit' ? 'Updating…' : 'Update project';
  $('update').className = mode === 'edit' ? 'primary' : 'secondary';
  $('form-heading').textContent = ({idle:'Find a project',create:'Create a project',edit:'Edit project'})[mode];
  $('connection-badge').textContent = demo ? 'Local demo · no API' : liveToken ? 'Live · token configured' : 'Live · setup needed';
  $('mode-toggle').textContent = demo ? 'Return to live mode' : 'Try local demo';
  $('demo-notice').hidden = !demo;
  $('mode-label').textContent = demo ? 'Local demo (in memory)' : 'Live JsonPowerDB';
  $('storage-note').textContent = demo ? 'Demo records exist only in this tab. No database calls.' : 'Connection token stays in memory for this page session.';
}
function reset(message='Enter a project ID and choose Look up.',kind='info', focus=true) {
  operation++; busy=false; mode='idle'; activeId=''; lastSnapshot='';
  pendingWrite = null;
  $('project-form').reset(); clearErrors(); $('duration').textContent='The deadline must be on or after the assignment date.';
  $('deadline').removeAttribute('min');
  render(); notify(message,kind);
  if (focus) inputs[0].focus();
}
function showErrors(errors) {
  let first;
  for (const el of inputs) if (errors[el.name]) {
    el.setAttribute('aria-invalid','true'); $(el.id+'-error').textContent=errors[el.name]; $(el.id+'-error').hidden=false;
    first ??= el;
  }
  first?.focus();
}
async function lookup(focus = true) {
  if (busy || mode !== 'idle') return;
  clearErrors(); const id=inputs[0].value.trim(); inputs[0].value=id;
  if (!id) {
    showErrors({'Project-ID':'Enter a project ID.'});
    return;
  }
  const error=validateId(id);
  if (error) {showErrors({'Project-ID':error}); notify('Check the project ID format.','error');return;}
  if (!demo && !liveToken) { notify('Add your development token in Connection settings, or try the labelled local demo.','error'); return; }
  const ticket=++operation; busy=true; render(); notify(`Looking up ${id}…`);
  try {
    const found=await client().find(id);
    if (ticket !== operation) return;
    activeId=id;
    if (found) {
      for (const el of inputs) el.value=String(found.record[el.name] ?? '');
      mode='edit'; lastSnapshot=JSON.stringify(normalize(data()));
      notify(`Found ${id}. Update its details, or reset to look up another ID.`);
    } else {
      mode='create'; notify(`${id} is available. Fill every field, then save.`);
    }
  } catch (error) { if (ticket===operation) {mode='idle';notify(error.message,'error');} }
  finally { if (ticket===operation) {busy=false;render();updateDuration();if(mode!=='idle' && focus) details[0].focus();else if(focus) inputs[0].focus();} }
}
function updateDuration() {
  const assignmentDate = $('assignment-date').value;
  $('deadline').min = assignmentDate;
  const days=durationDays(data());
  $('duration').textContent=days===null ? 'The deadline must be on or after the assignment date.' : days===0 ? 'Same-day assignment and deadline.' : `${days} calendar day${days===1?'':'s'} between assignment and deadline.`;
}
async function write(expectedMode) {
  if (busy || pendingWrite || mode!==expectedMode) return;
  clearErrors(); const checked=validate(data());
  if (!checked.valid) {showErrors(checked.errors);notify('Please correct the highlighted fields.','error');return;}
  if (checked.data['Project-ID']!==activeId) {notify('Project ID changed unexpectedly. Reset and look it up again.','error');return;}
  const snapshot = JSON.stringify(checked.data);
  if (mode === 'edit' && snapshot === lastSnapshot) {
    reset('No project details changed. Ready for the next project.');
    return;
  }
  busy=true;render();notify(expectedMode==='create'?'Saving project…':'Updating project…');
  try {
    if(expectedMode==='create') await client().insert(checked.data);
    else await client().update(checked.data);
    reset(`${checked.data['Project-ID']} ${expectedMode==='create'?'saved':'updated'}${demo?' in local demo':''}. Ready for the next project.`,'success');
  } catch (error) {
    busy = false;
    if (error.outcomeUnknown) pendingWrite = snapshot;
    render();
    if (pendingWrite) {
      notify(`${error.message} Check the stored record before retrying. Your draft is still here.`, 'error');
      $('recheck-write').focus();
    } else {
      notify(error.message, 'error');
      $(expectedMode === 'create' ? 'save' : 'update').focus();
    }
  }
}
async function recheckWrite() {
  if (busy || !pendingWrite) return;
  busy = true;
  render();
  notify(`Checking the stored record for ${activeId}…`);
  let focusTarget = $('recheck-write');
  try {
    const found = await client().find(activeId);
    const stored = found ? JSON.stringify(normalize(found.record)) : null;
    if (stored === pendingWrite && JSON.stringify(normalize(data())) === pendingWrite) {
      reset(`Confirmed ${activeId} in JsonPowerDB. Ready for the next project.`, 'success');
      return;
    }
    if (stored === pendingWrite) {
      mode = 'edit';
      lastSnapshot = stored;
      pendingWrite = null;
      notify('Confirmed the previous write. Review your newer edits before updating.', 'success');
      focusTarget = $('update');
    } else if ((mode === 'create' && stored === null) || (mode === 'edit' && stored === lastSnapshot)) {
      pendingWrite = null;
      notify('The earlier write is not reflected in the stored record. Your draft is ready to retry.');
      focusTarget = $(mode === 'create' ? 'save' : 'update');
    } else {
      notify('The stored record changed or is unavailable. Copy any draft details you need, then reset and look up the ID again.', 'error');
    }
  } catch (error) {
    notify(`${error.message} The draft is still here. Check again when the connection is available.`, 'error');
  }
  busy = false;
  render();
  focusTarget.focus();
}
async function createSample(focus = true) {
  if (!demo || busy || mode !== 'idle') return;
  let id;
  do {
    id = `DEMO-NEW-${nextSampleId++}`;
  } while (await demoClient.find(id));
  if (!demo || busy || mode !== 'idle') return;
  inputs[0].value = id;
  await lookup(focus);
  if (mode !== 'create' || activeId !== id) return;
  details.forEach(input => { input.value = demoDraft[input.name]; });
  updateDuration();
  notify('A sample draft is ready. Edit any details or choose Save project.');
}
inputs[0].addEventListener('input', () => {
  $('lookup').disabled = !inputs[0].value.trim();
  inputs[0].removeAttribute('aria-invalid');
  $('project-id-error').hidden = true;
});
inputs[0].addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();lookup();}});
$('lookup').addEventListener('click',()=>lookup());
$('sample-load').addEventListener('click',()=>{
  inputs[0].value='DEMO-101';
  lookup();
});
$('sample-create').addEventListener('click', () => createSample());
$('recheck-write').addEventListener('click', recheckWrite);
$('project-form').addEventListener('submit', event => {
  event.preventDefault();
  if (mode === 'idle') lookup();
  else write(mode);
});
$('save').addEventListener('click',()=>write('create'));
$('update').addEventListener('click',()=>write('edit'));
$('reset-form').addEventListener('click',()=>reset());
details.forEach(el=>el.addEventListener('input',()=>{el.removeAttribute('aria-invalid'); $(el.id+'-error').hidden=true;updateDuration();}));
details.forEach(el => el.addEventListener('keydown', event => {
  if (event.key === 'Enter' && el.type !== 'date') {
    event.preventDefault();
    $('project-form').requestSubmit();
  }
}));
$('mode-toggle').addEventListener('click',()=>{
  if(mode!=='idle' && !confirm('Switching mode clears the current form. Continue?'))return;
  demo=!demo;reset(demo?'Local demo only. Look up DEMO-101, or enter a new ID.':'Live mode. Configure a token before looking up a project.');
});
$('settings-open').addEventListener('click',()=>{$('token').value='';$('settings').showModal();});
$('settings-close').addEventListener('click',()=>$('settings').close());
$('settings').addEventListener('close',()=>{$('token').value='';});
$('connection-form').addEventListener('submit',event=>{
  event.preventDefault();const token=$('token').value.trim();if(!token)return;
  if(mode!=='idle' && !confirm('Changing the connection clears the current form. Continue?'))return;
  liveToken=token;demo=false;$('token').value='';$('settings').close();
  reset('Token configured (not yet verified). Enter a project ID to test the connection.');
});
$('disconnect').addEventListener('click',()=>{liveToken='';$('settings').close();demo=false;reset('Token forgotten. No credentials are stored in this app.');});
reset(undefined, 'info', !startInDemo);
if (startInDemo && params.get('sample') === 'new') {
  createSample(false);
} else if (startInDemo) {
  inputs[0].value = 'DEMO-101';
  lookup(false);
}
