const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/?test=1', { waitUntil: 'networkidle' });
  await page.waitForSelector('#phaser canvas');
  await page.waitForFunction(() => window.__LAURA_RPG_TEST__?.getPlayer());
  const area = () => page.evaluate(() => window.__LAURA_RPG_TEST__.getArea());
  const exit = async (x,y,to) => {
    await page.evaluate(({x,y}) => window.__LAURA_RPG_TEST__.checkExitTransition(x,y), {x,y});
    assert.equal(await area(), to, 'exit should transition to '+to);
  };

  // Traverse every exit in both directions, including the workshop door.
  await exit(30,300,'village');
  await exit(620,205,'forest');
  await exit(620,220,'mountain');
  await exit(20,205,'forest');
  await exit(20,205,'village');
  await exit(20,205,'workshop');
  assert.equal(await page.locator('#sceneName').innerText(),'Officina di Babbo Natale');

  // Complete the quest through the same NPC, item, object and dialogue handlers.
  await page.evaluate(() => {
    const t=window.__LAURA_RPG_TEST__, S=t.S, m=t.maps;
    const talk=(id,area)=>t.npcTalk(m[area].npcs.find(n=>n.id===id));
    const finish=()=>t.closeDialogue();
    talk('santa','workshop'); finish();
    talk('baker','village'); finish();
    t.selectItem('cookie'); talk('polpetta','village'); finish();
    t.selectItem('key'); t.interactObject(m.workshop.objects[0]); finish();
    t.selectItem('ledger'); talk('postman','village'); finish();
    t.transition('forest',m.forest.spawn);
    t.interactObject(m.forest.objects[0]); finish();
    t.selectItem('bell'); talk('brina','forest'); finish();
    t.transition('mountain',m.mountain.spawn);
    talk('depot','mountain'); finish();
    t.transition('village',m.village.spawn);
    talk('laura','village'); finish();
    if(!S.flags.final) throw new Error('Final quest flag was not set');
    if(!S.inventory.some(i=>i.id==='tickets')) throw new Error('Reward tickets missing');
  });
  assert.equal(await page.evaluate(()=>window.__LAURA_RPG_TEST__.S.flags.final),true);
  assert.deepEqual(errors,[],'no uncaught browser errors during full quest');
  await browser.close();

  // Check real viewport coverage on phone-sized portrait and landscape screens.
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const portrait=await mobile.locator('.rotate-notice').evaluate(el=>{
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return {display:s.display,position:s.position,width:Math.round(r.width),height:Math.round(r.height),vw:innerWidth,vh:innerHeight};
  });
  assert.equal(portrait.display,'flex');
  assert.equal(portrait.position,'fixed');
  assert.equal(portrait.width,portrait.vw);
  assert.ok(portrait.height>=portrait.vh-2);
  await mobile.setViewportSize({width:844,height:390});
  await mobile.waitForTimeout(100);
  const landscape=await mobile.locator('#game-root').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return {width:Math.round(r.width),height:Math.round(r.height),vw:innerWidth,vh:innerHeight,notice:getComputedStyle(document.querySelector('.rotate-notice')).display};
  });
  assert.equal(landscape.notice,'none');
  assert.equal(landscape.width,landscape.vw);
  assert.ok(landscape.height>=landscape.vh-2);
  await mobile.close();
  console.log('PASS: all exits, full quest, reward, iPhone portrait overlay, landscape viewport, no JS errors');
})().catch(e=>{console.error(e);process.exit(1);});
