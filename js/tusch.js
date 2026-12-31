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
    isvandrare:  'assets/bilder/portratt_isvandrare.jpg'
  };

  const KALL_PORTRATT_MAP = {
    // Bok I
    kartritare:   PORTRATT_BILDER.kartritare,
    nattvaktare:  PORTRATT_BILDER.nattvaktare,
    kajvavare:    PORTRATT_BILDER.vavare,
    // Bok II
    djupgangare:  PORTRATT_BILDER.djupgangare,
    klanglasare:  PORTRATT_BILDER.djupgangare,
    jarnsmed:     PORTRATT_BILDER.smed,
    // Bok III
    fjordlots:    PORTRATT_BILDER.halgir,
    saltvagare:   PORTRATT_BILDER.kartritare,
    saltoffrare:  PORTRATT_BILDER.dykare,
    // Bok IV
    kronvavare:   PORTRATT_BILDER.vavare,
    rotlyssnare:  PORTRATT_BILDER.rotlyssnare,
    sparvandrare: PORTRATT_BILDER.skogsjagare,
    // Bok V
    smaltbarare:  PORTRATT_BILDER.smed,
    runlasare:    PORTRATT_BILDER.runlasare,
    askspejare:   PORTRATT_BILDER.nattvaktare,
    // Bok VI
    stjarnskada:  PORTRATT_BILDER.isvandrare,
    klockringare: PORTRATT_BILDER.klockmunk,
    isvandrare:   PORTRATT_BILDER.isvandrare,
    // Fria stigar — 10 bakgrunder
    kustfiskare:  PORTRATT_BILDER.halgir,
    ortvandrare:  PORTRATT_BILDER.rotlyssnare,
    skogsjagare:  PORTRATT_BILDER.skogsjagare,
    smidesgesall: PORTRATT_BILDER.smed,
    handelsskrivare: PORTRATT_BILDER.kartritare,
    skald:        PORTRATT_BILDER.kartritare,
    fjordkapare:  PORTRATT_BILDER.dykare,
    gruvletare:   PORTRATT_BILDER.djupgangare,
    gransvakt:    PORTRATT_BILDER.nattvaktare,
    isforare:     PORTRATT_BILDER.isvandrare
  };

  const NPC_PORTRATT_MAP = {
    halgir: PORTRATT_BILDER.halgir,
    svala:  PORTRATT_BILDER.rotlyssnare,
    orva:   PORTRATT_BILDER.smed,
    bram:   PORTRATT_BILDER.kartritare,
    tove:   PORTRATT_BILDER.vavare,
    keld:   PORTRATT_BILDER.runlasare,
    yrsa:   PORTRATT_BILDER.dykare,
    rurik:  PORTRATT_BILDER.isvandrare
  };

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

  function hamtaKallPortratt(kallId) {
    if (KALL_PORTRATT_MAP[kallId]) return KALL_PORTRATT_MAP[kallId];
    return PORTRATT_BILDER.kartritare;
  }

  function hamtaKaraktarPortratt(idEllerNamn, titel = '') {
    const id = String(idEllerNamn || '').toLowerCase();
    if (NPC_PORTRATT_MAP[id]) return NPC_PORTRATT_MAP[id];
    const s = `${id} ${titel}`.toLowerCase();
    if (/lots|skeppare|sj[oö]man|n[aä]tbindare|fiskare|pr[aå]m/.test(s)) return PORTRATT_BILDER.halgir;
    if (/dykare|kapare|sj[oö]vakt/.test(s)) return PORTRATT_BILDER.dykare;
    if (/smed|malm|kvarn|tunn|sm[aä]lt/.test(s)) return PORTRATT_BILDER.smed;
    if (/gruv|schakt|djup|klang/.test(s)) return PORTRATT_BILDER.djupgangare;
    if (/apotek|[oö]rt|lack|rot/.test(s)) return PORTRATT_BILDER.rotlyssnare;
    if (/j[aä]gare|sp[aå]r|p[aä]ls/.test(s)) return PORTRATT_BILDER.skogsjagare;
    if (/is|rim|polar|glaci[aä]r/.test(s)) return PORTRATT_BILDER.isvandrare;
    if (/klock|munk|pilgrim/.test(s)) return PORTRATT_BILDER.klockmunk;
    if (/run|sten|h[oö]gland|guide/.test(s)) return PORTRATT_BILDER.runlasare;
    if (/v[aä]v|korg|bagare|karavan/.test(s)) return PORTRATT_BILDER.vavare;
    if (/vakt|spejare/.test(s)) return PORTRATT_BILDER.nattvaktare;
    return PORTRATT_BILDER.kartritare;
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

  return {
    FIENDE_BILDER,
    PORTRATT_BILDER,
    REGION_KARTOR,
    hamtaFiendeBild,
    hamtaKallPortratt,
    hamtaKaraktarPortratt,
    hamtaRegionForPlats
  };
})();
