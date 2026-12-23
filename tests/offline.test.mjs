import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const scope='https://example.test/initiative-tracker/';
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url));
function worker() {
  const handlers={}, cache=new Map(),messages=[];
  const windows=[{id:'one',url:scope,postMessage:value=>messages.push(value)}];
  let activated=false;
  const self={
    build:{assets:['index.html','monsters.json','assets/app.js'],version:1},
    registration:{scope},clients:{matchAll:async()=>windows},
    addEventListener:(name,fn)=>handlers[name]=fn,
    skipWaiting:()=>{activated=true},
  };
  const caches={open:async()=>({
    addAll:requests=>requests.forEach(req=>cache.set(req.url,req)),
    match:key=>cache.get(key),keys:()=>Array.from(cache.values())
  })};
  runInNewContext(read('sw.js').toString(),{URL,Request,self,caches,importScripts:()=>{},fetch:()=>assert.fail('Próba pobrania z sieci')});
  async function emit(name,props={}) {
    let result;
    const take=value=>{result=value};
    handlers[name]({waitUntil:take,respondWith:take,source:windows[0],...props});
    return result;
  }
  return {emit,windows,messages,cache,activated:()=>activated};
}

test('Offline obsługuje adres graczy z fragmentem, aplikację i bestiariusz pod ścieżką Pages',async()=>{
  const {emit,messages,cache}=worker();
  await emit('install');
  const get=(url,mode='navigate')=>emit('fetch',{request:{url,method:'GET',mode}});
  for(const path of ['','#players-abc','?test=1#players-abc','index.html'])
    assert.equal((await get(scope+path)).url,scope+'index.html');
  assert.equal((await get(scope+'monsters.json','cors')).url,scope+'monsters.json');
  assert.equal(await get(scope+'other'),undefined);
  await emit('message',{data:'status'});
  assert.equal(messages.pop().ready,true);
  cache.delete(scope+'monsters.json');
  await emit('message',{data:'status'});
  assert.equal(messages.pop().ready,false);
});

test('Aktualizacja czeka na zamknięcie drugiej karty',async()=>{
  const {emit,windows,messages,activated}=worker();
  windows.push({id:'other',url:scope+'#players-abc'});
  await emit('message',{data:'activate'});
  assert.equal(activated(),false);
  assert.equal(messages.pop().busy,true);
  windows.pop();
  await emit('message',{data:'activate'});
  assert.equal(activated(),true);
});

test('Manifest ma lokalny start i ikony PNG zgodne z zadeklarowanym wymiarem',()=>{
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(new URL(manifest.start_url,scope).href,scope);
  for(const icon of manifest.icons) {
    const png=read(icon.src);
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes);
  }
});
