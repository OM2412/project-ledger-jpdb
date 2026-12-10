import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('form elements cannot shadow native form methods',()=>{
  const ids=[...html.matchAll(/\b(?:id|name)="([^"]+)"/g)].map(x=>x[1]);
  for(const reserved of ['reset','submit','requestSubmit','checkValidity','reportValidity'])assert.ok(!ids.includes(reserved),reserved+' would shadow a form method');
});
test('all form labels and error descriptions reference unique existing elements',()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,target] of html.matchAll(/\bfor="([^"]+)"/g))assert.ok(ids.includes(target),target);
  for(const [,refs] of html.matchAll(/\baria-describedby="([^"]+)"/g))for(const target of refs.split(' '))assert.ok(ids.includes(target),target);
});
