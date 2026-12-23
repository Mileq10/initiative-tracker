import test from 'node:test';
import assert from 'node:assert/strict';
import {publicView} from '../src/lib/screen.ts';
import {record,travel} from '../src/lib/history.ts';
const order=[{id:'secret1',name:'Mag',notes:'secret',hp:5,maxHp:12,ac:18,initiative:15},{id:'secret2',name:'Wilk'}];
const session={enemies:order,phase:'fight',round:2,turnId:'secret1',screen:{actors:{secret1:{alias:'Wędrowiec',visible:true}},effects:['x']},
 effects:[{id:'x',name:'Zatrucie',target:'secret1',note:'secret'},{id:'y',target:'secret1',name:'secret'}]};
test('Drugi ekran otrzymuje jedynie jawne pola, również po cofnięciu',()=>{
 const state=travel({...record({...session,screen:undefined},session),screen:session.screen},'undo');
 assert.deepEqual(publicView(state,order),{round:2,rows:[{name:'Wędrowiec',active:true,health:'Ciężko ranny',effects:['Zatrucie']}]});
 assert.deepEqual(publicView({...session,screen:undefined},order).rows,[]);
 assert.equal(publicView({...session,phase:'ended'},order),null);
});
