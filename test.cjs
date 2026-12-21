const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = readFileSync(join(__dirname,'index.html'),'utf8');
const script = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const api = vm.runInNewContext(script + '\nJsonDiff;');
const compare = (before, after) => JSON.parse(JSON.stringify(api.compare(api.parse(before),api.parse(after))));
test('ignores order of object keys', () => assert.deepEqual(compare('{"a":1,"b":2}','{"b":2,"a":1}').changes,[]));
test('reports nested values and array additions', () => assert.deepEqual(compare('{"items":[1]}','{"items":[2,3]}').changes,[
  {op:'replace',path:'/items/0',before:1,after:2},{op:'add',path:'/items/1',after:3}
]));
test('escapes JSON Pointer keys', () => assert.equal(compare('{"~a/b":0}','{"~a/b":1}').changes[0].path,'/~0a~1b'));
test('distinguishes missing from null', () => assert.deepEqual(compare('{"k":null}','{}').changes,[{op:'remove',path:'/k',before:null}]));
test('uses empty pointer at the root', () => assert.equal(compare('null','[]').changes[0].path,''));
test('handles a literal prototype key', () => {
  assert.equal(compare('{}','{"__proto__":{"p":2}}').changes[0].path,'/__proto__');
  assert.equal(({}).p,undefined);
});
test('rejects invalid or out-of-range input', () => {
  assert.throws(() => api.parse('{','Before'),/Before:/);
  assert.throws(() => api.parse('1e400'),/finite range/);
  assert.throws(() => api.parse('['.repeat(101)+'0'+']'.repeat(101)),/100 levels/);
});
test('caps large output and marks truncation', () => {
  const result=compare('[]',JSON.stringify(Array(1501).fill(1)));
  assert.equal(result.truncated,true);
  assert.equal(result.changes.length,1500);
});
test('example contains five changes', () => {
  const before = {app:'Order API', revision:2, flags:{beta:false,legacy:true}, retries:[100,300]};
  const after = {app:'Order API', revision:3, flags:{beta:true}, retries:[100,300,750], region:'eu-west'};
  assert.equal(compare(JSON.stringify(before),JSON.stringify(after)).changes.length,5);
});

test('rejects unusually long diff paths', () => {
  assert.throws(() => compare('{}',JSON.stringify({['k'.repeat(2049)]:1})),/2,048/);
});

