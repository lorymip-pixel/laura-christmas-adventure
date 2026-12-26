(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const TILE=32, COLS=20, ROWS=12;
const $=id=>document.getElementById(id);
const state={x:9,y:8,dir:'up',area:'workshop',inventory:[],flags:{talkedSanta:false,gotKey:false,openedCabinet:false,gotLedger:false,talkedPostman:false,gotClue:false,helpedCat:false,foundParcel:false,delivered:false},journal:['Babbo Natale mi ha affidato una missione: consegnare due regali a Laura.'],dialogue:null,step:0};
const maps={
 workshop:{name:'Laboratorio di Babbo Natale',chapter:'CAPITOLO 1 · IL LABORATORIO',tiles:[
"####################","#gggggggggggggggggg#","#g..w....w.....w..g#","#g..w....w.....w..g#","#g................g#","#g..t......c......g#","#g................g#","#g..w.........w...g#","#g..w....p....w...g#","#g................g#","#gggggggggggggggggg#","####################"],npcs:[{id:'santa',x:5,y:5,name:'Babbo Natale',icon:'🎅'},{id:'keeper',x:14,y:5,name:'Nocciolo, il magazziniere',icon:'🧝'},{id:'polpetta',x:10,y:8,name:'Polpetta',icon:'🐈'}]},
 village:{name:'Villaggio degli elfi',chapter:'CAPITOLO 2 · VOCI DAL VILLAGGIO',tiles:[
"####################","#gggggggggggggggggg#","#g..w....w....w...g#","#g..w....w....w...g#","#g................g#","#g...p............g#","#g................g#","#g.....w.....w....g#","#g.....w.....w....g#","#g................g#","#gggggggggggggggggg#","####################"],npcs:[{id:'postman',x:14,y:5,name:'Piuma, il postino',icon:'📮'},{id:'baker',x:5,y:5,name:'Cannella, la fornaia',icon:'🍪'}]},
 forest:{name:'Bosco innevato',chapter:'CAPITOLO 3 · TRACCE NELLA NEVE',tiles:[
"####################","#ssssssssssssssssss#","#s....t...........s#","#s................s#","#s......####......s#","#s......#..#......s#","#s......#..#...c..s#","#s.................s#","#s..w.............s#","#s.................s#","#ssssssssssssssssss#","####################"],npcs:[{id:'reindeer',x:14,y:6,name:'Brina, la renna',icon:'🦌'}]}
};
let current=maps.workshop;
const player={};
const colors={g:'#6e9a72','.' :'#b8d3ad',w:'#8b6549',t:'#a84e4b',c:'#e8bd68',p:'#d8e6d1',s:'#d7e8e5','#':'#314b47'};
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function text(t,x,y,size=10,color='#fff'){ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.fillText(t,x,y)}
function drawTile(ch,x,y){
 const px=x*TILE,py=y*TILE;rect(px,py,TILE,TILE,colors[ch]||'#7da17b');
 if(ch==='g'||ch==='.') {rect(px+4,py+5,3,2,'#d7e8bd');rect(px+22,py+20,3,2,'#71916d')}
 if(ch==='w'){rect(px+2,py+3,28,5,'#b58a61');rect(px+5,py+13,22,4,'#604b3d');rect(px+2,py+25,28,4,'#604b3d')}
 if(ch==='t'){rect(px+3,py+5,26,23,'#9b4c42');rect(px+7,py+9,18,14,'#e8bd68');rect(px+14,py+9,4,14,'#9b4c42')}
 if(ch==='c'){rect(px+4,py+9,24,18,'#8e563e');rect(px+4,py+6,24,6,'#e8bd68');rect(px+14,py+9,4,18,'#e8bd68')}
 if(ch==='p'){rect(px+5,py+5,22,22,'#d9e8d2');rect(px+10,py+10,12,12,'#8c9b8b')}
 if(ch==='s'){rect(px,py,TILE,TILE,'#d7e8e5');rect(px+4,py+7,3,2,'#fff');rect(px+23,py+24,4,2,'#fff')}
 if(ch==='#'){rect(px,py,TILE,TILE,'#314b47');rect(px+3,py+4,26,5,'#587366')}
}
function drawChar(x,y,kind,label){
 const px=x*TILE,py=y*TILE;
 if(kind==='player'){
  rect(px+10,py+9,12,15,'#c98b54');rect(px+8,py+4,16,8,'#a84e4b');rect(px+11,py+1,10,7,'#f1d8a4');rect(px+12,py+14,3,3,'#172b35');rect(px+19,py+14,3,3,'#172b35');rect(px+10,py+24,5,5,'#604b3d');rect(px+18,py+24,5,5,'#604b3d');
 } else if(kind==='polpetta'){
  // Gatto bianco e grigio, con coda e orecchie
  rect(px+7,py+13,19,12,'#f3f0e5');rect(px+9,py+8,14,13,'#f3f0e5');rect(px+9,py+5,5,7,'#8c9698');rect(px+19,py+5,5,7,'#8c9698');rect(px+18,py+14,6,6,'#8c9698');rect(px+25,py+16,5,3,'#8c9698');rect(px+12,py+14,2,2,'#263b3b');rect(px+19,py+14,2,2,'#263b3b');rect(px+15,py+18,3,2,'#d28b91');
 } else {
  rect(px+9,py+10,15,16,'#c98b54');rect(px+7,py+5,19,9,'#a84e4b');rect(px+10,py+2,5,7,'#f1d8a4');rect(px+20,py+2,5,7,'#f1d8a4');rect(px+12,py+15,3,3,'#172b35');rect(px+20,py+15,3,3,'#172b35');
 }
 if(label){rect(px-9,py-9,50,10,'#172b35');text('!',px+12,py-1,9,'#e8bd68')}
}
function draw(){
 ctx.clearRect(0,0,640,400);
 current.tiles.forEach((row,y)=>[...row].forEach((ch,x)=>drawTile(ch,x,y)));
 // piccoli dettagli natalizi e neve
 if(state.area==='workshop'){rect(90,65,58,8,'#a84e4b');rect(94,73,50,5,'#e8bd68');}
 current.npcs.forEach(n=>drawChar(n.x,n.y,n.id==='polpetta'?'polpetta':'npc',true));
 drawChar(state.x,state.y,'player',false);
 // overlay istruzioni
 ctx.fillStyle='#172b35';ctx.globalAlpha=.78;ctx.fillRect(8,8,190,20);ctx.globalAlpha=1;
 text('ESPLORA IL POLO NORD',14,22,9,'#f6efd9');
}
function addItem(id,name,desc,icon){if(!state.inventory.some(i=>i.id===id)){state.inventory.push({id,name,desc,icon});$('itemCount').textContent=state.inventory.length;}}
function note(s){if(!state.journal.includes(s))state.journal.push(s);}
function showDialogue(name,icon,lines,onEnd){
 const d=$('dialogue');d.hidden=false;state.dialogue={name,icon,lines,index:0,onEnd};renderLine();
}
function renderLine(){
 const d=state.dialogue;if(!d)return;
 $('speakerName').textContent=d.name;$('speakerIcon').textContent=d.icon;
 $('dialogueText').textContent=d.lines[d.index];
 $('dialogueCount').textContent=`${d.index+1}/${d.lines.length}`;
 $('nextDialogue').textContent=d.index===d.lines.length-1?'CHIUDI  ✦':'CONTINUA  ▶';
}
function closeDialogue(){const cb=state.dialogue?.onEnd;state.dialogue=null;$('dialogue').hidden=true;if(cb)cb();draw();}
$('nextDialogue').addEventListener('click',()=>{if(!state.dialogue)return;if(state.dialogue.index<state.dialogue.lines.length-1){state.dialogue.index++;renderLine()}else closeDialogue()});
function interact(){
 if(state.dialogue)return;
 const near=current.npcs.find(n=>Math.abs(n.x-state.x)+Math.abs(n.y-state.y)<=1);
 if(near){talk(near);return;}
 // oggetti esaminabili
 if(state.area==='workshop'&&!state.flags.openedCabinet&&state.x>=14&&state.y>=7){
  if(state.flags.gotKey){state.flags.openedCabinet=true;state.flags.gotLedger=true;addItem('ledger','Registro delle spedizioni','Una pagina riporta una deviazione verso il vecchio sentiero della pineta.','📜');note('Nel registro compare una deviazione: il pacco per Laura è passato dal sentiero della pineta.');showDialogue('Armadietto','🗄️',['La chiave gira con un clic. Dentro trovi il registro delle spedizioni.','Una nota è cerchiata: “Deviazione per il sentiero della pineta — ponte principale non agibile”.'],'');}
  else showDialogue('Armadietto','🗄️',['Un armadietto chiuso. La serratura sembra piuttosto vecchia.'],'');
  return;
 }
 if(state.area==='forest'&&state.x>=13&&state.y>=6&&!state.flags.foundParcel){
  state.flags.foundParcel=true;addItem('bell','Campanellino della slitta','Un campanellino con un fiocco rosso. Brina potrebbe riconoscerlo.','🔔');note('Ho trovato un campanellino vicino alle tracce della slitta.');showDialogue('Tracce nella neve','🔎',['Tra la neve spunta un piccolo campanellino con un fiocco rosso.','Qualcuno è passato di qui con una slitta. Lo porto con me.']);return;
 }
 showDialogue('Esamina','🔍',['Non sembra esserci niente di interessante qui.']);
}
function talk(n){
 if(n.id==='santa'){
  if(!state.flags.talkedSanta){state.flags.talkedSanta=true;showDialogue(n.name,n.icon,['Oh, eccoti! Ho una missione speciale per te.','Devi consegnare due regali a Laura: i biglietti per il concerto di Tony2Milly e una maschera da snowboard.','Il primo pacco è pronto. Il secondo risulta in viaggio, ma il registro delle spedizioni è incompleto.','Parla con Nocciolo: è lui che tiene le chiavi del magazzino. E mi raccomando: niente panico, è pur sempre Natale!'],()=>note('Babbo Natale mi ha detto che i due regali per Laura sono i biglietti di Tony2Milly e una maschera da snowboard.'));}
  else showDialogue(n.name,n.icon,['La missione è nelle tue mani! Nocciolo ha le chiavi del magazzino. E cerca di non farti distrarre dai biscotti... anche se so che è difficile!']);
 }
 if(n.id==='keeper'){
  if(!state.flags.gotKey){showDialogue(n.name,n.icon,['Le chiavi? Certo, ce le ho io. Ma prima devo finire l’inventario.','Ho perso il mio portachiavi tra gli scatoloni... Se mi aiuti a ritrovare il timbro del magazzino, ti darò la chiave.','Aspetta: forse è proprio sul banco vicino alla porta.'],()=>{state.flags.gotKey=true;addItem('key','Chiave del magazzino','Una vecchia chiave di ottone. Potrebbe aprire l’armadietto.','🗝️');note('Nocciolo mi ha affidato la chiave del magazzino.');});}
  else showDialogue(n.name,n.icon,['Hai trovato qualcosa nel registro? Se c’è una deviazione, il postino Piuma saprà dirti qualcosa.']);
 }
 if(n.id==='polpetta'){
  if(!state.flags.helpedCat){showDialogue('Polpetta',n.icon,['Mrrp. Miao.','Polpetta ti guarda con aria molto seria. Accanto a lei c’è un biscotto a forma di stella, caduto da un vassoio.','Sembra che voglia attirare la tua attenzione...'],()=>{state.flags.helpedCat=true;addItem('cookie','Biscotto a stella','Un biscotto preparato durante la Settimana dei Biscotti di Laura. Polpetta sembra averlo adottato.','🍪');note('Polpetta, il gatto bianco e grigio, custodiva un biscotto a stella.');});}
  else showDialogue('Polpetta',n.icon,['Prrrr. Polpetta si struscia sulle tue gambe.','Il suo sguardo dice chiaramente che un altro biscotto non sarebbe una cattiva idea.']);
 }
 if(n.id==='postman'){
  if(!state.flags.talkedPostman){state.flags.talkedPostman=true;showDialogue(n.name,n.icon,['Io ho consegnato tutto quello che mi è stato affidato!','Beh... quasi tutto. Una slitta ha chiesto di cambiare percorso per via del ponte ghiacciato.','Non ricordo il nome della renna. Però aveva un campanellino rosso e veniva dalla pineta.','Se trovi il registro, posso confrontarlo con la mia lista.'],()=>note('Piuma conferma che la slitta ha cambiato percorso a causa del ponte ghiacciato. La renna aveva un campanellino rosso.'));}
  else if(state.flags.gotLedger){showDialogue(n.name,n.icon,['La deviazione sul registro coincide con quello che ricordo.','La renna Brina conosce il sentiero alternativo. Cercala nella pineta.']);}
  else showDialogue(n.name,n.icon,['Senza il registro non posso essere sicuro della destinazione. Cerca nell’ufficio del magazzino!']);
 }
 if(n.id==='baker'){
  showDialogue(n.name,n.icon,['Benvenuto nella Settimana dei Biscotti! Qui sforniamo stelline, omini allo zenzero e montagne di frollini.','Ho sentito che Laura ogni anno prepara biscotti da regalare a Natale. Una tradizione deliziosa!','Polpetta, invece, considera ogni biscotto una proprietà personale. Non dirle che te l’ho detto.']);
 }
 if(n.id==='reindeer'){
  if(state.flags.gotLedger&&state.flags.foundParcel){showDialogue(n.name,n.icon,['Quel campanellino! È il mio. Mi è caduto quando ho dovuto frenare vicino al vecchio ponte.','Il pacco non è andato perduto: l’ho affidato al deposito di montagna per tenerlo al sicuro.','La consegna ripartirà appena il sentiero sarà libero. Puoi avvisare Babbo Natale: il regalo arriverà presto!'],()=>{state.flags.gotClue=true;note('Brina conferma: la maschera da snowboard è al sicuro nel deposito di montagna e ripartirà presto.');});}
  else showDialogue(n.name,n.icon,['Non posso fermarmi molto! Sto controllando il sentiero alternativo.','Se trovi il registro delle spedizioni e il mio campanellino, potrò spiegarti cosa è successo.']);
 }
}
function move(dx,dy){
 if(state.dialogue)return;
 const nx=state.x+dx,ny=state.y+dy;
 if(nx<0||ny<0||nx>=COLS||ny>=ROWS)return;
 const ch=current.tiles[ny]?.[nx]||'#';if(ch==='#'||ch==='w'||ch==='t'||ch==='c')return;
 state.x=nx;state.y=ny;state.dir=dx?'side':dy<0?'up':'down';draw();
}
function changeArea(area,x,y){
 state.area=area;current=maps[area];state.x=x;state.y=y;$('locationName').textContent=current.name;$('chapterLabel').textContent=current.chapter;draw();
}
function tryExit(){
 if(state.area==='workshop'&&state.x===9&&state.y===10){changeArea('village',9,2);return true}
 if(state.area==='village'&&state.x===9&&state.y===2){changeArea('workshop',9,9);return true}
 if(state.area==='village'&&state.x===18&&state.y===5){changeArea('forest',2,8);return true}
 if(state.area==='forest'&&state.x===1&&state.y===8){changeArea('village',17,5);return true}
 return false;
}
function stepMove(dx,dy){move(dx,dy);tryExit();}
document.querySelectorAll('[data-dir]').forEach(b=>{
 const fn=()=>{const d=b.dataset.dir;stepMove(d==='left'?-1:d==='right'?1:0,d==='up'?-1:d==='down'?1:0)};
 b.addEventListener('click',fn);
 b.addEventListener('touchstart',e=>{e.preventDefault();fn()},{passive:false});
});
$('actionBtn').addEventListener('click',interact);
window.addEventListener('keydown',e=>{const m={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(m[e.key]){e.preventDefault();stepMove(...m[e.key])}if(e.key===' '||e.key==='Enter'){e.preventDefault();interact()}});
function showModal(kind){
 const isBag=kind==='bag';$('modalKicker').textContent=isBag?'IL TUO ZAINO':'APPUNTI DI VIAGGIO';$('modalTitle').textContent=isBag?'Oggetti raccolti':'Diario della missione';
 const content=$('modalContent');content.innerHTML='';
 const arr=isBag?state.inventory:state.journal;
 if(!arr.length){content.innerHTML='<p>Per ora è vuoto. Esplora e parla con gli abitanti!</p>'}
 else arr.forEach(v=>{const div=document.createElement('div');div.className=isBag?'item':'journal-entry';if(isBag)div.innerHTML=`<div class="item-icon">${v.icon}</div><div><strong>${v.name}</strong><p>${v.desc}</p></div>`;else div.textContent=v;content.appendChild(div)});
 $('modal').hidden=false;
}
$('bagBtn').onclick=()=>showModal('bag');$('journalBtn').onclick=()=>showModal('journal');$('closeModal').onclick=()=> $('modal').hidden=true;
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').hidden=true});
$('screenHint').textContent='Frecce / WASD per muoverti · A o Invio per interagire';
draw();
})();