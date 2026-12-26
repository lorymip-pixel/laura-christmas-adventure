(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const $ = id => document.getElementById(id);
  const W = 640, H = 400;

  const assetNames = ['workshop','village','forest','mountain','elf','santa','baker','keeper','postman','reindeer','laura','cat'];
  const assets = {};
  assetNames.forEach(name => { const img = new Image(); img.src = `assets/${name}.png`; assets[name] = img; });

  const state = {
    area: 'workshop', x: 300, y: 330, facing: 'up', moving: false,
    inventory: [], journal: ["Babbo Natale mi ha affidato una missione speciale per Laura."],
    flags: { mission:false, keeperWarned:false, gotCookie:false, gotKey:false, gotLedger:false, gotRope:false, postmanKnows:false, foundBell:false, brinaKnows:false, gotDispatch:false, delivered:false },
    dialog: null, snow: Array.from({length:65}, () => ({x:Math.random()*W,y:Math.random()*H,s:.4+Math.random()*1.25,dx:-.2+Math.random()*.4})),
    lastMove: 0
  };

  const areas = {
    workshop: { name:'Officina di Babbo Natale', chapter:"CAPITOLO 1 · L'INCARICO", bg:'workshop', npcs:[
      {id:'santa',name:'Babbo Natale',sprite:'santa',x:322,y:286},
      {id:'keeper',name:'Nocciolo, il magazziniere',sprite:'keeper',x:100,y:272}
    ], objects:[{id:'locker',name:'Armadietto delle spedizioni',x:520,y:266,icon:'🗄️'}]},
    village: { name:'Villaggio degli elfi', chapter:'CAPITOLO 1 · L’INCARICO', bg:'village', npcs:[
      {id:'santa',name:'Babbo Natale',sprite:'santa',x:190,y:205},
      {id:'baker',name:'Fornaria, la fornaia',sprite:'baker',x:334,y:188},
      {id:'polpetta',name:'Polpetta',sprite:'cat',x:420,y:207},
      {id:'postman',name:'Piuma, il postino',sprite:'postman',x:530,y:207},
      {id:'laura',name:'Laura',sprite:'laura',x:575,y:207}
    ], objects:[{id:'notice',name:'Bacheca delle spedizioni',x:80,y:207,icon:'📌'}]},
    forest: { name:'Sentiero della pineta', chapter:'CAPITOLO 3 · TRACCE NELLA NEVE', bg:'forest', npcs:[
      {id:'brina',name:'Brina, la renna',sprite:'reindeer',x:492,y:207}
    ], objects:[{id:'bell',name:'Qualcosa brilla nella neve',x:385,y:210,icon:'✨'}]},
    mountain: { name:'Deposito delle montagne', chapter:'CAPITOLO 4 · L’ULTIMA TRACCIA', bg:'mountain', npcs:[], objects:[{id:'depot',name:'Cassa della spedizione',x:440,y:210,icon:'📦'}]}
  };

  const items = {
    cookie:{name:'Biscotto a stella',desc:'Un biscotto della Settimana dei Biscotti. Profuma di cannella e burro.',icon:'🍪'},
    key:{name:'Chiave di ottone',desc:'Polpetta l’ha tenuta al sicuro... a modo suo. Apre l’armadietto in officina.',icon:'🗝️'},
    ledger:{name:'Registro delle spedizioni',desc:'Una pagina riporta una deviazione verso il sentiero della pineta.',icon:'📜'},
    rope:{name:'Corda da slitta',desc:'Una corda robusta con un piccolo gancio. Può servire per mettere in sicurezza un carico.',icon:'🪢'},
    bell:{name:'Campanellino rosso',desc:'Il campanellino della slitta di Brina, caduto vicino alle tracce.',icon:'🔔'},
    dispatch:{name:'Tagliando di spedizione',desc:'Conferma che la maschera da snowboard di Laura è al sicuro ed è ripartita verso la destinazione finale.',icon:'🧾'}
  };

  function hasItem(id){ return state.inventory.some(it => it.id === id); }
  function addItem(id){ if(!hasItem(id)){ state.inventory.push({id,...items[id]}); updateItemCount(); addNote(`Ho raccolto: ${items[id].name}.`); } }
  function removeItem(id){ state.inventory = state.inventory.filter(it => it.id !== id); updateItemCount(); }
  function updateItemCount(){ $('itemCount').textContent = state.inventory.length; }
  function addNote(note){ if(!state.journal.includes(note)) state.journal.push(note); }

  function setArea(name, x, y){
    state.area = name; state.x=x; state.y=y;
    const area=areas[name];
    $('sceneName').textContent=area.name; $('locationLabel').textContent=area.name; $('chapterName').textContent=area.chapter;
    $('interactTip').textContent = name==='village' ? 'La piazza è piena di indizi: parla con tutti!' : 'Avvicinati ai personaggi o agli oggetti e premi AZIONE';
    draw();
  }

  function lineDialog(speaker, portrait, lines, onClose){
    state.dialog={speaker,portrait,lines,index:0,onClose};
    $('dialoguePanel').hidden=false; $('dialogueChoices').innerHTML=''; $('continueBtn').hidden=false; renderDialog();
  }
  function renderDialog(){
    const d=state.dialog; if(!d)return;
    $('speakerName').textContent=d.speaker; $('portraitIcon').textContent=d.portrait; $('dialogueText').textContent=d.lines[d.index]; $('dialogueProgress').textContent=`${d.index+1}/${d.lines.length}`;
    $('continueBtn').textContent=d.index===d.lines.length-1?'CHIUDI  ✦':'CONTINUA  ▶';
  }
  function endDialog(){
    const cb=state.dialog && state.dialog.onClose; state.dialog=null; $('dialoguePanel').hidden=true; $('dialogueChoices').innerHTML='';
    if(cb) cb(); draw();
  }
  $('continueBtn').addEventListener('click',()=>{
    const d=state.dialog;if(!d)return;
    if(d.index<d.lines.length-1){d.index++;renderDialog();}else endDialog();
  });
  function choiceDialog(speaker, portrait, text, choices){
    state.dialog={speaker,portrait,lines:[text],index:0,onClose:null};
    $('dialoguePanel').hidden=false; $('speakerName').textContent=speaker; $('portraitIcon').textContent=portrait;
    $('dialogueText').textContent=text; $('dialogueProgress').textContent='SCELTA'; $('continueBtn').hidden=true;
    const holder=$('dialogueChoices');holder.innerHTML='';
    choices.forEach(choice=>{const b=document.createElement('button');b.textContent=choice.label;b.addEventListener('click',()=>{state.dialog=null;$('dialoguePanel').hidden=true;$('continueBtn').hidden=false;holder.innerHTML='';choice.action();draw();});holder.appendChild(b);});
  }

  function talk(npc){
    if(npc.id==='santa'){
      if(!state.flags.mission){
        lineDialog(npc.name,'🎅',[
          'Oh, eccoti! Ho una missione davvero speciale per te, piccolo elfo.',
          'Devi consegnare due regali a Laura: due biglietti per il concerto di Tony2Milly e una maschera da snowboard.',
          'Il primo pacco è pronto. Il secondo risulta ancora in viaggio, ma il registro delle spedizioni è incompleto.',
          'Comincia parlando con Nocciolo in officina. E non sottovalutare gli abitanti del villaggio: qui tutti sanno qualcosa!'
        ],()=>{state.flags.mission=true;addNote('I due regali per Laura sono: i biglietti per Tony2Milly e una maschera da snowboard.');addNote('Il registro delle spedizioni è incompleto: devo parlare con Nocciolo.');});
      } else if(state.flags.gotDispatch){
        lineDialog(npc.name,'🎅',['Ottimo lavoro! Il tagliando conferma che la maschera è al sicuro e sta arrivando.','Ora manca solo una cosa: consegnare a Laura il primo pacco. Non farla aspettare!']);
      } else {
        lineDialog(npc.name,'🎅',['Hai scoperto qualcosa? Ricorda: il registro, il postino e la renna potrebbero aiutarti a ricostruire il percorso.','E se incontri Polpetta, non prometterle biscotti che non puoi mantenere.']);
      }
    }
    else if(npc.id==='keeper'){
      if(!state.flags.mission){lineDialog(npc.name,'🧝',['Ehi, piano con quegli scatoloni! Qui c’è un ordine preciso... almeno, di solito.','Babbo Natale ti ha mandato? Allora parla con lui prima di mettere mano al magazzino.']);return;}
      if(!state.flags.gotKey){
        lineDialog(npc.name,'🧝',['Mi manca la chiave dell’armadietto delle spedizioni. L’avevo lasciata sul banco, ma è sparita.',
          'Ho visto Polpetta giocare con qualcosa di luccicante. Se riesci a convincerla a restituirla, potrai consultare il registro.',
          'Ehm... “convincerla” è una parola grossa. Polpetta ha un debole per i biscotti.'],()=>{state.flags.keeperWarned=true;addNote('Nocciolo ha perso la chiave dell’armadietto. Polpetta potrebbe averla presa: forse un biscotto la convincerà a restituirla.');});
      } else if(!state.flags.gotLedger){lineDialog(npc.name,'🧝',['Hai recuperato la chiave? L’armadietto è quello accanto al banco di lavoro, sul lato destro.']);}
      else if(!state.flags.gotRope){lineDialog(npc.name,'🧝',['Nel registro c’è una deviazione? Allora servirà una corda da slitta.','Prendi questa: era nel cassetto dell’armadietto. Potrebbe tornare utile sulle montagne.'],()=>{state.flags.gotRope=true;addItem('rope');});}
      else lineDialog(npc.name,'🧝',['La corda ti sarà utile vicino al deposito di montagna. E porta i miei saluti a Brina!']);
    }
    else if(npc.id==='baker'){
      if(!state.flags.gotCookie){lineDialog(npc.name,'🍪',[
        'Benvenuto! Sei arrivato proprio durante la Settimana dei Biscotti di Laura.',
        'Sai, ogni anno Laura prepara biscotti da regalare a Natale. Una tradizione che mette tutti di buon umore!',
        'Ne ho sfornato uno a forma di stella in più. Tienilo: magari farà felice qualcuno... soprattutto se ha i baffi.'
      ],()=>{state.flags.gotCookie=true;addItem('cookie');});}
      else lineDialog(npc.name,'🍪',['La Settimana dei Biscotti è un lavoro enorme, ma ne vale la pena.','Ho visto Polpetta gironzolare vicino all’officina. Non fidarti di quegli occhioni: è una piccola ladra di cose luccicanti!']);
    }
    else if(npc.id==='polpetta'){
      if(!state.flags.gotKey){
        if(hasItem('cookie')){
          choiceDialog('Polpetta','🐈','Mrrrr. Polpetta annusa l’aria, poi guarda il biscotto a stella... e infine la tasca dove spunta una chiave di ottone. Cosa fai?',[
            {label:'Offrile il biscotto 🍪',action:()=>{removeItem('cookie');state.flags.gotKey=true;addItem('key');addNote('Polpetta ha accettato il biscotto e ha lasciato cadere la chiave di ottone.');lineDialog('Polpetta','🐈',['Mrrp! Affare fatto. Il biscotto era buonissimo.','La chiave? Non l’ho rubata... l’avevo solo presa in prestito per giocare. Forse. ❤️']);}},
            {label:'Tienilo per dopo',action:()=>lineDialog('Polpetta','🐈',['Polpetta ti guarda, poi si gira dall’altra parte con aria offesa.','Miao. Torna quando avrai cambiato idea.'])}
          ]);
        }else lineDialog('Polpetta','🐈',['Mrrr? Polpetta ti osserva con i suoi occhi tondi.','Poi guarda la tua tasca, annusa l’aria e fa un miagolio molto eloquente.','Forse un biscotto della Settimana dei Biscotti potrebbe convincerla.']);
      }else lineDialog('Polpetta','🐈',['Prrrrr. Polpetta si strofina sulle tue gambe.','La missione può aspettare: un altro biscotto non sarebbe male.']);
    }
    else if(npc.id==='postman'){
      if(!state.flags.gotLedger){lineDialog(npc.name,'📮',['Io consegno quello che mi viene affidato, senza fare domande!',
        'Però negli ultimi giorni c’è stato un gran movimento. Una slitta ha cambiato percorso a causa del ponte ghiacciato.',
        'Senza il registro non posso dirti quale pacco fosse. Cerca nell’armadietto dell’officina.']);}
      else if(!state.flags.postmanKnows){lineDialog(npc.name,'📮',['Fammi vedere... sì, questo è il registro che cercavo!',
        'Ecco qui: il secondo pacco è stato deviato verso il sentiero della pineta dopo che il ponte principale è diventato impraticabile.',
        'La slitta era di Brina. Ricordo il suono del suo campanellino rosso. Se lo trovi, lei potrà confermarti tutto.'],()=>{state.flags.postmanKnows=true;addNote('Piuma conferma la deviazione verso la pineta: devo trovare Brina e il suo campanellino rosso.');});}
      else lineDialog(npc.name,'📮',['Brina è sul sentiero della pineta. Cerca il suo campanellino vicino alle tracce della slitta.','Le consegne di Natale sono sempre un’avventura!']);
    }
    else if(npc.id==='brina'){
      if(!state.flags.postmanKnows){lineDialog(npc.name,'🦌',['Non posso fermarmi molto: sto controllando il sentiero alternativo.','Parla prima con Piuma al villaggio. Lui ha il registro delle spedizioni.']);}
      else if(!state.flags.foundBell){lineDialog(npc.name,'🦌',['Ho dovuto frenare di colpo vicino al vecchio ponte e ho perso il campanellino della slitta.','Senza quello non posso confermare che la spedizione fosse la mia. Puoi aiutarmi a ritrovarlo?']);}
      else if(!state.flags.brinaKnows){lineDialog(npc.name,'🦌',['Il mio campanellino! Allora eri tu ad averlo trovato.',
        'Ora ricordo tutto: il pacco di Laura non è andato perduto. Durante la tempesta l’ho portato al deposito di montagna per tenerlo al sicuro.',
        'È proprio la maschera da snowboard. La spedizione ripartirà non appena il carico sarà fissato: al deposito troverai una cassa da mettere in sicurezza.'],()=>{state.flags.brinaKnows=true;addNote('Brina conferma che la maschera da snowboard è al sicuro nel deposito di montagna. Serve una corda per fissare il carico e far ripartire la spedizione.');});}
      else lineDialog(npc.name,'🦌',['La maschera è al sicuro, te lo prometto. Controlla la cassa al deposito e usa la corda da slitta.']);
    }
    else if(npc.id==='laura'){
      if(state.flags.gotDispatch&&!state.flags.delivered){
        lineDialog('Laura','❤️',['Oh! Un elfo del Polo Nord? Sei venuto fin qui per me?',
          'Hai passato tutto questo tempo a cercare i miei regali? Ma che avventura!',
          'Aspetta... questo pacchetto è per me?'],()=>{state.flags.delivered=true;addNote('Ho consegnato a Laura i due biglietti per il concerto di Tony2Milly. La maschera da snowboard arriverà con una spedizione separata.');$('finalOverlay').hidden=false;});
      } else if(state.flags.delivered){lineDialog('Laura','❤️',['Non vedo l’ora del concerto! E per la maschera... terrò d’occhio il corriere. ❤️']);}
      else lineDialog('Laura','❤️',['Ciao piccolo elfo! Hai un pacchetto per me?','Sento che questo Natale nasconde una bella sorpresa...']);
    }
  }

  function interactObject(obj){
    if(obj.id==='locker'){
      if(!state.flags.gotKey){lineDialog('Armadietto','🗄️',['Un armadietto di legno con una serratura di ottone. È chiuso.','Sembra proprio quello di cui parlava Nocciolo.']);}
      else if(!state.flags.gotLedger){lineDialog('Armadietto','🗝️',['La chiave gira con un clic. Dentro trovi il registro delle spedizioni e una corda robusta con un piccolo gancio.','Una nota è cerchiata in rosso: “Deviazione per il sentiero della pineta — ponte principale non agibile”.'],()=>{state.flags.gotLedger=true;state.flags.gotRope=true;state.flags.gotKey=false;removeItem('key');addItem('ledger');addItem('rope');addNote('Il registro riporta una deviazione verso il sentiero della pineta. Ho trovato anche una corda da slitta.');});}
      else lineDialog('Armadietto','🗄️',['Hai già preso tutto quello che poteva servirti.']);
    }
    else if(obj.id==='notice'){
      lineDialog('Bacheca','📌',['La bacheca è piena di annunci: turni di consegna, ricette di biscotti e avvisi per la festa di Natale.','Un foglietto recita: “Chi trova un campanellino rosso lo riporti a Brina!”.']);
    }
    else if(obj.id==='bell'){
      if(!state.flags.postmanKnows){lineDialog('Tracce nella neve','🔎',['Tra le impronte della slitta c’è qualcosa che luccica.','Prima di raccoglierlo, però, dovresti capire chi stai cercando. Piuma al villaggio potrebbe aiutarti.']);}
      else if(!state.flags.foundBell){lineDialog('Tracce nella neve','🔔',['Sotto un cumulo di neve trovi un campanellino rosso con un piccolo fiocco.','Dev’essere quello che ha perso Brina!'],()=>{state.flags.foundBell=true;addItem('bell');});}
      else lineDialog('Tracce nella neve','🔎',['Le impronte della slitta proseguono verso il vecchio ponte.']);
    }
    else if(obj.id==='depot'){
      if(!state.flags.brinaKnows){lineDialog('Cassa della spedizione','📦',['Una cassa pesante, bloccata con una cinghia.','Non sai ancora se è quella giusta: parla prima con Brina.']);}
      else if(!state.flags.gotRope){lineDialog('Cassa della spedizione','📦',['La cassa è pronta, ma la cinghia si è allentata. Ti serve una corda robusta.']);}
      else if(!state.flags.gotDispatch){lineDialog('Cassa della spedizione','🪢',['Usi la corda e il gancio per fissare il carico. La cassa si apre: dentro c’è il tagliando di spedizione!',
        'Il documento conferma che la maschera da snowboard di Laura è integra e che la consegna è ripartita verso la destinazione finale.'],()=>{state.flags.gotDispatch=true;addItem('dispatch');addNote('Il tagliando conferma: la maschera da snowboard è di nuovo in viaggio e arriverà presto.');});}
      else lineDialog('Cassa della spedizione','📦',['La cassa è al sicuro. La spedizione è ripartita!']);
    }
  }

  function nearestTarget(){
    const area=areas[state.area]; let best=null, dist=Infinity;
    for(const n of area.npcs){if(n.id==='laura'&&!state.flags.gotDispatch)continue;const d=Math.hypot(n.x-state.x,n.y-state.y);if(d<43&&d<dist){best=n;dist=d;}}
    for(const o of area.objects){const d=Math.hypot(o.x-state.x,o.y-state.y);if(d<39&&d<dist){best=o;dist=d;}}
    return best;
  }
  function interact(){
    if(state.dialog||!$('introOverlay').hidden||!$('finalOverlay').hidden)return;
    const target=nearestTarget();
    if(!target){lineDialog('Esamina','🔎',['Non c’è nulla di utile qui. Prova ad avvicinarti a un personaggio o a un oggetto.']);return;}
    if(target.sprite)talk(target);else interactObject(target);
  }

  function blocked(x,y){
    if(x<22||x>618||y<115||y>380)return true;
    if(state.area==='workshop'){
      if(y<122)return true;
      if(x<142&&y<235)return true;
      if(x>493&&y<224)return true;
      if(x>185&&x<445&&y>140&&y<255)return true;
      return false;
    }
    if(state.area==='village'){
      if(y<178||y>226)return true;
      return false;
    }
    if(state.area==='forest'){
      if(y<165||y>235)return true;
      return false;
    }
    if(state.area==='mountain'){
      if(y<155||y>235)return true;
      return false;
    }
    return false;
  }

  function move(dx,dy){
    if(state.dialog||!$('introOverlay').hidden||!$('finalOverlay').hidden)return;
    const nx=state.x+dx*10, ny=state.y+dy*10;
    if(!blocked(nx,ny)){state.x=nx;state.y=ny;state.facing=dx<0?'left':dx>0?'right':dy<0?'up':'down';state.moving=true;draw();}
    checkExits();
  }
  function checkExits(){
    if(state.area==='workshop'&&state.x>605&&state.y>320){setArea('village',70,205);return;}
    if(state.area==='village'&&state.x<30&&state.y>180&&state.y<260){setArea('workshop',575,330);return;}
    if(state.area==='village'&&state.x>608&&state.y>175&&state.y<258){if(!state.flags.postmanKnows){state.x=590;lineDialog('Sentiero della pineta','🌲',['Il sentiero è aperto, ma prima sarebbe meglio parlare con Piuma. Potrebbe sapere dove è diretta la spedizione.']);}else setArea('forest',65,205);return;}
    if(state.area==='forest'&&state.x<30&&state.y>180&&state.y<235){setArea('village',575,205);return;}
    if(state.area==='forest'&&state.x>608&&state.y>180&&state.y<235){if(!state.flags.brinaKnows){state.x=585;lineDialog('Passo di montagna','🏔️',['Il sentiero verso il deposito è ripido e la neve è alta. Prima devi parlare con Brina.']);}else setArea('mountain',80,205);return;}
    if(state.area==='mountain'&&state.x<30&&state.y>180&&state.y<235){setArea('forest',575,205);return;}
  }

  function drawSprite(name,x,y,w=30,h=40){const img=assets[name];if(img&&img.complete&&img.naturalWidth){ctx.drawImage(img,Math.round(x-w/2),Math.round(y-h+7),w,h);}}
  function drawPrompt(x,y,txt='!'){
    ctx.fillStyle='#192b42';ctx.fillRect(x-8,y-32,16,15);ctx.strokeStyle='#e7c37f';ctx.lineWidth=1;ctx.strokeRect(x-8,y-32,16,15);ctx.fillStyle='#f6e4b7';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText(txt,x,y-21);ctx.textAlign='left';
  }
  function draw(){
    const area=areas[state.area]; const bg=assets[area.bg];
    if(bg&&bg.complete&&bg.naturalWidth)ctx.drawImage(bg,0,0,W,H);else{ctx.fillStyle='#354c78';ctx.fillRect(0,0,W,H);}
    // exits and useful objects are marked subtly, not with intrusive labels
    if(state.area==='workshop'){
      if(!state.flags.gotLedger){ctx.fillStyle='#f0c46d';ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(520,260,28,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
    }
    if(state.area==='village'&&state.flags.gotDispatch&&!state.flags.delivered){drawPrompt(570,173,'♥');}
    for(const n of area.npcs){if(n.id==='laura'&&!state.flags.gotDispatch)continue;drawSprite(n.sprite,n.x,n.y,n.id==='polpetta'?42:(n.id==='baker'?38:34),n.id==='polpetta'?34:(n.id==='baker'?58:46));if(Math.hypot(n.x-state.x,n.y-state.y)<70)drawPrompt(n.x,n.y-30,n.id==='laura'?'♥':'!');}
    for(const o of area.objects){
      if(o.id==='bell'&&!state.flags.foundBell){ctx.fillStyle='#f4ce79';ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(o.x,o.y,13+Math.sin(Date.now()/210)*2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.font='15px serif';ctx.fillText('🔔',o.x-9,o.y+5);}
      if(o.id==='locker'&&!state.flags.gotLedger){ctx.font='20px serif';ctx.fillText('🗄️',o.x-11,o.y+7);}
      if(o.id==='depot'){ctx.font='24px serif';ctx.fillText('📦',o.x-12,o.y+8);}
      if(o.id==='notice'){ctx.font='19px serif';ctx.fillText('📌',o.x-9,o.y+6);}
    }
    drawSprite('elf',state.x,state.y,38,58);
    // snowfall foreground
    ctx.save();ctx.globalAlpha=.65;for(const flake of state.snow){ctx.fillStyle='#e9f1fb';ctx.fillRect(Math.round(flake.x),Math.round(flake.y),flake.s>1?2:1,flake.s>1?2:1);flake.x+=flake.dx;flake.y+=flake.s;if(flake.y>H){flake.y=-3;flake.x=Math.random()*W;}if(flake.x<0)flake.x=W;}ctx.restore();
    const near=nearestTarget();$('interactTip').textContent=near?`A · ${near.name||near.id}`:'Avvicinati a un personaggio o a un oggetto e premi AZIONE';
  }

  function openModal(kind){
    const modal=$('modal'), content=$('modalContent');content.innerHTML='';
    if(kind==='inventory'){
      $('modalKicker').textContent='ZAINO DELL’ELFO';$('modalTitle').textContent='Oggetti raccolti';
      if(!state.inventory.length){content.innerHTML='<p>Lo zaino è vuoto. Esplora il Polo Nord per trovare oggetti utili.</p>';}
      state.inventory.forEach(item=>{const row=document.createElement('div');row.className='item-row';row.innerHTML=`<div class="item-icon">${item.icon}</div><div><strong>${item.name}</strong><p>${item.desc}</p></div>`;content.appendChild(row);});
    }else if(kind==='journal'){
      $('modalKicker').textContent='APPUNTI DI VIAGGIO';$('modalTitle').textContent='Diario della missione';
      state.journal.forEach(line=>{const row=document.createElement('div');row.className='journal-line';row.textContent=line;content.appendChild(row);});
    }else{
      $('modalKicker').textContent='MAPPA DEL POLO NORD';$('modalTitle').textContent='Luoghi conosciuti';
      const places=[['Officina di Babbo Natale','Il punto di partenza e il magazzino.'],['Villaggio degli elfi','La forneria, Polpetta e l’ufficio postale.'],['Sentiero della pineta',state.flags.postmanKnows?'La zona in cui Brina ha perso il campanellino.':'Il postino deve ancora indicarti la strada.'],['Deposito delle montagne',state.flags.brinaKnows?'La cassa della spedizione è raggiungibile.':'Brina deve ancora confermare la deviazione.']];
      places.forEach(([name,desc],i)=>{const row=document.createElement('div');row.className='map-place';row.textContent=`${i+1}. ${name}`;const span=document.createElement('span');span.textContent=desc;row.appendChild(span);content.appendChild(row);});
    }
    modal.hidden=false;
  }
  $('inventoryBtn').addEventListener('click',()=>openModal('inventory'));
  $('journalBtn').addEventListener('click',()=>openModal('journal'));
  $('mapBtn').addEventListener('click',()=>openModal('map'));
  $('closeModal').addEventListener('click',()=>{$('modal').hidden=true;});
  $('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').hidden=true;});

  // D-pad supports tap and hold on touchscreens.
  let holdTimer=null;
  document.querySelectorAll('[data-dir]').forEach(btn=>{
    const vec={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[btn.dataset.dir];
    const start=e=>{e.preventDefault();move(...vec);clearInterval(holdTimer);holdTimer=setInterval(()=>move(...vec),105);};
    const stop=()=>{clearInterval(holdTimer);holdTimer=null;};
    btn.addEventListener('pointerdown',start);btn.addEventListener('pointerup',stop);btn.addEventListener('pointerleave',stop);btn.addEventListener('pointercancel',stop);
  });
  $('actionBtn').addEventListener('click',interact);
  window.addEventListener('keydown',e=>{
    const map={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
    if(map[e.key]){e.preventDefault();move(...map[e.key]);}
    if(e.key===' '||e.key==='Enter'||e.key==='e'||e.key==='z'){e.preventDefault();interact();}
    if(e.key==='i'||e.key==='x')openModal('inventory');if(e.key==='c'||e.key==='j')openModal('journal');if(e.key==='m')openModal('map');
    if(e.key==='Escape'){$('modal').hidden=true;}
  });

  $('startBtn').addEventListener('click',()=>{$('introOverlay').hidden=true;setArea('village',262,218);lineDialog('Babbo Natale','🎅',['Ah, eccoti! Ho una missione davvero speciale per te, piccolo elfo.','Devi consegnare due regali a Laura: due biglietti per il concerto di Tony2Milly e una maschera da snowboard.','Il primo pacco è pronto. Il secondo risulta ancora in viaggio, ma il registro delle spedizioni è incompleto.','Comincia parlando con Nocciolo in officina. E non sottovalutare gli abitanti del villaggio: qui tutti sanno qualcosa!'],()=>{state.flags.mission=true;addNote('I due regali per Laura sono: i biglietti per Tony2Milly e una maschera da snowboard.');addNote('Il registro delle spedizioni è incompleto: devo parlare con Nocciolo.');});});
  $('finishBtn').addEventListener('click',()=>{$('finalOverlay').hidden=true;setArea('village',545,205);});

  // Keep the game alive while image assets finish loading.
  assets.village.onload=draw;assets.workshop.onload=draw;assets.forest.onload=draw;assets.mountain.onload=draw;
  updateItemCount();$('locationLabel').textContent=areas.workshop.name;draw();
  setInterval(()=>{if($('introOverlay').hidden&&$('finalOverlay').hidden)draw();},120);
})();
