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
  const walkExit = async (startX,startY,direction,to,expectedStart=null) => {
    if (startX === null) {
      const actualSpawn = await page.evaluate(() => { const t=window.__LAURA_RPG_TEST__,p=t.getPlayer(); return {sprite:{x:p.x,y:p.y},body:{x:p.body.x,y:p.body.y,left:p.body.left,right:p.body.right,top:p.body.top,bottom:p.body.bottom},area:t.getArea(),lastLoad:t.getLastAreaLoad(),loadErrors:t.getAreaLoadErrors()}; });
      assert.deepEqual(actualSpawn.sprite, expectedStart, 'scene transition must place the player at the authored spawn; diagnostics: '+JSON.stringify(actualSpawn));
      const stopped=await page.evaluate(()=>{const t=window.__LAURA_RPG_TEST__,p=t.getPlayer();return {movement:t.getTestMovement(),vx:p.body.velocity.x,vy:p.body.velocity.y};});
      assert.deepEqual(stopped,{movement:null,vx:0,vy:0},'scene transition must cancel held movement and stop the player');
    } else {
      const synced = await page.evaluate(({x,y}) => window.__LAURA_RPG_TEST__.setPlayerPosition(x,y), {x:startX,y:startY});
      assert.equal(synced.x,startX,'test sprite x must be positioned');
      assert.equal(synced.y,startY,'test sprite y must be positioned');
      assert.ok(Number.isFinite(synced.bodyX)&&Number.isFinite(synced.bodyY),'Arcade body must be synchronized to the positioned sprite');
    }
    const applied = await page.evaluate(({direction}) => window.__LAURA_RPG_TEST__.setTestMovement(direction,true), {direction});
    assert.deepEqual(applied, direction==='left'?{x:-1,y:0}:direction==='right'?{x:1,y:0}:direction==='up'?{x:0,y:-1}:{x:0,y:1}, 'test movement hook must accept '+direction);
    const expectedVelocity = direction==='left'?-105:direction==='right'?105:direction==='up'?-105:105;
    await page.waitForTimeout(120);
    const observedVelocity = await page.evaluate(() => {
      const p=window.__LAURA_RPG_TEST__.getPlayer();
      return {x:p.body.velocity.x,y:p.body.velocity.y,body:{left:p.body.left,right:p.body.right,top:p.body.top,bottom:p.body.bottom},runtime:window.__LAURA_RPG_TEST__.getRuntimeState()};
    });
    assert.equal(direction==='left'||direction==='right'?observedVelocity.x:observedVelocity.y,expectedVelocity,
      'Phaser Arcade collision resolution must preserve requested movement '+direction+'; observed '+JSON.stringify(observedVelocity));
    try {
      await page.waitForFunction(expected => window.__LAURA_RPG_TEST__?.getArea()===expected, to, {timeout:4000});
    } catch (error) {
      const state = await page.evaluate(() => {
        const t=window.__LAURA_RPG_TEST__, p=t.getPlayer();
        return {area:t.getArea(),x:p.x,y:p.y,velocity:{x:p.body.velocity.x,y:p.body.velocity.y},testMovement:t.getTestMovement(),flags:t.S.flags};
      });
      throw new Error('Exit '+direction+' to '+to+' failed: '+JSON.stringify(state)+'; '+error.message);
    } finally { await page.evaluate(() => window.__LAURA_RPG_TEST__.setTestMovement('left',false)); }
    assert.equal(await area(),to,'walking through exit should transition to '+to);
  };

  // Every NPC sprite must keep Phaser's DataManager intact; scene cleanup calls destroy() on these sprites.\n  const npcDataIntegrity=await page.evaluate(()=>window.__LAURA_RPG_TEST__.getActors().every(a=>a.data&&typeof a.data.destroy==='function'&&a.npcData&&typeof a.npcData.id==='string'));\n  assert.ok(npcDataIntegrity,'NPC metadata must not overwrite Phaser GameObject.data / DataManager');\n\n  // Physically walk through every exit using the real Phaser movement/collision loop.
  // Begin outside the doorway's body-overlap trigger: x=70 already overlaps
  // the exit with the player's 22px Arcade body and would transition before moving.
  await walkExit(90,305,'left','village');
  await walkExit(null,null,'right','forest',{x:570,y:195});
  await walkExit(570,220,'right','mountain');
  await walkExit(70,205,'left','forest');
  await walkExit(70,205,'left','village');
  await walkExit(70,205,'left','workshop');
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
  // Check real viewport coverage in a second context before closing Chromium.

  // Check real viewport coverage on phone-sized portrait and landscape screens.
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.goto('http://127.0.0.1:4173/?test=1',{waitUntil:'networkidle'});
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

  // Touch pad: ensure compact controls are visible, suppress iOS copy selection,
  // and move the actual Phaser player via a held pointer on a landscape phone viewport.
  await mobile.waitForFunction(() => window.__LAURA_RPG_TEST__?.getPlayer());
  const touchPad=await mobile.locator('[data-move="right"]').evaluate(el=>({
    display:getComputedStyle(document.querySelector('.mobile-controls')).display,
    width:Math.round(el.getBoundingClientRect().width),
    userSelect:getComputedStyle(el).userSelect,
    webkitUserSelect:getComputedStyle(el).webkitUserSelect,
    touchAction:getComputedStyle(el).touchAction,
    calloutRule:await fetch(document.querySelector('link[rel="stylesheet"]').href).then(r=>r.text()).then(css=>/#game-root(?:\s*,\s*#game-root\s*\*)?\s*\{[^}]*-webkit-touch-callout\s*:\s*none\s*;/s.test(css)&&/#game-root\s+button\s*\{[^}]*-webkit-touch-callout\s*:\s*none\s*;/s.test(css))
  }));
  assert.equal(touchPad.display,'flex','touch pad must be visible in landscape');
  assert.ok(touchPad.width<=32,'touch arrows must remain compact');
  assert.equal(touchPad.userSelect,'none');
  assert.equal(touchPad.webkitUserSelect,'none');
  // Chromium does not expose this iOS-only property through computed style;
  // inspect the authored CSS declaration without claiming real Safari coverage.
  assert.equal(await touchPad.calloutRule,true,'game stylesheet must disable iOS WebKit touch callouts on the game surface and controls');
  assert.equal(touchPad.touchAction,'none');
  const beforeTouch=await mobile.evaluate(()=>window.__LAURA_RPG_TEST__.getPlayer().x);
  await mobile.locator('[data-move="right"]').dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,button:0});
  await mobile.waitForTimeout(300);
  await mobile.locator('[data-move="right"]').dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true,button:0});
  const afterTouch=await mobile.evaluate(()=>window.__LAURA_RPG_TEST__.getPlayer().x);
  assert.ok(afterTouch>beforeTouch,'held touch arrow must move the Phaser player');

  // PWA metadata and safe-area declarations are checked without pretending this
  // browser context is an installed iOS Home Screen app or a physical iPhone.
  const pwa=await mobile.evaluate(async()=>{
    const manifestLink=document.querySelector('link[rel="manifest"]');
    const manifest=await (await fetch(manifestLink.href)).json();
    const css=[...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join('\\n')}catch{return ''}}).join('\\n');
    return {viewport:document.querySelector('meta[name="viewport"]').content,display:manifest.display,orientation:manifest.orientation,icon:manifest.icons?.[0]?.src,hasSafeArea:/env\(safe-area-inset-(top|right|bottom|left)/.test(css)};
  });
  assert.match(pwa.viewport,/viewport-fit=cover/);
  assert.equal(pwa.display,'standalone');
  assert.equal(pwa.orientation,'landscape');
  assert.ok(pwa.icon,'manifest must declare an app icon');
  assert.ok(pwa.hasSafeArea,'landscape layout must account for all safe-area insets');
  await mobile.close();
  await browser.close();
  console.log('PASS: all exits, full quest, reward, iPhone portrait overlay, landscape viewport, no JS errors');
})().catch(e=>{console.error(e);process.exit(1);});
