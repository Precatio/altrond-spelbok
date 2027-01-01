/**
 * tusch.js
 * Delat 80-tals tusch- & regionkartsgalleri för ALTROND (Bok I–VI + Fria stigar).
 * Svartvita penn- och tuschillustrationer (smälter in i papperssidan via mix-blend-mode: multiply)
 * samt 6 inzoomade handkolorerade regionkartor i 1984 års boktrycksstil.
 */

const TuschGalleri = (() => {
  const FIENDE_BILDER = {
    tidvattenvarg:    'assets/bilder/fiende_tidvattenvarg.jpg',
    timravar_krigare: 'assets/bilder/fiende_timravar_krigare.jpg',
    timravar_spejare: 'assets/bilder/fiende_timravar_spejare.jpg',
    stadsvakt:        'assets/bilder/fiende_stadsvakt.jpg',
    kapare_buse:      'assets/bilder/fiende_kapare_buse.jpg',
    gravarg_rimulv:   'assets/bilder/fiende_gravarg_rimulv.jpg',
    dyvaltare:        'assets/bilder/fiende_dyvaltare.jpg',
    jarnvaktare:      'assets/bilder/fiende_jarnvaktare.jpg',
    vitpanter_lo:     'assets/bilder/fiende_vitpanter_lo.jpg',
    blindvavare:      'assets/bilder/fiende_blindvavare.jpg',
    stromrocka:       'assets/bilder/fiende_stromrocka.jpg',
    rotkrypare:       'assets/bilder/fiende_rotkrypare.jpg',
    glodvakt:         'assets/bilder/fiende_glodvakt.jpg'
  };

  const PORTRATT_BILDER = {
    halgir:      'assets/bilder/npc_halgir.jpg',
    kartritare:  'assets/bilder/portratt_kartritare.jpg',
    nattvaktare: 'assets/bilder/portratt_nattvaktare.jpg',
    vavare:      'assets/bilder/portratt_vavare.jpg',
    smed:        'assets/bilder/portratt_smed.jpg',
    djupgangare: 'assets/bilder/portratt_djupgangare.jpg',
    dykare:      'assets/bilder/portratt_dykare.jpg',
    rotlyssnare: 'assets/bilder/portratt_rotlyssnare.jpg',
    skogsjagare: 'assets/bilder/portratt_skogsjagare.jpg',
    runlasare:   'assets/bilder/portratt_runlasare.jpg',
    klockmunk:   'assets/bilder/portratt_klockmunk.jpg',
    isvandrare:  'assets/bilder/portratt_isvandrare.jpg',
    // Nyckel-NPC:er i Bok I–VI (handmålade akvarell- och tuschporträtt)
    oros:           'assets/bilder/karaktar_overarkivarie.jpg',
    skymning:       'assets/bilder/npc_akvarell_skymning.jpg',
    sundvar:        'assets/bilder/npc_akvarell_sundvar.jpg',
    varghaul:       'assets/bilder/npc_akvarell_varghaul.jpg',
    gorm:           'assets/bilder/npc_akvarell_gorm.jpg',
    smidsfurstinna: 'assets/bilder/npc_akvarell_smidsfurstinna.jpg',
    // Skräddarsydda spelbara rollporträtt — Bok I–VI (18 unika)
    roll_kartritare:   'assets/bilder/roll_kartritare.jpg',
    roll_nattvaktare:  'assets/bilder/roll_nattvaktare.jpg',
    roll_kajvavare:    'assets/bilder/roll_kajvavare.jpg',
    roll_djupgangare:  'assets/bilder/roll_djupgangare.jpg',
    roll_klanglasare:  'assets/bilder/roll_klanglasare.jpg',
    roll_jarnsmed:     'assets/bilder/roll_jarnsmed.jpg',
    roll_fjordlots:    'assets/bilder/roll_fjordlots.jpg',
    roll_saltvagare:   'assets/bilder/roll_saltvagare.jpg',
    roll_saltoffrare:  'assets/bilder/roll_saltoffrare.jpg',
    roll_kronvavare:   'assets/bilder/roll_kronvavare.jpg',
    roll_rotlyssnare:  'assets/bilder/roll_rotlyssnare.jpg',
    roll_sparvandrare: 'assets/bilder/roll_sparvandrare.jpg',
    roll_smaltbarare:  'assets/bilder/roll_smaltbarare.jpg',
    roll_runlasare:    'assets/bilder/roll_runlasare.jpg',
    roll_askspejare:   'assets/bilder/roll_askspejare.jpg',
    roll_stjarnskada:  'assets/bilder/roll_stjarnskada.jpg',
    roll_klockringare: 'assets/bilder/roll_klockringare.jpg',
    roll_isvandrare:   'assets/bilder/roll_isvandrare.jpg',
    // Skräddarsydda yrkesporträtt — Fria stigar (10 unika)
    fs_fiskare:      'assets/bilder/fs_fiskare.jpg',
    fs_ortvandrare:  'assets/bilder/fs_ortvandrare.jpg',
    fs_skarsjoman:   'assets/bilder/fs_skarsjoman.jpg',
    fs_smedsgesall:  'assets/bilder/fs_smedsgesall.jpg',
    fs_pramhandlare: 'assets/bilder/fs_pramhandlare.jpg',
    fs_kronvavare:   'assets/bilder/fs_kronvavare.jpg',
    fs_skald:               'assets/bilder/fs_skald.jpg',
    fs_skald_kvinna:        'assets/bilder/fs_skald_kvinna.jpg',
    fs_klyftspejare:        'assets/bilder/fs_klyftspejare.jpg',
    fs_isjagare:            'assets/bilder/fs_isjagare.jpg',
    fs_fri_vandrare:        'assets/bilder/fs_fri_vandrare.jpg',
    fs_fri_vandrare_kvinna: 'assets/bilder/fs_fri_vandrare_kvinna.jpg',
    // Handmålade akvarell-karaktärer (Ereb-samlingen)
    eremit:          'assets/bilder/karaktar_eremit.jpg',
    kurir_kvinna:    'assets/bilder/karaktar_kurir_kvinna.jpg',
    tornvakt:        'assets/bilder/karaktar_tornvakt.jpg',
    bergsspejare:    'assets/bilder/karaktar_bergsspejare.jpg',
    skuggspejare:    'assets/bilder/karaktar_skuggspejare.jpg',
    vandrare_skagg:  'assets/bilder/karaktar_vandrare_skagg.jpg',
    pilgrim:         'assets/bilder/karaktar_pilgrim.jpg',
    utbygdsman:      'assets/bilder/karaktar_utbygdsman.jpg',
    gransvakt:       'assets/bilder/karaktar_gransvakt.jpg',
    ung_budbarare:   'assets/bilder/karaktar_ung_budbarare.jpg',
    lyktbarare:      'assets/bilder/karaktar_lyktbarare.jpg',
    fjordkapten:     'assets/bilder/karaktar_fjordkapten.jpg',
    vapenmastare:    'assets/bilder/karaktar_vapenmastare.jpg',
    riddarsoldat:    'assets/bilder/karaktar_riddarsoldat.jpg',
    hamnvakt:        'assets/bilder/karaktar_hamnvakt.jpg',
    hogprast:        'assets/bilder/karaktar_hogprast.jpg',
    overarkivarie:   'assets/bilder/karaktar_overarkivarie.jpg',
    ereb_skogsjagare:'assets/bilder/karaktar_skogsjagare.jpg',
    jarnriddare:     'assets/bilder/karaktar_jarnriddare.jpg',
    svardsman:       'assets/bilder/karaktar_svardsman.jpg',
    portvaktare:     'assets/bilder/karaktar_portvaktare.jpg',
    broder_munk:     'assets/bilder/karaktar_broder_munk.jpg',
    ereb_nattvaktare:'assets/bilder/karaktar_nattvaktare.jpg',
    ereb_askspejare: 'assets/bilder/karaktar_askspejare.jpg'
  };

  const KALL_PORTRATT_MAP = {
    // Bok I — Umbryt (3 skräddarsydda akvarellporträtt)
    kartritare:   PORTRATT_BILDER.roll_kartritare,
    nattvaktare:  PORTRATT_BILDER.roll_nattvaktare,
    kajvavare:    PORTRATT_BILDER.roll_kajvavare,
    // Bok II — Skarntal & Malgurd
    djupgangare:  PORTRATT_BILDER.roll_djupgangare,
    klanglasare:  PORTRATT_BILDER.roll_klanglasare,
    jarnsmed:     PORTRATT_BILDER.roll_jarnsmed,
    // Bok III — Taravoss & Sundvar
    fjordlots:    PORTRATT_BILDER.roll_fjordlots,
    saltvagare:   PORTRATT_BILDER.roll_saltvagare,
    saltoffrare:  PORTRATT_BILDER.roll_saltoffrare,
    // Bok IV — Veyrdhal & Dalviren
    kronvavare:   PORTRATT_BILDER.roll_kronvavare,
    rotlyssnare:  PORTRATT_BILDER.roll_rotlyssnare,
    sparvandrare: PORTRATT_BILDER.roll_sparvandrare,
    // Bok V — Askravel, Altarg & Bragenor
    smaltbarare:  PORTRATT_BILDER.roll_smaltbarare,
    runlasare:    PORTRATT_BILDER.roll_runlasare,
    askspejare:   PORTRATT_BILDER.roll_askspejare,
    // Bok VI — Isvaldrim, Eryndral & Altrum
    stjarnskada:  PORTRATT_BILDER.roll_stjarnskada,
    klockringare: PORTRATT_BILDER.roll_klockringare,
    isvandrare:   PORTRATT_BILDER.roll_isvandrare
  };

  // Fria stigar — könsmatchade akvarellporträtt för samtliga 10 yrken (man + kvinna)
  const FRIA_STIGAR_PORTRATT_MAN = {
    fiskare:      PORTRATT_BILDER.fs_fiskare,
    ortvandrare:  PORTRATT_BILDER.fs_ortvandrare,
    skarsjoman:   PORTRATT_BILDER.roll_saltoffrare,
    smedsgesall:  PORTRATT_BILDER.fs_smedsgesall,
    pramhandlare: PORTRATT_BILDER.fs_pramhandlare,
    kronvavare:   PORTRATT_BILDER.roll_kronvavare,
    skald:        PORTRATT_BILDER.fs_skald,
    klyftspejare: PORTRATT_BILDER.roll_askspejare,
    isjagare:     PORTRATT_BILDER.fs_isjagare,
    fri_vandrare: PORTRATT_BILDER.fs_fri_vandrare
  };

  const FRIA_STIGAR_PORTRATT_KVINNA = {
    fiskare:      PORTRATT_BILDER.roll_kajvavare,
    ortvandrare:  PORTRATT_BILDER.roll_rotlyssnare,
    skarsjoman:   PORTRATT_BILDER.fs_skarsjoman,
    smedsgesall:  PORTRATT_BILDER.roll_smaltbarare,
    pramhandlare: PORTRATT_BILDER.roll_saltvagare,
    kronvavare:   PORTRATT_BILDER.fs_kronvavare,
    skald:        PORTRATT_BILDER.fs_skald_kvinna,
    klyftspejare: PORTRATT_BILDER.fs_klyftspejare,
    isjagare:     PORTRATT_BILDER.roll_stjarnskada,
    fri_vandrare: PORTRATT_BILDER.fs_fri_vandrare_kvinna
  };

  const NPC_PORTRATT_MAP = {
    halgir: PORTRATT_BILDER.fjordkapten,
    svala:  PORTRATT_BILDER.kurir_kvinna,
    orva:   PORTRATT_BILDER.hamnvakt,
    bram:   PORTRATT_BILDER.vandrare_skagg,
    tove:   PORTRATT_BILDER.skuggspejare,
    keld:   PORTRATT_BILDER.eremit,
    yrsa:   PORTRATT_BILDER.gransvakt,
    rurik:  PORTRATT_BILDER.bergsspejare
  };

  const DYNAMISK_KARAKTAR_POOL = [
    PORTRATT_BILDER.eremit,
    PORTRATT_BILDER.kurir_kvinna,
    PORTRATT_BILDER.bergsspejare,
    PORTRATT_BILDER.skuggspejare,
    PORTRATT_BILDER.vandrare_skagg,
    PORTRATT_BILDER.pilgrim,
    PORTRATT_BILDER.utbygdsman,
    PORTRATT_BILDER.gransvakt,
    PORTRATT_BILDER.ung_budbarare,
    PORTRATT_BILDER.lyktbarare,
    PORTRATT_BILDER.fjordkapten,
    PORTRATT_BILDER.vapenmastare,
    PORTRATT_BILDER.riddarsoldat,
    PORTRATT_BILDER.hamnvakt,
    PORTRATT_BILDER.ereb_skogsjagare,
    PORTRATT_BILDER.svardsman,
    PORTRATT_BILDER.broder_munk
  ];

  function hashText(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  const REGION_KARTOR = {
    bok1: {
      id: 'bok1',
      titel: 'Sydöstra Altrond · Umbryt & Vatfloden',
      bild: 'assets/kartor/region_bok1.jpg',
      rutt: { vag: 'land', pts: [[66, 68], [56, 52], [54, 48], [54, 26]] },
      punkter: [
        { id: 'umbryt', namn: 'Umbryt', x: 66, y: 68, ikon: 'hamn', bok: true },
        { id: 'veloruns_tempel', namn: 'Veloruns tempel', x: 55, y: 76, ikon: 'ruin', bok: true },
        { id: 'vatfloden', namn: 'Vatfloden', x: 56, y: 54, ikon: 'trask', bok: true },
        { id: 'vattubagen', namn: 'Vattubågen', x: 54, y: 47, ikon: 'ruin', bok: true },
        { id: 'slussvar', namn: 'Slussvar (Nedrynn)', x: 54, y: 26, ikon: 'stad', bok: true },
        { id: 'kvarnbacken', namn: 'Kvarnbacken', x: 26, y: 36, ikon: 'by', bok: false },
        { id: 'sundvar', namn: 'Sundvar', x: 26, y: 68, ikon: 'hamn', bok: false },
        { id: 'sjoborg', namn: 'Sjöborg', x: 37, y: 81, ikon: 'borg', bok: false },
        { id: 'sorgvassen', namn: 'Sorgvassen', x: 75, y: 42, ikon: 'trask', bok: false },
        { id: 'skuggskarens_fyr', namn: 'Skuggskärens Fyr', x: 85, y: 81, ikon: 'mytisk', mytisk: true, bok: false }
      ]
    },
    bok2: {
      id: 'bok2',
      titel: 'Trimfjäll & Västra kusten · Skarntal → Cavrallon',
      bild: 'assets/kartor/region_bok2.jpg',
      rutt: { vag: 'land', pts: [[77, 42], [72, 56], [64, 68], [50, 74], [34, 70]] },
      punkter: [
        { id: 'skarntal', namn: 'Skarntal · Malgurd', x: 77, y: 42, ikon: 'gruva', bok: true },
        { id: 'koppargapet', namn: 'Koppargapet', x: 62, y: 27, ikon: 'gruva', bok: false },
        { id: 'skuggvakten', namn: 'Skuggvakten', x: 64, y: 68, ikon: 'borg', bok: false },
        { id: 'cavrallon', namn: 'Cavrennis (Cavrallon)', x: 34, y: 70, ikon: 'gruva', bok: true },
        { id: 'veloruns_avgrund', namn: 'Veloruns Dränkta Katedral', x: 16, y: 52, ikon: 'mytisk', mytisk: true, bok: false }
      ]
    },
    bok3: {
      id: 'bok3',
      titel: 'Sydfjordarna · Taravoss → Sundvar',
      bild: 'assets/kartor/region_bok3.jpg',
      rutt: { vag: 'sjo', pts: [[30, 29], [36, 48], [44, 83], [56, 65], [64, 52]] },
      punkter: [
        { id: 'taravoss', namn: 'Taravoss', x: 30, y: 29, ikon: 'hamn', bok: true },
        { id: 'skarhamn', namn: 'Skärhamn', x: 20, y: 62, ikon: 'hamn', bok: false },
        { id: 'varghaulfjorden', namn: 'Varghaulfjorden', x: 44, y: 83, ikon: 'hamn', bok: true },
        { id: 'sundvar', namn: 'Sundvar · Fyrbåksön', x: 64, y: 52, ikon: 'hamn', bok: true },
        { id: 'sjoborg', namn: 'Sjöborg', x: 83, y: 68, ikon: 'borg', bok: false },
        { id: 'vindtemplet', namn: 'Vindtemplet', x: 72, y: 79, ikon: 'ruin', bok: false }
      ]
    },
    bok4: {
      id: 'bok4',
      titel: 'Veyrdhal & Myrkveden · Urskogens stigar',
      bild: 'assets/kartor/region_bok4.jpg',
      rutt: { vag: 'land', pts: [[42, 41], [54, 46], [66, 44]] },
      punkter: [
        { id: 'veyrdhal', namn: 'Veyrdhal · Rieldhavr', x: 42, y: 41, ikon: 'skog', bok: true },
        { id: 'tystlunden', namn: 'Tystlunden', x: 18, y: 39, ikon: 'skog', bok: false },
        { id: 'vedrasils_hjarta', namn: 'Vedrasils Hjärterot', x: 27, y: 62, ikon: 'mytisk', mytisk: true, bok: false },
        { id: 'dalviren', namn: 'Dalviren · Myrkveden', x: 66, y: 44, ikon: 'trask', bok: true },
        { id: 'gramyren', namn: 'Gråmyren', x: 85, y: 36, ikon: 'trask', bok: false }
      ]
    },
    bok5: {
      id: 'bok5',
      titel: 'Askravel, Bragenor & Altarg · Vulkan till högplatå',
      bild: 'assets/kartor/region_bok5.jpg',
      rutt: { vag: 'land', pts: [[35, 29], [48, 42], [62, 56], [78, 53], [89, 50]] },
      punkter: [
        { id: 'askravel', namn: 'Askravel · Glodvar', x: 35, y: 29, ikon: 'vulkan', bok: true },
        { id: 'askudden', namn: 'Askudden', x: 12, y: 28, ikon: 'by', bok: false },
        { id: 'dimmon', namn: 'Dimmön', x: 17, y: 58, ikon: 'hamn', bok: false },
        { id: 'bragenor', namn: 'Bragenor · Bragi-häll', x: 62, y: 56, ikon: 'stad', bok: true },
        { id: 'altarg', namn: 'Altarg · Höglandsplatån', x: 89, y: 50, ikon: 'ruin', bok: true },
        { id: 'timravars_ring', namn: 'Timravars stenring', x: 90, y: 27, ikon: 'ruin', bok: false }
      ]
    },
    bok6: {
      id: 'bok6',
      titel: 'Isvaldrim, Eryndral & Altrum · Nollpunkten',
      bild: 'assets/kartor/region_bok6.jpg',
      rutt: { vag: 'land', pts: [[34, 30], [50, 38], [75, 44], [62, 56], [52, 68]] },
      punkter: [
        { id: 'isvaldrim', namn: 'Isvaldrim · Frim-hall', x: 34, y: 30, ikon: 'is', bok: true },
        { id: 'isuldrals_spegelhall', namn: 'Isuldrals Frysta Dom', x: 72, y: 16, ikon: 'mytisk', mytisk: true, bok: false },
        { id: 'norrhamn', namn: 'Norrhamn', x: 88, y: 27, ikon: 'hamn', bok: false },
        { id: 'orunvels_spegel', namn: 'Orunvels Spegelsjö', x: 60, y: 49, ikon: 'mytisk', mytisk: true, bok: false },
        { id: 'eryndral', namn: 'Eryndral · Vosstemplet', x: 75, y: 44, ikon: 'stad', bok: true },
        { id: 'altrum', namn: 'Altrum · Valvet (Altrim)', x: 52, y: 68, ikon: 'ruin', bok: true }
      ]
    }
  };

  function hamtaFiendeBild(namnEllerId) {
    const s = String(namnEllerId || '').toLowerCase();
    if (/tidvattenvarg/.test(s)) return FIENDE_BILDER.tidvattenvarg;
    if (/str[oö]mrocka|b[oö]lje/.test(s)) return FIENDE_BILDER.stromrocka;
    if (/rotkrypare|tr[aä]dslukare/.test(s)) return FIENDE_BILDER.rotkrypare;
    if (/blindv[aä]vare|klyftv[aä]vare/.test(s)) return FIENDE_BILDER.blindvavare;
    if (/panter|asklo|skogsgrip|grip/.test(s)) return FIENDE_BILDER.vitpanter_lo;
    if (/j[aä]rnv[aä]ktare|klockkrossare|stenv[aä]ktare|urvaktare|skard/.test(s)) return FIENDE_BILDER.jarnvaktare;
    if (/dyv[aä]ltare|flodv[aä]ltare|mossgestalt|minnes[aä]tare/.test(s)) return FIENDE_BILDER.dyvaltare;
    if (/varg|ulv|rimulv|askhund|frimbete|gl[oö]dbock|sl[aä]dhund/.test(s)) return FIENDE_BILDER.gravarg_rimulv;
    if (/gl[oö]d|eldgardist|askfurste|runbrytare|brandspejare|urdrake/.test(s)) return FIENDE_BILDER.glodvakt;
    if (/hamnbuse|kapare|varghaul|plundrare|kajkniv|indrivare|m[oö]rdare|kvoran/.test(s)) return FIENDE_BILDER.kapare_buse;
    if (/spejare|spanare|kurir|sp[aå]rare|kl[aä]ttrare|rotgr[aä]vare|l[oö]nnv[aä]ktare|f[oö]rl[oö]pare|skugga/.test(s)) return FIENDE_BILDER.timravar_spejare;
    if (/timravar|namnl[oö]s|gr[aå]\s*gard|voran|f[aä]ltkapten|f[aä]ltv[aä]bel|rimh[oö]vding|isj[aä]gare|isbrytare|h[aä]rf[oö]rare|sj[oö]f[aä]ltherre/.test(s)) return FIENDE_BILDER.timravar_krigare;
    if (/vakt|knekt|kapten|sergeant|skrivare|harpunerare|sabot[oö]r|[oö]verl[oö]pare|utkik|tull|port|hall|bur|ugns|dr[aä]ng|h[oö]vding|malv/.test(s)) return FIENDE_BILDER.stadsvakt;
    return FIENDE_BILDER.timravar_krigare;
  }

  function hamtaKallPortratt(kallId, arFriaStigar = false, kon = 'kvinna') {
    if (arFriaStigar) {
      const karta = kon === 'man' ? FRIA_STIGAR_PORTRATT_MAN : FRIA_STIGAR_PORTRATT_KVINNA;
      if (karta[kallId]) return karta[kallId];
      return kon === 'man' ? PORTRATT_BILDER.fs_fri_vandrare : PORTRATT_BILDER.fs_fri_vandrare_kvinna;
    }
    if (KALL_PORTRATT_MAP[kallId]) return KALL_PORTRATT_MAP[kallId];
    if (FRIA_STIGAR_PORTRATT_KVINNA[kallId]) return FRIA_STIGAR_PORTRATT_KVINNA[kallId];
    return PORTRATT_BILDER.fs_fri_vandrare;
  }

  function hamtaKaraktarPortratt(idEllerNamn, titel = '') {
    const id = String(idEllerNamn || '').toLowerCase();
    if (NPC_PORTRATT_MAP[id]) return NPC_PORTRATT_MAP[id];
    const s = `${id} ${titel}`.toLowerCase();
    const h = hashText(s);
    if (/pr[aä]st|biskop|h[oö]gpr[aä]st|arkivari|l[aä]rd|[aå]lderman|r[aå]dsherr/.test(s)) return h % 2 === 0 ? PORTRATT_BILDER.hogprast : PORTRATT_BILDER.overarkivarie;
    if (/munk|broder|pilgrim|botg[oö]r|klock/.test(s)) return h % 2 === 0 ? PORTRATT_BILDER.broder_munk : PORTRATT_BILDER.pilgrim;
    if (/riddar|kapten|h[aä]rf[oö]r|soldat|krigare|legoknekt|portvakt/.test(s)) return [PORTRATT_BILDER.jarnriddare, PORTRATT_BILDER.portvaktare, PORTRATT_BILDER.riddarsoldat, PORTRATT_BILDER.vapenmastare][h % 4];
    if (/lots|skeppare|sj[oö]man|n[aä]tbindare|fiskare|pr[aå]m|hamn|fyr/.test(s)) return [PORTRATT_BILDER.fjordkapten, PORTRATT_BILDER.hamnvakt, PORTRATT_BILDER.halgir][h % 3];
    if (/vakt|spejare|utkik|tull|torn/.test(s)) return [PORTRATT_BILDER.gransvakt, PORTRATT_BILDER.tornvakt, PORTRATT_BILDER.skuggspejare, PORTRATT_BILDER.nattvaktare][h % 4];
    if (/j[aä]gare|sp[aå]r|p[aä]ls|skog|vildmark|utbygd/.test(s)) return [PORTRATT_BILDER.ereb_skogsjagare, PORTRATT_BILDER.utbygdsman, PORTRATT_BILDER.svardsman][h % 3];
    if (/kurir|bud|post|l[aä]rling|novis|skald|vandrar/.test(s)) return [PORTRATT_BILDER.kurir_kvinna, PORTRATT_BILDER.ung_budbarare, PORTRATT_BILDER.lyktbarare, PORTRATT_BILDER.vandrare_skagg][h % 4];
    if (/eremit|[oö]rt|apotek|rot|helare|smed|gruv|berg|is|polar/.test(s)) return [PORTRATT_BILDER.eremit, PORTRATT_BILDER.bergsspejare, PORTRATT_BILDER.smed, PORTRATT_BILDER.rotlyssnare][h % 4];
    return DYNAMISK_KARAKTAR_POOL[h % DYNAMISK_KARAKTAR_POOL.length];
  }

  function hamtaRegionForPlats(platsId) {
    const p = String(platsId || '');
    if (['umbryt', 'nedrynn', 'kvarnbacken', 'sorgvassen', 'skuggskarens_fyr'].includes(p)) return REGION_KARTOR.bok1;
    if (['skarntal', 'cavrallon', 'koppargapet', 'skuggvakten', 'veloruns_avgrund'].includes(p)) return REGION_KARTOR.bok2;
    if (['taravoss', 'sundvar', 'skarhamn', 'sjoborg', 'vindtemplet'].includes(p)) return REGION_KARTOR.bok3;
    if (['veyrdhal', 'dalviren', 'tystlunden', 'vedrasils_hjarta', 'gramyren'].includes(p)) return REGION_KARTOR.bok4;
    if (['askravel', 'bragenor', 'altarg', 'askudden', 'brakkos_gap', 'dimmon', 'brakkos_tron', 'timravars_ring'].includes(p)) return REGION_KARTOR.bok5;
    return REGION_KARTOR.bok6;
  }

  const STAD_KARTOR = {
    umbryt: {
      id: 'umbryt', namn: 'Umbryt · Stadskarta', bild: 'assets/kartor/stad_umbryt.jpg',
      punkter: [
        { id: 'stjarntornet', namn: 'Stjärntornet & Arkivgård', typ: 'kvarter', x: 22, y: 24, ikon: 'ruin', text: 'Umbriatornet i mörk syenit med kopparkupol, stentrappor och Kartritargillets arkiv.' },
        { id: 'sjatte_piren', namn: 'Sjätte Pirens Fiskkaj', typ: 'kvarter', x: 70, y: 66, ikon: 'hamn', text: 'Tjärade ekbryggor fulla av klinkbåtar, nedrynniska pråmar och ropande fiskmånglare.' },
        { id: 'vavargrand', namn: 'Vävargränderna & Torget', typ: 'kvarter', x: 47, y: 49, ikon: 'stad', text: 'Kalkstenshus, taktfasta vävstolar, färgade ylletyger och stadens livliga marknadstorg.' },
        { id: 'svarta_stranden', namn: 'Veloruns Svarta Strand', typ: 'kvarter', x: 18, y: 80, ikon: 'mytisk', text: 'Den svarta tidvattensstranden med de två kluvna obsidianpelarna och brinnande bärnstensskålar.' },
        { id: 'vardshus', namn: 'Sjätte Pirens Krog', typ: 'vardshus', x: 58, y: 60, ikon: 'by', text: 'Varm silvergädda, bärnstensmjöd och sjökaptenernas nyheter.' }
      ]
    },
    nedrynn: {
      id: 'nedrynn', namn: 'Nedrynn (Slussvar) · Stadskarta', bild: 'assets/kartor/stad_nedrynn.jpg',
      punkter: [
        { id: 'kvarndammen', namn: 'Trettiotvå Kvarnars Damm', typ: 'kvarter', x: 23, y: 28, ikon: 'gruva', text: 'Tjärade vattenkvarnar över de brusande fårorna med vitt mjöldamm i luften.' },
        { id: 'pramhamnen', namn: 'Pråmhamnen & Tullbommarna', typ: 'kvarter', x: 22, y: 74, ikon: 'hamn', text: 'Flodpråmar, skramlande kättingar och tullskrivare med vaxstämplar.' },
        { id: 'korgbroarna', namn: 'Korgbroarnas Hängkvarter', typ: 'kvarter', x: 54, y: 60, ikon: 'by', text: 'Flodholmarna sammanbundna av gungande vidjebroar och ålfiskarnas stugor.' },
        { id: 'gryningsbryggan', namn: 'Gryningsbryggans Kurirtorg', typ: 'kvarter', x: 71, y: 34, ikon: 'stad', text: 'Kurirhästar, vagnar och nordvägen mot Bragenor och Skarntal.' },
        { id: 'vardshus', namn: 'Kvarnhjulets Härbärge', typ: 'vardshus', x: 40, y: 80, ikon: 'by', text: 'Tjock mjölnargryta, färskt vörtbröd och flodlotsarnas rykten.' }
      ]
    },
    skarntal: {
      id: 'skarntal', namn: 'Skarntal (Malgurd) · Stadskarta', bild: 'assets/kartor/stad_skarntal.jpg',
      punkter: [
        { id: 'smideshallen', namn: 'Stora Smideshallen', typ: 'kvarter', x: 21, y: 28, ikon: 'vulkan', text: 'Fyrtio ässjor, dubbla blåsbälgar och himmelsjärnsugnar insprängda i berget.' },
        { id: 'klangatan', namn: 'Klanernas Trappgata', typ: 'kvarter', x: 49, y: 42, ikon: 'borg', text: 'De sju klanhallarna i svart granit med vävda klanbaner och smidesverkstäder.' },
        { id: 'malmvagarna', namn: 'Malmvågarnas Torg & Schakten', typ: 'kvarter', x: 79, y: 76, ikon: 'gruva', text: 'Järnvinschar, malmkärror på räls och vågmästarnas torg vid gruvöppningen.' },
        { id: 'valdrimyr_galleri', namn: 'Valdrimyrs Minnesgalleri', typ: 'kvarter', x: 80, y: 27, ikon: 'ruin', text: 'Huggna ättetavlor och förfädersstoder i en stilla pelargång högt på klippan.' },
        { id: 'vardshus', namn: 'Städets & Gruvans Hall', typ: 'vardshus', x: 40, y: 66, ikon: 'by', text: 'Rökt fjällren, råglimpa och stark malgurdsöl kring eldgropen.' }
      ]
    },
    cavrallon: {
      id: 'cavrallon', namn: 'Cavrallon (Cavrennis) · Stadskarta', bild: 'assets/kartor/stad_cavrallon.jpg',
      punkter: [
        { id: 'blavalvet', namn: 'Blå Lysmossans Grottkaj', typ: 'kvarter', x: 52, y: 72, ikon: 'hamn', text: 'Den underjordiska sjöhallen med katamaraner under blått lysmossesken.' },
        { id: 'silkesbroarna', namn: 'Silkesvävarnas Hängbroar', typ: 'kvarter', x: 53, y: 34, ikon: 'gruva', text: 'Svindlande gångbroar och korglyftare i blindvävarsilke mellan droppstenspelarna.' },
        { id: 'smugglartrappan', namn: 'Smugglarnas Trappmarknad', typ: 'kvarter', x: 82, y: 58, ikon: 'stad', text: 'Slingrande stenramptrappa full av dolda stånd och tullfria affärer.' },
        { id: 'ekokammaren', namn: 'Eko-kammaren & Fyren', typ: 'kvarter', x: 22, y: 34, ikon: 'ruin', text: 'Grottlotsarnas sal och inloppsfyren där havets tidvattenspuls ekar.' },
        { id: 'vardshus', namn: 'Blå Valvets Kajkrog', typ: 'vardshus', x: 38, y: 53, ikon: 'by', text: 'Vitlöksstekt grottål och viskade samtal direkt över det mörka grottvattnet.' }
      ]
    },
    taravoss: {
      id: 'taravoss', namn: 'Taravoss (Tarahavn) · Stadskarta', bild: 'assets/kartor/stad_taravoss.jpg',
      punkter: [
        { id: 'fjordhusen', namn: 'De Sju Fjordhusens Terrasser', typ: 'kvarter', x: 46, y: 31, ikon: 'stad', text: 'De sju höga gavelhusen på ekpålar över huvudkanalen med redarnas vimplar.' },
        { id: 'raumas_tempel', namn: 'Raumas Stora Havstempel', typ: 'kvarter', x: 81, y: 21, ikon: 'ruin', text: 'Det öppna pelartemplet på bränningsklippan där sjöfolk binder vindknutar.' },
        { id: 'skeppsvarven', namn: 'Skeppsvarven & Repbanorna', typ: 'kvarter', x: 21, y: 74, ikon: 'hamn', text: 'Halvfärdiga ek-skrov, tjärgrytor och hamrande skeppstimmermän.' },
        { id: 'auktionskajen', namn: 'Auktionskajen & Kanalbasaren', typ: 'kvarter', x: 54, y: 70, ikon: 'hamn', text: 'Tätt myller av roddbåtar, fångstauktioner och sälskinnshandel.' },
        { id: 'vardshus', namn: 'Sju Fjordars Källare', typ: 'vardshus', x: 44, y: 54, ikon: 'by', text: 'Tät fjordgryta på torsk och krabba under vattenlinjen.' }
      ]
    },
    sundvar: {
      id: 'sundvar', namn: 'Sundvar (Fyrbåksön) · Stadskarta', bild: 'assets/kartor/stad_sundvar.jpg',
      punkter: [
        { id: 'basaltfyrarna', namn: 'De Tre Basaltfyrarnas Krön', typ: 'kvarter', x: 48, y: 24, ikon: 'vulkan', text: 'De tre kolossala fyrarna med brinnande oljekorgar högst på basaltklippan.' },
        { id: 'tullkajen', namn: 'Överkonsulns Tullkaj & Kedjan', typ: 'kvarter', x: 30, y: 61, ikon: 'hamn', text: 'Järnkättingen över hamninloppet och skeppen som väntar på tullpass.' },
        { id: 'lotsgranderna', namn: 'Lotsarnas Trappgränder', typ: 'kvarter', x: 67, y: 50, ikon: 'stad', text: 'Branta stengränder, torkande nät och rökugnar längs klippsidan.' },
        { id: 'sjomagasinen', namn: 'Klippgrottornas Sjömagasin', typ: 'kvarter', x: 73, y: 77, ikon: 'borg', text: 'Förrådsvalv insprängda i sjöklippan fulla av tunnor och vrakvirke.' },
        { id: 'vardshus', namn: 'Trefyrens Lotskrog', typ: 'vardshus', x: 48, y: 56, ikon: 'by', text: 'Rökt sunds-torsk, sjökort på väggarna och kumminbrygd.' }
      ]
    },
    veyrdhal: {
      id: 'veyrdhal', namn: 'Veyrdhal (Rieldhavr) · Stadskarta', bild: 'assets/kartor/stad_veyrdhal.jpg',
      punkter: [
        { id: 'grenstinget', namn: 'Rieldhavrs Stora Grensting', typ: 'kvarter', x: 50, y: 42, ikon: 'skog', text: 'Rådsplattformarna högt i linjeträdets krona med flätade repbroar.' },
        { id: 'ortterrasserna', namn: 'Lövverkets Örtterrasser', typ: 'kvarter', x: 82, y: 31, ikon: 'skog', text: 'Torkställningar med veraukada, skugglavendel och hängande örthyddor.' },
        { id: 'rotstaden', namn: 'Rotstadens Sniderigränder', typ: 'kvarter', x: 20, y: 72, ikon: 'by', text: 'Bågmakare och snickarstugor inbyggda mellan jätterötterna.' },
        { id: 'lyssnarrundeln', namn: 'Skogsgläntans Lyssnarrundel', typ: 'kvarter', x: 77, y: 79, ikon: 'mytisk', text: 'Den stilla källsänkan bland mossa och urgamla rötter.' },
        { id: 'vardshus', namn: 'Grenstingets Takstuga', typ: 'vardshus', x: 38, y: 50, ikon: 'by', text: 'Glödbakad skuggsvamp och söt savdryck högt i lövverket.' }
      ]
    },
    bragenor: {
      id: 'bragenor', namn: 'Bragenor (Bragi-häll) · Stadskarta', bild: 'assets/kartor/stad_bragenor.jpg',
      punkter: [
        { id: 'urlutans_torg', namn: 'Urlutans Stora Torg & Sångtrappan', typ: 'kvarter', x: 48, y: 48, ikon: 'stad', text: 'Den runda sångtrappan mitt i staden omgiven av skalder och torgstånd.' },
        { id: 'karavangarden', namn: 'Sju Vägars Karavangård', typ: 'kvarter', x: 25, y: 74, ikon: 'by', text: 'Täckta vagnar från hela Altrond, stall och köpmansforor.' },
        { id: 'pergamentgrand', namn: 'Skaldeskolans Arkiv & Trädgård', typ: 'kvarter', x: 31, y: 28, ikon: 'ruin', text: 'Lutbyggare, bokbindare och lugna gårdar i stadens lärda kvarter.' },
        { id: 'gasteldarna', namn: 'Korsvägens Lägeräng & Gästeldar', typ: 'kvarter', x: 83, y: 48, ikon: 'skog', text: 'Välkomnande gästeldar, tält och gemensamma grytor utanför östra porten.' },
        { id: 'vardshus', namn: 'Urlutans Gästgivargård', typ: 'vardshus', x: 56, y: 36, ikon: 'by', text: 'Varm bragenorsk honungskaka, viltbog och visor från alla riken.' }
      ]
    },
    askravel: {
      id: 'askravel', namn: 'Askravel (Glodvar) · Stadskarta', bild: 'assets/kartor/stad_askravel.jpg',
      punkter: [
        { id: 'glodterrasserna', namn: 'Smidsfurstinnornas Glödterrasser', typ: 'kvarter', x: 26, y: 39, ikon: 'vulkan', text: 'Trappstegsässjor under vulkanen Brakko med rökslingor och basaltstål.' },
        { id: 'urkolsbasaren', namn: 'Urkolsbasaren & Slagg-gatan', typ: 'kvarter', x: 45, y: 58, ikon: 'stad', text: 'Täckt basaltarkad skyddad mot askregn full av malm- och vapenhandlare.' },
        { id: 'askporten', namn: 'Brakkos Vakttorn & Askporten', typ: 'kvarter', x: 72, y: 37, ikon: 'borg', text: 'Tvillingtornen och övningsgården för fästningens basaltväktare.' },
        { id: 'heta_kallorna', namn: 'Heta Källornas Badhus', typ: 'kvarter', x: 79, y: 74, ikon: 'ruin', text: 'Ångande mineralkällor i uthuggna stenkar där smeder hämtar kraft.' },
        { id: 'vardshus', namn: 'Urstädets Smideskrog', typ: 'vardshus', x: 48, y: 74, ikon: 'by', text: 'Pepprad askgryta, varma stengolv och svavelkäll-mjöd.' }
      ]
    },
    eryndral: {
      id: 'eryndral', namn: 'Eryndral (Vosstemplet) · Stadskarta', bild: 'assets/kartor/stad_eryndral.jpg',
      punkter: [
        { id: 'storklockan', namn: 'Storklockan Klár-hälls Gård', typ: 'kvarter', x: 44, y: 34, ikon: 'ruin', text: 'Det öppna taklösa fjälltemplet där Storklockan hänger rakt mot himlen.' },
        { id: 'silvergalleriet', namn: 'Skýr-hälls Silvergalleri', typ: 'kvarter', x: 74, y: 31, ikon: 'mytisk', text: 'Pelargången längs bergskammen full av sjungande silverklockor.' },
        { id: 'pilgrimstrappan', namn: 'Pilgrimstrappan & Molnterrassen', typ: 'kvarter', x: 26, y: 69, ikon: 'stad', text: 'De tusen stentrapporna upp genom molnhavet med tebodar och härbärgen.' },
        { id: 'klockgjuteriet', namn: 'Klockgjutarnas Högverkstad', typ: 'kvarter', x: 67, y: 69, ikon: 'gruva', text: 'Bronsugnar, lerformar och gjutgårdar under tempelklippan.' },
        { id: 'vardshus', namn: 'Skýr-hälls Pilgrimshärbärge', typ: 'vardshus', x: 35, y: 55, ikon: 'by', text: 'Varm fjällripesoppa och rykande minnesörtste ovan molnen.' }
      ]
    },
    isvaldrim: {
      id: 'isvaldrim', namn: 'Isvaldrim (Frim-hall) · Stadskarta', bild: 'assets/kartor/stad_isvaldrim.jpg',
      punkter: [
        { id: 'iskatedralen', namn: 'Rimrådets Stora Iskatedral', typ: 'kvarter', x: 45, y: 33, ikon: 'is', text: 'Den uthuggna isfästningen i glaciärklyftan upplyst av tranlampor.' },
        { id: 'fangstgarden', namn: 'Harpunjägarnas Fångstgård', typ: 'kvarter', x: 30, y: 59, ikon: 'by', text: 'Hundspann, pälstält, slädar och valbensportar på den packade snön.' },
        { id: 'rokhallen', namn: 'Glaciärklyftans Rökhall', typ: 'kvarter', x: 67, y: 71, ikon: 'stad', text: 'Skyddade långhus med rökande skorstenar och varma fångstgrytor.' },
        { id: 'norrskensterrassen', namn: 'Norrskensterrassen & Vakttornet', typ: 'kvarter', x: 77, y: 29, ikon: 'borg', text: 'Utkiken högt på iskammen mot polarhavets drivande isflak.' },
        { id: 'vardshus', namn: 'Rimrådets Eldkåta', typ: 'vardshus', x: 61, y: 63, ikon: 'by', text: 'Mustig frimspäcksgryta, renfällar och het björkbarksdryck.' }
      ]
    }
  };

  function hamtaBokStadKarta(aktivBokId, kartpunktId) {
    const p = String(kartpunktId || '');
    if (p === 'slussvar' || p === 'nedrynn') return STAD_KARTOR.nedrynn;
    if (STAD_KARTOR[p]) return STAD_KARTOR[p];
    const fallback = {
      bok1: 'umbryt', bok2: 'skarntal', bok3: 'taravoss',
      bok4: 'veyrdhal', bok5: 'askravel', bok6: 'isvaldrim'
    };
    return STAD_KARTOR[fallback[aktivBokId] || 'umbryt'];
  }

  // Kurerad NPC-katalog för Bok I–VI (visas endast på granskade scener där personen faktiskt är fysiskt närvarande)
  const BOK_NPC_KATALOG = {
    oros:           { bild: PORTRATT_BILDER.overarkivarie, namn: 'Ålderman Oros', titel: 'Umbriatornets överarkivarie' },
    skymning:       { bild: PORTRATT_BILDER.skymning, namn: 'Skymningsväverskan', titel: 'Veloruns tempel' },
    kalarin:        { bild: PORTRATT_BILDER.fjordkapten, namn: 'Skepparen Kalarin', titel: 'Flodpråmen Svalan' },
    eydis:          { bild: PORTRATT_BILDER.skuggspejare, namn: 'Nattväktare Eydis', titel: 'Umbryts nattvakt' },
    gundir:         { bild: PORTRATT_BILDER.bergsspejare, namn: 'Gundir av Kalskar', titel: 'Skarntals bergsbudbärare' },
    alrik:          { bild: PORTRATT_BILDER.broder_munk, namn: 'Broder Alrik', titel: 'Gråholms klosterruin' },
    jorik:          { bild: PORTRATT_BILDER.ung_budbarare, namn: 'Postryttaren Jorik', titel: 'Nedrynns kurirvägar' },
    ragna_sten:     { bild: PORTRATT_BILDER.vapenmastare, namn: 'Stenlyssnaren Ragna', titel: 'Grudvars stenlyssnare' },
    skarnile:       { bild: PORTRATT_BILDER.overarkivarie, namn: 'Furste Skarnile', titel: 'Malgurds granitsäte' },
    gondryn:        { bild: PORTRATT_BILDER.riddarsoldat, namn: 'Gondryn Jarnkhal', titel: 'Klan Jarnkhals överhuvud' },
    tarekha:        { bild: PORTRATT_BILDER.kurir_kvinna, namn: 'Kapten Tarekha', titel: 'Katamaranen Vindskär' },
    sundvar:        { bild: PORTRATT_BILDER.sundvar, namn: 'Överkonsul Sundvar', titel: 'Fyrbåksöns herre' },
    tiran:          { bild: PORTRATT_BILDER.hogprast, namn: 'Överkonsul Tiran', titel: 'Taravoss Fjordråd' },
    varghaul:       { bild: PORTRATT_BILDER.varghaul, namn: 'Varghaul den Trotslöse', titel: 'Sydfjordens kaparhövding' },
    ragna_kapare:   { bild: PORTRATT_BILDER.svardsman, namn: 'Ragna Järnkäk', titel: 'Kaparkapten i Sydfjorden' },
    haldor:         { bild: PORTRATT_BILDER.riddarsoldat, namn: 'Haldor Rödskägg', titel: 'Varghauls kaparbas' },
    vatmar:         { bild: PORTRATT_BILDER.fjordkapten, namn: 'Befäl på Skärbrytaren', titel: 'Sundvars tullgaleja' },
    lervennia:      { bild: PORTRATT_BILDER.kurir_kvinna, namn: 'Talaren Lervennia', titel: 'Veyrdhals Grensting' },
    grenmel:        { bild: PORTRATT_BILDER.vapenmastare, namn: 'Grenmel av Grenmór', titel: 'Östra Grenättens herre' },
    tamdryl:        { bild: PORTRATT_BILDER.eremit, namn: 'Prästinnan Tamdryl', titel: 'Ulmryds heliga lund' },
    lif:            { bild: PORTRATT_BILDER.utbygdsman, namn: 'Vandraren Lif', titel: 'Den stiglöse i Myrkveden' },
    smidsfurstinna: { bild: PORTRATT_BILDER.smidsfurstinna, namn: 'Smidsfurstinnan', titel: 'Glodvars basalttron' },
    gorm:           { bild: PORTRATT_BILDER.gorm, namn: 'Stenvisman Gorm Tromkyn', titel: 'Altargs runläsare' },
    bragi:          { bild: PORTRATT_BILDER.vandrare_skagg, namn: 'Skaldemästare Bragi V', titel: 'Bragi-hälls stora sal' },
    tora:           { bild: PORTRATT_BILDER.gransvakt, namn: 'Vaktmästare Tora', titel: 'Altargs Gränsport' },
    frimvel:        { bild: PORTRATT_BILDER.overarkivarie, namn: 'Talaren Frimvel', titel: 'Rimrådets glaciärsäte' },
    skyrdrel:       { bild: PORTRATT_BILDER.hogprast, namn: 'Högpräst Skyrdrel II', titel: 'Eryndrals Klockorden' },
    voran:          { bild: PORTRATT_BILDER.jarnriddare, namn: 'Mästare Voran', titel: 'Timravars sista väktare' },
    altros:         { bild: PORTRATT_BILDER.portvaktare, namn: 'Överväktare Altros', titel: 'Altrums Valvting' },
    torva:          { bild: PORTRATT_BILDER.hamnvakt, namn: 'Båkvakten Torva', titel: 'Nordanuddens isbåk' }
  };

  // Verifierade fysiska möten per bok (inga falska träffar vid drömmar, minnen, rykten eller platsnamn)
  const BOK_NPC_SCENER = {
    bok1: {
      6: 'kalarin', 7: 'oros', 8: 'oros', 9: 'eydis', 10: 'oros',
      24: 'kalarin', 29: 'gundir', 30: 'gundir', 34: 'gundir',
      72: 'kalarin', 77: 'kalarin', 178: 'eydis', 181: 'eydis',
      240: 'alrik', 241: 'alrik', 249: 'jorik',
      320: 'ragna_sten', 321: 'ragna_sten', 322: 'ragna_sten', 323: 'ragna_sten',
      355: 'gundir'
    },
    bok2: {
      4: 'gundir', 33: 'skarnile', 94: 'tarekha', 288: 'gondryn', 342: 'tarekha'
    },
    bok3: {
      10: 'tarekha', 11: 'tarekha', 19: 'tiran', 20: 'tiran', 21: 'tiran', 23: 'tiran', 25: 'tiran', 26: 'tiran',
      70: 'tarekha', 125: 'ragna_kapare', 130: 'ragna_kapare', 131: 'ragna_kapare',
      234: 'sundvar', 236: 'sundvar', 237: 'sundvar', 238: 'sundvar', 239: 'sundvar', 240: 'sundvar', 241: 'sundvar', 243: 'sundvar', 244: 'sundvar',
      274: 'vatmar', 275: 'vatmar', 276: 'vatmar', 277: 'vatmar', 280: 'vatmar',
      309: 'vatmar', 310: 'vatmar', 314: 'vatmar', 318: 'vatmar', 325: 'vatmar', 332: 'vatmar'
    },
    bok4: {
      18: 'lervennia', 19: 'lervennia', 20: 'lervennia', 21: 'lervennia', 22: 'lervennia', 23: 'lervennia', 25: 'lervennia', 26: 'lervennia', 27: 'lervennia',
      47: 'tamdryl', 48: 'tamdryl', 49: 'tamdryl', 51: 'tamdryl', 52: 'tamdryl',
      59: 'grenmel', 60: 'grenmel', 61: 'grenmel', 62: 'grenmel', 63: 'grenmel', 64: 'grenmel',
      148: 'lif', 150: 'lif', 151: 'lif', 152: 'lif',
      227: 'grenmel', 228: 'grenmel', 229: 'grenmel', 230: 'grenmel', 232: 'grenmel', 242: 'grenmel'
    },
    bok5: {
      35: 'smidsfurstinna', 36: 'smidsfurstinna', 37: 'smidsfurstinna', 38: 'smidsfurstinna',
      41: 'smidsfurstinna', 42: 'smidsfurstinna', 43: 'smidsfurstinna', 44: 'smidsfurstinna', 47: 'smidsfurstinna',
      137: 'tora', 138: 'tora', 139: 'tora',
      171: 'gorm', 172: 'gorm', 173: 'gorm', 174: 'gorm', 175: 'gorm', 177: 'gorm', 180: 'gorm', 181: 'gorm', 184: 'gorm',
      246: 'bragi', 255: 'bragi', 262: 'bragi', 263: 'bragi', 264: 'bragi', 266: 'bragi'
    },
    bok6: {
      39: 'frimvel', 40: 'frimvel', 41: 'frimvel', 45: 'frimvel', 46: 'frimvel', 49: 'frimvel', 51: 'frimvel', 53: 'frimvel', 56: 'frimvel',
      79: 'torva',
      175: 'skyrdrel', 176: 'skyrdrel', 180: 'skyrdrel', 181: 'skyrdrel', 186: 'skyrdrel', 190: 'skyrdrel', 196: 'skyrdrel', 199: 'skyrdrel', 203: 'skyrdrel',
      244: 'altros', 246: 'altros', 248: 'altros', 249: 'altros', 252: 'altros', 253: 'altros', 255: 'altros', 257: 'altros', 258: 'altros', 259: 'altros', 260: 'altros', 261: 'altros', 266: 'altros', 269: 'altros', 347: 'altros',
      317: 'voran', 319: 'voran', 320: 'voran', 321: 'voran', 322: 'voran', 323: 'voran', 324: 'voran', 326: 'voran', 327: 'voran', 328: 'voran', 330: 'voran'
    }
  };

  function hamtaBokNpcPortratt(para, bokId = '') {
    if (!para || para.bild || para.npc === false) return null; // Skippas när sidan redan har en egen stor illustration
    if (para.npc && typeof para.npc === 'string' && BOK_NPC_KATALOG[para.npc]) {
      return BOK_NPC_KATALOG[para.npc];
    }
    const scener = BOK_NPC_SCENER[bokId];
    if (!scener) return null;
    const npcId = scener[para.id];
    return npcId && BOK_NPC_KATALOG[npcId] ? BOK_NPC_KATALOG[npcId] : null;
  }

  // Handmålade akvarell- & tuschbilder för vapen, rustningar och utrustning (59 unika motiv)
  const UTRUSTNING_BILDER = {
    svard_brons:       'assets/bilder/utrustning_svard_brons.jpg',
    svard_stal:        'assets/bilder/utrustning_svard_stal.jpg',
    svard_run:         'assets/bilder/utrustning_svard_run.jpg',
    svard_is:          'assets/bilder/utrustning_svard_is.jpg',
    svard_vulkan:      'assets/bilder/utrustning_svard_vulkan.jpg',
    dolk:              'assets/bilder/utrustning_dolk.jpg',
    klinga_dolk:       'assets/bilder/utrustning_klinga_dolk.jpg',
    yxa:               'assets/bilder/utrustning_yxa.jpg',
    klanyxa:           'assets/bilder/utrustning_klanyxa.jpg',
    batyxa:            'assets/bilder/utrustning_batyxa.jpg',
    hillebard:         'assets/bilder/utrustning_hillebard.jpg',
    spjut:             'assets/bilder/utrustning_spjut.jpg',
    klubba:            'assets/bilder/utrustning_klubba.jpg',
    hammare:           'assets/bilder/utrustning_hammare.jpg',
    stav:              'assets/bilder/utrustning_stav.jpg',
    resonansstav:      'assets/bilder/utrustning_resonansstav.jpg',
    bage:              'assets/bilder/utrustning_bage.jpg',
    rustning:          'assets/bilder/utrustning_rustning.jpg',
    rustning_rod:      'assets/bilder/utrustning_rustning_rod.jpg',
    kappa:             'assets/bilder/utrustning_kappa.jpg',
    pals_varg:         'assets/bilder/utrustning_pals_varg.jpg',
    pals_vit:          'assets/bilder/utrustning_pals_vit.jpg',
    lykta:             'assets/bilder/utrustning_lykta.jpg',
    stormlykta:        'assets/bilder/utrustning_stormlykta.jpg',
    flaska:            'assets/bilder/utrustning_flaska.jpg',
    flaska_gron:       'assets/bilder/utrustning_flaska_gron.jpg',
    flaska_rod:        'assets/bilder/utrustning_flaska_rod.jpg',
    flaska_bla:        'assets/bilder/utrustning_flaska_bla.jpg',
    brygd_bar:         'assets/bilder/utrustning_brygd_bar.jpg',
    tinktur:           'assets/bilder/utrustning_tinktur.jpg',
    elixir:            'assets/bilder/utrustning_elixir.jpg',
    orter_flaskor:     'assets/bilder/utrustning_orter_flaskor.jpg',
    svamp_glod:        'assets/bilder/utrustning_svamp_glod.jpg',
    svamp_skog:        'assets/bilder/utrustning_svamp_skog.jpg',
    kartrulle:         'assets/bilder/utrustning_kartrulle.jpg',
    dagbok:            'assets/bilder/utrustning_dagbok.jpg',
    bok_orter:         'assets/bilder/utrustning_bok_orter.jpg',
    metspo_nat:        'assets/bilder/utrustning_metspo_nat.jpg',
    fisk_gadda:        'assets/bilder/utrustning_fisk_gadda.jpg',
    fisk_isroding:     'assets/bilder/utrustning_fisk_isroding.jpg',
    krabba_al:         'assets/bilder/utrustning_krabba_al.jpg',
    jakt_hare_ripa:    'assets/bilder/utrustning_jakt_hare_ripa.jpg',
    viltkott:          'assets/bilder/utrustning_viltkott.jpg',
    proviant:          'assets/bilder/utrustning_proviant.jpg',
    honungskaka:       'assets/bilder/utrustning_honungskaka.jpg',
    nyckel:            'assets/bilder/utrustning_nyckel.jpg',
    kompass:           'assets/bilder/utrustning_kompass.jpg',
    rep_hake:          'assets/bilder/utrustning_rep_hake.jpg',
    glaciarhacka:      'assets/bilder/utrustning_glaciarhacka.jpg',
    ortsax_verktyg:    'assets/bilder/utrustning_ortsax_verktyg.jpg',
    segelsnipa:        'assets/bilder/utrustning_segelsnipa.jpg',
    luta:              'assets/bilder/utrustning_luta.jpg',
    malm_kristall:     'assets/bilder/utrustning_malm_kristall.jpg',
    mask_talisman:     'assets/bilder/utrustning_mask_talisman.jpg',
    sigill_mynt:       'assets/bilder/utrustning_sigill_mynt.jpg',
    packasna:          'assets/bilder/utrustning_packasna.jpg',
    trofe_horn:        'assets/bilder/utrustning_trofe_horn.jpg',
    trofe_drake:       'assets/bilder/utrustning_trofe_drake.jpg',
    trofe_gadd_fjader: 'assets/bilder/utrustning_trofe_gadd_fjader.jpg',
    urna:              'assets/bilder/utrustning_urna.jpg',
    relik:             'assets/bilder/utrustning_relik.jpg'
  };

  // Strikt precisionsmatchning: visar endast bild när motivet verkligen passar föremålet (aldrig felmatchning!)
  function hamtaForemalsBild(namnEllerId, kategori = '') {
    const s = String(namnEllerId || '').toLowerCase().trim();
    if (!s) return '';

    // 1. Fisk & havsfångst (egna artbilder)
    if (/silverg[aä]dda|fjordtorsk/.test(s)) return UTRUSTNING_BILDER.fisk_gadda;
    if (/isr[oö]ding|halstrad\s*fisk|fiskk[oö]tt/.test(s)) return UTRUSTNING_BILDER.fisk_isroding;
    if (/krabba|grott[aå]l/.test(s)) return UTRUSTNING_BILDER.krabba_al;

    // 2. Jaktbyten, kött & färdkost
    if (/skogshare|fj[aä]llripa/.test(s)) return UTRUSTNING_BILDER.jakt_hare_ripa;
    if (/viltk[oö]tt|vargk[oö]tt|r[oö]kt\s*vilt/.test(s)) return UTRUSTNING_BILDER.viltkott;
    if (/honungskaka/.test(s)) return UTRUSTNING_BILDER.honungskaka;
    if (/proviant|r[aå]glimpa|br[oö]d/.test(s)) return UTRUSTNING_BILDER.proviant;

    // 3. Fiskeutrustning & färdmedel
    if (/metsp[oö]|kastn[aä]t|fisken[aä]t/.test(s)) return UTRUSTNING_BILDER.metspo_nat;
    if (/segelsnipa/.test(s)) return UTRUSTNING_BILDER.segelsnipa;
    if (/pack[aå]sna/.test(s)) return UTRUSTNING_BILDER.packasna;

    // 4. Kartrulle, sjökort, silverstift & pergamentrullar
    if (/kartrulle|silverstift|sj[oö]kort|skogskarta|rottunnelkarta|skifferkarta|pergament|förseglade rulle|grundskrift/.test(s)) {
      return UTRUSTNING_BILDER.kartrulle;
    }

    // 5. Böcker, dagböcker, brev, pass & kontrakt
    if (/dagbok|prisbok|f[aä]ltbok|kv[aä]desbok|\bbok\b/.test(s)) return UTRUSTNING_BILDER.dagbok;
    if (/brev|v[aä]gpass|skeppspass|fraktkontrakt/.test(s)) return UTRUSTNING_BILDER.bok_orter;

    // 6. Svampar
    if (/stj[aä]rnsvamp/.test(s) && !/brygd/.test(s)) return UTRUSTNING_BILDER.svamp_glod;
    if (/skuggsvamp/.test(s)) return UTRUSTNING_BILDER.svamp_skog;

    // 7. Bågar & pilar (egen bågillustration!)
    if (/b[aå]ge|koger|\bpil\b/.test(s)) return UTRUSTNING_BILDER.bage;

    // 8. Musikinstrument, nycklar, kompasser, klätterutrustning & specialverktyg
    if (/luta|silverstr[aä]ng/.test(s)) return UTRUSTNING_BILDER.luta;
    if (/nyckel/.test(s)) return UTRUSTNING_BILDER.nyckel;
    if (/kompass|astrolabium/.test(s)) return UTRUSTNING_BILDER.kompass;
    if (/glaci[aä]rhacka|skidor|fj[aä]llrep\s*och\s*isyxor|isdubbar/.test(s)) return UTRUSTNING_BILDER.glaciarhacka;
    if (/[aä]nterhake|kl[aä]tterhak|kl[aä]tterkrok|f[aä]lgkrok|blindv[aä]varlina|j[aä]rnl[aä]nksrep|malmrep|hamparep|kastlina|kl[aä]tterranka/.test(s)) {
      return UTRUSTNING_BILDER.rep_hake;
    }
    if (/[oö]rtsax|mejsel|gl[oö]dande\s*t[aå]ngen|kopparv[aå]g/.test(s)) return UTRUSTNING_BILDER.ortsax_verktyg;

    // 9. Pälsar & fällar (vargfäll vs vit vinter-/vitpanterfäll)
    if (/vitpanterf[aä]ll|vita\s*vinterf[aä]ll/.test(s)) return UTRUSTNING_BILDER.pals_vit;
    if (/vargs?skinn|vargf[aä]ll|ulvf[aä]ll|rimulvsf[aä]ll/.test(s) && !/mantel/.test(s)) return UTRUSTNING_BILDER.pals_varg;

    // 10. Masker, talismaner & silke
    if (/skuggmask|askf[aä]ltsmask|cederbarkstalisman|silketr[aå]d|blindv[aä]varsilke|ekbricka|bl[aå]tt\s*lin|silkeshandsk/.test(s)) {
      return UTRUSTNING_BILDER.mask_talisman;
    }

    // 11. Specifika närstridsvapen
    if (/klanyxa/.test(s)) return UTRUSTNING_BILDER.klanyxa;
    if (/b[aå]tyxa|smedsyxa|timmermansyxa/.test(s)) return UTRUSTNING_BILDER.batyxa;
    if (/(?:strids|bergs|gr[aä]ns|klipp|rot|is)?yxa|isyxor/.test(s)) return UTRUSTNING_BILDER.yxa;
    if (/hillebard|\bglav\b/.test(s)) return UTRUSTNING_BILDER.hillebard;
    if (/pr[aå]mhake|b[aå]kspjut|grottspjut|vulkanspjut|glaci[aä]rharpun|harpun|spjut/.test(s)) return UTRUSTNING_BILDER.spjut;
    if (/gl[oö]dhammare|malmhammare|m[aä]starhammare/.test(s)) return UTRUSTNING_BILDER.hammare;
    if (/klubba|morgonstj/.test(s)) return UTRUSTNING_BILDER.klubba;
    if (/resonansstav|st[aä]mstav|klangstav|silverkl[aä]pp|st[aä]mgaffel/.test(s)) return UTRUSTNING_BILDER.resonansstav;
    if (/resestav|munkstav|vandrarstav|\bstav\b|\bkäpp\b/.test(s)) return UTRUSTNING_BILDER.stav;
    if (/sk[aä]rg[aå]rdsdolk|st[aå]ldolk|stj[aä]rndolk|kopparstickare|\bdolk\b/.test(s)) return UTRUSTNING_BILDER.dolk;
    if (/b[aå]tkniv|jaktkniv|skeppskniv|bergskniv|sk[oö]rdekniv/.test(s)) return UTRUSTNING_BILDER.klinga_dolk;
    if (/basaltklinga|basaltst[aå]lsklinga|vulkanklinga|runklinga i basaltst[aå]l/.test(s)) return UTRUSTNING_BILDER.svard_vulkan;
    if (/khalj[aä]rnssv[aä]rd|isklinga/.test(s)) return UTRUSTNING_BILDER.svard_is;
    if (/himmelsj[aä]rnsklinga|v[aä]ktarklinga|skaldeklinga|klangst[aå]lssv[aä]rd|tandklinga/.test(s)) return UTRUSTNING_BILDER.svard_run;
    if (/[aä]ntringshuggare|tullgalej-huggare|skeppssabel|sj[oö]st[aå]lshuggare|sj[oö]manshuggare/.test(s)) return UTRUSTNING_BILDER.svard_brons;
    if (/sv[aä]rd|klinga|huggare|sabel/.test(s)) return UTRUSTNING_BILDER.svard_stal;

    // 12. Rustningar, harnesk & kappor
    if (/basaltpl[aå]t|klanbrynja|klockpansar|klockv[aä]ktarens pansar/.test(s)) return UTRUSTNING_BILDER.rustning_rod;
    if (/ringbrynja|brynjeskjorta|brynja|harnesk|kyrass|pansar|l[aä]derv[aä]st|smedsf[oö]rkl[aä]de/.test(s)) return UTRUSTNING_BILDER.rustning;
    if (/mantel|kappa|sj[oö]rock|nattv[aä]ktarrock|f[aå]rskinnsv[aä]st/.test(s)) return UTRUSTNING_BILDER.kappa;

    // 13. Lyktor, glasrör & signalbloss
    if (/stormlykta|frostlykta|gr[aä]nslykta|signalbloss|eldst[aå]l|tinder/.test(s)) return UTRUSTNING_BILDER.stormlykta;
    if (/b[aä]rnstenslykta|sp[aä]cklykta|glaslykta|oljelykta|talglampa|ekofj[aä]ril|lykta/.test(s)) return UTRUSTNING_BILDER.lykta;

    // 14. Malm, urkol, bergkristall, linser & skärvor
    if (/himmelsj[aä]rn|\burkol\b|klangkristall|bergkristall|stormlins|obsidiansk[aä]rva|saltkristall|fackelsten|glasbricka|gnistglas|kalkkrita|gjutform/.test(s)) {
      return UTRUSTNING_BILDER.malm_kristall;
    }

    // 15. Brygder, salvor, gift, drycker & medicinska örter
    if (/eldslilj[ae]salva|gl[oö]dbalsam|ljungtinktur/.test(s)) return UTRUSTNING_BILDER.flaska_rod;
    if (/b[aä]rnstensmj[oö]d|b[aä]rnstensflaska/.test(s)) return UTRUSTNING_BILDER.elixir;
    if (/minnes[oö]rtste|nattbrygd|k[aä]llflaska|saltamulett/.test(s)) return UTRUSTNING_BILDER.flaska_bla;
    if (/ambert[aå]ngste|verau-?k[aå]da/.test(s)) return UTRUSTNING_BILDER.brygd_bar;
    if (/vyrk|str[oö]mrocksgift|rotkrypargift|nattk[aå]da|gift\b/.test(s)) return UTRUSTNING_BILDER.tinktur;
    if (!/lins/.test(s) && /skugglavendel|minnes[oö]rt|eldslilja|obsidianlilja|skarnros|ambert[aå]ng|rotkrasse|basaltkrasse|malmlav|lysmossa|valvmossa/.test(s)) {
      return UTRUSTNING_BILDER.orter_flaskor;
    }

    // 16. Sigill, medaljonger, krona & gillesmärken
    if (/sigill|medaljong|j[aä]rnm[aä]rke|v[aä]gvisarm[aä]rke|j[aä]rnring|rimkrona/.test(s)) return UTRUSTNING_BILDER.sigill_mynt;

    // 17. Monstertroféer (horn, drakfjäll, huggtand/gadd/skal/fjäder)
    if (/gl[oö]dbockshorn|fj[aä]llrenshorn/.test(s)) return UTRUSTNING_BILDER.trofe_horn;
    if (/urdrakefj[aä]ll|b[oö]lje-ormsfj[aä]ll|flodv[aä]ltarfj[aä]ll/.test(s)) return UTRUSTNING_BILDER.trofe_drake;
    if (/huggtand|str[oö]mrocksgadd|rotkryparskal|gripsfj[aä]der|narvalstand/.test(s)) return UTRUSTNING_BILDER.trofe_gadd_fjader;

    // 18. Kärl, burkar, späck & salt
    if (/benburk|j[aä]rndosa|frimsp[aä]ck|s[aä]ltran|havssalt|urna|b[aä]gare|vaxp[aå]se/.test(s)) return UTRUSTNING_BILDER.urna;

    return '';
  }

  // ============================================================
  // DELAD BILDVISARE (LIGHTBOX) FÖR VAPEN, UTRUSTNING & KARAKTÄRER
  // Klick på valfri .gear-thumb eller .tusch-plate öppnar större bild
  // ============================================================
  function skapaLightboxDialog() {
    let dlg = document.getElementById('altrond-bild-lightbox');
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'altrond-bild-lightbox';
    dlg.className = 'book-dialog bild-lightbox';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'lightbox-titel');
    dlg.innerHTML = `
      <div class="dialog-header">
        <div>
          <div class="dialog-eyebrow" id="lightbox-kategori">Illustration</div>
          <h1 id="lightbox-titel">Föremål</h1>
        </div>
        <form method="dialog">
          <button type="submit" class="dialog-close-btn" aria-label="Stäng förstorad bild">✕</button>
        </form>
      </div>
      <div class="dialog-body bild-lightbox-body">
        <figure class="bild-lightbox-figure">
          <img id="lightbox-img" src="" alt="">
        </figure>
        <p class="bild-lightbox-info" id="lightbox-info"></p>
      </div>
    `;
    // Fallback backdrop-click för webbläsare utan closedby="any"
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    document.body.appendChild(dlg);
    return dlg;
  }

  function oppnaBildVy(src, titel = '', info = '', kategori = 'Illustration') {
    if (!src) return;
    const dlg = skapaLightboxDialog();
    const imgEl = dlg.querySelector('#lightbox-img');
    const titEl = dlg.querySelector('#lightbox-titel');
    const katEl = dlg.querySelector('#lightbox-kategori');
    const infEl = dlg.querySelector('#lightbox-info');
    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = titel || 'Illustration';
    }
    if (titEl) titEl.textContent = titel || 'Illustration';
    if (katEl) katEl.textContent = kategori || 'Illustration';
    if (infEl) {
      infEl.textContent = info || '';
      infEl.style.display = info ? 'block' : 'none';
    }
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function initLightboxKlick() {
    if (typeof document === 'undefined' || document._altrondLightboxInit) return;
    document._altrondLightboxInit = true;
    document.addEventListener('click', (e) => {
      const img = e.target && e.target.closest ? e.target.closest('img.gear-thumb, img.tusch-plate') : null;
      if (!img || !img.getAttribute('src')) return;
      // Förhindra att knappar/kort bakom bilden (t.ex. utrusta vapen eller välj kall) utlöses samtidigt
      e.preventDefault();
      e.stopPropagation();

      const arUtrustning = img.classList.contains('gear-thumb');
      let titel = img.dataset.bildTitel || img.getAttribute('alt') || '';
      let info = img.dataset.bildInfo || '';
      let kategori = img.dataset.bildKategori || (arUtrustning ? 'Vapen & Utrustning' : 'Karaktär & Varelse');

      if (!titel) {
        const fig = img.closest('figure');
        if (fig) {
          const cap = fig.querySelector('figcaption');
          if (cap) titel = cap.textContent.trim();
        }
      }
      if (!titel) {
        const row = img.closest('.equip-item-btn, .equip-armor-row, .inventory-row, .ow-inv-row, .ow-list-card, .bk-loot-row, .folk-card');
        if (row) {
          const h = row.querySelector('h4, h3, strong, .equip-name, .ow-inv-name, .inventory-item');
          if (h) titel = h.textContent.replace(/^[✦○]\s*/, '').trim();
          if (!info) info = row.getAttribute('data-tip') || row.getAttribute('title') || (row.querySelector('p')?.textContent.trim() || '');
        }
      }
      oppnaBildVy(img.src, titel, info, kategori);
    }, true);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLightboxKlick);
    } else {
      initLightboxKlick();
    }
  }

  return {
    FIENDE_BILDER,
    PORTRATT_BILDER,
    UTRUSTNING_BILDER,
    REGION_KARTOR,
    STAD_KARTOR,
    hamtaFiendeBild,
    hamtaKallPortratt,
    hamtaKaraktarPortratt,
    hamtaForemalsBild,
    hamtaRegionForPlats,
    hamtaBokStadKarta,
    hamtaBokNpcPortratt,
    oppnaBildVy
  };
})();
