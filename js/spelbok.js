/**
 * spelbok.js
 * Huvudmotor för ALTROND Spelbok — En krönika i sex böcker
 * Hanterar karaktärsskapande, Minnesankare, Gudabundenhet, strid, prov och Krönikemärken.
 */

const Spelbok = (() => {

  let aktivBokId = 'bok1';
  let allaParagrafer = [];
  let bokData = null;
  let aktuellParagraf = null;
  let spelState = { paragrafId: 1, besokta: [] };

  let valtKallId = 'kartritare';
  let valdaFardigheter = ['stjarnlasning', 'kall_skarpa'];
  let valtPosDragId = null;
  let valtNegDragId = null;
  let importeradeBok1Marken = [];
  let bok1PrologHtmlCache = null;

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const UNLOCK_KEY = 'altrond_avklarade_bocker';

  const MAX_SKALVNINGAR = 18;

  const GRUNDTAL_ORD = [
    'noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio',
    'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton'
  ];

  const ORDNINGSTAL_ORD = [
    'ingen', 'första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte', 'sjunde', 'åttonde', 'nionde',
    'tionde', 'elfte', 'tolfte', 'trettonde', 'fjortonde', 'femtonde', 'sextonde', 'sjuttonde', 'artonde', 'nittonde'
  ];

  function storBegynnelse(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  function hamtaAktuellaSkalvningar() {
    const cfg = (typeof KaraktarManager !== 'undefined' && KaraktarManager.hamtaAktivBokKonfig)
      ? KaraktarManager.hamtaAktivBokKonfig()
      : null;
    let n = (cfg && typeof cfg.startSkalvningar === 'number') ? cfg.startSkalvningar : 0;
    if (spelState && typeof spelState.skalvningar === 'number' && spelState.skalvningar > n) {
      n = spelState.skalvningar;
    }
    if (Array.isArray(allaParagrafer) && spelState && Array.isArray(spelState.besokta)) {
      for (const bid of spelState.besokta) {
        const p = allaParagrafer.find(x => x.id === bid);
        if (p && typeof p.skalvning_nr === 'number' && p.skalvning_nr > n) {
          n = p.skalvning_nr;
        }
      }
    }
    if (aktuellParagraf && typeof aktuellParagraf.skalvning_nr === 'number' && aktuellParagraf.skalvning_nr > n) {
      n = aktuellParagraf.skalvning_nr;
    }
    return Math.max(0, Math.min(MAX_SKALVNINGAR, n));
  }

  const STANDARD_BARARE = {
    bok1: 'Sorin',
    bok2: 'Khorik Kalskarir',
    bok3: 'Taravel av Tirven-os',
    bok4: 'Tielvren Rieldasas',
    bok5: 'Brandkima Brandgyrkim',
    bok6: 'Isulva Isuldrimras'
  };

  function sparaBararNamn(bokId, namn) {
    const rent = String(namn || '').trim();
    if (!bokId || !rent) return;
    try {
      const sp = JSON.parse(localStorage.getItem('altrond_barare_namn') || '{}');
      sp[bokId] = rent;
      localStorage.setItem('altrond_barare_namn', JSON.stringify(sp));
    } catch (e) {}
  }

  function sparaBararNamnFranKort(bokId, kortText) {
    if (!bokId || !kortText) return;
    const m = String(kortText).match(/ALTROND\s+BOK\s+[IV]+\s*[·•\-]\s*([^·•(]+?)(?:\s*\(|\s*[·•]|$)/i);
    if (m && m[1] && m[1].trim()) {
      sparaBararNamn(bokId, m[1].trim());
    }
  }

  function hamtaBararNamn(bokId) {
    try {
      const raw = localStorage.getItem(`altrond_${bokId}_karaktar`);
      if (raw) {
        const k = JSON.parse(raw);
        if (k && k.namn && k.namn.trim()) return k.namn.trim();
      }
      const sp = JSON.parse(localStorage.getItem('altrond_barare_namn') || '{}');
      if (sp && sp[bokId] && sp[bokId].trim()) return sp[bokId].trim();
      const kort = localStorage.getItem(`altrond_${bokId}_inklistrat_kort`);
      if (kort) {
        const m = kort.match(/ALTROND\s+BOK\s+[IV]+\s*[·•\-]\s*([^·•(]+?)(?:\s*\(|\s*[·•]|$)/i);
        if (m && m[1] && m[1].trim()) return m[1].trim();
      }
    } catch (e) {}
    return STANDARD_BARARE[bokId] || 'bäraren';
  }

  function svenskGenitiv(namn) {
    const s = String(namn || '').trim();
    if (!s) return '';
    return /[sxzSXZ]$/.test(s) ? s : `${s}s`;
  }

  function interpoleraSkalvningar(text) {
    if (!text || typeof text !== 'string' || !text.includes('{{')) return text;
    const n = hamtaAktuellaSkalvningar();
    const kvar = Math.max(0, MAX_SKALVNINGAR - n);
    const grundOrd = GRUNDTAL_ORD[n] || String(n);
    const senasteOrd = ORDNINGSTAL_ORD[n] || `${n}:e`;
    const nastaOrd = ORDNINGSTAL_ORD[Math.min(MAX_SKALVNINGAR, n + 1)] || `${n + 1}:e`;
    const kvarOrd = GRUNDTAL_ORD[kvar] || String(kvar);
    const skalvFras = n === 0 ? 'inga skälvningar' : (n === 1 ? 'en skälvning' : `${grundOrd} skälvningar`);
    const kvarFras = kvar === 0 ? 'inga skälvningar kvar' : (kvar === 1 ? 'en skälvning kvar' : `${kvarOrd} skälvningar kvar`);

    const b1 = hamtaBararNamn('bok1');
    const b2 = hamtaBararNamn('bok2');
    const b3 = hamtaBararNamn('bok3');
    const b4 = hamtaBararNamn('bok4');
    const b5 = hamtaBararNamn('bok5');
    const forraMap = { bok2: b1, bok3: b2, bok4: b3, bok5: b4, bok6: b5 };
    const forra = forraMap[aktivBokId] || b1;

    const karta = {
      skalvningar: String(n),
      skalvningar_ord: grundOrd,
      Skalvningar_ord: storBegynnelse(grundOrd),
      skalvningar_fras: skalvFras,
      Skalvningar_fras: storBegynnelse(skalvFras),
      senaste_skalvning: senasteOrd,
      Senaste_skalvning: storBegynnelse(senasteOrd),
      senaste_skalvning_nr: String(n),
      nasta_skalvning: nastaOrd,
      Nasta_skalvning: storBegynnelse(nastaOrd),
      kvar_skalvningar: String(kvar),
      kvar_skalvningar_ord: kvarOrd,
      Kvar_skalvningar_ord: storBegynnelse(kvarOrd),
      kvar_skalvningar_fras: kvarFras,
      Kvar_skalvningar_fras: storBegynnelse(kvarFras),
      max_skalvningar: String(MAX_SKALVNINGAR),
      max_skalvningar_ord: GRUNDTAL_ORD[MAX_SKALVNINGAR],
      bok1_barare: b1,
      bok1_barare_genitiv: svenskGenitiv(b1),
      bok2_barare: b2,
      bok2_barare_genitiv: svenskGenitiv(b2),
      bok3_barare: b3,
      bok3_barare_genitiv: svenskGenitiv(b3),
      bok4_barare: b4,
      bok4_barare_genitiv: svenskGenitiv(b4),
      bok5_barare: b5,
      bok5_barare_genitiv: svenskGenitiv(b5),
      forra_bararen: forra,
      forra_bararen_genitiv: svenskGenitiv(forra)
    };

    return text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (match, nyckel) => (
      Object.prototype.hasOwnProperty.call(karta, nyckel) ? karta[nyckel] : match
    ));
  }

  const SERIE_BOCKER = [
    {
      id: 'bok1',
      nummer: 'Bok I',
      titel: 'En slocknad stjärna',
      rike: 'Umbryt → Nedrynn',
      meta: '350 paragrafer · Skälvning 1–2',
      omslag: 'assets/bilder/precatio5592_fantasy_landscape_portray_the_sacred_temple_of_D_206dc1a8-9a09-4582-b1ed-b9fe6f48afb1_0.jpg',
      kraver: null,
      spelbar: true
    },
    {
      id: 'bok2',
      nummer: 'Bok II',
      titel: 'Under Malgurds sten',
      rike: 'Skarntal → Cavrallon',
      meta: '350 paragrafer · Skälvning 3–5',
      omslag: 'assets/bilder/precatio5592_A_majestic_mountain_landscape_with_towering_snow_44e83909-0822-4582-a2e4-d2c8182da17f_0.jpg',
      kraver: 'bok1',
      kraverNamn: 'Bok I',
      spelbar: true
    },
    {
      id: 'bok3',
      nummer: 'Bok III',
      titel: 'Där tidvattnet stannar',
      rike: 'Taravoss → Sundvar',
      meta: '350 paragrafer · Skälvning 6–8',
      omslag: 'assets/bilder/precatio5592_A_dramatic_seascape_of_narrow_straits_and_stormy_dde6c8c2-ad8b-41d2-997a-7967f001ed33_2.jpg',
      kraver: 'bok2',
      kraverNamn: 'Bok II',
      spelbar: true
    },
    {
      id: 'bok4',
      nummer: 'Bok IV',
      titel: 'De bortglömda stigarna',
      rike: 'Veyrdhal → Dalviren',
      meta: '350 paragrafer · Skälvning 9–11',
      omslag: 'assets/bilder/precatio5592_A_fantasy_landscape_dark_woods_big_tree_houses_-_764ff26a-d4cc-4778-a6d5-c652d8573a3a_1.jpg',
      kraver: 'bok3',
      kraverNamn: 'Bok III',
      spelbar: true
    },
    {
      id: 'bok5',
      nummer: 'Bok V',
      titel: 'Klyftan och runorna',
      rike: 'Askravel → Altarg & Bragenor',
      meta: '350 paragrafer · Skälvning 12–14',
      omslag: 'assets/bilder/precatio5592_Fantasy_landscape_a_barren_land_of_burnt_ember_a_94e8a064-b08f-4861-ae81-d5653f370598_0.jpg',
      kraver: 'bok4',
      kraverNamn: 'Bok IV',
      spelbar: true
    },
    {
      id: 'bok6',
      nummer: 'Bok VI',
      titel: 'Nollpunkten',
      rike: 'Isvaldrim → Eryndral → Altrum',
      meta: '350 paragrafer · Skälvning 15–18',
      omslag: 'assets/bilder/precatio5592_A_castle_made_of_ice_shimmering_ice_blue_halls_c_41ea5300-2c2d-497a-a943-03ed48a82006_1.jpg',
      kraver: 'bok5',
      kraverNamn: 'Bok V',
      spelbar: true
    }
  ];

  function hamtaAvklaradeBocker() {
    try {
      const raw = localStorage.getItem(UNLOCK_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function markeraBokAvklarad(bokId) {
    try {
      const k = KaraktarManager.hamtaKaraktar();
      if (k && k.namn) sparaBararNamn(bokId, k.namn);
    } catch (e) {}
    const arr = hamtaAvklaradeBocker();
    if (!arr.includes(bokId)) {
      arr.push(bokId);
      localStorage.setItem(UNLOCK_KEY, JSON.stringify(arr));
      return true;
    }
    return false;
  }

  const ADMIN_KEY = 'altrond_admin_mode';

  function arAdminLage() {
    try {
      return localStorage.getItem(ADMIN_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function sattAdminLage(aktiv, visaNotis = true) {
    try {
      if (aktiv) localStorage.setItem(ADMIN_KEY, '1');
      else localStorage.removeItem(ADMIN_KEY);
    } catch (e) {}
    renderaBokhylla();
    if (visaNotis) {
      visaToast(aktiv ? 'Admin-läge aktiverat — alla böcker är nu klickbara.' : 'Admin-läge avstängt — normal spelarvy aktiv.', 'gold');
    }
  }

  function initAdminLage() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1' || params.get('admin') === 'true') {
        localStorage.setItem(ADMIN_KEY, '1');
      } else if (params.get('admin') === '0' || params.get('admin') === 'false') {
        localStorage.removeItem(ADMIN_KEY);
      }
    } catch (e) {}

    // Diskret växling: 3 snabba klick på huvudrubriken "ALTROND" på startsidan
    const titelRubrik = document.querySelector('#page-titel .title-main');
    if (titelRubrik) {
      let klick = 0;
      let timer = null;
      titelRubrik.style.cursor = 'pointer';
      titelRubrik.addEventListener('click', () => {
        klick += 1;
        clearTimeout(timer);
        if (klick >= 3) {
          klick = 0;
          sattAdminLage(!arAdminLage(), true);
        } else {
          timer = setTimeout(() => { klick = 0; }, 900);
        }
      });
    }

    // Tangentbordsväxling: Shift + A när startsidan är aktiv (ej i textfält)
    document.addEventListener('keydown', (e) => {
      if (!e.shiftKey || e.key.toLowerCase() !== 'a') return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (!document.getElementById('page-titel')?.classList.contains('active')) return;
      e.preventDefault();
      sattAdminLage(!arAdminLage(), true);
    });
  }

  function arBokUpplast(bok) {
    if (arAdminLage()) return true;
    if (!bok.spelbar) return false;
    if (!bok.kraver) return true;
    return hamtaAvklaradeBocker().includes(bok.kraver);
  }

  function hamtaSparadBokInfo(bokId) {
    try {
      const kRaw = localStorage.getItem(`altrond_${bokId}_karaktar`);
      const sRaw = localStorage.getItem(`altrond_${bokId}_state`);
      if (!kRaw || !sRaw) return null;
      const k = JSON.parse(kRaw);
      const s = JSON.parse(sRaw);
      if (k && s && s.paragrafId) return { namn: k.namn, paragrafId: s.paragrafId };
    } catch (e) {}
    return null;
  }

  function renderaBokhylla() {
    const grid = document.getElementById('book-shelf-grid');
    if (!grid) return;
    const avklarade = hamtaAvklaradeBocker();
    const admin = arAdminLage();

    // Visa en tydlig men diskret admin-rad överst på bokhyllan när admin-läge är på
    let adminBar = document.getElementById('admin-mode-bar');
    if (admin) {
      if (!adminBar) {
        adminBar = document.createElement('div');
        adminBar.id = 'admin-mode-bar';
        adminBar.className = 'admin-mode-bar';
        grid.parentElement?.insertBefore(adminBar, grid);
      }
      adminBar.innerHTML = `
        <span>✦ <strong>Admin-läge aktivt</strong> &middot; Alla sex böcker är upplåsta och klickbara för författaren.</span>
        <button type="button" class="btn btn-sm" id="btn-stang-admin">Visa spelarvy (stäng av admin)</button>
      `;
      adminBar.querySelector('#btn-stang-admin')?.addEventListener('click', () => sattAdminLage(false, true));
    } else if (adminBar) {
      adminBar.remove();
    }

    grid.innerHTML = SERIE_BOCKER.map(bok => {
      const upplast = arBokUpplast(bok);
      const klar = avklarade.includes(bok.id);
      const sparad = (upplast && bok.spelbar) ? hamtaSparadBokInfo(bok.id) : null;

      let ribbonHtml = '';
      if (klar) {
        ribbonHtml = '<span class="cover-status-ribbon done">✦ Fullbordad</span>';
      } else if (admin && !bok.spelbar) {
        ribbonHtml = '<span class="cover-status-ribbon">Admin · Kommande</span>';
      } else if (admin && bok.kraver && !avklarade.includes(bok.kraver)) {
        ribbonHtml = '<span class="cover-status-ribbon">Admin · Upplåst</span>';
      } else if (!upplast) {
        ribbonHtml = `<span class="cover-status-ribbon locked-pill">${bok.spelbar ? 'Låst' : 'Kommande'}</span>`;
      } else if (sparad) {
        ribbonHtml = `<span class="cover-status-ribbon">§ ${sparad.paragrafId}</span>`;
      }

      let bottomHtml = '';
      if (upplast && bok.spelbar) {
        bottomHtml = `
          <div class="cover-actions">
            ${sparad
              ? `<button type="button" class="btn btn-primary" data-cover-continue="${bok.id}">› Fortsätt som ${sparad.namn}</button>
                 <button type="button" class="btn btn-sm" data-cover-open="${bok.id}">✦ Börja ny läsning</button>`
              : `<button type="button" class="btn btn-primary" data-cover-open="${bok.id}">✦ Öppna ${bok.nummer}</button>`}
          </div>
        `;
      } else if (admin && !bok.spelbar) {
        bottomHtml = `
          <div class="cover-actions">
            <button type="button" class="btn btn-sm" data-cover-preview="${bok.id}">✦ Admin-förhandsvisning</button>
          </div>
        `;
      } else {
        const orsak = bok.spelbar
          ? `Låses upp när du slutför ${bok.kraverNamn}`
          : `Låses upp i kommande utgåva efter ${bok.kraverNamn}`;
        bottomHtml = `<div class="cover-locked-note">${orsak}</div>`;
      }

      return `
        <article class="book-cover-card ${upplast ? 'unlocked' : 'locked'}" data-bok-card="${bok.id}">
          <div class="cover-top-band">
            <span class="cover-series">ALTROND</span>
            <span class="cover-roman">${bok.nummer}</span>
          </div>
          <div class="cover-art-frame">
            <img src="${bok.omslag}" alt="Omslagsbild till ${bok.nummer}: ${bok.titel}" loading="lazy">
            ${ribbonHtml}
          </div>
          <h2 class="cover-title">${bok.titel}</h2>
          <div class="cover-realm">${bok.rike}</div>
          <div class="cover-meta">${bok.meta}</div>
          ${bottomHtml}
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-cover-open]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await valjBok(btn.dataset.coverOpen, false);
        visaProlog(false);
      });
    });

    grid.querySelectorAll('[data-cover-preview]').forEach(btn => {
      btn.addEventListener('click', () => {
        const b = SERIE_BOCKER.find(x => x.id === btn.dataset.coverPreview);
        if (!b) return;
        visaToast(`${b.nummer}: ${b.titel} (${b.rike}) — ännu ej skriven. Säg till när vi ska bygga den!`, 'gold');
      });
    });

    // Gör hela omslagskortet klickbart för upplåsta/admin-böcker
    grid.querySelectorAll('.book-cover-card.unlocked').forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const primary = card.querySelector('[data-cover-continue], [data-cover-open], [data-cover-preview]');
        primary?.click();
      });
    });

    grid.querySelectorAll('[data-cover-continue]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await valjBok(btn.dataset.coverContinue, false);
        const k = KaraktarManager.laddaKaraktar();
        const s = laddaSpelState();
        if (k && s) {
          spelState = s;
          visaSida('spel');
          gaTillParagraf(s.paragrafId);
        } else {
          visaProlog(false);
        }
      });
    });

    // Synka eventuell sparad vandrare i Fria stigar-sektionen på startsidan
    try {
      const owRaw = localStorage.getItem('altrond_fria_stigar_v1');
      const owBtn = document.getElementById('ow-shelf-primary-btn');
      const owHint = document.getElementById('ow-shelf-save-hint');
      const owRib = document.getElementById('ow-shelf-ribbon');
      if (owRaw && owBtn) {
        const ow = JSON.parse(owRaw);
        if (ow && ow.namn) {
          owBtn.textContent = `› Fortsätt som ${ow.namn} (Dag ${ow.dag || 1})`;
          if (owHint) owHint.textContent = `Pågående vandring · ${ow.silver || 0} silver · ${ow.besokta ? ow.besokta.length : 1}/36 platser besökta`;
          if (owRib) owRib.textContent = `✦ Dag ${ow.dag || 1}`;
        }
      }
    } catch (e) {}
  }

  // ============================================================
  // INIT & BOKVÄLJARE
  // ============================================================
  async function init() {
    const prologBodyEl = document.getElementById('prolog-body');
    if (prologBodyEl && !bok1PrologHtmlCache) {
      bok1PrologHtmlCache = prologBodyEl.innerHTML;
    }

    initAdminLage();
    bindaGlobalaKnappar();

    const senastValdBok = localStorage.getItem('altrond_aktiv_bok') || 'bok1';
    const avkl = hamtaAvklaradeBocker();
    const admin = arAdminLage();
    let startBok = 'bok1';
    if (senastValdBok === 'bok6' && (admin || avkl.includes('bok5'))) startBok = 'bok6';
    else if (senastValdBok === 'bok5' && (admin || avkl.includes('bok4'))) startBok = 'bok5';
    else if (senastValdBok === 'bok4' && (admin || avkl.includes('bok3'))) startBok = 'bok4';
    else if (senastValdBok === 'bok3' && (admin || avkl.includes('bok2'))) startBok = 'bok3';
    else if (senastValdBok === 'bok2' && (admin || avkl.includes('bok1'))) startBok = 'bok2';
    await valjBok(startBok, false);
    renderaBokhylla();

    // Direktlänk till specifik bok & paragraf (t.ex. ?bok=bok1&p=54 för att testa gåtor/pussel direkt!)
    try {
      const params = new URLSearchParams(window.location.search);
      const reqBok = params.get('bok');
      const reqP = parseInt(params.get('p') || '', 10);
      if (reqP > 0) {
        if (reqBok && ['bok1', 'bok2', 'bok3', 'bok4', 'bok5', 'bok6'].includes(reqBok)) {
          await valjBok(reqBok, false);
        }
        if (hamtaParagraf(reqP)) {
          let k = KaraktarManager.laddaKaraktar();
          let s = laddaSpelState();
          if (!k && bokData) {
            const mf = bokData.minnesankare_forslag || {};
            k = KaraktarManager.skapaKaraktar({
              namn: (bokData.namnforslag && bokData.namnforslag[0]) || 'Sorin',
              utseende: '',
              kallId: bokData.kall[0].id,
              fardighetIds: [bokData.fardigheter[0].id, bokData.fardigheter[2].id],
              dragIds: [],
              minnen: {
                namn: (mf.namn && mf.namn[0]) || 'Elora',
                hantverk: (mf.hantverk && mf.hantverk[0]) || 'Karta & stift',
                hemlighet: (mf.hemlighet && mf.hemlighet[0]) || 'Södra valvet'
              },
              startKronikemarken: []
            });
          }
          spelState = s || { paragrafId: reqP, besokta: [] };
          visaSida('spel');
          gaTillParagraf(reqP);
          return;
        }
      }
    } catch (e) {}

    visaSida('titel');
  }

  async function valjBok(bokId, visaMeddelande = false) {
    aktivBokId = (bokId === 'bok2' || bokId === 'bok3' || bokId === 'bok4' || bokId === 'bok5' || bokId === 'bok6') ? bokId : 'bok1';
    localStorage.setItem('altrond_aktiv_bok', aktivBokId);
    KaraktarManager.sattAktivBok(aktivBokId);

    bokData = await KaraktarManager.laddaBokData(true);
    await laddaParagrafer();

    // Uppdatera bokväljarknapparna på titelsidan
    document.querySelectorAll('#book-selector .book-choice-btn').forEach(btn => {
      const aktiv = btn.dataset.bokId === aktivBokId;
      btn.classList.toggle('active', aktiv);
      btn.setAttribute('aria-pressed', String(aktiv));
    });

    uppdateraTitelOchPrologUI();
    uppdateraFortsattKnapp();

    if (visaMeddelande && bokData?.bok) {
      visaToast(`Valde ${bokData.bok.nummer}: ${bokData.bok.titel}`, 'gold');
    }
  }

  function uppdateraTitelOchPrologUI() {
    if (!bokData?.bok) return;
    const b = bokData.bok;
    const bokNamnEl = document.getElementById('titel-bok-namn');
    const tagEl = document.getElementById('titel-tagline');
    const nyBtn = document.getElementById('btn-ny-resa');
    const fotEl = document.getElementById('titel-fotnot');

    if (bokNamnEl) bokNamnEl.innerHTML = `${b.nummer} &middot; ${b.titel}`;
    if (nyBtn) nyBtn.textContent = `✦ Öppna ${b.nummer}`;

    if (aktivBokId === 'bok6') {
      document.title = `ALTROND · ${b.nummer}: ${b.titel}`;
      if (tagEl) tagEl.innerHTML = (b.tagline || '').replace(/\n/g, '<br>');
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; ISVALDRIM &rarr; ERYNDRAL &rarr; ALTRUM &bull; BOK VI AV VI`;
    } else if (aktivBokId === 'bok5') {
      document.title = `ALTROND · ${b.nummer}: ${b.titel}`;
      if (tagEl) tagEl.innerHTML = (b.tagline || '').replace(/\n/g, '<br>');
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; ASKRAVEL &rarr; ALTARG &amp; BRAGENOR &bull; BOK V AV VI`;
    } else if (aktivBokId === 'bok4') {
      document.title = `ALTROND · ${b.nummer}: ${b.titel}`;
      if (tagEl) tagEl.innerHTML = (b.tagline || '').replace(/\n/g, '<br>');
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; VEYRDHAL &rarr; DALVIREN &bull; BOK IV AV VI`;
    } else if (aktivBokId === 'bok3') {
      document.title = `ALTROND · ${b.nummer}: ${b.titel}`;
      if (tagEl) {
        tagEl.innerHTML = (b.tagline || '').replace(/\n/g, '<br>');
      }
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; TARAVOSS &rarr; SUNDVAR &bull; BOK III AV VI`;
    } else if (aktivBokId === 'bok2') {
      document.title = `ALTROND · ${b.nummer}: ${b.titel}`;
      if (tagEl) {
        tagEl.innerHTML = (b.tagline || '').replace(/\n/g, '<br>');
      }
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; SKARNTAL &rarr; CAVRALLON &bull; BOK II AV VI`;
    } else {
      document.title = 'ALTROND · Bok I: En slocknad stjärna';
      if (tagEl) {
        tagEl.innerHTML = 'I natt slocknade Orunvel i norrhimlen och den första skälvningen gick genom Umbryts berggrund.<br>En interaktiv roman i sex böcker — där du styr handlingen, kliver in i en ny människa i varje bok<br>och bär världens karta vidare innan glömskan tar vid.';
      }
      if (fotEl) fotEl.innerHTML = `ALTROND &bull; UMBRYT &rarr; NEDRYNN &bull; BOK I AV VI`;
    }

    // Uppdatera Prolog-sidan för aktiv bok
    const pEye = document.getElementById('prolog-eyebrow');
    const pTit = document.getElementById('prolog-title');
    const pSub = document.getElementById('prolog-subtitle');
    const pBody = document.getElementById('prolog-body');
    const pVidare = document.getElementById('btn-prolog-vidare');

    if (bokData.prolog) {
      if (pEye) pEye.textContent = bokData.prolog.eyebrow;
      if (pTit) pTit.textContent = bokData.prolog.titel;
      if (pSub) pSub.textContent = bokData.prolog.undertitel;
      if (pBody) pBody.innerHTML = bokData.prolog.stycken.map(s => `<p>${formatInline(s)}</p>`).join('');
      if (pVidare) pVidare.textContent = aktivBokId === 'bok6' ? '✦ Välj vem du är i Isvaldrim' : aktivBokId === 'bok5' ? '✦ Välj vem du är i Askravel' : aktivBokId === 'bok4' ? '✦ Välj vem du är i Veyrdhal' : aktivBokId === 'bok3' ? '✦ Välj vem du är i Taravoss' : '✦ Välj vem du är i Skarntal';
    } else {
      if (pEye) pEye.innerHTML = 'ALTROND &bull; BOK I &bull; PROLOG';
      if (pTit) pTit.textContent = 'Om det som andades fram världen';
      if (pSub) pSub.innerHTML = 'Ur Umbriatornets gamla förord &mdash; och om natten då Orunvel slocknade';
      if (pBody && bok1PrologHtmlCache) pBody.innerHTML = bok1PrologHtmlCache;
      if (pVidare) pVidare.textContent = '✦ Välj vem du är i Umbryt';
    }
  }

  function uppdateraFortsattKnapp() {
    const sparadKaraktar = KaraktarManager.laddaKaraktar();
    const sparadState = laddaSpelState();
    const fortBtn = document.getElementById('btn-fortsatt');
    if (!fortBtn) return;
    if (sparadKaraktar && sparadState) {
      fortBtn.style.display = 'inline-block';
      fortBtn.textContent = `› Fortsätt som ${sparadKaraktar.namn} (§ ${sparadState.paragrafId})`;
    } else {
      fortBtn.style.display = 'none';
    }
  }

  async function laddaParagrafer() {
    try {
      const cfg = KaraktarManager.hamtaAktivBokKonfig();
      const resp = await fetch(cfg.paragraferUrl);
      const data = await resp.json();
      allaParagrafer = data.paragrafer || [];
    } catch (e) {
      console.error('Kunde inte ladda paragrafer:', e);
    }
  }

  function hamtaGudaSlutId() {
    return (bokData && bokData.bok && bokData.bok.slut_guda_id) ? bokData.bok.slut_guda_id : 34;
  }

  function hamtaGlomskaSlutId() {
    return (bokData && bokData.bok && bokData.bok.slut_glomska_id) ? bokData.bok.slut_glomska_id : 35;
  }

  function hamtaBookmarksKey() {
    return KaraktarManager.hamtaAktivBokKonfig().bookmarksKey;
  }

  function hamtaParagraf(id) {
    return allaParagrafer.find(p => p.id === id) || null;
  }

  // ============================================================
  // NAVIGERING
  // ============================================================
  function visaSida(sidId) {
    stangMobilTavla(false);
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const sida = document.getElementById(`page-${sidId}`);
    if (sida) sida.classList.add('active');
    document.body.classList.toggle('is-reading-page', sidId === 'spel');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ============================================================
  // KARAKTÄRSSKAPANDE
  // ============================================================
  function visaKaraktarsSkapande() {
    if (!bokData) return;
    visaSida('karaktar');

    const arBok2 = aktivBokId === 'bok2';
    const arBok3 = aktivBokId === 'bok3';
    const arBok4 = aktivBokId === 'bok4';
    const arBok5 = aktivBokId === 'bok5';
    const arBok6 = aktivBokId === 'bok6';
    const karRubrik = document.getElementById('karaktar-rubrik');
    const kallRubrik = document.getElementById('karaktar-kall-rubrik');
    const startBtn = document.getElementById('btn-starta-spel');
    if (karRubrik) karRubrik.textContent = arBok6 ? 'Skapa din rollperson i Isvaldrim' : arBok5 ? 'Skapa din rollperson i Askravel' : arBok4 ? 'Skapa din rollperson i Veyrdhal' : arBok3 ? 'Skapa din rollperson i Taravoss' : arBok2 ? 'Skapa din rollperson i Skarntal' : 'Skapa din rollperson i Umbryt';
    if (kallRubrik) kallRubrik.textContent = arBok6 ? '2. Välj ditt kall i Isvaldrim' : arBok5 ? '2. Välj ditt kall i Askravel' : arBok4 ? '2. Välj ditt kall i Veyrdhal' : arBok3 ? '2. Välj ditt kall i Taravoss' : arBok2 ? '2. Välj ditt kall i Skarntal' : '2. Välj ditt kall i Umbryt';
    if (startBtn) startBtn.textContent = arBok6 ? '✦ Stig ut mot den isblå lyktan' : arBok5 ? '✦ Stig fram till glöden under Brakko' : arBok4 ? '✦ Stig in under urskogens kronor' : arBok3 ? '✦ Kliv ned till Tarahavns kajer' : arBok2 ? '✦ Stig ut på gränsbron' : '✦ Kliv in i natten';

    // Namnförslag (synkas automatiskt med valt kalls kultur och porträttets kön)
    const uppdateraKallNamnforslag = (kallObj, tvingaNamn = false) => {
      const namnChips = document.getElementById('namn-chips');
      const namnInput = document.getElementById('input-namn');
      const kulturHint = document.getElementById('namn-kultur-hint');
      if (!namnChips || !namnInput) return;

      const lista = (kallObj && Array.isArray(kallObj.namnforslag) && kallObj.namnforslag.length)
        ? kallObj.namnforslag
        : (bokData.namnforslag || ['Sorin']);

      // Samla alla förifyllda namn i boken så vi bara byter automatiskt om spelaren inte skrivit ett eget namn
      const allaStandardNamn = new Set([
        ...(bokData.namnforslag || []),
        ...(bokData.kall || []).flatMap(k => k.namnforslag || []),
        'Sorin', ''
      ]);
      const nuvNamn = namnInput.value.trim();
      if (tvingaNamn || allaStandardNamn.has(nuvNamn)) {
        if (!lista.includes(nuvNamn) || tvingaNamn) {
          namnInput.value = lista[0];
        }
      }

      if (kulturHint) {
        kulturHint.textContent = (kallObj && kallObj.namn_kultur)
          ? `Namnskick: ${kallObj.namn_kultur}`
          : '';
      }

      namnChips.innerHTML = lista.map(n =>
        `<button type="button" class="chip-btn" data-namn="${escapeAttr(n)}">${n}</button>`
      ).join('') + `<button type="button" class="chip-btn chip-btn-slump" id="btn-slumpa-bok-namn" title="Slumpa ett kanoniskt namn för detta kall">🎲 Slumpa</button>`;

      namnChips.querySelectorAll('.chip-btn[data-namn]').forEach(btn => {
        btn.addEventListener('click', () => { namnInput.value = btn.dataset.namn; });
      });
      document.getElementById('btn-slumpa-bok-namn')?.addEventListener('click', () => {
        const val = lista[Math.floor(Math.random() * lista.length)];
        namnInput.value = val;
      });
    };

    const forstaKall = bokData.kall && bokData.kall[0];
    uppdateraKallNamnforslag(forstaKall, true);

    // Utseendeförslag
    const utseendeInput = document.getElementById('input-utseende');
    const utseendeChips = document.getElementById('utseende-chips');
    if (utseendeInput) utseendeInput.value = '';
    if (utseendeChips && utseendeInput && Array.isArray(KaraktarManager.UTSEENDE_FORSLAG)) {
      utseendeChips.innerHTML = KaraktarManager.UTSEENDE_FORSLAG.map((txt, idx) =>
        `<button type="button" class="mini-chip" data-uts-idx="${idx}">${txt}</button>`
      ).join('');
      utseendeChips.querySelectorAll('.mini-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          utseendeInput.value = btn.textContent;
        });
      });
    }

    // Återställ valda karaktärsdrag
    valtPosDragId = null;
    valtNegDragId = null;

    // Kall-kort
    const grid = document.getElementById('folk-grid');
    if (grid) {
      grid.innerHTML = '';
      bokData.kall.forEach((kall, idx) => {
        if (idx === 0) valtKallId = kall.id;
        const kort = document.createElement('div');
        kort.className = `folk-card${idx === 0 ? ' selected' : ''}`;
        kort.dataset.kallId = kall.id;
        const portrattSrc = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKallPortratt(kall.id) : '';
        kort.innerHTML = `
          ${portrattSrc ? `<img src="${portrattSrc}" alt="${escapeAttr(kall.namn)}" class="tusch-plate folk-card-portratt" loading="lazy">` : ''}
          <h3>${kall.namn}</h3>
          <p>${kall.beskrivning}</p>
          <div class="folk-bonuses">
            <span class="bonus-tag">KS ${kall.ks}</span>
            <span class="bonus-tag">SK ${kall.sk}</span>
            <span class="bonus-tag">KP ${kall.kp}</span>
          </div>
        `;
        kort.addEventListener('click', () => {
          document.querySelectorAll('.folk-card').forEach(k => k.classList.remove('selected'));
          kort.classList.add('selected');
          valtKallId = kall.id;
          uppdateraKallNamnforslag(kall, false);
          uppdateraKallPreview();
        });
        grid.appendChild(kort);
      });
      uppdateraKallPreview();
    }

    // Färdigheter (välj 2)
    valdaFardigheter = [bokData.fardigheter[0].id, bokData.fardigheter[2].id];
    renderaFardigheterVal();

    // Karaktärsdrag (valfritt balanserat par: 1 positivt + 1 negativt)
    renderaKaraktarsdragVal();

    // Minnesankare-förslag
    const f = bokData.minnesankare_forslag;
    setupMinnesFalt('mem-namn', 'chips-mem-namn', f.namn);
    setupMinnesFalt('mem-hantverk', 'chips-mem-hantverk', f.hantverk);
    setupMinnesFalt('mem-hemlighet', 'chips-mem-hemlighet', f.hemlighet);

    // Valfritt Krönikekort-import från Bok I (visas i Bok II)
    renderaBok1ImportPanel();
  }

  function renderaBok1ImportPanel() {
    const sec = document.getElementById('bok1-import-section');
    if (!sec) return;
    const importLista = aktivBokId === 'bok6'
      ? bokData?.bok5_import_marken
      : aktivBokId === 'bok5'
        ? bokData?.bok4_import_marken
        : aktivBokId === 'bok4'
          ? bokData?.bok3_import_marken
          : aktivBokId === 'bok3'
            ? bokData?.bok2_import_marken
            : aktivBokId === 'bok2'
              ? bokData?.bok1_import_marken
              : null;
    if (!importLista) {
      sec.style.display = 'none';
      importeradeBok1Marken = [];
      return;
    }
    const forraBokId = aktivBokId === 'bok6' ? 'bok5' : aktivBokId === 'bok5' ? 'bok4' : aktivBokId === 'bok4' ? 'bok3' : aktivBokId === 'bok3' ? 'bok2' : 'bok1';
    const forraBokNamn = aktivBokId === 'bok6' ? 'Bok V' : aktivBokId === 'bok5' ? 'Bok IV' : aktivBokId === 'bok4' ? 'Bok III' : aktivBokId === 'bok3' ? 'Bok II' : 'Bok I';
    sec.style.display = 'block';
    const h2El = sec.querySelector('h2');
    const hintEl = sec.querySelector('.section-hint');
    if (h2El) h2El.textContent = `5. Krönikekort från ${forraBokNamn} (Valfritt)`;
    if (hintEl) {
      hintEl.textContent = aktivBokId === 'bok6'
        ? 'Dina stora val i Bok V lever vidare genom Isvaldrims glaciärer, Eryndrals klockberg och in i själva Nollpunkten i Altrum. Hämta dem från din sparade Bok V-resa, klistra in ett Krönikekort eller markera manuellt.'
        : aktivBokId === 'bok5'
          ? 'Dina stora val i Bok IV lever vidare i Askravels basaltugnar, på Altargs högland och i Bragenors gästgivarsalar. Hämta dem direkt från din sparade Bok IV-resa, klistra in ett kopierat Krönikekort eller markera manuellt.'
          : aktivBokId === 'bok4'
            ? 'Dina stora val i Bok III lever vidare i Veyrdhals kronbyar och Dalvirens skuggdalar. Hämta dem direkt från din sparade Bok III-resa, klistra in ett kopierat Krönikekort eller markera manuellt.'
            : aktivBokId === 'bok3'
              ? 'Dina stora val i Bok II lever vidare i Taravoss och Sundvar. Hämta dem direkt från din sparade Bok II-resa, klistra in ett kopierat Krönikekort eller markera manuellt.'
              : 'Dina stora val i Bok I lever vidare i Malgurd och Cavrennis. Hämta dem direkt från din sparade Bok I-resa, klistra in ett kopierat Krönikekort eller markera manuellt.';
    }
    importeradeBok1Marken = [];

    const checksEl = document.getElementById('bok1-import-checks');
    const autoBtn = document.getElementById('btn-auto-import-bok1');
    const forraSparad = KaraktarManager.hamtaSparadBokData(forraBokId);

    if (autoBtn) {
      if (forraSparad && Array.isArray(forraSparad.kronikemarken) && forraSparad.kronikemarken.length > 0) {
        autoBtn.style.display = 'inline-block';
        autoBtn.textContent = `✦ Hämta ${forraSparad.kronikemarken.length} Krönikemärken från ${forraSparad.namn} (${forraBokNamn})`;
        autoBtn.onclick = () => {
          importeradeBok1Marken = [...forraSparad.kronikemarken];
          synkaImportCheckboxar();
          visaToast(`Hämtade Krönikemärken från ${forraSparad.namn} i ${forraBokNamn}!`, 'gold');
        };
      } else {
        autoBtn.style.display = 'none';
      }
    }

    if (checksEl) {
      checksEl.innerHTML = importLista.map(m => `
        <label class="import-check-card">
          <input type="checkbox" value="${m.id}">
          <div>
            <strong>${m.namn}</strong>
            <span>${m.effekt}</span>
          </div>
        </label>
      `).join('');
      checksEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (!importeradeBok1Marken.includes(cb.value)) importeradeBok1Marken.push(cb.value);
          } else {
            importeradeBok1Marken = importeradeBok1Marken.filter(x => x !== cb.value);
          }
        });
      });
    }

    const parseBtn = document.getElementById('btn-parse-kronikekort');
    const pasteIn = document.getElementById('input-kronikekort-paste');
    if (parseBtn && pasteIn) {
      pasteIn.value = '';
      pasteIn.placeholder = `Klistra in kopierat Krönikekort från ${forraBokNamn} (valfritt)...`;
      parseBtn.onclick = () => {
        const rawTxt = (pasteIn.value || '').trim();
        sparaBararNamnFranKort(forraBokId, rawTxt);
        const txt = rawTxt.toUpperCase();
        const kanda = importLista.map(m => m.id);
        const funna = kanda.filter(id => txt.includes(id.toUpperCase()));
        if (funna.length === 0) {
          visaToast('Hittade inga kända Krönikemärken i texten.', 'danger');
          return;
        }
        importeradeBok1Marken = Array.from(new Set([...importeradeBok1Marken, ...funna]));
        synkaImportCheckboxar();
        visaToast(`Läste in ${funna.length} Krönikemärken från ${hamtaBararNamn(forraBokId)}s Krönikekort!`, 'gold');
      };
    }
  }

  function synkaImportCheckboxar() {
    document.querySelectorAll('#bok1-import-checks input[type="checkbox"]').forEach(cb => {
      cb.checked = importeradeBok1Marken.includes(cb.value);
    });
  }

  function setupMinnesFalt(inputId, chipsId, forslag) {
    const inp = document.getElementById(inputId);
    const box = document.getElementById(chipsId);
    if (!inp || !box) return;
    inp.value = forslag[0];
    box.innerHTML = forslag.map(txt =>
      `<button type="button" class="mini-chip">${txt}</button>`
    ).join('');
    box.querySelectorAll('.mini-chip').forEach(b => {
      b.addEventListener('click', () => { inp.value = b.textContent; });
    });
  }

  function uppdateraKallPreview(kallOpt) {
    const kall = kallOpt || (bokData?.kall?.find(k => k.id === valtKallId) || bokData?.kall?.[0]);
    if (!kall) return;
    const pos = valtPosDragId ? KaraktarManager.hamtaDragObjekt(valtPosDragId) : null;
    const neg = valtNegDragId ? KaraktarManager.hamtaDragObjekt(valtNegDragId) : null;
    const ksDelta = (pos?.ksDelta || 0) + (neg?.ksDelta || 0);
    const kpDelta = (pos?.kpDelta || 0) + (neg?.kpDelta || 0);
    const ksSum = Math.max(1, kall.ks + ksDelta);
    const kpSum = Math.max(8, kall.kp + kpDelta);

    document.getElementById('prev-ks').textContent = ksDelta !== 0 ? `${ksSum} (${ksDelta > 0 ? '+' : ''}${ksDelta})` : kall.ks;
    document.getElementById('prev-sk').textContent = kall.sk;
    document.getElementById('prev-kp').textContent = kpDelta !== 0 ? `${kpSum} (${kpDelta > 0 ? '+' : ''}${kpDelta})` : kall.kp;
    const skuldEl = document.getElementById('prev-skuld');
    if (skuldEl) {
      skuldEl.innerHTML = `<strong>Kulturell skuld:</strong> ${kall.skuld}<br><strong>Utrustning:</strong> ${kall.start_foremal.join(' · ')}`;
    }
  }

  function renderaKaraktarsdragVal() {
    const posGrid = document.getElementById('traits-pos-grid');
    const negGrid = document.getElementById('traits-neg-grid');
    const countEl = document.getElementById('drag-count');
    if (!posGrid || !negGrid) return;

    const renderaLista = (el, lista, arPos) => {
      el.innerHTML = '';
      lista.forEach(d => {
        const vald = arPos ? valtPosDragId === d.id : valtNegDragId === d.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `trait-card ${arPos ? 'pos' : 'neg'}${vald ? ' selected' : ''}`;
        btn.setAttribute('aria-pressed', String(vald));
        btn.innerHTML = `
          <div class="trait-card-top">
            <span class="trait-card-name">${d.namn}</span>
            <span class="trait-card-mod">${d.effektText}</span>
          </div>
          <p>${d.beskrivning}</p>
        `;
        btn.addEventListener('click', () => {
          if (arPos) {
            valtPosDragId = valtPosDragId === d.id ? null : d.id;
          } else {
            valtNegDragId = valtNegDragId === d.id ? null : d.id;
          }
          renderaKaraktarsdragVal();
          uppdateraKallPreview();
        });
        el.appendChild(btn);
      });
    };

    renderaLista(posGrid, KaraktarManager.POSITIVA_DRAG, true);
    renderaLista(negGrid, KaraktarManager.NEGATIVA_DRAG, false);

    if (countEl) {
      if (valtPosDragId && valtNegDragId) {
        countEl.textContent = '1 + 1 valda (balanserade)';
      } else if (valtPosDragId) {
        countEl.textContent = '1 positivt · välj även 1 negativt';
      } else if (valtNegDragId) {
        countEl.textContent = '1 negativt · välj även 1 positivt';
      } else {
        countEl.textContent = 'Valfritt: 1 positivt + 1 negativt';
      }
    }
  }

  function renderaFardigheterVal() {
    const grid = document.getElementById('skill-grid');
    const count = document.getElementById('fard-count');
    if (!grid) return;
    grid.innerHTML = '';

    bokData.fardigheter.forEach(fard => {
      const vald = valdaFardigheter.includes(fard.id);
      const card = document.createElement('div');
      card.className = `skill-card${vald ? ' selected' : ''}`;
      card.innerHTML = `<h4>${fard.namn}</h4><p>${fard.beskrivning}</p>`;
      card.addEventListener('click', () => {
        if (valdaFardigheter.includes(fard.id)) {
          valdaFardigheter = valdaFardigheter.filter(x => x !== fard.id);
        } else {
          if (valdaFardigheter.length >= 2) {
            valdaFardigheter.shift();
          }
          valdaFardigheter.push(fard.id);
        }
        renderaFardigheterVal();
      });
      grid.appendChild(card);
    });

    if (count) count.textContent = `${valdaFardigheter.length} / 2`;
  }

  // ============================================================
  // PARAGRAF-RENDERING
  // ============================================================
  function gaTillParagraf(id) {
    const k = KaraktarManager.hamtaKaraktar();

    // Kontrollera mytiskt slut (Gudabundenhet 5) eller total glömska
    const gudaSlut = hamtaGudaSlutId();
    const glomskaSlut = hamtaGlomskaSlutId();
    const malPara = hamtaParagraf(id);
    if (k && malPara && !malPara.slut) {
      if (k.stats.gudabundenhet >= 5) {
        id = gudaSlut;
      } else if (KaraktarManager.aktivaMinnen().length === 0) {
        id = glomskaSlut;
      }
    }

    const para = hamtaParagraf(id);
    if (!para) {
      console.error('Paragraf saknas:', id);
      return;
    }

    const skalvFore = hamtaAktuellaSkalvningar();
    aktuellParagraf = para;
    const redanBesokt = spelState.besokta.includes(id);
    spelState.paragrafId = id;
    if (!redanBesokt) {
      spelState.besokta.push(id);
      if (para.effekter) {
        // Rullen fläckad? Ge ej RULLEN_OFLÄCKAD om skadad
        const eff = { ...para.effekter };
        if (eff.kronikemarke === 'RULLEN_OFLÄCKAD' && k && k.modifieringar.rulle_skadad) {
          delete eff.kronikemarke;
        }
        if (eff.ge_ledtrad) {
          const lista = Array.isArray(eff.ge_ledtrad) ? eff.ge_ledtrad : [eff.ge_ledtrad];
          eff.ge_ledtrad = lista.map(l => ({
            ...l,
            rubrik: interpoleraSkalvningar(l.rubrik),
            text: interpoleraSkalvningar(l.text)
          }));
        }
        KaraktarManager.applicera(eff);
      }
    }
    const skalvEfter = hamtaAktuellaSkalvningar();
    spelState.skalvningar = skalvEfter;
    sparaSpelState(spelState);
    const nyaNatur = KaraktarManager.skannaOchUpptackNatur(para);
    uppdateraSidebar();

    if (!KaraktarManager.arVidLiv() && !para.slut) {
      visaDodSkarm();
      return;
    }

    if (skalvEfter > skalvFore && !para.slut) {
      const ord = ORDNINGSTAL_ORD[skalvEfter] || `${skalvEfter}:e`;
      visaToast(`✦ Skälvning i berggrunden — Den ${ord} skälvningen (${skalvEfter} / ${MAX_SKALVNINGAR})`, 'gold');
    }

    if (nyaNatur.length > 0 && !para.slut) {
      const forsta = nyaNatur[0];
      const etikett = forsta.typ === 'flora' ? 'Herbarium' : 'Bestiarium';
      const extra = nyaNatur.length > 1 ? ` (+${nyaNatur.length - 1} till)` : '';
      visaToast(`Ny fältnotis i ${etikett}: ${forsta.namn}${extra}`, 'gold');
    }

    // Lås upp nästa bok automatiskt när man når ett framgångsrikt bokslut!
    if (para.slut && para.slut_typ !== 'gudabunden' && para.slut_typ !== 'glomska') {
      const nyUpplasning = markeraBokAvklarad(aktivBokId);
      if (nyUpplasning && aktivBokId === 'bok1') {
        visaToast('Bok II · Under Malgurds sten har nu låsts upp på startsidan!', 'gold');
      } else if (nyUpplasning && aktivBokId === 'bok2') {
        visaToast('Bok III · Där tidvattnet stannar har nu låsts upp på startsidan!', 'gold');
      } else if (nyUpplasning && aktivBokId === 'bok3') {
        visaToast('Bok IV · De bortglömda stigarna har nu låsts upp på startsidan!', 'gold');
      } else if (nyUpplasning && aktivBokId === 'bok4') {
        visaToast('Bok V · Klyftan och runorna har nu låsts upp på startsidan!', 'gold');
      } else if (nyUpplasning && aktivBokId === 'bok5') {
        visaToast('Bok VI · Nollpunkten (avslutande delen!) har nu låsts upp på startsidan!', 'gold');
      } else if (nyUpplasning && aktivBokId === 'bok6') {
        visaToast('Du har fullbordat hela ALTROND — alla sex böckerna i krönikan!', 'gold');
      }
    }

    renderaParagraf(para);
    uppdateraRegionMusik(para);
    scrollaTillTopp();
  }

  function uppdateraRegionMusik(para) {
    if (!para || !para.musik) return;
    const audioEl = document.getElementById('bg-music');
    if (!audioEl) return;
    const nySrc = para.musik;
    if (audioEl.dataset.currentTrack === nySrc) return;
    const varSpelande = !audioEl.paused;
    audioEl.src = nySrc;
    audioEl.dataset.currentTrack = nySrc;
    if (varSpelande) {
      audioEl.play().catch(() => {});
    }
  }

  // Terrängtrogna kartpunkter (synkade med Altronds geografi på kartor/atrium2.png)
  const KART_IKONER_BK = {
    stad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V9l4-2 4 2 4-2 4 2v12"/><path d="M4 9V5h3v2h4V5h2v2h4V5h3v4"/><path d="M10 21v-5h4v5"/></svg>',
    hamn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><path d="M12 7.5V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 10h8"/></svg>',
    borg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V8h3v3h3V6h2v5h3V8h3v13"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/></svg>',
    trask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M4 20c2-1.2 4-1.2 6 0s4 1.2 6 0 3.5-1 5 0"/><path d="M8 13V6"/><path d="M12 14V4"/><path d="M16 13V7"/></svg>',
    ruin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V8"/><path d="M18 20v-9"/><path d="M5 8h9"/><path d="M11 20v-7"/></svg>',
    skog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l-5.5 8h3L5 17h14l-4.5-6h3L12 3z"/><path d="M12 17v4"/></svg>',
    gruva: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20L9 7l4 6 3-4 6 11H2z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/></svg>',
    vulkan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20l6-11h6l6 11H3z"/><path d="M10 9c0-2 1.5-2.5 2-4 .5 1.5 2 2 2 4"/></svg>',
    is: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M4.5 7l15 10"/><path d="M19.5 7l-15 10"/></svg>',
    mytisk: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/><circle cx="12" cy="11" r="2.2"/></svg>'
  };

  const KARTPUNKTER = [
    {
      id: 'umbryt', namn: 'Umbryt', rike: 'Umbryt · Bok I:s startpunkt', x: 72, y: 77, ikon: 'hamn', bok1: true,
      text: 'Stjärnskådarnas kuststad vid Vatflodens mynning. På klippan reser sig Umbriatornet med sin kopparkupol; i gränderna nedanför vakar nattväktare med blå lyktor.'
    },
    {
      id: 'veloruns_tempel', namn: 'Veloruns tempel', rike: 'Umbryt · Svarta stranden', x: 68.5, y: 80.5, ikon: 'ruin', bok1: true,
      text: 'Två kolossala, kluvna obsidianpelare vid havsbrynet, resta före stadens murar. Mellan dem lyssnar skymningens väverska.'
    },
    {
      id: 'vatfloden', namn: 'Vatlandet & Vatfloden', rike: 'Umbryt → Nedrynn', x: 71.5, y: 70.5, ikon: 'trask', bok1: true,
      text: 'De låga saltängarna och den breda flodleden norrut. Under den första skälvningen stannade tidvattnet — och floden vände sitt lopp upp mot inlandet.'
    },
    {
      id: 'vattubagen', namn: 'Vattubågen', rike: 'Nedrynns gräns', x: 70.5, y: 65.5, ikon: 'ruin', bok1: true,
      text: 'Grundälderns spruckna stenakvedukt över forsar och mörka höljor. Sista smala passagen före Slussvars kvarnar.'
    },
    {
      id: 'slussvar', namn: 'Slussvar (Nedrynn)', rike: 'Nedrynn · Bok I:s mål', x: 70, y: 61, ikon: 'stad', bok1: true,
      text: 'Trettiotvå tjärade vattenkvarnar, korgbroar och flodpråmar i dimma. Vid den yttersta gryningsbryggan väntar kuriren från Skarntal.'
    },
    {
      id: 'skarntal', namn: 'Skarntal · Malgurd', rike: 'Bok II · Under Malgurds sten', x: 42, y: 34, ikon: 'gruva', bok2: true,
      text: 'De sju klanhallarna uthuggna i Trimfjälls svarta granit, där himmelsjärn smids och Valdrimyr slumrar i djupet.'
    },
    {
      id: 'cavrallon', namn: 'Cavrennis (Cavrallon)', rike: 'Bok II · Mål i grotthamnen', x: 23, y: 47, ikon: 'gruva', bok2: true,
      text: 'Grotthamnen under hundra alnar granit vid västra kusten, upplyst av blå lysmossa. Här väntar smuggelkatamaranen Vindskär mot Taravoss.'
    },
    {
      id: 'taravoss', namn: 'Taravoss · Tarahavn', rike: 'Bok III · Där tidvattnet stannar', x: 36, y: 58, ikon: 'hamn', bok3: true,
      text: 'Fjordarnas sjörepublik under De Sju Fjordhusen och Raumas Stora Havstempel, där tidvattnet nu stannat mitt i kanalen.'
    },
    {
      id: 'varghaulfjorden', namn: 'Varghaulfjorden', rike: 'Bok III · Den blottade havsbottnen', x: 40, y: 74, ikon: 'hamn', bok3: true,
      text: 'Sydfjorden där Varghaul den Trotslöse vägrar tull och den sjätte skälvningen blottar urgamla skeppsvrak.'
    },
    {
      id: 'sundvar', namn: 'Sundvar · Fyrbåksön', rike: 'Bok III · Mål vid basaltfyrarna', x: 51, y: 71, ikon: 'hamn', bok3: true,
      text: 'De tre kolossala basaltfyrarna över Skärs-grynnorna, där Överkonsul Sundvar Sartovvarin vakar över sundets tullar.'
    },
    {
      id: 'veyrdhal', namn: 'Veyrdhal · Rieldhavr', rike: 'Bok IV · De bortglömda stigarna', x: 27, y: 61, ikon: 'skog', bok4: true,
      text: 'Vedrasils väldiga urskog där folket bor i kronbyar högt i grenverket och där Grensting samlas kring linjeträdet Rieldhavr.'
    },
    {
      id: 'dalviren', namn: 'Dalviren · Myrkveden', rike: 'Bok IV · Skuggdalarna', x: 41, y: 66, ikon: 'trask', bok4: true,
      text: 'De dunkla skuggdalarna och underjordiska rottunnlarna där sekellånga stigar försvinner över en natt.'
    },
    {
      id: 'askravel', namn: 'Askravel · Glodvar', rike: 'Bok V · Nordvästra vulkanlandet', x: 30, y: 26, ikon: 'vulkan', bok5: true,
      text: 'Smidsfurstinnornas basaltfästning under vulkanen Brakko på den karga nordvästra halvön, där silverstiftet en gång smiddes i himmelsjärn.'
    },
    {
      id: 'bragenor', namn: 'Bragenor · Bragi-häll', rike: 'Bok V · Mellanlandets vägskäl', x: 54, y: 46, ikon: 'stad', bok5: true,
      text: 'Skaldernas gästvänliga korsväg mitt i Altrond där Urlutan klingar om nätterna och vägarna möts mot höglandet och norr.'
    },
    {
      id: 'altarg', namn: 'Altarg · Höglandsplatån', rike: 'Bok V · Stenläsarnas rike', x: 78, y: 46, ikon: 'ruin', bok5: true,
      text: 'De vindpinade östra höglandshedarna med trettiotvå resta minnesblock och trehundrafyrtiofyra urrunor under Stenvisman Gorm Tromkyn.'
    },
    {
      id: 'isvaldrim', namn: 'Isvaldrim · Frim-hall', rike: 'Bok VI · Nollpunkten', x: 44, y: 15, ikon: 'is', bok6: true,
      text: 'Den sprickande isens kust och Rimrådets isfästning i glaciärklyftan, där de första tecknen på skälvningarna kändes i fjol.'
    },
    {
      id: 'eryndral', namn: 'Eryndral · Vosstemplet', rike: 'Bok VI · Klockbergen', x: 59, y: 25, ikon: 'stad', bok6: true,
      text: 'Klockordens öppna, taklösa fjälltempel ovan molndimman där Storklockan Klár-häll och silverklockan Skýr-häll ljuder mot Altrum.'
    },
    {
      id: 'altrum', namn: 'Altrum · Valvet (Altrim)', rike: 'Bok VI · Kontinentens mittpunkt & mål', x: 55, y: 35, ikon: 'ruin', bok6: true,
      text: 'Den trettio meter höga, sömlösa svarta stenbågen i världens hjärta, där De Sex Trimarernas andetag möts och där den artonde skälvningen avgör vad som ska bestå.'
    },
    // Omgivande kända platser ur Altronds atlas (synkade med Fria stigar)
    { id: 'koppargapet', namn: 'Koppargapet', rike: 'Trimfjälls pass', x: 37, y: 30, ikon: 'gruva', text: 'Bergsby och smältugnar vid klyftan mellan Askravels vulkanhalvö och Skarntals klanhallar.' },
    { id: 'dimmon', namn: 'Dimmön', rike: 'Västerhavets vrakö', x: 18, y: 27, ikon: 'hamn', text: 'Dimhöljd klippö längst i nordväst där gamla handelskogger gått på grund i höststormarna.' },
    { id: 'sjoborg', namn: 'Sjöborgs sjunkna slott', rike: 'Södra arkipelagen', x: 62, y: 79, ikon: 'borg', text: 'Ett uråldrigt kustslott halvt nedsjunket i de södra skären, vars murar blottas vid lågvatten.' },
    { id: 'gramyren', namn: 'Gråmyrens träsk', rike: 'Mellanlandets dimträsk', x: 48, y: 63, ikon: 'trask', text: 'Evigt dimtunga torvmossar där blå lysmossa och sällsynta träskörter växer över bottenlösa gölar.' },
    { id: 'rimfastet', namn: 'Rimfästets isborg', rike: 'Nordöstra glaciärmassivet', x: 68, y: 20, ikon: 'borg', text: 'En frusen forntidsborg insprängd högt i nordöstra glaciärkedjan.' },
    { id: 'timravars_ring', namn: 'Timravars stenring', rike: 'Norra högslätten', x: 67, y: 35, ikon: 'ruin', text: 'Tolv grå monoliter där vinden sägs viska namn från det försvunna riket Timravar.' },
    // Sex mytomspunna platser (synkade med Altronds atlas & Fria stigar)
    { id: 'orunvels_spegel', namn: 'Orunvels Spegelsjö', rike: '✦ Mytomspunnen plats · Norra Trimfjäll', x: 50, y: 27, ikon: 'mytisk', mytisk: true, text: 'En cirkelrund, iskall kittelsjö mellan svarta basaltkammar där stjärnan Orunvel speglas under vattenytan om natten och sju forntida offerkärl står huggna i berget.' },
    { id: 'veloruns_avgrund', namn: 'Veloruns Dränkta Katedral', rike: '✦ Mytomspunnen plats · Västerhavet', x: 11, y: 55, ikon: 'mytisk', mytisk: true, text: 'Halvt översvämmade obsidianvalv och lutande pelare långt ute i Västerhavets bränningar, där tidvattnet andas med ett djupt, orgelliknande dån.' },
    { id: 'vedrasils_hjarta', namn: 'Vedrasils Hjärterot', rike: '✦ Mytomspunnen plats · Urskogens innersta', x: 21, y: 69, ikon: 'mytisk', mytisk: true, text: 'En levande katedral av sammanvuxna jättestammar djupt inne i Veyrdhal där kompasser tappar riktning och skogen bevarar bortglömda namn i sin bark.' },
    { id: 'brakkos_tron', namn: 'Brakkos Askspira', rike: '✦ Mytomspunnen plats · Nordvästra glödkusten', x: 21, y: 18, ikon: 'mytisk', mytisk: true, text: 'En knivskarp pelare av glaserad basalt vid den yttersta nordvästudden där slocknade lavatrappor och gamla smidesstäd glöder i mörkret.' },
    { id: 'isuldrals_spegelhall', namn: 'Isuldrals Frysta Dom', rike: '✦ Mytomspunnen plats · Yttersta polarisen', x: 61, y: 12, ikon: 'mytisk', mytisk: true, text: 'En glasblank kupol av kärnis högt uppe i den eviga glaciären där forna skeppsstävar och stenblock vilar infrusna i stillastående tid.' },
    { id: 'skuggskarens_fyr', namn: 'Skuggskärens Svarta Fyr', rike: '✦ Mytomspunnen plats · Sydöstra utskären', x: 88, y: 78, ikon: 'mytisk', mytisk: true, text: 'Ett uråldrigt skiffertorn omgivet av tre sekels skeppsvrak, vars mörka glasspegel sägs tändas av sig själv i ett blekt sken om natten.' }
  ];

  // Krökta rutter för respektive bok (följer kustlinjer, floder och bergspass)
  const BOK_RUTTER = {
    bok1: { vag: 'land', pts: [[72, 77], [71.5, 70.5], [70.5, 65.5], [70, 61]] },
    bok2: { vag: 'land', pts: [[42, 34], [37, 37], [31, 41], [23, 47]] },
    bok3: { vag: 'sjo',  pts: [[36, 58], [34, 66], [37, 75], [45, 76], [51, 71]] },
    bok4: { vag: 'land', pts: [[27, 61], [34, 64], [41, 66]] },
    bok5: { vag: 'land', pts: [[30, 26], [37, 30], [42, 34], [49, 41], [54, 46], [66, 46], [78, 46]] },
    bok6: { vag: 'land', pts: [[44, 15], [50, 17], [55, 21], [59, 25], [57, 30], [55, 35]] }
  };

  const VARLDS_RUTTER_BK = [
    { vag: 'sjo',  pts: [[72, 77], [65, 79], [58, 76], [51, 71]] },
    { vag: 'sjo',  pts: [[23, 47], [16, 42], [14, 34], [18, 27], [24, 19], [34, 15], [44, 15]] },
    { vag: 'sjo',  pts: [[72, 77], [67, 81], [62, 79], [56, 75], [51, 71]] },
    { vag: 'land', pts: [[70, 61], [62, 52], [54, 46], [55, 35]] },
    { vag: 'land', pts: [[41, 66], [48, 63], [59, 63], [70, 61]] },
    { vag: 'land', pts: [[59, 25], [64, 22], [68, 20]] },
    { vag: 'land', pts: [[55, 35], [67, 35], [78, 46]] },
    { vag: 'land', pts: [[42, 34], [46, 30], [50, 27], [55, 25], [59, 25]] },
    { vag: 'sjo',  pts: [[23, 47], [16, 49], [11, 55]] },
    { vag: 'land', pts: [[27, 61], [24, 65], [21, 69]] },
    { vag: 'sjo',  pts: [[18, 27], [17, 22], [21, 18], [28, 13], [36, 13], [44, 15]] },
    { vag: 'land', pts: [[68, 20], [65, 16], [61, 12]] },
    { vag: 'sjo',  pts: [[72, 77], [81, 80], [88, 78]] }
  ];

  let kartLabelModeBk = 'smart';
  let kartLageBk = 'varld'; // 'varld' | 'region'

  const BOOKMARKS_KEY = 'altrond_bok1_bokmarken';
  let slumpAktivKonfig = null;

  function kontrolleraKrav(krav) {
    if (!krav) return { ok: true, text: null };
    const k = KaraktarManager.hamtaKaraktar();
    if (!k) return { ok: false, text: 'Kräver rollperson' };

    if (krav.kall) {
      const ok = k.kall.id === krav.kall;
      const kallObj = bokData.kall.find(x => x.id === krav.kall);
      return { ok, text: `Kall: ${kallObj ? kallObj.namn : krav.kall}` };
    }
    if (krav.fardighet) {
      const ok = KaraktarManager.harFardighet(krav.fardighet);
      const fObj = bokData.fardigheter.find(x => x.id === krav.fardighet);
      return { ok, text: `Färdighet: ${fObj ? fObj.namn : krav.fardighet}` };
    }
    if (krav.vyrk) {
      const ok = k.stats.vyrk >= krav.vyrk;
      return { ok, text: `Kräver ${krav.vyrk} dos vyrk (du har ${k.stats.vyrk})` };
    }
    if (krav.silver) {
      const ok = (k.stats.silver || 0) >= krav.silver;
      return { ok, text: `Kräver ${krav.silver} silvermynt (du har ${k.stats.silver || 0})` };
    }
    if (krav.proviant) {
      const ok = (k.stats.proviant || 0) >= krav.proviant;
      return { ok, text: `Kräver ${krav.proviant} proviant (du har ${k.stats.proviant || 0})` };
    }
    if (krav.foremal) {
      const ok = KaraktarManager.harForemal(krav.foremal);
      return { ok, text: `Kräver: ${krav.foremal}` };
    }
    if (krav.ej_foremal) {
      const ok = !KaraktarManager.harForemal(krav.ej_foremal);
      return { ok, text: ok ? null : `Du har redan ${krav.ej_foremal}` };
    }
    if (krav.kronikemarke) {
      const ok = KaraktarManager.harKronikemarke(krav.kronikemarke);
      return { ok, text: ok ? 'Öppnat genom dina tidigare val' : 'Kräver ett tidigare krönikemärke' };
    }
    if (krav.ej_kronikemarke) {
      const ok = !KaraktarManager.harKronikemarke(krav.ej_kronikemarke);
      return { ok, text: ok ? null : 'Redan genomfört' };
    }
    if (krav.ej_besokt) {
      const ok = !spelState.besokta.includes(krav.ej_besokt);
      return { ok, text: ok ? null : 'Du har redan besökt denna plats' };
    }
    if (krav.ej_lost_pussel) {
      const losta = Array.isArray(spelState.lostaPussel) ? spelState.lostaPussel : [];
      const ok = !losta.includes(krav.ej_lost_pussel);
      return { ok, text: ok ? null : 'Du har redan prövat denna gåta' };
    }
    if (krav.max_gudabundenhet !== undefined) {
      const ok = k.stats.gudabundenhet <= krav.max_gudabundenhet;
      return { ok, text: ok ? null : `Kräver högst ${krav.max_gudabundenhet} Gudabundenhet` };
    }
    if (krav.min_gudabundenhet !== undefined) {
      const ok = k.stats.gudabundenhet >= krav.min_gudabundenhet;
      return { ok, text: ok ? 'Öppnat av din Gudabundenhet' : `Kräver minst ${krav.min_gudabundenhet} Gudabundenhet` };
    }
    if (krav.minne_typ) {
      const ok = KaraktarManager.harMinne(krav.minne_typ);
      return { ok, text: ok ? 'Ditt minne håller' : 'Minnet är förlorat till Glömskan' };
    }
    if (krav.minne_eller_fardighet) {
      const { minne_typ, fardighet } = krav.minne_eller_fardighet;
      const ok = KaraktarManager.harMinne(minne_typ) || KaraktarManager.harFardighet(fardighet);
      return { ok, text: ok ? 'Öppnat genom minne eller färdighet' : 'Kräver kvarvarande minne eller färdighet' };
    }
    if (krav.kronikemarke_eller_minne) {
      const { marke, minne_typ } = krav.kronikemarke_eller_minne;
      const ok = KaraktarManager.harKronikemarke(marke) || KaraktarManager.harMinne(minne_typ);
      return { ok, text: ok ? 'Kalarin eller ditt minne öppnar vägen' : 'Kräver varning vid piren eller Hemlighet-minnet' };
    }
    return { ok: true, text: null };
  }

  function formatInline(text) {
    return interpoleraSkalvningar(text || '')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  const SPRAK_KODEX = [
    {
      namn: 'Altrimal',
      riken: 'Altrum · Djuparkivets sakrala fornspråk',
      rytm: 'Jämn, högtidlig och vokalbalanserad betoning på näst sista stavelsen (al-TRIM, al-TROND).',
      rotter: 'alt- (mitt/stillhet), rim- (valv), rond- (krets), dros- (tröskel), kar- (bära), vael- (skåda).',
      fras: 'Altrim dros kar, rond vael.',
      oversatt: 'Valvet håller tröskeln sluten; världen vakar.'
    },
    {
      namn: 'Frimvel & Syd-Frimvel',
      riken: 'Isvaldrim & Umbryt',
      rytm: 'Klara, hållna vokaler och ekonomiska ord bärbara över polaris och nattdimma.',
      rotter: 'frim- (kärnis), vel- (ensam vandrare), isul- (väntan), umbr- (klar natt), orun- (stjärnvarv).',
      fras: 'Umbr vel-orun, frim eim kar.',
      oversatt: 'Natten bär stjärnvandraren; frosten gömmer andetaget.'
    },
    {
      namn: 'Skarric',
      riken: 'Skarntal, Cavrallon & Eryndral',
      rytm: 'Korthugget, stenfast och konsonantrikt — slutar nästan alltid skarpt på konsonant.',
      rotter: 'skarn- (urberg/malm), gund- (djup), khal- (hall), jorn- (järn), klar- (ren ton), kavr- (grotta).',
      fras: 'Skarn gund-khal kar! (Exonym för Cavrallon: Jarnund — en grov förolämpning.)',
      oversatt: 'Berget håller sina djupa hallar!'
    },
    {
      namn: 'Raumish',
      riken: 'Taravoss, Sundvar & Nedrynn',
      rytm: 'Öppna, strömmande vokaler som bär långt över vågor, hamnkajer och flodkrökar.',
      rotter: 'rau- (svall), tha- (kurs), sau- (salt/hav), mir- (tidvatten), haum- (hamn), vath- (flodarm).',
      fras: 'Rau-mir haum, tha-ver sau!',
      oversatt: 'Lugnt tidvatten i hamn, klar kurs över djupet!'
    },
    {
      namn: 'Vedral & Dalvisk',
      riken: 'Veyrdhal & Dalviren (Myrkveden)',
      rytm: 'Fallande, mjuk lövrytm med ljusa vokaler — saknar hårda stoppljud.',
      rotter: 'val- (levande stam), riel- (rot), lir- (sav), mieth- (dimma), mael- (stillhet), dael- (skugga).',
      fras: 'Thael riel-val, mael dael-mieth. (Exonym för Umbryt: Dalvel — ”Nattögat”.)',
      oversatt: 'Lyssna till rotens stam; vila stilla i skuggdimman.'
    },
    {
      namn: 'Askric',
      riken: 'Askravel & Basaltklyftan',
      rytm: 'Hetsiga, slående stavelser utan prydnader — smidets resultat ställs först i meningen.',
      rotter: 'brak- (eldsmide), glod- (glöd), rav- (hammarslag), krim- (skärpa), brond- (det fullkomliga ögonblicket).',
      fras: 'Krim-glod rav, brak brond!',
      oversatt: 'Skärpan slås ur glöden — elden når sitt fullkomliga ögonblick!'
    },
    {
      namn: 'Norghim & Altargisk',
      riken: 'Altarg & Norra höglandet',
      rytm: 'Tungt, markbundet och rakt med mörka vokaler och betoning på första stavelsen.',
      rotter: 'gor- (uthållig), dun- (grå/still), kord- (gräns), gond- (klippa), rund- (ristning), hrak- (kvarvara).',
      fras: 'Gond-rund hrak, gor kord.',
      oversatt: 'Stenens runa består; uthållig vakt vid gränsen.'
    }
  ];

  const KRONIKA_TIDSLINJE = [
    { ar: 'Trimäldern · Otid', rubrik: 'Andedragens begynnelse & Altrimils korsning', text: 'De Sex Trimarerna andas mot samma punkt och Altrim bildas. Altrimil den Korsande kliver genom Valvet och dikterar Den Oläsliga Skriften.' },
    { ar: 'ca 1 380–920 f.V. · Grundäldern', rubrik: 'Städerna och arkiven grundas', text: 'Altrimis instiftar Valvets Rind och vapenförbudet i Altrum. Malgurd hugger ut Skarntals sju klanhallar, Rieldas sammankallar första Grenstinget i Veyrdhal, Taravel kartlägger Taravoss sju fjordar och Umbrym reser Umbriatornet.' },
    { ar: 'ca 840 f.V. · Grundäldern', rubrik: 'Ravalkims brand & Smidesrådets födelse', text: 'Ravalkim den Förstörande lägger halva Glodvar i aska. Velon Cavrellin leder de sista cavrallonska fångarna i frihet och det matrilinjära ugnssystemet befästs i Askravel.' },
    { ar: '612–538 f.V. · Stridens Ålder', rubrik: 'Fjordlordskrigen (Raumas Sorg)', text: 'Blodig fejd i Taravoss sedan Huset Tirven bränt Havnimir-templet. Bilagd av prästinnan Tavrinaur under tredagarsstormen med Havnitsavtalet.' },
    { ar: '584–468 f.V. · Stridens Ålder', rubrik: 'Hallkrigen & Malgurd-pakten', text: 'Hundraårig strid mellan Skarntals klanhallar och Slaget vid Svarthällan (542 f.V.). Avslutas först när Gondtal den Enande räddar 340 gruvarbetare vid Jarnkhal-kollapsen.' },
    { ar: '518–471 f.V. · Stridens Ålder', rubrik: 'Himdar-schismet, Axars och Rötternas Krig & Skuggbrotet', text: 'Tre urklockor krossas i Eryndral innan silverklockan Skyrhäll gjuts. Nordharg och Veyrdhal strider i sextio år (Drelvens förräderi 438 f.V.), och i Dalviren töms en hel kronby ned i rottunnlarna under Skuggbrotet.' },
    { ar: '455 f.V. · Stridens Ålder', rubrik: 'Valvkrigen & Det Första Minneskriget', text: 'Erövrarfolket Timravar tågar mot Altrim. Det sjunde stjärnhuset Timrakroken faller in i Det Svarta Ögat (Det Lila Ärret) och fyrtiotusen krigare blir De Namnlösa. Väktare Tedroskar förseglar Valvet i fyrtio år till priset av sina drömmar.' },
    { ar: '439–241 f.V. · Stridens Ålder', rubrik: 'De Tre Havens Krig, Malmkrisen & Den Stora Riden', text: 'Raumas vända tidvatten sänker arton tullgalejor vid Sundvar (439 f.V.). Brandgyr sluter Malm-gränsavtalet (364 f.V.). Stäpphärar bränner stenringen i Altarg (284 f.V.) innan runläsaren Ogdrun senare köper tillbaka de sista stenbitarna.' },
    { ar: '120 f.V. – Nuet · Valvets Ålder', rubrik: 'Mirvel överges & De arton skälvningarna', text: 'Den sjunde fjorden Mirvel överges. Kartritaren Hallvar dör på Korp-passet (16 f.V.). Nu slocknar stjärnan Orunvel och de arton skälvningarna drar igång.' }
  ];

  function renderaSprakBlock(sprak, fras, oversatt) {
    return `
      <div class="para-sprak-block">
        <div class="para-sprak-head"><span class="para-sprak-tag">${formatInline(sprak.trim())}</span></div>
        <div class="para-sprak-orig">${formatInline(fras.trim())}</div>
        <div class="para-sprak-oversatt">— ${formatInline(oversatt.trim())}</div>
      </div>
    `;
  }

  function renderaTextBlock(text) {
    return text.split('\n\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(block => {
        if (block === '---') return '<hr class="para-avdelare">';
        const sm = block.match(/^\{\{sprak\|([^|]+)\|([^|]+)\|([^}]+)\}\}$/);
        if (sm) return renderaSprakBlock(sm[1], sm[2], sm[3]);
        if (block.startsWith('>')) {
          const rader = block.split('\n')
            .map(r => r.replace(/^>\s?/, '').trim())
            .filter(Boolean)
            .map(r => `<p>${formatInline(r)}</p>`)
            .join('');
          return `<blockquote class="para-citat">${rader}</blockquote>`;
        }
        if (block.includes('{{sprak|')) {
          return block.replace(/\{\{sprak\|([^|]+)\|([^|]+)\|([^}]+)\}\}/g, (_, sp, fr, ov) => renderaSprakBlock(sp, fr, ov));
        }
        return `<p>${formatInline(block)}</p>`;
      })
      .join('');
  }

  function renderaParagraf(para) {
    const container = document.getElementById('paragraf-container');
    if (!container) return;

    const stycken = renderaTextBlock(para.text);

    const paraTitel = interpoleraSkalvningar(para.titel || '');
    const paraBildtext = interpoleraSkalvningar(para.bildtext || '');
    const paraTid = interpoleraSkalvningar(para.tid || '');

    const bildHtml = para.bild ? `
      <figure class="para-bild">
        <img src="${para.bild}" alt="${escapeAttr(paraBildtext || paraTitel)}" loading="lazy">
        ${paraBildtext ? `<figcaption>${paraBildtext}</figcaption>` : ''}
      </figure>
    ` : '';

    const tidHtml = paraTid ? `<div class="para-tid">${paraTid}</div>` : '';
    const npcPort = (!para.bild && typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaBokNpcPortratt(para, aktivBokId) : null;
    const npcMarginHtml = npcPort ? `
      <figure class="para-npc-margin">
        <img src="${npcPort.bild}" alt="${escapeAttr(npcPort.namn)}" class="tusch-plate" loading="lazy">
        <figcaption>${npcPort.namn}<span>${npcPort.titel}</span></figcaption>
      </figure>
    ` : '';

    const valMedStatus = (para.val || []).map(v => {
      const res = kontrolleraKrav(v.krav);
      return { ...v, tillganglig: res.ok, kravText: res.text };
    });

    let slutHtml = '';
    if (para.slut) {
      const k = KaraktarManager.hamtaKaraktar();
      const marken = k.kronikemarken.length > 0
        ? k.kronikemarken.map(m => `<span class="relay-mark-pill">${m}</span>`).join('')
        : '<span style="color:var(--ink-mist);font-style:italic">Inga särskilda märken</span>';
      const kvarMinnen = KaraktarManager.aktivaMinnen().length;
      const nastaBokLabel = bokData?.bok?.nasta_bok || 'Bok II: Under Malgurds sten';
      slutHtml = `
        <div class="relay-card">
          <div class="relay-card-eyebrow">Krönikekort &bull; För vidare till ${nastaBokLabel}</div>
          <h3>${k.namn} &middot; ${k.kall.namn}</h3>
          <p class="relay-meta">Kvarvarande Minnesankare: ${kvarMinnen} av 3 &nbsp;&bull;&nbsp; Gudabundenhet: ${k.stats.gudabundenhet} / 5</p>
          <div class="relay-marks-wrap">${marken}</div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1.25rem">
            <button class="btn btn-primary" id="btn-kopiera-stafett">Kopiera krönikekort</button>
            ${aktivBokId === 'bok1' ? '<button class="btn" id="btn-ga-till-bok2">✦ Fortsätt till Bok II</button>' : ''}
            ${aktivBokId === 'bok2' ? '<button class="btn" id="btn-ga-till-bok3">✦ Fortsätt till Bok III</button>' : ''}
            ${aktivBokId === 'bok3' ? '<button class="btn" id="btn-ga-till-bok4">✦ Fortsätt till Bok IV</button>' : ''}
            ${aktivBokId === 'bok4' ? '<button class="btn" id="btn-ga-till-bok5">✦ Fortsätt till Bok V</button>' : ''}
            ${aktivBokId === 'bok5' ? '<button class="btn" id="btn-ga-till-bok6">✦ Fortsätt till Bok VI (Finalen)</button>' : ''}
            ${aktivBokId === 'bok6' ? '<button class="btn" id="btn-tillbaka-hylla-slut">✦ Visa hela fullbordade krönikan</button>' : ''}
            <button class="btn" id="btn-spela-igen">Spela med ny rollperson</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="para-meta-rad">
        <span class="para-nummer" aria-label="Paragraf ${para.id}">${para.id}</span>
        ${para.plats ? `<span class="para-plats">${para.plats}</span>` : ''}
      </div>
      <h1 class="para-titel">${paraTitel}</h1>
      ${tidHtml}
      ${bildHtml}
      <div class="para-text">${npcMarginHtml}${stycken}</div>
      ${para.effekter ? renderaEffektBox(para.effekter) : ''}
      ${slutHtml}
      ${valMedStatus.length > 0 ? renderaVal(valMedStatus) : ''}
    `;

    bindaValKnappar(valMedStatus);

    if (para.slut) {
      const kopBtn = document.getElementById('btn-kopiera-stafett');
      const igenBtn = document.getElementById('btn-spela-igen');
      if (kopBtn) {
        kopBtn.addEventListener('click', () => {
          const k = KaraktarManager.hamtaKaraktar();
          const bokEtikett = aktivBokId === 'bok6' ? 'ALTROND BOK VI' : aktivBokId === 'bok5' ? 'ALTROND BOK V' : aktivBokId === 'bok4' ? 'ALTROND BOK IV' : aktivBokId === 'bok3' ? 'ALTROND BOK III' : aktivBokId === 'bok2' ? 'ALTROND BOK II' : 'ALTROND BOK I';
          const kod = `${bokEtikett} · ${k.namn} (${k.kall.namn}) · Krönikemärken: ${k.kronikemarken.join(', ') || 'INGA'} · Gudabundenhet: ${k.stats.gudabundenhet}/5`;
          navigator.clipboard?.writeText(kod);
          visaToast('Krönikekortet har kopierats till urklipp.', 'gold');
        });
      }
      document.getElementById('btn-ga-till-bok2')?.addEventListener('click', async () => {
        await valjBok('bok2', false);
        visaProlog(false);
      });
      document.getElementById('btn-ga-till-bok3')?.addEventListener('click', async () => {
        await valjBok('bok3', false);
        visaProlog(false);
      });
      document.getElementById('btn-ga-till-bok4')?.addEventListener('click', async () => {
        await valjBok('bok4', false);
        visaProlog(false);
      });
      document.getElementById('btn-ga-till-bok5')?.addEventListener('click', async () => {
        await valjBok('bok5', false);
        visaProlog(false);
      });
      document.getElementById('btn-ga-till-bok6')?.addEventListener('click', async () => {
        await valjBok('bok6', false);
        visaProlog(false);
      });
      document.getElementById('btn-tillbaka-hylla-slut')?.addEventListener('click', () => {
        renderaBokhylla();
        visaSida('titel');
      });
      if (igenBtn) {
        igenBtn.addEventListener('click', () => {
          KaraktarManager.rensaKaraktar();
          spelState = { paragrafId: 1, besokta: [] };
          visaKaraktarsSkapande();
        });
      }
    }
  }

  function renderaEffektBox(effekter) {
    const rader = [];
    if (effekter.ge_foremal) {
      const lista = Array.isArray(effekter.ge_foremal) ? effekter.ge_foremal : [effekter.ge_foremal];
      rader.push(`Utrustning: +${lista.join(', ')}`);
    }
    if (effekter.ta_bort_foremal) {
      const lista = Array.isArray(effekter.ta_bort_foremal) ? effekter.ta_bort_foremal : [effekter.ta_bort_foremal];
      rader.push(`Lämnat ifrån dig: ${lista.join(', ')}`);
    }
    if (effekter.ge_ledtrad) {
      const lista = Array.isArray(effekter.ge_ledtrad) ? effekter.ge_ledtrad : [effekter.ge_ledtrad];
      rader.push(`Ny anteckning i fältboken: ${lista.map(l => interpoleraSkalvningar(l.rubrik)).join(', ')}`);
    }
    if (effekter.kronikemarke) {
      rader.push(`Krönikemärke: ${effekter.kronikemarke.replace(/_/g, ' ')}`);
    }
    if (effekter.modifiera) {
      const m = effekter.modifiera;
      if (m.KP) rader.push(m.KP > 0 ? `Du återfår ${m.KP} KP` : `Du förlorar ${Math.abs(m.KP)} KP`);
      if (m.silver) rader.push(m.silver > 0 ? `+${m.silver} silvermynt` : `${m.silver} silvermynt`);
      if (m.proviant) rader.push(m.proviant > 0 ? `+${m.proviant} proviant` : `${m.proviant} proviant`);
      if (m.vyrk) rader.push(m.vyrk > 0 ? `+${m.vyrk} vyrk` : `${m.vyrk} vyrk`);
    }
    if (rader.length === 0) return '';
    return `<div class="para-effekt"><p>${rader.join(' · ')}</p></div>`;
  }

  function renderaVal(val) {
    const listan = val.map((v, idx) => {
      const disabled = !v.tillganglig ? 'disabled' : '';
      const notisHtml = v.notis
        ? `<span class="val-notis">${interpoleraSkalvningar(v.notis)}</span>`
        : '';
      const kravHtml = v.kravText
        ? `<span class="val-krav ${!v.tillganglig ? 'misslyckad' : ''}">${v.kravText}</span>`
        : '';
      const badgeHtml = (v.notis || v.kravText)
        ? `<span class="val-meta">${notisHtml}${kravHtml}</span>`
        : '';
      const ikon = v.strid ? '†' : v.pussel ? '❖' : v.strid_slag ? '◈' : v.guda_akallan ? '✦' : '›';
      const extraKlass = v.guda_akallan ? ' val-akallan' : v.glomske_val ? ' val-glomska' : v.pussel ? ' val-pussel' : '';
      return `
        <button class="val-knapp${extraKlass}" data-val-idx="${idx}" ${disabled}>
          <span class="val-arrow">${ikon}</span>
          <span class="val-innehall">
            <span class="val-text">${formatInline(v.text)}</span>
            ${badgeHtml}
          </span>
        </button>
      `;
    }).join('');

    return `
      <div class="val-sektion">
        <h3>Dina val</h3>
        <div class="val-list">${listan}</div>
      </div>
    `;
  }

  function bindaValKnappar(val) {
    document.querySelectorAll('.val-knapp').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.valIdx, 10);
        const valt = val[idx];
        if (!valt || !valt.tillganglig) return;

        if (valt.effekter_val) {
          KaraktarManager.applicera(valt.effekter_val);
          uppdateraSidebar();
        }

        if (valt.glomske_val) {
          visaGlomskeModal(valt.goto);
        } else if (valt.guda_akallan) {
          const res = KaraktarManager.utforGudaAkallan();
          uppdateraSidebar();
          visaToast(`Gudabundenhet ${res.gudabundenhet}/5 · ${res.steg.namn} — ${res.steg.tecken}`, 'gold');
          gaTillParagraf(valt.goto);
        } else if (valt.strid && valt.strid.aktiv) {
          visaStridModal(valt.strid);
        } else if (valt.pussel) {
          visaPusselModal(valt.pussel);
        } else if (valt.strid_slag) {
          visaSlagModal(valt.strid_slag);
        } else if (valt.slump) {
          visaSlumptabellDialog(valt.slump);
        } else {
          gaTillParagraf(valt.goto);
        }
      });
    });
  }

  // ============================================================
  // GÅTOR & SPRÅKPUSSEL (MED FÄLTBOKEN SOM UPPSLAGSVERK)
  // ============================================================
  function visaPusselModal(pusselData) {
    if (!pusselData) return;

    const altHtml = (pusselData.alternativ || []).map((a, idx) => `
      <button type="button" class="val-knapp" data-pussel-alt="${idx}" style="margin-bottom:0.5rem">
        <span class="val-arrow">❖</span>
        <span class="val-innehall"><span class="val-text">${formatInline(a.text)}</span></span>
      </button>
    `).join('');

    const modal = skapaModal('strid-modal-bg', `
      <div class="slag-modal pussel-modal">
        <div class="slag-header">
          <div class="dialog-eyebrow">❖ GÅTA &amp; SPRÅKPUSSEL &bull; ${pusselData.sprak_tag || 'Altronds tungomål'}</div>
          <h2>${interpoleraSkalvningar(pusselData.rubrik || 'En gåta i stenen')}</h2>
          <p>${formatInline(pusselData.beskrivning || '')}</p>
        </div>
        ${pusselData.fras ? `
          <div class="pussel-fras-box">
            <div class="para-sprak-orig">”${formatInline(pusselData.fras)}”</div>
          </div>
        ` : ''}
        <div class="pussel-ledtrad-rad">
          <span>${formatInline(pusselData.ledtrad || 'Tips: Slå upp rötter, exonymer och årtal i Fältbokens flik Språk & Krönika.')}</span>
          <button type="button" class="btn btn-sm" id="btn-pussel-faltbok">📖 Öppna Språk &amp; Krönika</button>
        </div>
        <div id="pussel-val-wrap">${altHtml}</div>
        <div id="pussel-resultat-wrap" style="display:none"></div>
      </div>
    `);
    document.body.appendChild(modal);

    modal.querySelector('#btn-pussel-faltbok')?.addEventListener('click', () => {
      visaAnteckningarDialog('sprak');
    });

    modal.querySelectorAll('[data-pussel-alt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.pusselAlt, 10);
        const alt = (pusselData.alternativ || [])[idx];
        if (!alt) return;

        if (pusselData.id) {
          if (!Array.isArray(spelState.lostaPussel)) spelState.lostaPussel = [];
          if (!spelState.lostaPussel.includes(pusselData.id)) {
            spelState.lostaPussel.push(pusselData.id);
            sparaSpelState(spelState);
          }
        }

        if (alt.ratt && pusselData.lyckad_effekter) {
          KaraktarManager.applicera(pusselData.lyckad_effekter);
          uppdateraSidebar();
        } else if (!alt.ratt && pusselData.misslyckad_effekter) {
          KaraktarManager.applicera(pusselData.misslyckad_effekter);
          uppdateraSidebar();
        }

        const valWrap = modal.querySelector('#pussel-val-wrap');
        const resWrap = modal.querySelector('#pussel-resultat-wrap');
        if (valWrap) valWrap.style.display = 'none';
        if (resWrap) {
          resWrap.style.display = 'block';
          resWrap.innerHTML = `
            <div class="pussel-svar-box${alt.ratt ? '' : ' fel'}">
              <strong>${alt.ratt ? '✦ Rätt tydning!' : '× Fel tydning'}</strong>
              <p style="margin:0.4rem 0 0">${formatInline(alt.svar || '')}</p>
            </div>
            <div class="slag-actions" style="margin-top:0.85rem">
              <button type="button" class="btn btn-primary" id="btn-pussel-vidare">Fortsätt berättelsen ›</button>
            </div>
          `;
          resWrap.querySelector('#btn-pussel-vidare')?.addEventListener('click', () => {
            document.body.removeChild(modal);
            if (!KaraktarManager.arVidLiv()) {
              visaDodSkarm();
              return;
            }
            const malGoto = alt.ratt ? pusselData.lyckad_goto : pusselData.misslyckad_goto;
            if (malGoto) {
              gaTillParagraf(malGoto);
            } else if (aktuellParagraf) {
              renderaParagraf(aktuellParagraf);
            }
          });
        }
      });
    });
  }

  // ============================================================
  // MINNESFÖRLUST-MODAL
  // ============================================================
  function visaGlomskeModal(nastaGoto) {
    const aktiva = KaraktarManager.aktivaMinnen();
    if (aktiva.length === 0) {
      gaTillParagraf(hamtaGlomskaSlutId());
      return;
    }

    const knappar = aktiva.map(m => `
      <button class="val-knapp val-glomska" data-minne-typ="${m.typ}" style="margin-bottom:0.6rem">
        <span class="val-arrow">×</span>
        <span class="val-text"><strong>${m.etikett}:</strong> ${m.text}</span>
      </button>
    `).join('');

    const modal = skapaModal('strid-modal-bg', `
      <div class="slag-modal">
        <div class="slag-header">
          <h2>Glömskan drar förbi</h2>
          <p>Välj vilket av dina Minnesankare du offrar till skälvningen. Det stryks för gott från din handlingstavla.</p>
        </div>
        <div style="margin-top:1.25rem">${knappar}</div>
      </div>
    `);
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-minne-typ]').forEach(btn => {
      btn.addEventListener('click', () => {
        const typ = btn.dataset.minneTyp;
        KaraktarManager.strykMinne(typ);
        uppdateraSidebar();
        document.body.removeChild(modal);
        visaToast('Ett Minnesankare har strukits från din handlingstavla.', 'danger');
        if (KaraktarManager.aktivaMinnen().length === 0) {
          gaTillParagraf(hamtaGlomskaSlutId());
        } else {
          gaTillParagraf(nastaGoto);
        }
      });
    });
  }

  // ============================================================
  // STRIDSSKÄRM
  // ============================================================
  function visaStridModal(stridData) {
    const k = KaraktarManager.hamtaKaraktar();
    if (!k) return;

    let fiendeKP = stridData.motstandare_kp;
    let spelarKP = k.stats.KP;
    const aktivtVapen = KaraktarManager.hamtaAktivtVapen();
    const vapenBonus = KaraktarManager.hamtaVapenBonus();
    const obevapnadAvdrag = KaraktarManager.arObevapnad() ? -1 : 0;
    const gbBonus = KaraktarManager.hamtaGudabundenhetStridBonus(stridData.motstandare_namn);
    const effektivKS = Math.max(1, k.stats.KS + obevapnadAvdrag + gbBonus.ksBonus);
    const totalVapenBonus = vapenBonus + gbBonus.extraSkada;
    const skyddBonus = KaraktarManager.hamtaSkyddBonus();
    const utrustningInfo = [
      aktivtVapen ? aktivtVapen.namn : 'Obeväpnad (−1 KS)',
      skyddBonus > 0 ? `Skydd −${skyddBonus} skada` : null,
      gbBonus.extraSkada > 0 ? `Gudabundenhet +${gbBonus.extraSkada} skada` : null,
      gbBonus.ksBonus > 0 ? `På tröskeln +${gbBonus.ksBonus} KS` : null
    ].filter(Boolean).join(' · ');
    let runda = 1;
    let akallanRundaBonus = 0;
    let lasRundaBonus = 0;
    let arSlaende = false;
    const taktiker = StridSystem.STRID_TAKTIKER || [
      { id: 'fast', namn: '⚔ Fast anfall', info: 'Balanserad strid.' }
    ];

    const fiendeBild = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaFiendeBild(stridData.motstandare_namn) : '';
    const spelarBild = (typeof TuschGalleri !== 'undefined' && k.kall) ? TuschGalleri.hamtaKallPortratt(k.kall.id) : '';

    const modal = skapaModal('strid-modal-bg', `
      <div class="strid-modal">
        <div class="strid-header">
          <h2>${stridData.motstandare_namn}</h2>
          <p>${stridData.beskrivning || ''}</p>
        </div>
        ${fiendeBild ? `
          <div class="strid-tusch-banner">
            ${spelarBild ? `<img src="${spelarBild}" alt="${escapeAttr(k.namn)}" class="tusch-plate strid-tusch-spelare">` : ''}
            ${spelarBild ? `<span class="strid-tusch-vs">⚔</span>` : ''}
            <img src="${fiendeBild}" alt="${escapeAttr(stridData.motstandare_namn)}" class="tusch-plate strid-tusch-fiende">
          </div>
        ` : ''}
        <div class="strid-bars">
          <div class="strid-combatant">
            <div class="strid-combatant-name" style="color:var(--accent-moss)">${k.namn}</div>
            <div class="strid-kp-text" id="spelare-kp">${spelarKP}</div>
            <div class="strid-kp-bar"><div class="strid-kp-fill spelare" id="spelare-kp-bar" style="width:${Math.round((spelarKP / k.stats.KP_MAX) * 100)}%"></div></div>
            <div style="font-size:0.75rem;color:var(--ink-mist);margin-top:0.3rem">KS ${effektivKS} &bull; ${utrustningInfo}</div>
          </div>
          <div class="strid-vs">mot</div>
          <div class="strid-combatant">
            <div class="strid-combatant-name" style="color:var(--ink-rust)">${stridData.motstandare_namn}</div>
            <div class="strid-kp-text" id="fiende-kp">${fiendeKP}</div>
            <div class="strid-kp-bar"><div class="strid-kp-fill fiende" id="fiende-kp-bar" style="width:100%"></div></div>
            <div style="font-size:0.75rem;color:var(--ink-mist);margin-top:0.3rem">KS ${stridData.motstandare_kampstyrka}</div>
          </div>
        </div>
        <div class="tarning-container">
          <div class="tarning" id="tarning-spelare">—</div>
          <div class="tarning" id="tarning-fiende">—</div>
        </div>
        <div class="strid-log" id="strid-log">
          <div class="strid-log-rad">Striden börjar — välj din stridstaktik för rundan.</div>
        </div>
        <div class="bk-strid-taktiker" id="bk-strid-taktiker">
          ${taktiker.map(tk => `
            <button type="button" class="btn btn-sm bk-taktik-btn" data-taktik="${tk.id}">
              <strong>${tk.namn}</strong>
              <small>${tk.info}</small>
            </button>
          `).join('')}
        </div>
        <div class="strid-actions" style="margin-top:0.65rem">
          <button type="button" class="btn btn-sm" id="btn-strid-laka">Ät proviant / läkeört</button>
          ${(k.stats.gudabundenhet || 0) < 5 ? `<button type="button" class="btn btn-sm" id="btn-strid-akallan" title="Åkalla Trimarerna för +3 KS denna runda (+1 Gudabundenhet)">✦ Åkalla (+3 KS)</button>` : ''}
          ${stridData.flykt_goto ? `<button type="button" class="btn btn-danger btn-sm" id="btn-fly">Fly (−${stridData.flykt_KP_kostnad || 2} KP)</button>` : ''}
        </div>
      </div>
    `);
    document.body.appendChild(modal);

    const loggDiv = modal.querySelector('#strid-log');
    const taktikKnappar = modal.querySelectorAll('[data-taktik]');
    const lakaBtn = modal.querySelector('#btn-strid-laka');
    const flyBtn = modal.querySelector('#btn-fly');
    const akallanBtn = modal.querySelector('#btn-strid-akallan');

    function sattTaktikDisabled(dis) {
      taktikKnappar.forEach(b => { b.disabled = dis; });
    }

    if (lakaBtn) {
      lakaBtn.addEventListener('click', () => {
        if (arSlaende) return;
        const nuK = KaraktarManager.hamtaKaraktar();
        const lakaOrter = ['Verau-kåda', 'Eldsliljasalva', 'Skugglavendel', 'Ambertångste'];
        const hittadOrt = (nuK.utrustning || []).find(u => lakaOrter.some(o => u.toLowerCase().includes(o.toLowerCase())));
        if (hittadOrt) {
          const res = KaraktarManager.anvandForemal(hittadOrt);
          if (res && res.ok) {
            spelarKP = KaraktarManager.hamtaKaraktar().stats.KP;
            uppdateraSidebar();
            uppdateraBars();
            logga([{ typ: 'special', text: `✦ ${res.meddelande}` }]);
            return;
          }
        }
        if ((nuK.stats.proviant || 0) > 0) {
          const res = KaraktarManager.atProviant();
          if (res && res.ok) {
            spelarKP = KaraktarManager.hamtaKaraktar().stats.KP;
            uppdateraSidebar();
            uppdateraBars();
            logga([{ typ: 'special', text: `✦ ${res.meddelande}` }]);
            return;
          }
        }
        logga([{ typ: 'normal', text: 'Du har varken proviant eller läkeört kvar i packningen.' }]);
      });
    }

    if (akallanBtn) {
      akallanBtn.addEventListener('click', () => {
        const res = KaraktarManager.utforGudaAkallan();
        spelarKP = KaraktarManager.hamtaKaraktar().stats.KP;
        uppdateraSidebar();
        uppdateraBars();
        akallanRundaBonus += 3;
        akallanBtn.disabled = true;
        logga([{ typ: 'special', text: `✦ Du åkallar urkrafterna (+3 KS denna runda · Gudabundenhet ${res.gudabundenhet}/5: ${res.steg.namn}).` }]);
        if (res.gudabundenhet >= 5) {
          setTimeout(() => {
            document.body.removeChild(modal);
            gaTillParagraf(hamtaGudaSlutId());
          }, 1100);
        }
      });
    }

    function uppdateraBars() {
      modal.querySelector('#spelare-kp').textContent = Math.max(0, spelarKP);
      modal.querySelector('#fiende-kp').textContent = Math.max(0, fiendeKP);
      modal.querySelector('#spelare-kp-bar').style.width = Math.max(0, (spelarKP / k.stats.KP_MAX) * 100) + '%';
      modal.querySelector('#fiende-kp-bar').style.width = Math.max(0, (fiendeKP / stridData.motstandare_kp) * 100) + '%';
    }

    function logga(rader) {
      rader.forEach(r => {
        const div = document.createElement('div');
        div.className = `strid-log-rad ${r.typ || ''}`;
        div.textContent = r.text;
        loggDiv.appendChild(div);
        loggDiv.scrollTop = loggDiv.scrollHeight;
      });
    }

    function visaStridPlundring() {
      const fNamn = (stridData.motstandare_namn || '').toLowerCase();
      const arBest = /varg|ulv|askhund|asklo|panter|orm|grip|mask|drake|rocka|vältare|krypare|bock|tjur|slukare|vävare|mal|mossgestalt|järnväktare/.test(fNamn);
      const arKonstrukt = /järnväktare/.test(fNamn);
      let silverKvar = arBest ? 0 : (Math.floor(Math.random() * 5) + 2);
      const byten = [];

      if (arBest) {
        if (/rimulv/.test(fNamn)) {
          byten.push({ namn: 'Rimulvsfäll', sub: 'Tjock, glasklar polarvargspäls (värdefull i handeln)', typ: 'item', tagen: false });
          byten.push({ namn: 'Färskt viltkött', gerProviant: 1, sub: 'Skärs ned till +1 Proviant i packningen', typ: 'proviant', tagen: false });
        } else if (/varg|ulv|askhund/.test(fNamn)) {
          byten.push({ namn: 'Ulvfäll', sub: 'Tät, väderbiten vargfäll som värmer om natten', typ: 'item', tagen: false });
          byten.push({ namn: 'Färskt vargkött', gerProviant: 1, sub: 'Skärs ned till +1 Proviant för lägerelden', typ: 'proviant', tagen: false });
        } else if (/panter|asklo/.test(fNamn)) {
          byten.push({ namn: 'Vitpanterfäll', sub: 'Ljudlös, snövit bergspäls av högt värde', typ: 'item', tagen: false });
          byten.push({ namn: 'Färskt viltkött', gerProviant: 1, sub: 'Skärs ned till +1 Proviant för färden', typ: 'proviant', tagen: false });
        } else if (/rocka/.test(fNamn)) {
          byten.push({ namn: 'Strömrocksgift (+2 skada i strid)', sub: 'Självlysande giftkörtel för klingan', typ: 'item', tagen: false });
          byten.push({ namn: 'Färskt fiskkött', gerProviant: 1, sub: 'Skärs ned till +1 Proviant', typ: 'proviant', tagen: false });
        } else if (/krypare/.test(fNamn)) {
          byten.push({ namn: 'Rotkrypargift (+2 skada i strid)', sub: 'Giftkörtel från Myrkvedens jättetusenfoting', typ: 'item', tagen: false });
          byten.push({ namn: 'Verau-kåda (+5 KP)', sub: 'Kåda fastnad på skalet från urskogens rötter', typ: 'item', tagen: false });
        } else if (/vävare/.test(fNamn)) {
          byten.push({ namn: 'Blindvävarsilke', sub: 'Stålstarka silkestrådar från grottspindeln', typ: 'item', tagen: false });
          byten.push({ namn: 'Blå lysmossa', sub: 'Självlysande grottmossa ur dess bo', typ: 'item', tagen: false });
        } else if (/järnväktare/.test(fNamn)) {
          byten.push({ namn: 'Urkol i järndosa', sub: 'Glödhett smideskol ur rustningens inre härd', typ: 'item', tagen: false });
        } else if (/mossgestalt/.test(fNamn)) {
          byten.push({ namn: 'Skuggsvamp', sub: 'Mörklila skogssvamp ur mossans veck', typ: 'item', tagen: false });
          byten.push({ namn: 'Valvmossa', sub: 'Silvrigt glimmande urtidsmossa', typ: 'item', tagen: false });
        } else {
          byten.push({ namn: 'Färskt viltkött', gerProviant: 1, sub: 'Skärs ned till +1 Proviant för färden', typ: 'proviant', tagen: false });
          byten.push({ namn: 'Rotkrasse', sub: 'Näringsrik rot från bestens stråk', typ: 'item', tagen: false });
        }
      } else {
        const humPool = ['Proviant', 'Verau-kåda (+5 KP)', 'Eldsliljasalva (+5 KP)', 'Vyrk (+2 nästa slag)'];
        byten.push({ namn: humPool[Math.floor(Math.random() * humPool.length)], typ: 'item', tagen: false });
        if (KaraktarManager.arObevapnad()) {
          byten.push({ namn: 'Skeppardolk (+1 skada)', typ: 'item', tagen: false });
        }
      }

      let sokGjord = false;
      let sokMsg = '';

      function renderaLoot() {
        const finnsKvar = silverKvar > 0 || byten.some(b => !b.tagen);
        const rader = [];
        if (silverKvar > 0) {
          rader.push(`
            <div class="bk-loot-row">
              <div><strong>Silvermynt</strong><div class="bk-loot-sub">${silverKvar} Ag till din börs (max 50)</div></div>
              <button type="button" class="btn btn-primary btn-sm" id="bk-loot-silver">Ta ${silverKvar} Ag</button>
            </div>
          `);
        }
        byten.forEach((b, idx) => {
          const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(b.namn) : '';
          const subText = b.sub || (b.namn === 'Proviant' ? 'Läggs till dina ransoner' : 'Packas i din ränsel / vapen');
          rader.push(`
            <div class="bk-loot-row${b.tagen ? ' is-taken' : ''}">
              <div class="gear-row-lead">
                ${gBild ? `<img src="${gBild}" alt="" class="gear-thumb gear-thumb-md" loading="lazy">` : ''}
                <div><strong>${b.namn}</strong><div class="bk-loot-sub">${subText}</div></div>
              </div>
              <button type="button" class="btn btn-sm" data-bk-loot="${idx}" ${b.tagen ? 'disabled' : ''}>${b.tagen ? 'Taget ✓' : 'Ta'}</button>
            </div>
          `);
        });

        const sokKnapp = arKonstrukt
          ? '🔧 Bänd upp rustningsplåten (1T6 + SK ≥ 9)'
          : arBest
            ? '🔪 Flå & skär tillvara på bytet (1T6 + SK ≥ 9)'
            : '🔍 Genomsök packning & fickor (1T6 + SK ≥ 9)';

        const rubrikTag = arBest ? '✦ SEGER &bull; TA TILLVARA PÅ BYTET' : '✦ SEGER &bull; PLUNDRA DEN FALLNE';

        modal.querySelector('.strid-modal').innerHTML = `
          <div class="strid-header">
            <div class="dialog-eyebrow">${rubrikTag}</div>
            <h2>${stridData.motstandare_namn} ligger fallen</h2>
            <p>Du drar efter andan efter drabbningen och ser vad som kan tas tillvara innan du fortsätter berättelsen.</p>
          </div>
          ${sokMsg ? `<div class="cookie-warning-box" style="margin:0.5rem 0">${sokMsg}</div>` : ''}
          <div class="bk-loot-list">${rader.join('') || '<p class="notebook-empty">Allt byte bärgat.</p>'}</div>
          <div class="strid-actions" style="margin-top:0.85rem">
            ${finnsKvar ? `<button type="button" class="btn btn-primary btn-sm" id="bk-loot-allt">✦ Ta allt byte</button>` : ''}
            ${!sokGjord ? `<button type="button" class="btn btn-sm" id="bk-loot-sok">${sokKnapp}</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="bk-loot-vidare">Fortsätt berättelsen ›</button>
          </div>
        `;

        const plockaItem = (b) => {
          if (b.tagen) return;
          b.tagen = true;
          if (b.namn === 'Proviant' || b.typ === 'proviant' || b.gerProviant) {
            KaraktarManager.uppdateraStat('proviant', b.gerProviant || 1);
          } else {
            KaraktarManager.laggTillForemal(b.namn);
          }
        };

        modal.querySelector('#bk-loot-silver')?.addEventListener('click', () => {
          KaraktarManager.uppdateraStat('silver', silverKvar);
          silverKvar = 0;
          uppdateraSidebar();
          renderaLoot();
        });

        modal.querySelectorAll('[data-bk-loot]').forEach(btn => {
          btn.addEventListener('click', () => {
            plockaItem(byten[parseInt(btn.dataset.bkLoot, 10)]);
            uppdateraSidebar();
            renderaLoot();
          });
        });

        modal.querySelector('#bk-loot-allt')?.addEventListener('click', () => {
          if (silverKvar > 0) {
            KaraktarManager.uppdateraStat('silver', silverKvar);
            silverKvar = 0;
          }
          byten.forEach(plockaItem);
          uppdateraSidebar();
          visaToast('Byte bärgat i packningen!', 'gold');
          renderaLoot();
        });

        modal.querySelector('#bk-loot-sok')?.addEventListener('click', () => {
          sokGjord = true;
          const nuK = KaraktarManager.hamtaKaraktar();
          const t = StridSystem.kastT6();
          const tot = t + (nuK?.stats?.SK || 6);
          if (tot >= 9) {
            if (arKonstrukt) {
              byten.push({ namn: 'Urkol i järndosa', sub: 'Extra smideskol bärgat ur järnrustningen', typ: 'item', tagen: false });
              sokMsg = `<strong>Skicklig hand (${t} + SK ${nuK?.stats?.SK || 6} = ${tot} ≥ 9)!</strong> Under den spruckna bröstplåten bärgar du ytterligare en dosa <strong>Urkol</strong>.`;
            } else if (arBest) {
              byten.push({ namn: 'Extra viltkött', gerProviant: 1, sub: 'Skärs ned till +1 extra Proviant', typ: 'proviant', tagen: false });
              sokMsg = `<strong>Skicklig hand (${t} + SK ${nuK?.stats?.SK || 6} = ${tot} ≥ 9)!</strong> Du skär rent och tar tillvara ytterligare <strong>1 Proviant</strong> färskt kött utan att skada bytet.`;
            } else {
              const exSil = Math.floor(Math.random() * 5) + 3;
              silverKvar += exSil;
              byten.push({ namn: 'Proviant', typ: 'item', tagen: false });
              sokMsg = `<strong>Skarp blick (${t} + SK ${nuK?.stats?.SK || 6} = ${tot} ≥ 9)!</strong> Du finner ytterligare <strong>${exSil} silver</strong> samt <strong>1 Proviant</strong>.`;
            }
          } else {
            sokMsg = `<strong>Inget mer funnet (${t} + SK ${nuK?.stats?.SK || 6} = ${tot} < 9).</strong> Inget ytterligare av värde går att rädda.`;
          }
          renderaLoot();
        });

        modal.querySelector('#bk-loot-vidare')?.addEventListener('click', () => {
          document.body.removeChild(modal);
          gaTillParagraf(stridData.seger_goto);
        });
      }

      renderaLoot();
    }

    taktikKnappar.forEach(btn => {
      btn.addEventListener('click', () => {
        if (arSlaende) return;
        arSlaende = true;
        sattTaktikDisabled(true);
        const taktikId = btn.dataset.taktik;
        const tS = modal.querySelector('#tarning-spelare');
        const tF = modal.querySelector('#tarning-fiende');
        tS.classList.add('spinning');
        tF.classList.add('spinning');

        setTimeout(() => {
          tS.classList.remove('spinning');
          tF.classList.remove('spinning');

          const bonus = KaraktarManager.hamtaSlagBonus('kampstyrka', null) + akallanRundaBonus + lasRundaBonus;
          akallanRundaBonus = 0;
          lasRundaBonus = 0;
          const giftBonus = KaraktarManager.konsumeraVapengiftSkada();
          const res = StridSystem.stridRunda(
            effektivKS + bonus,
            { kampstyrka: stridData.motstandare_kampstyrka, skada: stridData.motstandare_skada },
            totalVapenBonus + giftBonus,
            skyddBonus,
            taktikId
          );

          if (res.geNastaBonus) lasRundaBonus = res.geNastaBonus;

          tS.textContent = res.spelarTarning;
          tF.textContent = res.fiendeTarning;
          const extraLog = giftBonus > 0 ? [{ typ: 'special', text: `Giftet på klingan biter in (+${giftBonus} extra skada)!` }] : [];
          logga([{ typ: 'special', text: `— Runda ${runda++} —` }, ...extraLog, ...res.log]);

          spelarKP -= res.spelarSkada;
          fiendeKP -= res.fiendeSkada;
          if (res.spelarSkada > 0) {
            KaraktarManager.uppdateraStat('KP', -res.spelarSkada);
            uppdateraSidebar();
          }
          if (lasRundaBonus > 0 && fiendeKP > 0 && spelarKP > 0) {
            logga([{ typ: 'special', text: `✦ Du har läst motståndarens rörelsemönster (+${lasRundaBonus} KS nästa runda!).` }]);
          }
          uppdateraBars();

          if (fiendeKP <= 0) {
            logga([{ typ: 'fiende-skada', text: `${stridData.motstandare_namn} sjunker undan.` }]);
            setTimeout(visaStridPlundring, 650);
            return;
          }
          if (spelarKP <= 0 || !KaraktarManager.arVidLiv()) {
            logga([{ typ: 'spelare-skada', text: 'Dina ben ger vika.' }]);
            setTimeout(() => {
              document.body.removeChild(modal);
              visaDodSkarm();
            }, 1100);
            return;
          }
          setTimeout(() => {
            arSlaende = false;
            sattTaktikDisabled(false);
          }, 350);
        }, 420);
      });
    });

    if (flyBtn) {
      flyBtn.addEventListener('click', () => {
        const kostnad = stridData.flykt_KP_kostnad || 2;
        KaraktarManager.uppdateraStat('KP', -kostnad);
        uppdateraSidebar();
        document.body.removeChild(modal);
        gaTillParagraf(stridData.flykt_goto);
      });
    }
  }

  // ============================================================
  // FÄRDIGHETSPROV
  // ============================================================
  function visaSlagModal(slagData) {
    const k = KaraktarManager.hamtaKaraktar();
    if (!k) return;

    const typStat = slagData.typ === 'kampstyrka' ? k.stats.KS : k.stats.SK;
    const statNamn = slagData.typ === 'kampstyrka' ? 'KS' : 'SK';
    const bonus = KaraktarManager.hamtaSlagBonus(slagData.typ, slagData.fardighet_bonus);

    const modal = skapaModal('strid-modal-bg', `
      <div class="slag-modal">
        <div class="slag-header">
          <h2>${interpoleraSkalvningar(slagData.rubrik || 'Färdighetsprov')}</h2>
          <p>${interpoleraSkalvningar(slagData.beskrivning || '')}</p>
        </div>
        <div class="slag-info">
          <div class="slag-stat"><span class="slag-stat-label">${statNamn}</span><span class="slag-stat-value">${typStat}</span></div>
          <div class="slag-stat"><span class="slag-stat-label">Färdighet</span><span class="slag-stat-value">${bonus >= 0 ? '+' : ''}${bonus}</span></div>
          <div class="slag-stat"><span class="slag-stat-label">Krav</span><span class="slag-stat-value">${slagData.svarighet}</span></div>
        </div>
        <div class="slag-resultat" id="slag-resultat">
          <div class="tarning" id="tarning-enda" style="width:76px;height:76px;font-size:2.2rem">?</div>
        </div>
        <div class="slag-actions">
          <button class="btn btn-primary" id="btn-sla-fardighet">Slå 1T6</button>
        </div>
      </div>
    `);
    document.body.appendChild(modal);

    const slaBtn = modal.querySelector('#btn-sla-fardighet');
    const tarning = modal.querySelector('#tarning-enda');
    const resDiv = modal.querySelector('#slag-resultat');

    slaBtn.addEventListener('click', () => {
      slaBtn.disabled = true;
      tarning.classList.add('spinning');

      setTimeout(() => {
        tarning.classList.remove('spinning');
        const res = StridSystem.slagMot(slagData.typ, slagData.svarighet, typStat, bonus);
        resDiv.innerHTML = `
          <div class="tarning" style="width:76px;height:76px;font-size:2.2rem">${res.tarning}</div>
          <div class="resultat-text ${res.lyckad ? 'lyckad' : 'misslyckad'}">${res.lyckad ? 'Lyckat prov' : 'Misslyckat'}</div>
          <div class="resultat-detalj">${res.tarning} + ${statNamn} ${res.statVarde}${bonus ? ` + ${bonus}` : ''} = ${res.total} mot ${res.svarighet}</div>
        `;
        setTimeout(() => {
          document.body.removeChild(modal);
          if (res.lyckad && slagData.lyckad_effekter) {
            KaraktarManager.applicera(slagData.lyckad_effekter);
            uppdateraSidebar();
          }
          if (!res.lyckad && slagData.misslyckad_effekter) {
            KaraktarManager.applicera(slagData.misslyckad_effekter);
            uppdateraSidebar();
          }
          if (!res.lyckad && slagData.misslyckad_glomska) {
            visaGlomskeModal(slagData.misslyckad_goto);
            return;
          }
          gaTillParagraf(res.lyckad ? slagData.lyckad_goto : slagData.misslyckad_goto);
        }, 1400);
      }, 500);
    });
  }

  // ============================================================
  // HANDLINGSTAVLA (SIDEBAR)
  // ============================================================
  function uppdateraSidebar() {
    const k = KaraktarManager.hamtaKaraktar();
    if (!k) return;

    document.getElementById('sid-namn').textContent = k.namn;
    document.getElementById('sid-folk').textContent = k.kall.namn;
    const portWrap = document.getElementById('sid-portratt-wrap');
    const portImg = document.getElementById('sid-portratt-img');
    if (portWrap && portImg && typeof TuschGalleri !== 'undefined' && k.kall) {
      portImg.src = TuschGalleri.hamtaKallPortratt(k.kall.id);
      portImg.alt = `${k.namn} — ${k.kall.namn}`;
      portWrap.style.display = 'flex';
    }
    const utsEl = document.getElementById('sid-utseende');
    if (utsEl) {
      if (k.utseende && k.utseende.trim()) {
        utsEl.style.display = 'block';
        utsEl.className = 'sid-utseende has-tip';
        utsEl.tabIndex = 0;
        utsEl.setAttribute('data-tip', 'Din rollpersons utseende och kännetecken.');
        utsEl.textContent = k.utseende.trim();
      } else {
        utsEl.style.display = 'none';
        utsEl.textContent = '';
      }
    }
    const obev = KaraktarManager.arObevapnad();
    const nastaBonus = (k.modifieringar && k.modifieringar.nasta_slag_bonus) ? k.modifieringar.nasta_slag_bonus : 0;
    document.getElementById('sid-ks').textContent = obev ? `${k.stats.KS} (−1 obev.)` : k.stats.KS;
    document.getElementById('sid-sk').textContent = nastaBonus ? `${k.stats.SK} (+${nastaBonus} nästa)` : k.stats.SK;
    document.getElementById('sid-vyrk').textContent = k.stats.vyrk;
    const silEl = document.getElementById('sid-silver');
    if (silEl) silEl.textContent = `${k.stats.silver !== undefined ? k.stats.silver : 0} silver`;
    const provEl = document.getElementById('sid-proviant');
    if (provEl) provEl.textContent = k.stats.proviant !== undefined ? k.stats.proviant : 0;
    const atBtn = document.getElementById('btn-at-proviant');
    if (atBtn) {
      const laking = KaraktarManager.hamtaProviantLaking();
      const kanAta = (k.stats.proviant || 0) > 0 && k.stats.KP < k.stats.KP_MAX;
      atBtn.disabled = !kanAta;
      atBtn.textContent = (k.stats.proviant || 0) > 0 ? `Ät proviant (+${laking} KP)` : 'Ingen proviant';
    }
    const vyrkBtn = document.getElementById('btn-drick-vyrk');
    if (vyrkBtn) {
      const kanVyrk = (k.stats.vyrk || 0) > 0 && k.stats.KP > 1;
      vyrkBtn.disabled = !kanVyrk;
      vyrkBtn.textContent = (k.stats.vyrk || 0) > 0 ? 'Drick vyrk (+2 nästa)' : 'Ingen vyrk';
    }
    const badgeEl = document.getElementById('badge-ledtradar');
    if (badgeEl) badgeEl.textContent = (k.ledtradar || []).length;

    const kpProc = KaraktarManager.kpProcent();
    const kpFill = document.getElementById('kp-fill');
    if (kpFill) {
      kpFill.style.width = kpProc + '%';
      kpFill.className = 'kp-fill' + (kpProc < 35 ? ' low' : '') + (kpProc < 18 ? ' critical' : '');
    }
    document.getElementById('kp-number').textContent = `${k.stats.KP} / ${k.stats.KP_MAX}`;

    // Världens skälvningar (0 / 18 -> 18 / 18)
    const skalvNr = hamtaAktuellaSkalvningar();
    const skalvTalEl = document.getElementById('sid-sattningar-tal');
    const skalvFillEl = document.getElementById('sid-sattningar-fill');
    const skalvDetEl = document.getElementById('sid-sattningar-detalj');
    if (skalvTalEl) skalvTalEl.textContent = `${skalvNr} / ${MAX_SKALVNINGAR}`;
    if (skalvFillEl) skalvFillEl.style.width = `${Math.round((skalvNr / MAX_SKALVNINGAR) * 100)}%`;
    if (skalvDetEl) {
      const kvarSkalv = Math.max(0, MAX_SKALVNINGAR - skalvNr);
      if (skalvNr === 0) {
        skalvDetEl.textContent = `Första skälvningen väntar · ${MAX_SKALVNINGAR} kvar till Nollpunkten`;
      } else if (kvarSkalv > 0) {
        const ord = ORDNINGSTAL_ORD[skalvNr] || `${skalvNr}:e`;
        skalvDetEl.textContent = `Senaste: ${ord} · ${kvarSkalv} kvar till Nollpunkten`;
      } else {
        skalvDetEl.textContent = 'Den artonde och sista skälvningen har fallit.';
      }
    }

    // Gudabundenhet (5 pips + kroppsligt tecken & aktiv effekt)
    const steg = KaraktarManager.hamtaGudabundenhetSteg();
    const bundEl = document.getElementById('sid-bundenhet');
    if (bundEl) {
      bundEl.className = 'bundenhet-track has-tip';
      bundEl.tabIndex = 0;
      bundEl.setAttribute('data-tip', `Steg ${steg.niva}/5 (${steg.namn}): ${steg.tecken} ${steg.regel}`);
      let html = '';
      for (let i = 1; i <= 5; i++) {
        html += `<span class="bund-pip${i <= k.stats.gudabundenhet ? ' active' : ''}"></span>`;
      }
      html += `<span class="bund-label">${k.stats.gudabundenhet} / 5</span>`;
      bundEl.innerHTML = html;
    }
    const bundDet = document.getElementById('sid-bundenhet-detalj');
    if (bundDet) {
      bundDet.innerHTML = `
        <span class="bund-steg-namn">${steg.namn}</span>
        <span class="bund-steg-tecken">${steg.tecken}</span>
        <span class="bund-steg-regel">${steg.regel}</span>
      `;
    }

    // Minnesankare
    const minEl = document.getElementById('sid-minnen');
    if (minEl) {
      minEl.innerHTML = k.minnen.map(m => {
        const tip = m.glomt
          ? 'Detta minne har slukats av skälvningarna och öppnar inte längre sina vägar i berättelsen.'
          : `Aktivt Minnesankare (${m.etikett}): förankrar ditt sinne mot Glömskan och öppnar särskilda val.`;
        return `
          <div class="memory-item has-tip${m.glomt ? ' glomt' : ''}" tabindex="0" data-tip="${escapeAttr(tip)}">
            <span class="memory-tag">${m.etikett}</span>
            <span>${m.text}</span>
          </div>
        `;
      }).join('');
    }

    // Färdigheter
    const fEl = document.getElementById('farm-lista');
    if (fEl) {
      fEl.innerHTML = k.fardigheter.map(f => {
        const tip = f.beskrivning ? `${f.beskrivning} (+2 på relevanta prov.)` : 'Ger +2 på relevanta färdighetsprov.';
        return `<div class="ability-item has-tip" tabindex="0" data-tip="${escapeAttr(tip)}">${f.namn}</div>`;
      }).join('');
    }

    // Karaktärsdrag (positivt & negativt)
    const dragSek = document.getElementById('sid-drag-sektion');
    const dragLista = document.getElementById('sid-drag-lista');
    if (dragSek && dragLista) {
      const dragArr = Array.isArray(k.karaktarsdrag) ? k.karaktarsdrag : [];
      if (dragArr.length > 0) {
        dragSek.style.display = 'block';
        dragLista.innerHTML = dragArr.map(d => {
          const arPos = d.typ === 'positivt';
          const tip = `${d.effektText}: ${d.beskrivning}`;
          return `<div class="ability-item has-tip ${arPos ? 'trait-item-pos' : 'trait-item-neg'}" tabindex="0" data-tip="${escapeAttr(tip)}">${arPos ? '✦' : '×'} ${d.namn} <span style="opacity:0.75;font-size:0.78em">(${d.effektText})</span></div>`;
        }).join('');
      } else {
        dragSek.style.display = 'none';
        dragLista.innerHTML = '';
      }
    }

    // Uppdelad utrustning: Vapen (max 2), Rustning, Ränsel (max 8) och Särskilda föremål
    const grp = KaraktarManager.hamtaUtrustningUppdelad();

    const vapenEl = document.getElementById('vapen-lista');
    if (vapenEl) {
      if (grp.vapen.length === 0) {
        vapenEl.innerHTML = '<div class="equip-empty has-tip" tabindex="0" data-tip="Utan vapen får du −1 på Kampstyrka i närstrid.">Obeväpnad (−1 KS i strid)</div>';
      } else {
        const giftAktiv = KaraktarManager.harVapengift();
        vapenEl.innerHTML = grp.vapen.map(v => {
          const aktiv = k.aktivt_vapen === v.namn;
          const giftBadge = (aktiv && giftAktiv) ? ' <span class="gift-badge">☠ +2</span>' : '';
          const tip = `${v.info}${aktiv ? (giftAktiv ? ' (Aktivt och giftstruket: +2 extra skada i nästa stridsrunda!)' : ' (Aktivt i strid.)') : ' Klicka för att göra aktivt.'}`;
          const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(v.namn, 'vapen') : '';
          return `
            <button type="button" class="equip-item-btn has-tip${aktiv ? ' aktiv' : ''}" data-valj-vapen="${escapeAttr(v.namn)}" data-tip="${escapeAttr(tip)}">
              ${gBild ? `<img src="${gBild}" alt="${escapeAttr(v.namn)}" data-bild-titel="${escapeAttr(v.namn)}" data-bild-info="${escapeAttr(v.info)}" data-bild-kategori="Vapen" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-sm" loading="lazy">` : `<span class="equip-dot">${aktiv ? '✦' : '○'}</span>`}
              <span class="equip-name">${aktiv ? '✦ ' : ''}${v.namn}${giftBadge}</span>
            </button>
          `;
        }).join('');
        vapenEl.querySelectorAll('[data-valj-vapen]').forEach(btn => {
          btn.addEventListener('click', () => {
            KaraktarManager.valjAktivtVapen(btn.dataset.valjVapen);
            uppdateraSidebar();
            visaToast(`Aktivt vapen: ${btn.dataset.valjVapen}`, 'gold');
          });
        });
      }
    }

    const rustEl = document.getElementById('rustning-lista');
    if (rustEl) {
      if (grp.rustning.length === 0) {
        rustEl.innerHTML = '<div class="equip-empty has-tip" tabindex="0" data-tip="Du bär ingen rustning och har inget extra skadeavdrag i närstrid.">Inget skydd (vanlig reskappa)</div>';
      } else {
        rustEl.innerHTML = grp.rustning.map(r => {
          const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(r.namn, 'rustning') : '';
          return `<div class="equip-armor-row has-tip" tabindex="0" data-tip="${escapeAttr(r.info)}">${gBild ? `<img src="${gBild}" alt="${escapeAttr(r.namn)}" data-bild-titel="${escapeAttr(r.namn)}" data-bild-info="${escapeAttr(r.info)}" data-bild-kategori="Rustning & Skydd" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-sm" loading="lazy">` : '<span>🛡</span>'}<span>${r.namn}</span></div>`;
        }).join('');
      }
    }

    const ranselCount = document.getElementById('ransel-count');
    if (ranselCount) ranselCount.textContent = `${grp.ransel.length} / ${KaraktarManager.MAX_RANSEL}`;

    const invEl = document.getElementById('inv-lista');
    if (invEl) {
      if (grp.ransel.length === 0) {
        invEl.innerHTML = '<div class="equip-empty">Tom ränsel</div>';
      } else {
        invEl.innerHTML = grp.ransel.map(f => {
          const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(f.namn, 'ransel') : '';
          return `
          <div class="inventory-row has-tip" tabindex="0" data-tip="${escapeAttr(f.info)}">
            <div class="gear-row-lead">
              ${gBild ? `<img src="${gBild}" alt="${escapeAttr(f.namn)}" data-bild-titel="${escapeAttr(f.namn)}" data-bild-info="${escapeAttr(f.info)}" data-bild-kategori="Ränsel & Utrustning" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-xs" loading="lazy">` : ''}
              <div class="inventory-item">${f.namn}</div>
            </div>
            ${f.anvand ? `<button type="button" class="mini-use-btn" data-anvand-foremal="${escapeAttr(f.namn)}">Använd</button>` : ''}
          </div>
        `;
        }).join('');
        invEl.querySelectorAll('[data-anvand-foremal]').forEach(btn => {
          btn.addEventListener('click', () => {
            const res = KaraktarManager.anvandForemal(btn.dataset.anvandForemal);
            uppdateraSidebar();
            visaToast(res.meddelande, res.ok ? 'gold' : 'danger');
          });
        });
      }
    }

    const sarskEl = document.getElementById('sarskilt-lista');
    if (sarskEl) {
      if (grp.sarskilt.length === 0) {
        sarskEl.innerHTML = '<div class="equip-empty">Inga särskilda föremål ännu</div>';
      } else {
        sarskEl.innerHTML = grp.sarskilt.map(f => {
          const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(f.namn, 'sarskilt') : '';
          return `<div class="inventory-row has-tip" tabindex="0" data-tip="${escapeAttr(f.info)}"><div class="gear-row-lead">${gBild ? `<img src="${gBild}" alt="${escapeAttr(f.namn)}" data-bild-titel="${escapeAttr(f.namn)}" data-bild-info="${escapeAttr(f.info)}" data-bild-kategori="Särskilt föremål" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-xs" loading="lazy">` : ''}<div class="inventory-item special-item">${f.namn}</div></div></div>`;
        }).join('');
      }
    }

    // Krönikemärken
    const mEl = document.getElementById('sid-marken');
    if (mEl) {
      mEl.innerHTML = k.kronikemarken.length > 0
        ? k.kronikemarken.map(m => `<div class="mark-item has-tip" tabindex="0" data-tip="${escapeAttr(KaraktarManager.beskrivKronikemarke(m))}">${m.replace(/_/g, ' ')}</div>`).join('')
        : '<div class="inventory-item" style="font-style:italic;opacity:0.6">Inga märken ännu</div>';
    }

    const paraNr = document.getElementById('sid-para');
    if (paraNr && aktuellParagraf) paraNr.textContent = `§ ${aktuellParagraf.id}`;

    // Synka kompakt mobilrad
    const mobPara = document.getElementById('mob-para');
    if (mobPara && aktuellParagraf) mobPara.textContent = `§ ${aktuellParagraf.id}`;
    const mobKp = document.getElementById('mob-kp');
    if (mobKp) {
      mobKp.textContent = `KP ${k.stats.KP}/${k.stats.KP_MAX}`;
      mobKp.className = 'mob-pill mob-kp' + (kpProc < 35 ? ' low' : '') + (kpProc < 18 ? ' critical' : '');
    }
    const mobSil = document.getElementById('mob-silver');
    if (mobSil) mobSil.textContent = `${k.stats.silver !== undefined ? k.stats.silver : 0} Ag`;
    const mobProv = document.getElementById('mob-proviant');
    if (mobProv) mobProv.textContent = `${k.stats.proviant !== undefined ? k.stats.proviant : 0} Pr`;
  }

  // ============================================================
  // INTERAKTIV KARTA, ANTECKNINGSBOK & SLUMPTABELL (<dialog>)
  // ============================================================
  function harledAktuellKartpunkt() {
    if (!aktuellParagraf) return 'umbryt';
    if (aktuellParagraf.kartpunkt) return aktuellParagraf.kartpunkt;
    const p = (aktuellParagraf.plats || '').toLowerCase();
    if (p.includes('altrum') || p.includes('altrim') || p.includes('tröskelsten') || p.includes('nollpunkt') || p.includes('djuparkiv')) return 'altrum';
    if (p.includes('eryndral') || p.includes('vosstind') || p.includes('vosstempl') || p.includes('klock')) return 'eryndral';
    if (p.includes('isvaldrim') || p.includes('frim-hall') || p.includes('isulvar') || p.includes('snöpass') || p.includes('nordanudd')) return 'isvaldrim';
    if (p.includes('bragi') || p.includes('bragenor') || p.includes('frostskog') || p.includes('norra gränsbro')) return 'bragenor';
    if (p.includes('altarg') || p.includes('urruna') || p.includes('höglandsplatå') || p.includes('stenkrig')) return 'altarg';
    if (p.includes('askravel') || p.includes('glodvar') || p.includes('brakko') || p.includes('glödklyft')) return 'askravel';
    if (p.includes('slussvar') || p.includes('gränsbrygga') || p.includes('brygga')) return 'slussvar';
    if (p.includes('vattubågen') || p.includes('fallen') || p.includes('forsen')) return 'vattubagen';
    if (p.includes('vatflod') || p.includes('flodstigen') || p.includes('nedrynn')) return 'vatfloden';
    if (p.includes('veloruns tempel') || p.includes('pelarna') || p.includes('strand')) return 'veloruns_tempel';
    return 'umbryt';
  }

  let kartZoom = 1;
  const KART_MIN_ZOOM = 1;
  const KART_MAX_ZOOM = 3;

  function sattKartZoom(nyZoom, fokusX = null, fokusY = null) {
    const scrollEl = document.getElementById('map-stage-scroll');
    const stageEl = document.getElementById('map-stage');
    const resetBtn = document.getElementById('btn-map-zoom-reset');
    const outBtn = document.getElementById('btn-map-zoom-out');
    const inBtn = document.getElementById('btn-map-zoom-in');
    if (!scrollEl || !stageEl) return;

    const clamped = Math.max(KART_MIN_ZOOM, Math.min(KART_MAX_ZOOM, Math.round(nyZoom * 100) / 100));
    const rect = scrollEl.getBoundingClientRect();
    const relX = fokusX !== null ? (fokusX - rect.left) : rect.width / 2;
    const relY = fokusY !== null ? (fokusY - rect.top) : rect.height / 2;

    const oldW = stageEl.offsetWidth || 1;
    const oldH = stageEl.offsetHeight || 1;
    const mapFracX = (scrollEl.scrollLeft + relX) / oldW;
    const mapFracY = (scrollEl.scrollTop + relY) / oldH;

    kartZoom = clamped;
    stageEl.style.setProperty('--map-zoom', String(kartZoom));
    stageEl.dataset.zoomTier = kartZoom >= 1.65 ? 'close' : (kartZoom >= 1.3 ? 'mid' : 'far');
    stageEl.dataset.labelMode = kartLabelModeBk;
    scrollEl.classList.toggle('is-pannable', kartZoom > 1.01);

    if (resetBtn) resetBtn.textContent = `${Math.round(kartZoom * 100)}%`;
    const labBtn = document.getElementById('btn-map-labels');
    if (labBtn) labBtn.textContent = kartLabelModeBk === 'smart' ? 'Namn: Smart' : (kartLabelModeBk === 'all' ? 'Namn: Alla' : 'Namn: Dolda');
    if (outBtn) outBtn.disabled = kartZoom <= KART_MIN_ZOOM + 0.01;
    if (inBtn) inBtn.disabled = kartZoom >= KART_MAX_ZOOM - 0.01;

    requestAnimationFrame(() => {
      const newW = stageEl.offsetWidth || oldW;
      const newH = stageEl.offsetHeight || oldH;
      scrollEl.scrollLeft = Math.max(0, mapFracX * newW - relX);
      scrollEl.scrollTop = Math.max(0, mapFracY * newH - relY);
    });
  }

  function centreraKartaPaAktiv() {
    const scrollEl = document.getElementById('map-stage-scroll');
    const stageEl = document.getElementById('map-stage');
    const aktivPin = document.querySelector('#map-pins .pin-aktiv');
    if (!scrollEl || !stageEl || !aktivPin) return;

    const pctX = parseFloat(aktivPin.style.left) / 100;
    const pctY = parseFloat(aktivPin.style.top) / 100;
    if (isNaN(pctX) || isNaN(pctY)) return;

    requestAnimationFrame(() => {
      const targetX = pctX * stageEl.offsetWidth - scrollEl.clientWidth / 2;
      const targetY = pctY * stageEl.offsetHeight - scrollEl.clientHeight / 2;
      scrollEl.scrollTo({
        left: Math.max(0, targetX),
        top: Math.max(0, targetY),
        behavior: 'smooth'
      });
    });
  }

  function initKartaZoom() {
    const scrollEl = document.getElementById('map-stage-scroll');
    if (!scrollEl) return;

    document.getElementById('btn-map-zoom-in')?.addEventListener('click', () => sattKartZoom(kartZoom + 0.35));
    document.getElementById('btn-map-zoom-out')?.addEventListener('click', () => sattKartZoom(kartZoom - 0.35));
    document.getElementById('btn-map-zoom-reset')?.addEventListener('click', () => sattKartZoom(1));
    document.getElementById('btn-map-labels')?.addEventListener('click', () => {
      kartLabelModeBk = kartLabelModeBk === 'smart' ? 'all' : (kartLabelModeBk === 'all' ? 'none' : 'smart');
      sattKartZoom(kartZoom);
    });
    document.getElementById('btn-map-center')?.addEventListener('click', () => {
      if (kartZoom < 1.5) sattKartZoom(1.7);
      setTimeout(centreraKartaPaAktiv, 40);
    });

    // Zooma mjukt vid muspekaren med scrollhjulet
    scrollEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      sattKartZoom(kartZoom + delta, e.clientX, e.clientY);
    }, { passive: false });

    // Dubbelklicka på kartan för snabbzoom in/ut
    scrollEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('.map-pin')) return;
      sattKartZoom(kartZoom < 1.5 ? 1.85 : 1, e.clientX, e.clientY);
    });

    // Klicka och dra för att panorera när kartan är inzoomad
    let drar = false;
    let startX = 0;
    let startY = 0;
    let startScrollL = 0;
    let startScrollT = 0;

    scrollEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.map-pin')) return;
      if (scrollEl.scrollWidth <= scrollEl.clientWidth && scrollEl.scrollHeight <= scrollEl.clientHeight) return;
      drar = true;
      startX = e.clientX;
      startY = e.clientY;
      startScrollL = scrollEl.scrollLeft;
      startScrollT = scrollEl.scrollTop;
      scrollEl.classList.add('is-panning');
      scrollEl.setPointerCapture?.(e.pointerId);
    });

    scrollEl.addEventListener('pointermove', (e) => {
      if (!drar) return;
      scrollEl.scrollLeft = startScrollL - (e.clientX - startX);
      scrollEl.scrollTop = startScrollT - (e.clientY - startY);
    });

    const slutaDra = () => {
      drar = false;
      scrollEl.classList.remove('is-panning');
    };
    scrollEl.addEventListener('pointerup', slutaDra);
    scrollEl.addEventListener('pointercancel', slutaDra);
  }

  function skapaKurvaSvgPathBk(pts) {
    if (!pts || pts.length < 2) return '';
    if (pts.length === 2) return `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`;
    let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d;
  }

  function visaKartaDialog() {
    const dialog = document.getElementById('dialog-karta');
    const pinsContainer = document.getElementById('map-pins');
    const svgEl = document.getElementById('map-route-svg');
    const legendEl = document.getElementById('map-legend');
    const mapImgEl = document.querySelector('#map-stage .map-image');
    if (!dialog || !pinsContainer) return;

    const aktivId = harledAktuellKartpunkt();
    const regKarta = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.REGION_KARTOR[aktivBokId] : null;
    const stadKarta = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaBokStadKarta(aktivBokId, aktivId) : null;
    const regBtn = document.getElementById('btn-bk-map-region');
    const stadBtn = document.getElementById('btn-bk-map-stad');
    if (regBtn && regKarta) {
      regBtn.textContent = `🔍 Områdeskarta (${regKarta.titel.split(' · ')[0]})`;
      regBtn.style.display = '';
    } else if (regBtn) {
      regBtn.style.display = 'none';
      if (kartLageBk === 'region') kartLageBk = 'varld';
    }
    if (stadBtn && stadKarta) {
      stadBtn.textContent = `🏛 Stadskarta (${stadKarta.namn.split(' · ')[0]})`;
      stadBtn.style.display = '';
    } else if (stadBtn) {
      stadBtn.style.display = 'none';
      if (kartLageBk === 'stad') kartLageBk = 'varld';
    }

    const modeBtns = document.querySelectorAll('#bk-map-mode-tabs [data-bk-map-mode]');
    modeBtns.forEach(b => {
      b.classList.toggle('active', b.dataset.bkMapMode === kartLageBk);
      b.setAttribute('aria-selected', String(b.dataset.bkMapMode === kartLageBk));
      b.onclick = () => {
        kartLageBk = b.dataset.bkMapMode;
        renderaAktivKarta();
        sattKartZoom(1);
      };
    });

    function visaPlatsInfo(punkt) {
      const namnEl = document.getElementById('map-info-namn');
      const textEl = document.getElementById('map-info-text');
      const eyeEl = document.querySelector('#map-info-card .map-info-eyebrow');
      if (eyeEl) eyeEl.textContent = punkt.rike + (punkt.id === aktivId ? ' · Du är här' : '');
      if (namnEl) namnEl.textContent = punkt.namn;
      if (textEl) textEl.textContent = punkt.text;
      pinsContainer.querySelectorAll('.map-pin').forEach(b => {
        b.classList.toggle('selected', b.dataset.punktId === punkt.id);
      });
    }

    function renderaAktivKarta() {
      modeBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.bkMapMode === kartLageBk);
        b.setAttribute('aria-selected', String(b.dataset.bkMapMode === kartLageBk));
      });

      const arStad = (kartLageBk === 'stad' && stadKarta);
      const arRegion = (!arStad && kartLageBk === 'region' && regKarta);
      const mapEye = document.getElementById('map-dialog-eyebrow');
      const titelEl = document.getElementById('dialog-karta-titel');
      if (arStad) {
        if (mapEye && bokData?.bok) mapEye.textContent = `Handritad stadskarta · ${bokData.bok.nummer}: ${bokData.bok.titel}`;
        if (titelEl) titelEl.textContent = stadKarta.namn;
        if (mapImgEl) mapImgEl.src = stadKarta.bild;
      } else if (arRegion) {
        if (mapEye && bokData?.bok) mapEye.textContent = `Inzoomad områdeskarta · ${bokData.bok.nummer}: ${bokData.bok.titel}`;
        if (titelEl) titelEl.textContent = regKarta.titel;
        if (mapImgEl) mapImgEl.src = regKarta.bild;
      } else {
        if (mapEye && bokData?.bok) mapEye.textContent = `Kartritargillets världsatlas · ${bokData.bok.nummer}: ${bokData.bok.titel}`;
        if (titelEl) titelEl.textContent = 'Karta över Altrond';
        if (mapImgEl) mapImgEl.src = 'assets/kartor/altrond_atlas_v2.jpg';
      }

      if (svgEl) {
        let pathsHtml = '';
        if (arStad) {
          pathsHtml = '';
        } else if (arRegion) {
          if (regKarta.rutt) {
            pathsHtml += `<path d="${skapaKurvaSvgPathBk(regKarta.rutt.pts)}" class="map-route-bok-aktiv${regKarta.rutt.vag === 'sjo' ? ' is-sjo' : ''}" />`;
          }
        } else {
          VARLDS_RUTTER_BK.forEach(r => {
            pathsHtml += `<path d="${skapaKurvaSvgPathBk(r.pts)}" class="${r.vag === 'sjo' ? 'map-route-sjo' : 'map-route-land'}" />`;
          });
          const aktivRutt = BOK_RUTTER[aktivBokId];
          if (aktivRutt) {
            pathsHtml += `<path d="${skapaKurvaSvgPathBk(aktivRutt.pts)}" class="map-route-bok-aktiv${aktivRutt.vag === 'sjo' ? ' is-sjo' : ''}" />`;
          }
        }
        svgEl.innerHTML = pathsHtml;
      }

      if (legendEl) {
        legendEl.innerHTML = arStad
          ? `<span class="bk-legend-item"><span class="bk-legend-dot leg-bok"></span>Kvarter &amp; landmärken i ${stadKarta.namn.split(' · ')[0]} (klicka på en nål för detaljer)</span>`
          : `
            <span class="bk-legend-item"><span class="bk-legend-dot leg-aktiv"></span>Du är här</span>
            <span class="bk-legend-item"><span class="bk-legend-dot leg-bok"></span>Denna boks platser</span>
            <span class="bk-legend-item"><span class="bk-legend-dot leg-mytisk"></span>Mytomspunnen plats</span>
            <span class="bk-legend-item"><span class="bk-legend-dot leg-varld"></span>Övriga Altrond</span>
            <span class="bk-legend-item"><span class="bk-legend-line leg-bok"></span>Bokens färdväg</span>
            <span class="bk-legend-item"><span class="bk-legend-line"></span>Landled</span>
            <span class="bk-legend-item"><span class="bk-legend-line leg-sjo"></span>Sjöled</span>
          `;
      }

      pinsContainer.innerHTML = '';
      const punkterAttRita = arStad
        ? stadKarta.punkter.map(sp => ({
            id: sp.id,
            namn: sp.namn,
            rike: `${stadKarta.namn.split(' · ')[0]} · ${sp.typ === 'vardshus' ? 'Värdshus' : 'Stadsdel / Kvarter'}`,
            text: sp.text,
            x: sp.x,
            y: sp.y,
            ikon: sp.ikon || 'stad',
            mytisk: sp.ikon === 'mytisk',
            arBok: true
          }))
        : (arRegion
          ? regKarta.punkter.map(rp => {
              const bas = KARTPUNKTER.find(k => k.id === rp.id) || {};
              return {
                id: rp.id,
                namn: rp.namn || bas.namn || rp.id,
                rike: bas.rike || regKarta.titel,
                text: bas.text || `${rp.namn} — en viktig plats i ${regKarta.titel}.`,
                x: rp.x,
                y: rp.y,
                ikon: rp.ikon || bas.ikon || 'stad',
                mytisk: !!(rp.mytisk || bas.mytisk),
                arBok: !!rp.bok
              };
            })
          : KARTPUNKTER.map(p => ({
              ...p,
              arBok: aktivBokId === 'bok6' ? !!p.bok6 : aktivBokId === 'bok5' ? !!p.bok5 : aktivBokId === 'bok4' ? !!p.bok4 : aktivBokId === 'bok3' ? !!p.bok3 : aktivBokId === 'bok2' ? !!p.bok2 : !!p.bok1
            })));

      punkterAttRita.forEach(punkt => {
        const btn = document.createElement('button');
        const arMytisk = !!punkt.mytisk || punkt.ikon === 'mytisk';
        const svgIkon = KART_IKONER_BK[punkt.ikon] || KART_IKONER_BK.stad;
        btn.type = 'button';
        btn.className = `map-pin bk-map-pin${punkt.arBok ? ' pin-bok1' : ' pin-varld'}${arMytisk ? ' pin-mytisk' : ''}${punkt.id === aktivId ? ' pin-aktiv' : ''}`;
        btn.style.left = `${punkt.x}%`;
        btn.style.top = `${punkt.y}%`;
        btn.dataset.punktId = punkt.id;
        btn.setAttribute('aria-label', `${punkt.namn} (${punkt.rike})`);
        btn.title = `${punkt.namn} (${punkt.rike})`;
        btn.innerHTML = `<span class="bk-pin-icon">${svgIkon}</span><span class="pin-label">${punkt.namn.split(' · ')[0]}</span>`;
        btn.addEventListener('click', () => visaPlatsInfo(punkt));
        pinsContainer.appendChild(btn);
      });

      const aktivPunkt = punkterAttRita.find(x => x.id === aktivId) || punkterAttRita[0];
      if (aktivPunkt) visaPlatsInfo(aktivPunkt);
    }

    renderaAktivKarta();
    dialog.showModal();
    sattKartZoom(1);
  }

  function visaAnteckningarDialog(startTab = 'faltbok') {
    const dialog = document.getElementById('dialog-anteckningar');
    const k = KaraktarManager.hamtaKaraktar();
    if (!dialog || !k) return;

    const ledtradEl = document.getElementById('ledtrad-lista');
    if (ledtradEl) {
      if (k.ledtradar && k.ledtradar.length > 0) {
        ledtradEl.innerHTML = k.ledtradar.map(l => `
          <div class="ledtrad-kort">
            <div class="ledtrad-meta">${l.plats || 'Anteckning'}</div>
            <h3>${l.rubrik}</h3>
            <p>${l.text}</p>
          </div>
        `).join('');
      } else {
        ledtradEl.innerHTML = '<p class="notebook-empty">Inga särskilda ledtrådar antecknade ännu. När du finner spår och personer på din väg förs de automatiskt in här.</p>';
      }
    }

    const kronRubrik = document.getElementById('kronike-detalj-rubrik');
    if (kronRubrik) {
      const nasta = bokData?.bok?.nasta_bok || 'nästa bok';
      kronRubrik.textContent = `Krönikemärken (${nasta})`;
    }

    const kronEl = document.getElementById('kronike-detalj-lista');
    if (kronEl) {
      if (k.kronikemarken && k.kronikemarken.length > 0) {
        kronEl.innerHTML = k.kronikemarken.map(m => `
          <div class="ledtrad-kort ledtrad-kronika">
            <div class="ledtrad-meta">Krönikemärke</div>
            <h3>${m.replace(/_/g, ' ')}</h3>
            <p>${KaraktarManager.beskrivKronikemarke(m)}</p>
          </div>
        `).join('');
      } else {
        kronEl.innerHTML = '<p class="notebook-empty">Inga krönikemärken ännu. Stora vägval sätter spår som följer med genom hela krönikan.</p>';
      }
    }

    // Bestiarium & Herbarium (upptäckt flora & fauna)
    const naturEl = document.getElementById('bestiarium-lista');
    const naturCountEl = document.getElementById('bestiarium-count');
    const naturFilterBtns = dialog.querySelectorAll('[data-natur-filter]');
    const upptackta = KaraktarManager.hamtaUpptacktNatur();
    const totaltNatur = KaraktarManager.NATUR_KATALOG.length;
    if (naturCountEl) naturCountEl.textContent = `${upptackta.length} / ${totaltNatur} upptäckta`;

    function renderaNaturLista(filter = 'alla') {
      if (!naturEl) return;
      const lista = filter === 'alla' ? upptackta : upptackta.filter(n => n.typ === filter);
      if (lista.length === 0) {
        naturEl.innerHTML = '<p class="notebook-empty">Inga arter antecknade här ännu. När du stöter på Altronds säregna varelser och växter förs de automatiskt in i ditt bestiarium och herbarium.</p>';
        return;
      }
      naturEl.innerHTML = lista.map(n => {
        const bild = (n.typ === 'fauna' && typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaFiendeBild(n.namn) : '';
        return `
          <div class="ledtrad-kort natur-kort natur-${n.typ}${bild ? ' natur-kort-with-tusch' : ''}">
            ${bild ? `<img src="${bild}" alt="${escapeAttr(n.namn)}" class="tusch-plate" loading="lazy">` : ''}
            <div>
              <div class="ledtrad-meta">${n.typ === 'flora' ? 'Herbarium · Växt' : 'Bestiarium · Varelse'} &bull; ${n.rike}</div>
              <h3>${n.namn}</h3>
              <p>${n.beskrivning}</p>
              <p class="natur-nytta"><strong>Fältnytta:</strong> ${n.nytta}</p>
            </div>
          </div>
        `;
      }).join('');
    }
    naturFilterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.naturFilter === 'alla');
      btn.onclick = () => {
        naturFilterBtns.forEach(b => b.classList.toggle('active', b === btn));
        renderaNaturLista(btn.dataset.naturFilter);
      };
    });
    renderaNaturLista('alla');

    const textarea = document.getElementById('egna-anteckningar-input');
    if (textarea) {
      textarea.value = k.egna_anteckningar || '';
    }

    // Språk & Krönika-fliken (laddas en gång)
    const sprakEl = document.getElementById('sprak-kodex-lista');
    if (sprakEl && !sprakEl.dataset.laddad) {
      sprakEl.dataset.laddad = '1';
      sprakEl.innerHTML = SPRAK_KODEX.map(sp => `
        <article class="sprak-kort">
          <div class="sprak-kort-meta">${sp.riken}</div>
          <h3>${sp.namn}</h3>
          <p>${sp.rytm}</p>
          <p><strong>Kärnrötter:</strong> ${sp.rotter}</p>
          <div class="sprak-exempel">
            <em>”${sp.fras}”</em>
            <span>— ${sp.oversatt}</span>
          </div>
        </article>
      `).join('');
    }
    const tidsEl = document.getElementById('tidslinje-lista');
    if (tidsEl && !tidsEl.dataset.laddad) {
      tidsEl.dataset.laddad = '1';
      tidsEl.innerHTML = KRONIKA_TIDSLINJE.map(t => `
        <article class="tidslinje-post">
          <div class="tidslinje-ar">${t.ar}</div>
          <h4>${t.rubrik}</h4>
          <p>${t.text}</p>
        </article>
      `).join('');
    }

    // Flikväxling i Reseanteckningar
    const tabBtns = dialog.querySelectorAll('[data-ant-tab]');
    const pFalt = document.getElementById('ant-panel-faltbok');
    const pSprak = document.getElementById('ant-panel-sprak');
    const sattAktivFlik = (val) => {
      tabBtns.forEach(b => {
        const act = b.dataset.antTab === val;
        b.classList.toggle('active', act);
        b.setAttribute('aria-selected', String(act));
      });
      if (pFalt) pFalt.classList.toggle('active', val === 'faltbok');
      if (pSprak) pSprak.classList.toggle('active', val === 'sprak');
    };
    tabBtns.forEach(btn => {
      btn.onclick = () => sattAktivFlik(btn.dataset.antTab);
    });
    sattAktivFlik(startTab === 'sprak' ? 'sprak' : 'faltbok');

    dialog.showModal();
  }

  function visaSlumptabellDialog(konfig = null) {
    const dialog = document.getElementById('dialog-slump');
    const gridEl = document.getElementById('slump-grid');
    const beskEl = document.getElementById('slump-beskrivning');
    const utfallEl = document.getElementById('slump-utfall-lista');
    const resEl = document.getElementById('slump-resultat');
    const titelEl = document.getElementById('dialog-slump-titel');
    const stangBtn = document.getElementById('btn-stang-slump');
    if (!dialog || !gridEl) return;

    slumpAktivKonfig = konfig;
    let arVald = false;
    const siffror = StridSystem.hamtaSlumptabell(true);

    if (titelEl) titelEl.textContent = konfig && konfig.rubrik ? interpoleraSkalvningar(konfig.rubrik) : 'Slumptabell';
    if (beskEl) {
      beskEl.textContent = konfig && konfig.beskrivning
        ? interpoleraSkalvningar(konfig.beskrivning)
        : 'Blunda och välj en av de trettiosex rutorna för att dra en ödessiffra mellan 1 och 6 — precis som i en klassisk spelbok.';
    }
    if (stangBtn) stangBtn.style.visibility = konfig ? 'hidden' : 'visible';
    dialog.setAttribute('closedby', konfig ? 'none' : 'any');

    if (utfallEl) {
      if (konfig && Array.isArray(konfig.utfall)) {
        utfallEl.innerHTML = konfig.utfall.map((u, i) => `
          <div class="slump-utfall-rad" data-utfall-idx="${i}">
            <span class="slump-intervall">${u.min === u.max ? u.min : `${u.min}–${u.max}`}</span>
            <span>${interpoleraSkalvningar(u.text)}</span>
          </div>
        `).join('');
      } else {
        utfallEl.innerHTML = '';
      }
    }

    if (resEl) resEl.innerHTML = '';
    const lasBtn = document.getElementById('btn-slump-las');
    if (lasBtn) lasBtn.style.display = 'none';
    let dragenSiffra = null;

    function valjRuta(btn, siffra) {
      if (konfig && arVald) return;
      arVald = true;
      dragenSiffra = siffra;
      gridEl.querySelectorAll('.slump-ruta').forEach(b => b.classList.remove('slump-vald'));
      btn.classList.add('slump-vald', 'slump-avslojad');
      btn.textContent = siffra;

      if (konfig && Array.isArray(konfig.utfall)) {
        const matchIdx = konfig.utfall.findIndex(u => siffra >= u.min && siffra <= u.max);
        const match = konfig.utfall[matchIdx] || konfig.utfall[0];
        if (utfallEl && matchIdx >= 0) {
          utfallEl.querySelectorAll('.slump-utfall-rad').forEach((r, i) => {
            r.classList.toggle('aktiv', i === matchIdx);
          });
        }
        if (resEl) {
          resEl.innerHTML = `<div class="slump-svar">Ödessiffra: <strong>${siffra}</strong> — ${interpoleraSkalvningar(match.text)}</div>`;
        }
        setTimeout(() => {
          dialog.close();
          slumpAktivKonfig = null;
          gaTillParagraf(match.goto);
        }, 1450);
      } else if (resEl) {
        resEl.innerHTML = `<div class="slump-svar">Du drog siffran <strong>${siffra}</strong>.</div>`;
        if (lasBtn) lasBtn.style.display = 'inline-block';
      }
    }

    if (lasBtn) {
      lasBtn.onclick = () => {
        if (!dragenSiffra) return;
        StridSystem.lasaSlumpT6(dragenSiffra);
        dialog.close();
        visaToast(`Slumptabellsslag (${dragenSiffra}) laddat för ditt nästa prov eller din nästa strid!`, 'gold');
      };
    }

    function renderaGrid(lista) {
      gridEl.innerHTML = '';
      lista.forEach((siffra, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slump-ruta';
        b.dataset.siffra = siffra;
        b.setAttribute('aria-label', `Ruta ${idx + 1}`);
        b.textContent = '✦';
        b.addEventListener('click', () => valjRuta(b, siffra));
        gridEl.appendChild(b);
      });
    }

    renderaGrid(siffror);

    const blintBtn = document.getElementById('btn-slump-blint');
    const blandaBtn = document.getElementById('btn-slump-blanda');
    if (blintBtn) {
      blintBtn.onclick = () => {
        const knappar = gridEl.querySelectorAll('.slump-ruta');
        const slumpBtn = knappar[Math.floor(Math.random() * knappar.length)];
        if (slumpBtn) valjRuta(slumpBtn, parseInt(slumpBtn.dataset.siffra, 10));
      };
    }
    if (blandaBtn) {
      blandaBtn.style.display = konfig ? 'none' : 'inline-block';
      blandaBtn.onclick = () => {
        arVald = false;
        if (resEl) resEl.innerHTML = '';
        renderaGrid(StridSystem.hamtaSlumptabell(true));
      };
    }

    dialog.showModal();
  }

  function initDialogLightDismissFallback() {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog.book-dialog').forEach(dialog => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          if (dialog.getAttribute('closedby') !== 'any') return;
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (dialog.getAttribute('closedby') !== 'any') return;
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      });
    }
    // Skydda slumptabell under aktivt ödesval mot Esc
    const slumpDlg = document.getElementById('dialog-slump');
    if (slumpDlg) {
      slumpDlg.addEventListener('cancel', (e) => {
        if (slumpAktivKonfig) e.preventDefault();
      });
    }
  }

  // ============================================================
  // BOKMÄRKEN & SPARFIL (localStorage + JSON-export/import)
  // ============================================================
  function laddaBokmarken() {
    try {
      const raw = localStorage.getItem(hamtaBookmarksKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 3) return parsed;
      }
    } catch (e) {}
    return [null, null, null];
  }

  function sparaBokmarkenLista(lista) {
    localStorage.setItem(hamtaBookmarksKey(), JSON.stringify(lista));
  }

  function formateraTid(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleString('sv-SE', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  }

  function uppdateraSparaStatus() {
    const el = document.getElementById('sid-spara-status');
    if (!el) return;
    const nu = new Date();
    const tid = nu.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
    el.textContent = `Sparat · ${tid}`;
  }

  function visaBokmarkenDialog() {
    const dialog = document.getElementById('dialog-bokmarken');
    const listaEl = document.getElementById('bokmarken-lista');
    if (!dialog || !listaEl) return;

    const bokmarken = laddaBokmarken();
    const aktivK = KaraktarManager.hamtaKaraktar();
    const iSpel = document.getElementById('page-spel')?.classList.contains('active') && !!aktivK && !!aktuellParagraf;
    const romerska = ['I', 'II', 'III'];

    listaEl.innerHTML = bokmarken.map((slot, idx) => {
      if (!slot) {
        return `
          <div class="bookmark-slot bookmark-empty">
            <div class="bookmark-info">
              <div class="bookmark-label">Bokmärke ${romerska[idx]}</div>
              <div class="bookmark-meta">Tom plats — inget bokmärke lagt ännu.</div>
            </div>
            <div class="bookmark-actions">
              ${iSpel ? `<button type="button" class="btn btn-sm" data-bm-save="${idx}">Lägg bokmärke här</button>` : ''}
            </div>
          </div>
        `;
      }
      return `
        <div class="bookmark-slot">
          <div class="bookmark-info">
            <div class="bookmark-label">Bokmärke ${romerska[idx]} &middot; ${slot.karaktar.namn}</div>
            <div class="bookmark-title">§ ${slot.state.paragrafId} — ${slot.titel || 'Pågående färd'}</div>
            <div class="bookmark-meta">${slot.karaktar.kall.namn} &bull; KP ${slot.karaktar.stats.KP}/${slot.karaktar.stats.KP_MAX} &bull; Sparat ${formateraTid(slot.sparadTid)}</div>
          </div>
          <div class="bookmark-actions">
            <button type="button" class="btn btn-primary btn-sm" data-bm-load="${idx}">Öppna</button>
            ${iSpel ? `<button type="button" class="btn btn-sm" data-bm-save="${idx}">Skriv över</button>` : ''}
            <button type="button" class="btn btn-danger btn-sm" data-bm-del="${idx}">Ta bort</button>
          </div>
        </div>
      `;
    }).join('');

    listaEl.querySelectorAll('[data-bm-save]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.bmSave, 10);
        const k = KaraktarManager.hamtaKaraktar();
        if (!k || !aktuellParagraf) return;
        const arr = laddaBokmarken();
        arr[idx] = {
          sparadTid: new Date().toISOString(),
          titel: aktuellParagraf.titel,
          plats: aktuellParagraf.plats || '',
          karaktar: JSON.parse(JSON.stringify(k)),
          state: JSON.parse(JSON.stringify(spelState))
        };
        sparaBokmarkenLista(arr);
        visaToast(`Bokmärke ${romerska[idx]} lagt vid § ${aktuellParagraf.id}.`, 'gold');
        visaBokmarkenDialog();
      });
    });

    listaEl.querySelectorAll('[data-bm-load]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.bmLoad, 10);
        const slot = laddaBokmarken()[idx];
        if (!slot) return;
        KaraktarManager.sattKaraktar(slot.karaktar);
        spelState = JSON.parse(JSON.stringify(slot.state));
        sparaSpelState(spelState);
        dialog.close();
        document.getElementById('death-screen')?.classList.remove('active');
        visaSida('spel');
        gaTillParagraf(spelState.paragrafId);
        visaToast(`Öppnade Bokmärke ${romerska[idx]} (§ ${spelState.paragrafId}).`, 'gold');
      });
    });

    listaEl.querySelectorAll('[data-bm-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.bmDel, 10);
        const arr = laddaBokmarken();
        arr[idx] = null;
        sparaBokmarkenLista(arr);
        visaToast(`Bokmärke ${romerska[idx]} borttaget.`);
        visaBokmarkenDialog();
      });
    });

    if (!dialog.open) dialog.showModal();
  }

  function exporteraSparfil() {
    const payload = {
      format: 'altrond_bok1_sparfil_v1',
      exporterad: new Date().toISOString(),
      karaktar: KaraktarManager.hamtaKaraktar() || KaraktarManager.laddaKaraktar(),
      state: laddaSpelState(),
      bokmarken: laddaBokmarken()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'altrond_bok1_sparfil.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    visaToast('Säkerhetskopia nedladdad (altrond_bok1_sparfil.json).', 'gold');
  }

  function importeraSparfil(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || parsed.format !== 'altrond_bok1_sparfil_v1') {
          visaToast('Filen verkar inte vara en giltig ALTROND-sparfil.', 'danger');
          return;
        }
        if (Array.isArray(parsed.bokmarken) && parsed.bokmarken.length === 3) {
          sparaBokmarkenLista(parsed.bokmarken);
        }
        if (parsed.karaktar && parsed.state) {
          KaraktarManager.sattKaraktar(parsed.karaktar);
          spelState = parsed.state;
          sparaSpelState(spelState);
          const dlg = document.getElementById('dialog-bokmarken');
          if (dlg && dlg.open) dlg.close();
          visaSida('spel');
          gaTillParagraf(spelState.paragrafId);
          visaToast(`Sparfil inläst — fortsätter som ${parsed.karaktar.namn} (§ ${spelState.paragrafId}).`, 'gold');
        } else {
          visaBokmarkenDialog();
          visaToast('Bokmärken inlästa från sparfil.', 'gold');
        }
      } catch (e) {
        visaToast('Kunde inte läsa sparfilen — ogiltig JSON.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  // ============================================================
  // GLOBALA KNAPPAR & HJÄLPFUNKTIONER
  // ============================================================
  function visaProlog(franSpel = false) {
    const vidareBtn = document.getElementById('btn-prolog-vidare');
    const tillbakaBtn = document.getElementById('btn-prolog-tillbaka');
    if (vidareBtn) vidareBtn.style.display = franSpel ? 'none' : 'inline-block';
    if (tillbakaBtn) tillbakaBtn.style.display = franSpel ? 'inline-block' : 'none';
    visaSida('prolog');
  }

  // ============================================================
  // MOBIL HANDLINGSTAVLA-LÅDA (SLIDE-OVER DRAWER)
  // ============================================================
  const mobilMediaQuery = window.matchMedia('(max-width: 840px)');
  let mobilTavlaOppen = false;

  function synkaDrawerRoll() {
    const sidebar = document.getElementById('spel-sidebar');
    if (!sidebar) return;
    if (mobilMediaQuery.matches) {
      sidebar.setAttribute('role', 'dialog');
    } else {
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
      if (mobilTavlaOppen) stangMobilTavla(false);
    }
  }

  function oppnaMobilTavla() {
    if (!mobilMediaQuery.matches) return;
    const sidebar = document.getElementById('spel-sidebar');
    const backdrop = document.getElementById('drawer-backdrop');
    const openBtn = document.getElementById('btn-mob-tavla');
    const closeBtn = document.getElementById('btn-stang-tavla');
    const mainEl = document.getElementById('spel-main');
    const hudEl = document.getElementById('mobile-hud');
    if (!sidebar || !backdrop) return;

    mobilTavlaOppen = true;
    sidebar.classList.add('drawer-open');
    sidebar.setAttribute('aria-modal', 'true');
    backdrop.classList.add('visible');
    backdrop.setAttribute('aria-hidden', 'false');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    if (mainEl) mainEl.inert = true;
    if (hudEl) hudEl.inert = true;
    document.body.classList.add('drawer-scroll-lock');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function stangMobilTavla(aterstallFokus = true) {
    const sidebar = document.getElementById('spel-sidebar');
    const backdrop = document.getElementById('drawer-backdrop');
    const openBtn = document.getElementById('btn-mob-tavla');
    const mainEl = document.getElementById('spel-main');
    const hudEl = document.getElementById('mobile-hud');
    if (!sidebar) return;

    const varOppen = mobilTavlaOppen;
    mobilTavlaOppen = false;
    sidebar.classList.remove('drawer-open');
    sidebar.removeAttribute('aria-modal');
    if (backdrop) {
      backdrop.classList.remove('visible');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (mainEl) mainEl.inert = false;
    if (hudEl) hudEl.inert = false;
    document.body.classList.remove('drawer-scroll-lock');
    if (varOppen && aterstallFokus && openBtn) openBtn.focus({ preventScroll: true });
  }

  function initMobilDrawer() {
    synkaDrawerRoll();
    if (mobilMediaQuery.addEventListener) {
      mobilMediaQuery.addEventListener('change', synkaDrawerRoll);
    }

    document.getElementById('btn-mob-tavla')?.addEventListener('click', oppnaMobilTavla);
    document.getElementById('btn-stang-tavla')?.addEventListener('click', () => stangMobilTavla(true));
    document.getElementById('drawer-backdrop')?.addEventListener('click', () => stangMobilTavla(true));
    document.getElementById('btn-mob-karta')?.addEventListener('click', () => {
      stangMobilTavla(false);
      visaKartaDialog();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobilTavlaOppen) {
        e.preventDefault();
        stangMobilTavla(true);
      }
    });

    // Svep åt höger på lådan för att stänga på pekskärm
    const sidebar = document.getElementById('spel-sidebar');
    if (sidebar) {
      let startX = 0;
      let startY = 0;
      sidebar.addEventListener('touchstart', (e) => {
        if (!mobilTavlaOppen || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      sidebar.addEventListener('touchend', (e) => {
        if (!mobilTavlaOppen || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = Math.abs(e.changedTouches[0].clientY - startY);
        if (dx > 65 && dx > dy * 1.4) {
          stangMobilTavla(true);
        }
      }, { passive: true });
    }
  }

  function initSidebarTooltips() {
    let tipBox = document.getElementById('sidebar-tooltip-box');
    if (!tipBox) {
      tipBox = document.createElement('div');
      tipBox.id = 'sidebar-tooltip-box';
      tipBox.className = 'sidebar-tooltip-box';
      tipBox.setAttribute('role', 'tooltip');
      tipBox.setAttribute('aria-hidden', 'true');
      document.body.appendChild(tipBox);
    }

    let aktivTarget = null;

    const gomTip = () => {
      aktivTarget = null;
      tipBox.classList.remove('visible');
      tipBox.setAttribute('aria-hidden', 'true');
    };

    const visaTip = (el) => {
      const text = el?.getAttribute('data-tip');
      if (!text) return gomTip();
      aktivTarget = el;
      tipBox.textContent = text;
      tipBox.style.left = '-9999px';
      tipBox.style.top = '-9999px';
      tipBox.classList.add('visible');
      tipBox.setAttribute('aria-hidden', 'false');

      const rect = el.getBoundingClientRect();
      const tipRect = tipBox.getBoundingClientRect();
      const pad = 10;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let left;
      let top;

      // På dator: lägg förklaringen rent till vänster om handlingstavlan så den aldrig skymmer fältet
      if (rect.left - tipRect.width - pad >= pad) {
        left = rect.left - tipRect.width - pad;
        top = rect.top + (rect.height - tipRect.height) / 2;
      } else {
        // På smal skärm eller i utdragbar låda: placera ovanför (eller under om det är trångt upptill)
        left = Math.min(vw - tipRect.width - pad, Math.max(pad, rect.left + (rect.width - tipRect.width) / 2));
        if (rect.top - tipRect.height - pad >= pad) {
          top = rect.top - tipRect.height - pad;
        } else {
          top = rect.bottom + pad;
        }
      }

      top = Math.min(vh - tipRect.height - pad, Math.max(pad, top));
      left = Math.min(vw - tipRect.width - pad, Math.max(pad, left));
      tipBox.style.left = `${Math.round(left)}px`;
      tipBox.style.top = `${Math.round(top)}px`;
    };

    document.addEventListener('mouseover', (e) => {
      const el = e.target.closest?.('.has-tip[data-tip]');
      if (!el) {
        if (aktivTarget) gomTip();
        return;
      }
      if (el !== aktivTarget) visaTip(el);
    });

    document.addEventListener('mouseout', (e) => {
      if (!aktivTarget) return;
      const rel = e.relatedTarget?.closest?.('.has-tip[data-tip]');
      if (rel !== aktivTarget) gomTip();
    });

    document.addEventListener('focusin', (e) => {
      const el = e.target.closest?.('.has-tip[data-tip]');
      if (el) visaTip(el);
    });

    document.addEventListener('focusout', () => {
      gomTip();
    });

    document.addEventListener('scroll', gomTip, true);
    document.addEventListener('pointerdown', gomTip, true);
  }

  function bindaGlobalaKnappar() {
    initDialogLightDismissFallback();
    initMobilDrawer();
    initSidebarTooltips();
    initKartaZoom();

    document.getElementById('btn-visa-karta')?.addEventListener('click', () => {
      stangMobilTavla(false);
      visaKartaDialog();
    });
    document.getElementById('btn-visa-anteckningar')?.addEventListener('click', () => {
      stangMobilTavla(false);
      visaAnteckningarDialog();
    });
    document.getElementById('btn-visa-slump')?.addEventListener('click', () => {
      stangMobilTavla(false);
      visaSlumptabellDialog(null);
    });
    document.getElementById('btn-visa-bokmarken')?.addEventListener('click', () => {
      stangMobilTavla(false);
      visaBokmarkenDialog();
    });
    document.getElementById('btn-titel-bokmarken')?.addEventListener('click', visaBokmarkenDialog);
    document.getElementById('btn-visa-regler')?.addEventListener('click', () => {
      stangMobilTavla(false);
      document.getElementById('dialog-regler')?.showModal();
    });

    document.getElementById('btn-drick-vyrk')?.addEventListener('click', () => {
      const res = KaraktarManager.drickVyrkForSkarpa();
      uppdateraSidebar();
      visaToast(res.meddelande, res.ok ? 'gold' : 'danger');
    });

    document.getElementById('btn-exportera-sparfil')?.addEventListener('click', exporteraSparfil);
    const impBtn = document.getElementById('btn-importera-sparfil');
    const impInput = document.getElementById('input-importera-sparfil');
    if (impBtn && impInput) {
      impBtn.addEventListener('click', () => impInput.click());
      impInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          importeraSparfil(e.target.files[0]);
          impInput.value = '';
        }
      });
    }

    document.getElementById('btn-at-proviant')?.addEventListener('click', () => {
      const res = KaraktarManager.atProviant();
      if (res.ok) {
        uppdateraSidebar();
        visaToast(`Du äter av din proviant och återfår +${res.vinst} KP.`, 'gold');
      } else {
        visaToast(res.meddelande, 'danger');
      }
    });

    const antInput = document.getElementById('egna-anteckningar-input');
    if (antInput) {
      antInput.addEventListener('input', () => {
        KaraktarManager.sparaEgnaAnteckningar(antInput.value);
      });
    }
    document.getElementById('btn-ny-resa')?.addEventListener('click', () => {
      visaProlog(false);
    });

    document.getElementById('btn-prolog-vidare')?.addEventListener('click', () => {
      visaKaraktarsSkapande();
    });

    document.getElementById('btn-prolog-tillbaka')?.addEventListener('click', () => {
      visaSida('spel');
    });

    document.getElementById('btn-visa-prolog')?.addEventListener('click', () => {
      visaProlog(true);
    });

    document.getElementById('btn-fortsatt')?.addEventListener('click', () => {
      const k = KaraktarManager.laddaKaraktar();
      const s = laddaSpelState();
      if (k && s) {
        spelState = s;
        visaSida('spel');
        gaTillParagraf(s.paragrafId);
      }
    });

    document.getElementById('btn-prolog-hylla')?.addEventListener('click', () => {
      renderaBokhylla();
      visaSida('titel');
    });

    document.getElementById('btn-oppna-las-upp')?.addEventListener('click', () => {
      document.getElementById('dialog-las-upp')?.showModal();
    });

    document.getElementById('btn-unlock-med-kort')?.addEventListener('click', () => {
      const inp = document.getElementById('input-unlock-kort');
      const txt = (inp?.value || '').trim();
      const up = txt.toUpperCase();
      if (up.includes('ALTROND BOK V')) {
        markeraBokAvklarad('bok1');
        markeraBokAvklarad('bok2');
        markeraBokAvklarad('bok3');
        markeraBokAvklarad('bok4');
        markeraBokAvklarad('bok5');
        localStorage.setItem('altrond_bok5_inklistrat_kort', txt);
        document.getElementById('dialog-las-upp')?.close();
        renderaBokhylla();
        visaToast('Bok VI · Nollpunkten är nu upplåst!', 'gold');
        return;
      }
      if (up.includes('ALTROND BOK IV')) {
        markeraBokAvklarad('bok1');
        markeraBokAvklarad('bok2');
        markeraBokAvklarad('bok3');
        markeraBokAvklarad('bok4');
        localStorage.setItem('altrond_bok4_inklistrat_kort', txt);
        document.getElementById('dialog-las-upp')?.close();
        renderaBokhylla();
        visaToast('Bok V · Klyftan och runorna är nu upplåst!', 'gold');
        return;
      }
      if (up.includes('ALTROND BOK III')) {
        markeraBokAvklarad('bok1');
        markeraBokAvklarad('bok2');
        markeraBokAvklarad('bok3');
        localStorage.setItem('altrond_bok3_inklistrat_kort', txt);
        document.getElementById('dialog-las-upp')?.close();
        renderaBokhylla();
        visaToast('Bok IV · De bortglömda stigarna är nu upplåst!', 'gold');
        return;
      }
      if (up.includes('ALTROND BOK II')) {
        markeraBokAvklarad('bok1');
        markeraBokAvklarad('bok2');
        localStorage.setItem('altrond_bok2_inklistrat_kort', txt);
        document.getElementById('dialog-las-upp')?.close();
        renderaBokhylla();
        visaToast('Bok III · Där tidvattnet stannar är nu upplåst!', 'gold');
        return;
      }
      if (up.includes('ALTROND BOK I')) {
        markeraBokAvklarad('bok1');
        localStorage.setItem('altrond_bok1_inklistrat_kort', txt);
        document.getElementById('dialog-las-upp')?.close();
        renderaBokhylla();
        visaToast('Bok II · Under Malgurds sten är nu upplåst!', 'gold');
        return;
      }
      visaToast('Klistra in ett kopierat Krönikekort från Bok I eller Bok II (börjar med ALTROND BOK I / II).', 'danger');
    });

    document.getElementById('btn-unlock-speltest')?.addEventListener('click', () => {
      markeraBokAvklarad('bok1');
      document.getElementById('dialog-las-upp')?.close();
      renderaBokhylla();
      visaToast('Bok II · Under Malgurds sten är nu upplåst för speltest.', 'gold');
    });

    document.getElementById('btn-unlock-speltest-bok3')?.addEventListener('click', () => {
      markeraBokAvklarad('bok1');
      markeraBokAvklarad('bok2');
      markeraBokAvklarad('bok3');
      markeraBokAvklarad('bok4');
      markeraBokAvklarad('bok5');
      document.getElementById('dialog-las-upp')?.close();
      renderaBokhylla();
      visaToast('Alla sex böckerna (Bok I–VI) är nu upplåsta för speltest!', 'gold');
    });

    document.getElementById('btn-byt-bok-sid')?.addEventListener('click', () => {
      stangMobilTavla(false);
      renderaBokhylla();
      visaSida('titel');
    });

    document.getElementById('btn-starta-spel')?.addEventListener('click', () => {
      if (valdaFardigheter.length !== 2) {
        visaToast('Välj exakt två färdigheter innan du börjar.', 'danger');
        return;
      }
      if ((valtPosDragId && !valtNegDragId) || (!valtPosDragId && valtNegDragId)) {
        visaToast('Välj både ett positivt och ett negativt karaktärsdrag — eller avmarkera båda.', 'danger');
        return;
      }
      const k = KaraktarManager.skapaKaraktar({
        namn: document.getElementById('input-namn')?.value,
        utseende: document.getElementById('input-utseende')?.value,
        kallId: valtKallId,
        fardighetIds: valdaFardigheter,
        dragIds: [valtPosDragId, valtNegDragId].filter(Boolean),
        minnen: {
          namn: document.getElementById('mem-namn')?.value,
          hantverk: document.getElementById('mem-hantverk')?.value,
          hemlighet: document.getElementById('mem-hemlighet')?.value
        },
        startKronikemarken: (aktivBokId === 'bok2' || aktivBokId === 'bok3' || aktivBokId === 'bok4' || aktivBokId === 'bok5' || aktivBokId === 'bok6') ? importeradeBok1Marken : []
      });
      spelState = { paragrafId: k.kall.start_paragraf, besokta: [] };
      sparaSpelState(spelState);
      visaSida('spel');
      gaTillParagraf(k.kall.start_paragraf);
      visaToast(`Din färd börjar, ${k.namn}.`, 'gold');
    });

    document.getElementById('btn-ny-karaktar-sid')?.addEventListener('click', () => {
      KaraktarManager.rensaKaraktar();
      spelState = { paragrafId: 1, besokta: [] };
      visaKaraktarsSkapande();
    });

    document.getElementById('btn-borja-om')?.addEventListener('click', () => {
      KaraktarManager.rensaKaraktar();
      spelState = { paragrafId: 1, besokta: [] };
      document.getElementById('death-screen')?.classList.remove('active');
      visaKaraktarsSkapande();
    });

    // Stämningsmusik (synkad mellan skrivbordsknapp och mobilrad)
    const musikBtn = document.getElementById('btn-musik');
    const mobMusikBtn = document.getElementById('btn-mob-musik');
    const audioEl = document.getElementById('bg-music');
    if (audioEl) {
      audioEl.volume = 0.35;
      const synkaMusikUI = (spelar) => {
        if (musikBtn) {
          musikBtn.textContent = spelar ? '♪ Musik: På' : '♪ Musik: Av';
          musikBtn.classList.toggle('playing', spelar);
        }
        if (mobMusikBtn) {
          mobMusikBtn.textContent = spelar ? '♫' : '♪';
          mobMusikBtn.classList.toggle('playing', spelar);
          mobMusikBtn.setAttribute('aria-pressed', String(spelar));
        }
      };
      const vaxlaMusik = () => {
        if (audioEl.paused) {
          audioEl.play().then(() => synkaMusikUI(true)).catch(() => {});
        } else {
          audioEl.pause();
          synkaMusikUI(false);
        }
      };
      musikBtn?.addEventListener('click', vaxlaMusik);
      mobMusikBtn?.addEventListener('click', vaxlaMusik);
    }
  }

  function visaDodSkarm() {
    document.getElementById('death-screen')?.classList.add('active');
  }

  function skapaModal(className, htmlInnehall) {
    const bg = document.createElement('div');
    bg.className = className;
    bg.innerHTML = htmlInnehall;
    return bg;
  }

  function scrollaTillTopp() {
    document.getElementById('spel-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function visaToast(meddelande, typ = '') {
    const toast = document.getElementById('toast-global');
    if (!toast) return;
    toast.textContent = meddelande;
    toast.className = `toast ${typ} visible`;
    setTimeout(() => toast.classList.remove('visible'), 3200);
  }

  function sparaSpelState(state) {
    localStorage.setItem(KaraktarManager.STATE_KEY, JSON.stringify(state));
    uppdateraSparaStatus();
  }

  function laddaSpelState() {
    try {
      const s = localStorage.getItem(KaraktarManager.STATE_KEY);
      if (s) return JSON.parse(s);
    } catch (e) {}
    return null;
  }

  return { init, gaTillParagraf };

})();

document.addEventListener('DOMContentLoaded', () => Spelbok.init());
