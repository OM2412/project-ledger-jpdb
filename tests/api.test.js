import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient, createDemoClient, isMissing, API_ORIGIN } from '../src/api.js';
const record={'Project-ID':'P1','Project-Name':'Tools','Assigned-To':'Om','Assignment-Date':'2026-12-10',Deadline:'2026-12-12'};
const ok=data=>({ok:true,status:200,json:async()=>({status:200,data})});
test('GET_BY_KEY command, fixed destination and correct database',async()=>{let captured;const c=createClient({token:'test-token',fetcher:async(url,options)=>{captured={url,options};return ok({rec_no:3,record});}});assert.equal((await c.find('P1')).recNo,3);assert.equal(captured.url,`${API_ORIGIN}/api/irl`);assert.deepEqual(JSON.parse(captured.options.body),{token:'test-token',dbName:'COLLEGE-DB',rel:'PROJECT-TABLE',cmd:'GET_BY_KEY',jsonStr:{'Project-ID':'P1'}});assert.equal(captured.options.credentials,'omit');assert.equal(captured.options.headers['Content-Type'],'text/plain;charset=UTF-8');});
test('find accepts string-encoded data and rejects mismatched IDs',async()=>{const c=createClient({token:'x',fetcher:async()=>ok(JSON.stringify({rec_no:2,record}))});assert.equal((await c.find('P1')).record['Project-ID'],'P1');await assert.rejects(c.find('OTHER'),/does not match/);});
test('conditional writes use SET type PUT and UPDATE, not blind upsert',async()=>{const calls=[];const c=createClient({token:'test',fetcher:async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body)});return ok({rec_no:[1]});}});await c.insert(record);await c.update(record);assert.equal(calls[0].url,`${API_ORIGIN}/api/iml/set`);assert.equal(calls[0].body.type,'PUT');assert.equal(calls[1].body.type,'UPDATE');assert.equal(calls[0].body.primaryKey,'Project-ID');assert.equal(calls[0].body.cmd,'SET');});
test('missing record is distinguished from arbitrary API failures',async()=>{assert.equal(isMissing({status:400,message:'No data found'}),true);assert.equal(isMissing({status:400,message:'Relation does not exist.'}),true);assert.equal(isMissing({status:400,message:'Invalid JSON syntax'}),false);assert.equal(isMissing({status:401,message:'No data found'}),false);const c=createClient({token:'x',fetcher:async()=>({ok:true,json:async()=>({status:400,message:'No data found'})})});assert.equal(await c.find('P1'),null);});
test('invalid token, malformed JSON and unknown status fail closed',async()=>{for(const result of [{status:401,message:'token-secret'},null,{status:400,message:'syntax'},{status:'200',data:{}}]){const c=createClient({token:'token-secret',fetcher:async()=>({ok:true,json:async()=>result})});await assert.rejects(c.find('P1'),error=>!error.message.includes('token-secret'));}const c=createClient({token:'x',fetcher:async()=>({ok:true,json:async()=>{throw new Error('bad json');}})});await assert.rejects(c.find('P1'),/valid JSON/);});
test('does not send a request without a token',async()=>{let called=false;const c=createClient({token:'',fetcher:async()=>{called=true;}});await assert.rejects(c.find('P1'),/connection token/);assert.equal(called,false);});
test('timeout aborts request and flags an uncertain outcome only for writes', async () => {
  const client = createClient({
    token: 'test',
    timeoutMs: 5,
    fetcher: async (url, {signal}) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error('aborted')), {once: true});
    })
  });
  await assert.rejects(client.insert(record), {outcomeUnknown: true, message: /result may be unknown/});
  await assert.rejects(client.find('P1'), {outcomeUnknown: false, message: /Lookup timed out/});
});
test('network errors and ambiguous responses require a write recheck', async () => {
  const disconnected = createClient({token: 'test', fetcher: async () => { throw new Error('token-secret'); }});
  await assert.rejects(disconnected.insert(record), {outcomeUnknown: true, message: 'Network request failed during the write.'});
  await assert.rejects(disconnected.find('P1'), {outcomeUnknown: false, message: /Lookup could not reach JsonPowerDB/});
  for (const response of [
    {ok: false, status: 500},
    {ok: true, json: async () => ({status: 500})},
    {ok: true, json: async () => ({})},
    {ok: true, json: async () => { throw new Error('invalid JSON'); }},
    ok('invalid JSON')
  ]) {
    const client = createClient({token: 'test', fetcher: async () => response});
    await assert.rejects(client.update(record), {outcomeUnknown: true});
    await assert.rejects(client.find('P1'), {outcomeUnknown: false});
  }
});
test('explicit authentication or validation rejections allow the user to correct and retry', async () => {
  for (const status of [400, 401, 403]) {
    const client = createClient({token: 'test', fetcher: async () => ({ok: true, json: async () => ({status})})});
    await assert.rejects(client.insert(record), {status, outcomeUnknown: false});
  }
});
test('demo is isolated and copy-safe; create, duplicate, update work',async()=>{const a=createDemoClient(),b=createDemoClient();await a.insert(record);assert.equal(await b.find('P1'),null);const found=await a.find('P1');found.record['Project-Name']='mutated externally';assert.equal((await a.find('P1')).record['Project-Name'],'Tools');await assert.rejects(a.insert(record),/already exists/);await a.update({...record,'Project-Name':'New name'});assert.equal((await a.find('P1')).record['Project-Name'],'New name');await assert.rejects(a.update({...record,'Project-ID':'MISSING'}),/no longer exists/);});
