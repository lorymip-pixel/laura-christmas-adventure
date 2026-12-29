const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../app.js'), 'utf8');
const sandbox = {
  document: { getElementById: () => ({ addEventListener(){}, append(){}, replaceChildren(){}, style:{}, classList:{}, focus(){}, removeAttribute(){}, set hidden(v){}, get hidden(){return true}, value:'25', options:[], textContent:'', disabled:false }), createElement: () => ({append(){},className:'',style:{}}), addEventListener(){} },
  window: { scrollTo(){}, addEventListener(){} },
  location: { pathname:'/laura-christmas-adventure/', search:'?test=1' },
  history: { replaceState(){} },
  URLSearchParams,
  crypto: require('node:crypto').webcrypto,
  Math, Uint32Array, RangeError, Error, Array, Number, String, Object,
  console
};
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox);
const api = sandbox.window.__ULTIMO_TESORO_TEST__;
assert.ok(api, 'test helpers are exposed only with explicit test flag');
assert.ok(source.includes('crypto.getRandomValues'), 'assignment must use the browser cryptographic random source');
assert.ok(!source.includes('Math.random'), 'assignment must never use Math.random');
assert.match(source, /crypto\\.getRandomValues/, 'assignment must use the browser cryptographic random source');
assert.doesNotMatch(source, /Math\\.random/, 'assignment must never use Math.random');
const expected = new Map([[5,1],[10,3],[15,4],[20,6],[25,7]]);
for (const [players, guards] of expected) {
  assert.equal(api.guardianCount(players), guards, `${players} players => ${guards} guardians`);
  for (let run=0;run<100;run++) {
    const result = api.createDistribution(Array.from({length:players},(_,i)=>`P${i+1}`));
    assert.equal(result.length, players);
    assert.equal(result.filter(p=>p.faction==='guardian').length, guards);
    assert.equal(result.filter(p=>p.faction==='explorer').length, players-guards);
    assert.equal(new Set(result.map(p=>p.id)).size, players, 'every participant receives exactly one assignment');
    assert.deepEqual(result.map(p=>p.id).sort((a,b)=>a-b), Array.from({length:players},(_,i)=>i), 'participant ids are complete and unique');
    assert.ok(result.every(p=>p.faction==='guardian'||p.faction==='explorer'));
  }
}
assert.throws(()=>api.guardianCount(1), RangeError);
console.log('PASS: distribution counts for 5/10/15/20/25 players; 500 randomized assignments; unique players; valid factions.');
