// Vintly's one-minute promo film (app-blueprints repo-site PROMO.md): Jonas, invented, wants his things sold fast,
// without digging the web for details or editing photos. The app's part is the real Vintly.js in the Scriptable
// emulator with scenario.js's invented items and its fixed answers for Claude, OpenAI's image model and Vinted.
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const path = require('path');
const FX = path.join(__dirname, 'fixtures');
const label = (t) => `[...document.querySelectorAll('#itemsheet .fl > span, #itemsheet .fld > span')].find((s) => s.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const SHEET = `document.querySelector('#itemsheet')`;

module.exports = {
  voice: 'af_heart',
  say: [['\\bVintly\\b', 'Vintlee'], ['\\bJonas\\b', 'Yonas']],   // spelled for the voice; captions keep the real names
  tagline: ['Snap.', 'Price.', 'Sell.'],
  site: {
    headline: 'Jonas sells a jacket in a minute',
    lead: 'He wants his things gone by the weekend, without searching the web for sizes or editing a single photo. Watch Vintly do both, then post it.',
    label: 'Jonas photographs a denim jacket, sneakers and a teapot; Vintly sorts the photos, removes the background, writes and prices the listing, and posts it on Vinted',
    note: 'Vintly\'s real screens, recorded in the Scriptable emulator with sample items and scripted AI answers. The voice is synthetic. Not affiliated with Vinted.',
  },
  shot: { empty: true, state: { next: 'jacket' }, look: { autoPrepare: false } },   // one item prepared, by a tap, as told
  intro: { question: 'Got things to sell,<br>and no time to sell them?', vo: 'Got things to sell, and no time to sell them? Meet Vintly.', cue: 'Meet' },
  problem: {
    title: 'Meet Jonas.', line: 'He\'s clearing out his flat, and wants it gone by the weekend.',
    vo: 'Jonas is clearing out his flat: a denim jacket, white sneakers, a teapot nobody uses. Selling them means digging the internet for sizes and materials, and editing every photo. He\'d rather not.',
    props: [{ img: 'docs/site/fixtures/a1.jpg', label: 'Denim jacket', cue: 'denim' }, { img: 'docs/site/fixtures/b1.jpg', label: 'White sneakers', cue: 'white' }, { img: 'docs/site/fixtures/c1.jpg', label: 'Teapot nobody uses', cue: 'teapot' }],
    chores: [{ icon: '🔎', text: 'Digging the web for sizes and materials', cue: 'digging' }, { icon: '🖼️', text: 'Editing every photo', cue: 'editing' }],
    strike: 'not',
  },
  chapters: [
    { id: 'snap', kick: 'Snap', title: 'Snap.', line: 'Two photos of each thing. ✦ AI sorts them into items.', min: 6,
      vo: 'So he snaps two photos of each. Vintly sorts them into three items by itself.',
      run: async (h) => {
        await h.wait(700);
        await h.page.setInputFiles('#pickLib', ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].map((k) => path.join(FX, k + '.jpg')));
        await h.until(`document.querySelectorAll('#batchsheet .grp-item').length === 3 && !document.querySelector('#batchsheet .working')`);
        await h.at(h.hold - 1500);
        await h.tap('[data-act="batchmake"]', 0);
        await h.until(`document.querySelectorAll('.card').length === 3`);
      } },
    { id: 'clean', kick: 'Clean', title: 'No photo editing.', line: 'The background goes. The jacket keeps its own pixels.', min: 7,
      vo: 'One tap on Prepare, and the bedroom floor is gone. The jacket keeps its own pixels. No photo editor needed.',
      run: async (h) => {
        const jacket = JSON.parse(h.files.get(h.sc.DIR + '/items.json').toString()).find((x) => x.hint === 'denim jacket');
        Object.assign(h.state, { masks: ['a1', 'a2'], next: 'jacket', slow: 900 });   // the first photo is clean as the voice says "gone"
        await h.tap(`[data-act="open"][data-v="${jacket.id}"]`, 750);
        await h.tap('#itemsheet [data-act="prepare"]', 0);
        await h.until(`!!document.querySelector('#itemsheet .ailbl') && !document.querySelector('#itembusy .steps')`, 60000);
        h.state.slow = 0;
        const p1 = jacket.photos[0].id;                                // before and after, with the photo's own switch
        await h.at(4900); await h.tap(`#itemsheet [data-act="phuse"][data-p="${p1}"][data-v="orig"]`, 0);
        await h.at(6300); await h.tap(`#itemsheet [data-act="phuse"][data-p="${p1}"][data-v="clean"]`, 0);
      } },
    { id: 'details', kick: 'Write', title: 'No digging the web.', line: 'The listing written in two languages, its details looked up online.', min: 7,
      vo: 'It writes the listing in two languages, then looks the jacket up on the web for its material and measurements.',
      run: async (h) => {
        await h.scrollIn(SHEET, label('Title'), 110, 1500);
        await h.wait(Math.max(1300, (h.hold - h.since()) / 2 - 900));
        await h.scrollIn(SHEET, `document.querySelector('#itemsheet .specs')`, 150, 1700);
      } },
    { id: 'fields', kick: 'Price', title: 'Price.', line: 'A price a bit under the usual, and Vinted\'s own fields, filled.', min: 6,
      vo: 'It prices it just under the usual, and fills in category, brand, size and colour from Vinted\'s own lists.',
      run: async (h) => {
        await h.scrollIn(SHEET, `document.querySelector('#itemsheet [data-k="price"]')`, 300, 1500);
        await h.wait(Math.max(1400, (h.hold - h.since()) / 2 - 900));
        await h.scrollIn(SHEET, label('Category'), 90, 1800);
      } },
    { id: 'post', kick: 'Post', title: 'Sell.', line: 'Tap Post, then once more to confirm.', min: 5.5,
      vo: 'He taps Post, once more to confirm, and it\'s live.',
      run: async (h) => {
        await h.scrollIn(SHEET, `document.querySelector('#itemsheet [data-act="post"]')`, 520, 900);
        await h.tap('#itemsheet [data-act="post"]', 700);
        await h.tap('#itemsheet [data-act="post"]', 0);
        await h.until(`!!document.querySelector('#itemsheet .banner.ok')`, 60000);
        await h.page.evaluate(() => document.querySelector('#itemsheet').scrollTo({ top: 0, behavior: 'smooth' }));
      } },
  ],
  outro: {
    vo: 'Vintly. Snap, price, sell. Free and open source, for your iPhone.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'Bring your own Claude or OpenAI key'],
    url: 'gadominas.github.io/Vintly',
    fine: 'Sample items, with the AI\'s answers scripted. Vintly is not affiliated with Vinted.',
  },
};
