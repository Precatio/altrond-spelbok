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
    // Nyckel-NPC:er i Bok I–VI
    oros:           'assets/bilder/npc_oros.jpg',
    skymning:       'assets/bilder/npc_skymning.jpg',
    sundvar:        'assets/bilder/npc_sundvar.jpg',
    varghaul:       'assets/bilder/npc_varghaul.jpg',
    gorm:           'assets/bilder/npc_gorm.jpg',
    smidsfurstinna: 'assets/bilder/npc_smidsfurstinna.jpg'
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

  // Upptäcker nyckel-NPC:er i brödtexten i Bok I–VI (visas som litet 80-tals marginalporträtt när paragrafen saknar stor landskapsbild!)
  const BOK_NPC_REGLER = [
    { re: /\boros\b/i, bild: PORTRATT_BILDER.oros, namn: 'Mästare Oros', titel: 'Umbriatornets överarkivarie' },
    { re: /skymningsväversk|veloruns\s+väversk|templets\s+väversk/i, bild: PORTRATT_BILDER.skymning, namn: 'Skymningsväverskan', titel: 'Veloruns tempel' },
    { re: /överkonsul|sartovvarin/i, bild: PORTRATT_BILDER.sundvar, namn: 'Överkonsul Sundvar', titel: 'Fyrbåksöns herre' },
    { re: /\bvarghaul\b/i, bild: PORTRATT_BILDER.varghaul, namn: 'Varghaul den Trotslöse', titel: 'Sydfjordens kaparhövding' },
    { re: /\bgorm\b|stenvisman|tromkyn/i, bild: PORTRATT_BILDER.gorm, namn: 'Stenvisman Gorm Tromkyn', titel: 'Altargs runläsare' },
    { re: /smidsfurstinn|glódkím|glodkim/i, bild: PORTRATT_BILDER.smidsfurstinna, namn: 'Smidsfurstinnan', titel: 'Glodvars basalttron' },
    { re: /\bragna\b|järnkäk/i, bild: PORTRATT_BILDER.dykare, namn: 'Ragna Järnkäk', titel: 'Kaparkapten' },
    { re: /grudvar|jarnkhal|klanmästare/i, bild: PORTRATT_BILDER.smed, namn: 'Klanmästare i Malgurd', titel: 'Trimfjälls sju klaner' },
    { re: /klockmästare|klockorden|vosstemplet/i, bild: PORTRATT_BILDER.klockmunk, namn: 'Klockordens väktare', titel: 'Eryndrals Vosstempel' },
    { re: /rimrådet|isul-äldste/i, bild: PORTRATT_BILDER.isvandrare, namn: 'Rimrådets äldste', titel: 'Frim-hall i Isvaldrim' },
    { re: /grensting|rotlyssnar|rieldhavrs\s+äldste/i, bild: PORTRATT_BILDER.rotlyssnare, namn: 'Grenstingets rådgivare', titel: 'Veyrdhals kronbyar' }
  ];

  function hamtaBokNpcPortratt(para) {
    if (!para || para.bild) return null; // Skippas när sidan redan har en egen stor illustration!
    const text = `${para.titel || ''}\n${para.text || ''}`;
    for (const r of BOK_NPC_REGLER) {
      if (r.re.test(text)) {
        return { bild: r.bild, namn: r.namn, titel: r.titel };
      }
    }
    return null;
  }

  // Handmålade akvarell- & tuschbilder för vapen, rustningar och utrustning (ur Ereb-samlingen)
  const UTRUSTNING_BILDER = {
    svard_brons: 'assets/bilder/utrustning_svard_brons.jpg',
    svard_stal:  'assets/bilder/utrustning_svard_stal.jpg',
    svard_run:   'assets/bilder/utrustning_svard_run.jpg',
    svard_is:    'assets/bilder/utrustning_svard_is.jpg',
    yxa:         'assets/bilder/utrustning_yxa.jpg',
    klubba:      'assets/bilder/utrustning_klubba.jpg',
    rustning:    'assets/bilder/utrustning_rustning.jpg',
    kappa:       'assets/bilder/utrustning_kappa.jpg',
    lykta:       'assets/bilder/utrustning_lykta.jpg',
    flaska:      'assets/bilder/utrustning_flaska.jpg',
    tinktur:     'assets/bilder/utrustning_tinktur.jpg',
    relik:       'assets/bilder/utrustning_relik.jpg'
  };

  function hamtaForemalsBild(namnEllerId, kategori = '') {
    const s = `${namnEllerId || ''} ${kategori || ''}`.toLowerCase();
    if (/yxa|stridsyxa|bergsyxa|skogs|f[aä]ll/.test(s)) return UTRUSTNING_BILDER.yxa;
    if (/klubba|hammare|spett|stav|spira|morgonstj/.test(s)) return UTRUSTNING_BILDER.klubba;
    if (/is|rim|frost|glaci[aä]r|polar|isdubb|harpun/.test(s) && /sv[aä]rd|klinga|spjut|dolk|kniv|vapen/.test(s)) return UTRUSTNING_BILDER.svard_is;
    if (/run|altarg|himmelsj[aä]rn|basalt|vulkan|gl[oö]d|silver/.test(s) && /sv[aä]rd|klinga|spjut|dolk|huggare|vapen/.test(s)) return UTRUSTNING_BILDER.svard_run;
    if (/brons|koppar|m[aä]ssing|b[aå]tkniv|dolk|kniv/.test(s) && !/lykta|kompass|bricka|nyckel/.test(s)) return UTRUSTNING_BILDER.svard_brons;
    if (/sv[aä]rd|klinga|huggare|sabel|spjut|glav|b[aå]ge|vapen/.test(s)) return UTRUSTNING_BILDER.svard_stal;
    if (/brynja|harnesk|pansar|sk[oö]ld|hj[aä]lm|nitad|rustning/.test(s)) return UTRUSTNING_BILDER.rustning;
    if (/kappa|mantel|rock|p[aä]ls|v[aä]st|vadmal|st[oö]vl|t[aä]lt|filt/.test(s)) return UTRUSTNING_BILDER.kappa;
    if (/lykta|fackla|ljus|lampa|eldst[aå]l/.test(s)) return UTRUSTNING_BILDER.lykta;
    if (/vyrk|gift|tinktur|elixir|dropp|brygd|olja|bl[aä]ck/.test(s)) return UTRUSTNING_BILDER.tinktur;
    if (/k[aå]da|salva|te\b|[oö]rt|lavendel|mossa|rot\b|svamp|flaska|bok|dagbok|karta|brev|rulle|f[aä]ltbok|proviant|mat|fisk|k[oö]tt|br[oö]d/.test(s)) return UTRUSTNING_BILDER.flaska;
    return UTRUSTNING_BILDER.relik;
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
    hamtaBokNpcPortratt
  };
})();
