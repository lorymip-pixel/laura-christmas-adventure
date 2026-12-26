const fs=require('fs'),vm=require('vm');
class NodeEl{
 constructor(id=''){this.id=id;this.hidden=false;this.textContent='';this.innerHTML='';this.dataset={};this.style={};this.children=[];this.handlers={};this.value='';}
 addEventListener(ev,fn){this.handlers[ev]=fn}
 appendChild(n){this.children.push(n);return n}
 querySelector(sel){return new NodeEl(sel)}
 replaceChildren(n){this.children=[n]}
 click(){(this.handlers.click||this.onclick)?.({preventDefault(){}})}
 setAttribute(){}
}
const els=new Map();const get=id=>{if(!els.has(id))els.set(id,new NodeEl(id));return els.get(id)};
get('dialogue').hidden=true;get('panel').hidden=true;get('toast').hidden=true;const document={getElementById:get,querySelectorAll:()=>[],createElement:()=>new NodeEl(),createTextNode:t=>({textContent:t}),querySelector:()=>new NodeEl()};
const window={addEventListener(){}};
const location={search:'?test=1'};
const Phaser={AUTO:'AUTO',Scale:{FIT:'FIT',CENTER_BOTH:'CENTER_BOTH'},Physics:{Arcade:{STATIC_BODY:'STATIC_BODY'}},
 Scene:class{constructor(){this.load={image(){},spritesheet(){}};this.add={image(){return obj()},text(){return obj()},zone(){return obj()}};this.physics={world:{setBounds(){},enable(z){z.body={setSize(){}}},removeCollider(){}},add:{staticGroup(){return {add(){},destroy(){}}},collider(){return {}},sprite(x,y,key,frame){let s=obj();s.x=x;s.y=y;s.frame=frame;s.body={setSize(){return this},setOffset(){return this},setImmovable(){return this}};s.anims={play(){},stop(){}};s.setPosition=(a,b)=>{s.x=a;s.y=b;return s};s.setVelocity=()=>{};s.setCollideWorldBounds=()=>{};s.setFrame=()=>{};return s}}};this.anims={create(){}};this.input={keyboard:{addKeys(){return Object.fromEntries('W A S D UP DOWN LEFT RIGHT SPACE Z'.split(' ').map(k=>[k,{isDown:false}]))}},on(){}};this.cameras={main:{setBounds(){},startFollow(){},setZoom(){}}};}
 },
 Game:class{constructor(cfg){const sc=new cfg.scene[0]();this.scene=sc;sc.preload();sc.create();}},
 Math:{Distance:{Between:(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1)}}
};
function obj(){return {setDisplaySize(){return this},setDepth(){return this},setOrigin(){return this},setScale(){return this},destroy(){},setCollideWorldBounds(){return this},setPosition(x,y){this.x=x;this.y=y;return this},setDepth(){return this},setFrame(){return this},setVelocity(){return this},setImmovable(){return this},body:{setSize(){},setOffset(){},setImmovable(){}},anims:{play(){},stop(){}}}}
const context={document,window,location,Phaser,console,setTimeout,clearTimeout};
vm.createContext(context);
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','js','game.js'),'utf8'),context);
const T=window.__LAURA_RPG_TEST__;
if(!T)throw new Error('test hooks missing');
const log=[];
function assert(cond,msg){if(!cond)throw new Error(msg);log.push('PASS '+msg)}
function at(x,y){const p=T.getPlayer();p.setPosition(x,y)}
function finish(){let guard=0;while(!get('dialogue').hidden&&guard++<20)get('advance').click();if(guard>=20)throw new Error('dialogue loop')}
function talkAt(x,y){at(x,y);T.interact();finish()}
assert(T.S.area==='workshop','inizio in officina');
talkAt(285,260);assert(T.S.flags.santa,'briefing Santa attivato');
// workshop -> village exit
T.transition('village',T.maps.village.spawn);assert(T.S.area==='village','uscita officina verso villaggio');
talkAt(410,225);assert(T.S.flags.cookie,'Fornaria consegna biscotto');
talkAt(500,210);assert(!T.S.flags.key,'Polpetta non accetta il biscotto non selezionato');T.selectItem('cookie');talkAt(500,210);assert(T.S.flags.key,'Polpetta scambia biscotto per chiave');assert(T.S.inventory.some(x=>x.id==='key'),'chiave presente nello zaino');
// village -> workshop
T.transition('workshop',T.maps.workshop.spawn);assert(T.S.area==='workshop','rientro in officina');
talkAt(520,250);assert(!T.S.flags.ledger,'armadietto richiede l’uso della chiave selezionata');T.selectItem('key');talkAt(520,250);assert(T.S.flags.ledger,'armadietto interagibile e registro recuperato');
// workshop -> village
T.transition('village',T.maps.village.spawn);assert(T.S.area==='village','ritorno al villaggio');
talkAt(180,195);assert(!T.S.flags.postman,'Piuma richiede che gli venga mostrato il registro');T.selectItem('ledger');talkAt(180,195);assert(T.S.flags.postman,'Piuma conferma la deviazione');
// village -> forest
T.transition('forest',T.maps.forest.spawn);assert(T.S.area==='forest','accesso alla pineta');
talkAt(340,225);assert(T.S.flags.bell,'campanellino raccolto come oggetto');
talkAt(475,215);assert(!T.S.flags.brina,'Brina richiede il campanellino selezionato');T.selectItem('bell');talkAt(475,215);assert(T.S.flags.brina,'Brina conferma la destinazione del pacco');
// forest -> mountain
T.transition('mountain',T.maps.mountain.spawn);assert(T.S.area==='mountain','accesso al deposito di montagna');
talkAt(405,200);assert(T.S.flags.package,'custode conferma il pacco in viaggio');
// mountain -> forest -> village
T.transition('forest',T.maps.forest.spawn);assert(T.S.area==='forest','ritorno dal deposito alla pineta');
T.transition('village',T.maps.village.spawn);assert(T.S.area==='village','ritorno alla piazza per Laura');
talkAt(545,185);assert(T.S.flags.final,'Laura riceve il primo regalo');assert(T.S.inventory.some(x=>x.id==='tickets'),'biglietti registrati nell’inventario');assert(T.S.flags.final===true,'flag finale coerente');
assert(T.S.journal.some(x=>x.includes('Laura ha ricevuto')),'diario registra la consegna finale');
T.showPanel('inventory');assert(get('panel').hidden===false,'pannello inventario si apre dentro il gioco');assert(get('panelContent').children.length===T.S.inventory.length,'inventario renderizza tutti gli oggetti');T.closePanel();get('panelContent').children=[];T.showPanel('journal');assert(get('panelContent').children.length===T.S.journal.length,'diario renderizza tutti gli indizi');T.closePanel();
T.transition('workshop',T.maps.workshop.spawn);assert(T.checkExitTransition(30,260)===true&&T.S.area==='village','uscita officina realmente attiva la transizione');assert(T.checkExitTransition(620,200)===true&&T.S.area==='forest','uscita villaggio realmente attiva la pineta');assert(T.checkExitTransition(620,215)===true&&T.S.area==='mountain','uscita pineta realmente attiva il deposito');assert(T.checkExitTransition(10,200)===true&&T.S.area==='forest','uscita deposito realmente riporta alla pineta');assert(T.checkExitTransition(10,215)===true&&T.S.area==='village','uscita pineta realmente riporta al villaggio');
console.log(log.join('\n'));
console.log('RESULT: all core progression tests passed');
