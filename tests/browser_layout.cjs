'use strict';
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const root = path.resolve('public');
const output = path.resolve('browser-preview');
const mime = {'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.xml':'application/xml','.woff2':'font/woff2'};
const server = http.createServer((req,res) => {
  let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); res.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
(async () => {
  fs.mkdirSync(output,{recursive:true});
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.route(/googletagmanager|google-analytics/, route => route.abort());
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    const visit = async route => {
      await page.goto(base+route,{waitUntil:'domcontentloaded'});
      await page.evaluate(() => Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,5000))]));
    };
    for (const width of [320,375,390,430,600,768,1000,1024,1440]) {
      await page.setViewportSize({width,height:900});
      await visit('/');
      if (width === 320) {
        const fontResult = await page.evaluate(async () => {
          const faces = await Promise.all(['400', '700', 'italic 400', 'italic 700'].map(style => document.fonts.load(style + ' 16px "XCharter Preview"')));
          return {loaded:faces.every(list=>list.length>0 && list.every(face=>face.status==='loaded')),family:getComputedStyle(document.body).fontFamily};
        });
        assert(fontResult.loaded, 'All four XCharter faces must load');
        assert(fontResult.family.startsWith('"XCharter Preview"'), 'Body must use XCharter');
      }
      await page.mouse.move(0,0);
      const check = async () => {
        const metrics = await page.evaluate(() => {
          const rect = selector => {const r=document.querySelector(selector).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height};};
          return {width:innerWidth,doc:document.documentElement.scrollWidth,brand:rect('.logo-title'),right:rect('.header-content .right'),header:rect('.page-main-content-top')};
        });
        assert(metrics.doc <= width, 'Page overflow: '+JSON.stringify(metrics));
        assert(metrics.brand.right <= metrics.right.x, 'Brand overlaps navigation: '+JSON.stringify(metrics));
        assert(metrics.brand.bottom <= metrics.header.bottom+1 && metrics.brand.y >= metrics.header.y, 'Brand exceeds header: '+JSON.stringify(metrics));
      };
      await check();
      if ([390,1440].includes(width)) await page.screenshot({path:path.join(output,`home-${width}.png`),fullPage:true});
      if (width<=1000) {
        await page.locator('.menu-bar').click();
        assert.equal(await page.locator('.menu-bar').getAttribute('aria-expanded'),'true');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.menu-bar').getAttribute('aria-expanded'),'false');
      }
      await page.evaluate(()=>scrollTo(0,500));
      await page.waitForTimeout(100);
      await check();
      console.log('Header and homepage passed at '+width+'px, including scrolled state.');
    }
    for (const width of [320,390,768,1440]) {
      await page.setViewportSize({width,height:900});
      await visit('/archives/');
      assert.equal(await page.locator('.research-archive h1').textContent(),'Archives');
      const rows=page.locator('.archive-group li');
      const expected=fs.readdirSync('source/_posts').filter(f=>f.endsWith('.md')).length;
      assert.equal(await rows.count(),expected,'Archive must list every article');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Archive overflow');
      const overlaps=await rows.evaluateAll(items=>items.some(row=>row.querySelector('a').getBoundingClientRect().right>row.querySelector('time').getBoundingClientRect().left));
      assert(!overlaps,'Archive titles overlap dates');
      if([390,1440].includes(width)) await page.screenshot({path:path.join(output,`archives-${width}.png`),fullPage:true});
      console.log('Archives passed at '+width+'px');
    }
    await page.setViewportSize({width:390,height:844});
    await visit('/');
    await page.locator('.mobile .search-popup-trigger').click();
    await page.locator('.search-input').fill('einsum');
    await page.waitForSelector('#search-result a');
    await page.keyboard.press('Escape');
    for(const slug of ['2021-11-18-integrated-gradients','2021-12-25-attn-interpretability-debate','2022-01-15-gnn-ehr','2022-03-20-query2box','2022-05-03-minimalistic-intro-einsum','2024-08-11-softmax-cross-entropy-loss']) {
      await visit('/'+slug+'/');
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
      if(overflow) {
        console.log('Overflow elements', await page.evaluate(() => Array.from(document.querySelectorAll('.article-content *')).filter(e=>e.getBoundingClientRect().right>innerWidth).slice(0,20).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,100),width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right}))));
        await page.screenshot({path:path.join(output,'overflow-'+slug+'.png')});
      }
      assert(!overflow,'Article overflow: '+slug);
    }
    await page.screenshot({path:path.join(output,'article-390.png')});
    assert.deepEqual(errors,[],'Browser JavaScript errors');
    console.log('PASS: responsive layouts, menu, search, six articles and browser JavaScript.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
