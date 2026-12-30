window.ltQrModuleLoaded = true;
window.addEventListener('error', event => { window.ltQrModuleError = event.message || 'Errore JavaScript nel modulo QR'; });
(() => {
'use strict';
const URL_BASE='https://vtqnnuxcufdvqzwmgfct.supabase.co';
const KEY='sb_publishable_rT5p8__FUpQalpPrkLArpw_q9b1_PUk';
const $=id=>document.getElementById(id);
const setup=$('setup-screen');
const mode=$('qr-mode-controls');
const start=$('start-button');
start.hidden=true;
const qrScreen=document.createElement('section');qrScreen.id='qr-organizer-screen';qrScreen.className='screen';qrScreen.hidden=true;
qrScreen.innerHTML='<p class="eyebrow">PARTITA CREATA</p><h2 class="qr-heading">Un solo codice, una fazione per ciascuno</h2><p class="field-help">Fai scansionare questo QR a ogni partecipante. Ogni telefono riceverà una sola assegnazione personale.</p><div id="qr-code-image" class="qr-code"></div><p class="join-code-label">CODICE PARTITA</p><strong id="qr-game-code" class="join-code"></strong><p id="qr-game-url" class="field-help qr-url"></p><button id="qr-copy-link" class="button button-secondary">Copia link di accesso</button><button id="qr-new-game" class="text-button">Avvia un’altra partita</button>';
setup.parentNode.insertBefore(qrScreen,setup.nextSibling);
const joinScreen=document.createElement('section');joinScreen.id='qr-join-screen';joinScreen.className='screen';joinScreen.hidden=true;
joinScreen.innerHTML='<p class="eyebrow">ACCESSO ALLA SPEDIZIONE</p><h2 class="qr-heading">La tua fazione ti aspetta</h2><p class="field-help">Premi una volta sola. La tua assegnazione resterà associata a questo telefono.</p><button id="qr-join-button" class="button button-primary">Scopri la mia fazione →</button><p id="qr-join-error" class="error-message" hidden></p>';
setup.parentNode.insertBefore(joinScreen,qrScreen.nextSibling);
const roleScreen=document.createElement('section');roleScreen.id='qr-role-screen';roleScreen.className='screen reveal-screen';roleScreen.hidden=true;
roleScreen.innerHTML='<p class="eyebrow">QUESTA È LA TUA FAZIONE</p><h2>La tua carta</h2><div class="faction-card"><div class="card-inner"><div class="card-image-wrap"><img id="qr-role-image" alt="" hidden><div id="qr-role-fallback" class="card-fallback"><span class="fallback-symbol">✦</span><span id="qr-role-fallback-name"></span></div></div><div class="card-caption"><span>FAZIONE</span><strong id="qr-role-name"></strong></div></div></div><p class="secret-reminder">Non mostrare questa carta agli altri. Puoi riaprire questo link sullo stesso telefono.</p>';
setup.parentNode.insertBefore(roleScreen,joinScreen.nextSibling);
function show(id){for(const el of document.querySelectorAll('.app-shell > .screen'))el.hidden=el.id!==id;}
async function rpc(name,args){const r=await fetch(URL_BASE+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+KEY},body:JSON.stringify(args)});let data={};try{data=await r.json()}catch{}if(!r.ok)throw new Error(data.message||data.details||'Errore Supabase '+r.status);return Array.isArray(data)?data[0]:data;}
function error(id,msg){$(id).textContent=msg;$(id).hidden=false;}
function uuid(){return crypto.randomUUID?crypto.randomUUID():([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));}
$('qr-shared-choice').addEventListener('click',()=>{mode.hidden=false;$('qr-organizer-panel').hidden=true;start.hidden=false;start.textContent='Inizia assegnazione →';});
$('qr-online-choice').addEventListener('click',()=>{mode.hidden=false;$('qr-organizer-panel').hidden=false;start.hidden=true;});
const createQrGame=async()=>{const button=$('qr-create-game');button.disabled=true;button.textContent='Creazione…';$('qr-setup-error').hidden=true;try{const total=Number($('player-count').value);const game=await rpc('lt_start_game',{p_player_limit:total});if(!game||!game.join_code)throw new Error('Codice partita non ricevuto.');const link=new URL(location.href);link.search='';link.hash='';link.searchParams.set('join',game.join_code);$('qr-game-code').textContent=game.join_code;$('qr-game-url').textContent=link.href;$('qr-code-image').replaceChildren();if(typeof QRCode==='undefined')throw new Error('Generatore QR non caricato: ricarica la pagina.');new QRCode($('qr-code-image'),{text:link.href,width:230,height:230,colorDark:'#21170f',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M});$('qr-copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(link.href);$('qr-copy-link').textContent='Link copiato ✓'}catch{error('qr-setup-error','Copia non disponibile: copia il link visualizzato.')}};show('qr-organizer-screen');}catch(e){error('qr-setup-error',e.message||'Errore durante la creazione.')}finally{button.disabled=false;button.textContent='Crea partita e genera QR →';}};
window.ltCreateQrGame=createQrGame;
$('qr-new-game').addEventListener('click',()=>{history.replaceState(null,'',location.pathname);show('setup-screen');$('qr-organizer-panel').hidden=false;});
const code=new URLSearchParams(location.search).get('join');
if(code){show('qr-join-screen');}
$('qr-join-button').addEventListener('click',async()=>{const button=$('qr-join-button');button.disabled=true;button.textContent='Assegnazione…';$('qr-join-error').hidden=true;try{const normalized=code?.trim().toUpperCase();if(!normalized)throw new Error('Codice partita mancante.');const key='ultimo-tesoro-token-'+normalized;let token=localStorage.getItem(key);if(!token){token=uuid();localStorage.setItem(key,token);}const assignment=await rpc('lt_join_game',{p_join_code:normalized,p_player_token:token});if(!['explorer','guardian'].includes(assignment?.faction))throw new Error('Assegnazione non valida.');const guardian=assignment.faction==='guardian',name=guardian?'Guardiano':'Esploratore',img=$('qr-role-image');$('qr-role-name').textContent=name;$('qr-role-fallback-name').textContent=name;$('qr-role-fallback').hidden=false;img.hidden=true;img.onload=()=>{img.hidden=false;$('qr-role-fallback').hidden=true};img.onerror=()=>{img.hidden=true;$('qr-role-fallback').hidden=false};img.src=guardian?'./assets/guardiano.webp':'./assets/esploratore.webp';show('qr-role-screen');}catch(e){error('qr-join-error',e.message||'Impossibile entrare nella partita.')}finally{button.disabled=false;button.textContent='Scopri la mia fazione →';}});
})();