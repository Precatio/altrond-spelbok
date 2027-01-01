/**
 * fria_stigar.js
 * Öppenvärldsmotor för ALTROND · Fria stigar
 * Fria resor över 14 riken, fiske, jakt, skörd, handel, hantverk, bostäder, uppdrag och strid.
 */

const FriaStigar = (() => {
  const SAVE_KEY = 'altrond_fria_stigar_v1';
  const DATA_URL = 'data/fria_stigar_varld.json?v=42';
  const KRONIKOR_URL = 'data/fria_stigar_kronikor.json?v=42';

  const MAJOR_STADER = new Set(['umbryt', 'nedrynn', 'bragenor', 'taravoss', 'sundvar', 'skarntal', 'veyrdhal', 'askravel', 'eryndral', 'isvaldrim', 'altrum']);

  const STANDARD_IKON = {
    umbryt: 'hamn', taravoss: 'hamn', sundvar: 'hamn',
    nedrynn: 'stad', bragenor: 'stad', eryndral: 'stad',
    skarntal: 'gruva', cavrallon: 'gruva',
    veyrdhal: 'skog', dalviren: 'trask',
    askravel: 'vulkan', altarg: 'ruin',
    isvaldrim: 'is', altrum: 'ruin',
    orunvels_spegel: 'mytisk', veloruns_avgrund: 'mytisk',
    vedrasils_hjarta: 'mytisk', brakkos_tron: 'mytisk',
    isuldrals_spegelhall: 'mytisk', skuggskarens_fyr: 'mytisk'
  };

  const KART_IKONER = {
    stad: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V9l4-2 4 2 4-2 4 2v12"/><path d="M4 9V5h3v2h4V5h2v2h4V5h3v4"/><path d="M10 21v-5h4v5"/></svg>',
    hamn: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><path d="M12 7.5V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 10h8"/></svg>',
    borg: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V8h3v3h3V6h2v5h3V8h3v13"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/></svg>',
    trask: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M4 20c2-1.2 4-1.2 6 0s4 1.2 6 0 3.5-1 5 0"/><path d="M8 13V6"/><path d="M12 14V4"/><path d="M16 13V7"/></svg>',
    ruin: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V8"/><path d="M18 20v-9"/><path d="M5 8h9"/><path d="M11 20v-7"/></svg>',
    skog: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l-5.5 8h3L5 17h14l-4.5-6h3L12 3z"/><path d="M12 17v4"/></svg>',
    gruva: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20L9 7l4 6 3-4 6 11H2z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/></svg>',
    vulkan: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20l6-11h6l6 11H3z"/><path d="M10 9c0-2 1.5-2.5 2-4 .5 1.5 2 2 2 4"/></svg>',
    is: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M4.5 7l15 10"/><path d="M19.5 7l-15 10"/></svg>',
    by: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12l9-7 9 7"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 20v-5h4v5"/></svg>',
    mytisk: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/><circle cx="12" cy="11" r="2.2"/></svg>'
  };

  let kartLabelMode = 'smart'; // 'smart' | 'all' | 'none'
  let kartLageOw = 'varld'; // 'varld' | 'region' | 'stad'
  let dlgKartZoom = 1;

  const DYGN = ['Morgon', 'Dag', 'Skymning', 'Natt'];
  const MANADER = ['Första höstmånaden', 'Andra höstmånaden', 'Vintermånaden', 'Vårmånaden', 'Sommarmånaden'];
  const VADER_NAMN = {
    klart: 'Klart väder',
    dimma: 'Tät dimma',
    regn: 'Höstregn',
    storm: 'Hård storm',
    snoyra: 'Snöyra',
    askregn: 'Lätt askregn'
  };
  const FARDIGHET_NAMN = {
    fiske: 'Fiske & sjöfart',
    jakt: 'Jakt & spårning',
    orter: 'Örtkunskap & skörd',
    hantverk: 'Hantverk & läger',
    handel: 'Handel & vältalighet',
    strid: 'Närstrid',
    vildmark: 'Vildmark & uthållighet'
  };
  const NAMN_FORSLAG = ['Tova', 'Eirik', 'Svala', 'Bram', 'Kira', 'Halvor', 'Nira', 'Rulor'];
  const EPITET_FORSLAG = ['från sjätte piren', 'den tystlåtna', 'Vägfararen', 'Kustvandraren', 'Skogslöparen', 'av norra vinden'];
  const UTSEENDE_FORSLAG = [
    'Väderbiten oljerock, skårad fiskekniv och ett lugnt leende',
    'Ärr över vänstra ögonbrynet, grå vadmalskappa och skarpa ögon',
    'Sotiga knogar, grov ylletröja och flätat mörkt hår',
    'Högrest i sälskinnsmantel med en liten silverring vid tinningen'
  ];
  const MAL_FORSLAG = [
    'Köpa egen segelsnipa och stuga vid havet',
    'Fälla ett av de fyra legendariska vidundren i norr',
    'Kartlägga alla fjorton riken och upptäcka tolv landmärken',
    'Samla en förmögenhet på 300 silver genom fri handel'
  ];

  // Kulturellt kanoniska namn, linjemarkörer & epitet ur Altronds språkkodeks (Bilaga B)
  // Varje rike följer sitt eget tungomål (Frimvel, Raumish, Skarric, Vedral, Askric, Norghim)
  const KULTUR_NAMN = {
    umbryt: {
      sprak: 'Frimvel / kust-Altrimal',
      man: ['Oros', 'Brode', 'Keld', 'Sorin', 'Valen', 'Toren', 'Malv', 'Sune', 'Vemur', 'Darel', 'Bram', 'Alrik'],
      kvinna: ['Eydis', 'Elora', 'Bera', 'Svala', 'Maren', 'Unna', 'Vira', 'Tova', 'Velma', 'Sira', 'Nira', 'Lyra'],
      linjeMan: ['från Sjätte piren', 'av Umbryts gränder', 'av Svarta stranden', 'av Stjärnarkivet'],
      linjeKvinna: ['från Sjätte piren', 'av Umbryts gränder', 'av Svarta stranden', 'av Stjärnarkivet']
    },
    nedrynn: {
      sprak: 'Raumish (flodmål)',
      man: ['Kalarin', 'Jorik', 'Tavrin', 'Sovran', 'Varen', 'Rolan', 'Lorin', 'Damir', 'Bolk', 'Naren', 'Alden', 'Corin'],
      kvinna: ['Miren', 'Sovra', 'Tavrina', 'Valira', 'Narella', 'Lirna', 'Elira', 'Osva', 'Kalaris', 'Veyra', 'Sariel', 'Dalia'],
      linjeMan: ['av Vatrynn', 'från Slussvars dammar', 'vid Korgbroarna', 'av Kvarngillet'],
      linjeKvinna: ['av Vatrynn', 'från Slussvars dammar', 'vid Korgbroarna', 'av Kvarngillet']
    },
    taravoss: {
      sprak: 'Raumish (fjordhuslinje)',
      man: ['Tiran', 'Vemor', 'Taravel', 'Bram', 'Rorik', 'Sartov', 'Raumir', 'Haldor', 'Corvel', 'Marik', 'Navir', 'Daval'],
      kvinna: ['Tarekha', 'Tiren', 'Sovrela', 'Mirva', 'Karela', 'Vemora', 'Havnia', 'Tarina', 'Orva', 'Salina', 'Ragna', 'Lirva'],
      linjeMan: ['av Tirven-os', 'av Trossavel-os', 'av Havnimir-os', 'av Raumdaval-os', 'av Vatmar-os'],
      linjeKvinna: ['av Tirven-avel', 'av Trossavel-avel', 'av Havnimir-avel', 'av Raumdaval-avel', 'av Vatmar-avel']
    },
    skarntal: {
      sprak: 'Skarric (klanlinje)',
      man: ['Gundir', 'Gondryn', 'Khorik', 'Maldir', 'Skard', 'Grudrik', 'Jarnir', 'Drogir', 'Kalskir', 'Torgun', 'Brakdir', 'Vornir'],
      kvinna: ['Ragna', 'Skarna', 'Grudra', 'Kalska', 'Jarna', 'Malda', 'Vorna', 'Torga', 'Druna', 'Khora', 'Brynka', 'Harda'],
      linjeMan: ['Kalskarir', 'Malhallir', 'Grudvarnilë', 'Jarnkhalnilë', 'av Klan Kalskar', 'av Malgurds djup'],
      linjeKvinna: ['Kalskarir', 'Malhallir', 'Grudvarnilë', 'Jarnkhalnilë', 'av Klan Grudvar', 'av Trimfjäll']
    },
    veyrdhal: {
      sprak: 'Vedral (matrilinje)',
      man: ['Tielvren', 'Roldan', 'Grenmel', 'Alvren', 'Lirien', 'Vaelor', 'Sielvar', 'Coriel', 'Mielan', 'Vedran', 'Faelin', 'Daelen'],
      kvinna: ['Lervennia', 'Tamdryl', 'Vyrna', 'Syrka', 'Nora', 'Rielda', 'Sielva', 'Liriel', 'Mielia', 'Alvenna', 'Elaria', 'Veyra'],
      linjeMan: ['Rieldasas', 'Rotvelyn', 'Sielvatyn', 'Lirielas', 'Vyrnasas', 'Dalviratyn'],
      linjeKvinna: ['Rieldasas', 'Rotvelyn', 'Sielvatyn', 'Lirielas', 'Vyrnasas', 'Dalviratyn']
    },
    askravel: {
      sprak: 'Askric (ugnslinje)',
      man: ['Vaskvim', 'Askron', 'Brakvim', 'Glodrik', 'Zhark', 'Koldrik', 'Ravik', 'Brandur', 'Sotvik', 'Krimvar', 'Drok', 'Tarnvik'],
      kvinna: ['Ravalkima', 'Brandkima', 'Vaskima', 'Glodkima', 'Askira', 'Zharkima', 'Krimra', 'Sotkima', 'Tarnka', 'Braka', 'Rava', 'Kolda'],
      linjeMan: ['Brandgyrvim', 'Glodkímvim', 'Vaskgyrvim', 'Askravim', 'av Glodvars ugnar'],
      linjeKvinna: ['Brandgyrkim', 'Glodkímkim', 'Vaskgyrkim', 'Askrakim', 'av Glodvars ugnar']
    },
    bragenor: {
      sprak: 'Norghim / mellanlandsmål',
      man: ['Bragi', 'Gorm', 'Varnok', 'Horgar', 'Gonvard', 'Orvik', 'Skaldar', 'Halvar', 'Kormak', 'Tolvir', 'Dunkar', 'Runtar'],
      kvinna: ['Sivra', 'Tora', 'Harkavna', 'Syra', 'Orva', 'Runna', 'Gerd', 'Alva', 'Varda', 'Kvedra', 'Bragna', 'Sovra'],
      linjeMan: ['Korhargovar', 'Skaldar', 'av Bragi-häll', 'av Sju vägar'],
      linjeKvinna: ['Narjarovand', 'Skaldar', 'av Bragi-häll', 'av Sju vägar']
    },
    isvaldrim: {
      sprak: 'Frimvel (polarlinje)',
      man: ['Frimvel', 'Rulor', 'Isul', 'Nevkor', 'Rimvar', 'Koldur', 'Valkor', 'Svaldr', 'Frimor', 'Norkar', 'Rulvar', 'Halor'],
      kvinna: ['Torva', 'Yrsa', 'Isulva', 'Frima', 'Rula', 'Svala', 'Rimva', 'Neva', 'Valka', 'Iselin', 'Kolda', 'Nora'],
      linjeMan: ['Isuldrimras', 'av Rul-ätten', 'av Nev-ätten', 'av Frim-hall', 'av Nordanudden'],
      linjeKvinna: ['Isuldrimras', 'av Rul-ätten', 'av Nev-ätten', 'av Frim-hall', 'av Nordanudden']
    }
  };

  const SLUMP_EPITET_ALLMAN = [
    { m: 'den tystlåtne', k: 'den tystlåtna' },
    { m: 'Vägfararen', k: 'Vägfararen' },
    { m: 'med silverblicken', k: 'med silverblicken' },
    { m: 'den rastlöse', k: 'den rastlösa' },
    { m: 'av dimmiga stigar', k: 'av dimmiga stigar' },
    { m: 'den skarpögde', k: 'den skarpögda' },
    { m: 'Svartkappan', k: 'Svartkappan' },
    { m: 'den oförvägne', k: 'den oförvägna' },
    { m: 'den tålmodige', k: 'den tålmodiga' },
    { m: 'Stiglös', k: 'Stiglös' },
    { m: 'av gråa gryningar', k: 'av gråa gryningar' },
    { m: 'Vindfångaren', k: 'Vindfångaren' },
    { m: 'den fåordige', k: 'den fåordiga' },
    { m: 'Gränslöparen', k: 'Gränslöparen' },
    { m: 'Skymningsfot', k: 'Skymningsfot' }
  ];

  const SLUMP_UTS_BLICK_GEMENSAM = [
    'Väderbitet ansikte och lugna, grå ögon',
    'Smal och senig med skarp, vaksam blick',
    'Ett blekt ärr över vänstra ögonbrynet och stadiga händer',
    'Gråsprängt hår, kalkdammiga knogar och stadig blick',
    'Ung men härdad med vindpinade kinder och raka axlar',
    'Fräkniga kinder, rufsigt rödbrunt hår och snabbt leende',
    'Blek hy, skarpa kindben och stillsamt granskande blick',
    'Vindrufsigt ljust hår, spruckna läppar och envis haka',
    'Mörka ringar under ögonen, spänstig gång och svalt uttryck',
    'Jordnära hållning med värme i blicken och ärrade fingrar',
    'Högrest hållning, silverstrimmor vid tinningarna och lugn stämma',
    'Skarp profil, saltblekt hår och vaksamma rörelser'
  ];

  const SLUMP_UTS_BLICK_MAN = [
    'Kortklippt skägg, sotstänk vid tinningen och stadiga händer',
    'Bredaxlad med saltstänkt skägg och vaksamma, kisande ögon',
    'Lång och knotig med mörka ögon under buskiga bryn',
    'Strävt stubb, bred käke och lugnt, väderbitet anlete'
  ];

  const SLUMP_UTS_BLICK_KVINNA = [
    'Solbränd hud, djupa skrattfåror och mörkt flätat hår',
    'Tjocka flätor samlade i nacken och ögon som sällan blinkar',
    'Vindpinade kinder, mörkt hår uppsatt med bennål och skarp blick',
    'Spänstig hållning, flätat askblont hår och stilla beslutsamhet'
  ];

  const SLUMP_UTS_KLADSEL = [
    'i tjärad oljerock och lappad vadmal',
    'klädd i grov sälskinnsmantel och stickad ullhalsduk',
    'i sotfläckat läderförkläde och mörk ylletröja',
    'i mossgrön regnkappa med hårt lindade benlindor',
    'i skiffergrå resedräkt och höga järnskodda stövlar',
    'i pälsbrämad fjällrock med brett kopparspänne',
    'i sliten blågrå sjömanströja och oljad läderväst',
    'i rostbrun ulltunika med kraftigt verktygsbälte',
    'i askfärgad vandrarkappa med djup huva',
    'i vaxad regnrock över nött ringvävd krage',
    'i mörk yllerock med mässingsknappar och läderhandskar',
    'i lapptäckt pälskofta och breda remmar över bröstet',
    'i enkel oblekt linneskjorta under tjock skinnväst',
    'i lång barkfärgad skogsmantel som doftar kåda',
    'i tjock mörkblå hamnrock med nötta ärmslut',
    'i sliten grå vadmalskappa med utsirat benspänne'
  ];

  const SLUMP_UTS_KANNETECKEN = [
    'med en skårad fiskekniv vid bältet',
    'och en liten silverring vid tinningen',
    'med svag doft av tjära, rök och vild timjan',
    'med en nött kompass i mässing i bröstfickan',
    'och en flätad läderrem hårt lindad kring handleden',
    'med en liten rå bergkristall i snöre om halsen',
    'med ständigt bläck- och kådfläckade fingrar',
    'och en sliten vandringsstav i mörk ask',
    'med tre skramlande benamuletter vid packningen',
    'och en liten ihoprullad skissbok instucken i bältet',
    'med ett trasigt kopparspänne lagat med ståltråd',
    'och en kort hornpipa som alltid vilar i fickan',
    'med en smal väska full av torkade rötter och snören',
    'och en vaxförseglad lädertub slängd över ryggen',
    'med ett gammalt mynt från Umbryt fastknutet vid kragen',
    'och en liten glödande lykta dinglande från ränseln'
  ];

  const SLUMP_MAL = [
    'Köpa egen segelsnipa och stuga vid havet',
    'Fälla ett av de fyra legendariska vidundren i norr',
    'Kartlägga alla fjorton riken och upptäcka tolv landmärken',
    'Samla en förmögenhet på 300 silver genom fri handel',
    'Sätta fot på alla sex mytomspunna platser i Altrond',
    'Bygga ett eget hem i Bragenor och leva på handel och visor',
    'Bli den främsta isjägaren på Nordanhavets packis',
    'Samla sällsynta örter från Myrkveden och brygga egna kurer',
    'Fiska silvergädda och fjordtorsk i varje hamnstad längs kusten',
    'Tjäna ihop till finaste basaltstål i Glodvars glödterrasser',
    'Vandra ensam från Umbryts pirar ända upp till Isvaldrims glaciärer',
    'Skaffa trogna följeslagare och lösa varje sidokrönika på vägen',
    'Överleva en hel vinter i norr utan att någonsin svälta',
    'Finna Veloruns Dränkta Katedral och återvända levande',
    'Göra sig ett aktat namn vid värdshusen från Taravoss till Eryndral',
    'Smida eller köpa mästarvapen och pröva dem mot vildmarkens fasor',
    'Driva en lönsam handelsrutt mellan Skarntals gruvor och kuststäderna',
    'Höra Storklockan Klár-häll ringa över Eryndrals molnhav',
    'Stå vid Vedrasils Hjärterot djupt inne i Veyrdhals urskog',
    'Leva ett fritt, skuldfritt liv med packåsna, tält och öppen horisont',
    'Betala av gamla skulder och köpa en egen bostad i sin hemstad',
    'Samla pälsar och horntroféer från höglandets farligaste jaktmarker',
    'Rida eller segla runt hela kontinenten under ett enda år',
    'Se Orunvels Spegelsjö under norrskenet och minnas allt på kartan'
  ];

  const SLUMP_ARKETYPER = {
    fri: {
      namn: 'Helt fri slump',
      bgs: null,
      ursprung: null,
      fokusSkills: null,
      preferHighDanger: false
    },
    sjo: {
      namn: 'Sjö & kust',
      bgs: ['fiskare', 'skarsjoman', 'pramhandlare', 'fri_vandrare'],
      ursprung: ['umbryt', 'taravoss', 'nedrynn'],
      fokusSkills: ['fiske', 'handel', 'vildmark'],
      preferHighDanger: false
    },
    vildmark: {
      namn: 'Vildmark & jakt',
      bgs: ['ortvandrare', 'kronvavare', 'isjagare', 'skarsjoman'],
      ursprung: ['veyrdhal', 'isvaldrim', 'bragenor'],
      fokusSkills: ['jakt', 'orter', 'vildmark'],
      preferHighDanger: false
    },
    handel: {
      namn: 'Hantverk & handel',
      bgs: ['smedsgesall', 'pramhandlare', 'skald', 'fri_vandrare'],
      ursprung: ['bragenor', 'nedrynn', 'skarntal', 'umbryt'],
      fokusSkills: ['handel', 'hantverk', 'orter'],
      preferHighDanger: false
    },
    hardad: {
      namn: 'Härdad äventyrare',
      bgs: ['klyftspejare', 'isjagare', 'smedsgesall', 'skarsjoman'],
      ursprung: ['askravel', 'isvaldrim', 'skarntal', 'veyrdhal'],
      fokusSkills: ['strid', 'vildmark', 'jakt'],
      preferHighDanger: true
    }
  };

  const DRAG_KONFLIKTER = {
    vaderbiten: 'klen_fysik',
    skarp_handel: 'otalig_affarer',
    talamodig_fiskare: 'landkrabba',
    ortkannare: 'hetsig',
    krigsvan: 'fredlig',
    stiglosa: 'frusen'
  };

  let valdSlumpArketyp = 'fri';
  let valtKon = 'kvinna';

  const URSPRUNG = [
    { id: 'umbryt', namn: 'Umbryt', bonusText: '+1 Örtkunskap, +1 Handel', bonus: { orter: 1, handel: 1 }, kp: 0 },
    { id: 'nedrynn', namn: 'Nedrynn', bonusText: '+1 Fiske, +1 Hantverk', bonus: { fiske: 1, hantverk: 1 }, kp: 0 },
    { id: 'taravoss', namn: 'Taravoss', bonusText: '+1 Fiske, +1 Handel', bonus: { fiske: 1, handel: 1 }, kp: 0 },
    { id: 'skarntal', namn: 'Skarntal', bonusText: '+1 Hantverk, +2 max KP', bonus: { hantverk: 1 }, kp: 2 },
    { id: 'veyrdhal', namn: 'Veyrdhal', bonusText: '+1 Örtkunskap, +1 Jakt', bonus: { orter: 1, jakt: 1 }, kp: 0 },
    { id: 'askravel', namn: 'Askravel', bonusText: '+1 Närstrid, +1 Hantverk', bonus: { strid: 1, hantverk: 1 }, kp: 0 },
    { id: 'bragenor', namn: 'Bragenor', bonusText: '+1 Handel, +1 Vildmark', bonus: { handel: 1, vildmark: 1 }, kp: 0 },
    { id: 'isvaldrim', namn: 'Isvaldrim', bonusText: '+1 Jakt, +1 Vildmark, +1 KP', bonus: { jakt: 1, vildmark: 1 }, kp: 1 }
  ];

  const POS_DRAG = [
    { id: 'vaderbiten', namn: 'Väderbiten', effekt: '+3 max KP', kp: 3, bonus: {} },
    { id: 'skarp_handel', namn: 'Skarp köpslåare', effekt: '+2 Handel & vältalighet', kp: 0, bonus: { handel: 2 } },
    { id: 'talamodig_fiskare', namn: 'Tålmodig fiskare', effekt: '+2 Fiske & sjöfart', kp: 0, bonus: { fiske: 2 } },
    { id: 'ortkannare', namn: 'Född örtkännare', effekt: '+2 Örtkunskap & skörd', kp: 0, bonus: { orter: 2 } },
    { id: 'krigsvan', namn: 'Krigsvan', effekt: '+2 Närstrid', kp: 0, bonus: { strid: 2 } },
    { id: 'stiglosa', namn: 'Stiglös spårare', effekt: '+1 Jakt, +1 Vildmark', kp: 0, bonus: { jakt: 1, vildmark: 1 } }
  ];

  const NEG_DRAG = [
    { id: 'klen_fysik', namn: 'Gammal skada', effekt: '−3 max KP', kp: -3, bonus: {} },
    { id: 'otalig_affarer', namn: 'Otålig i affärer', effekt: '−1 Handel & vältalighet', kp: 0, bonus: { handel: -1 } },
    { id: 'landkrabba', namn: 'Ovan vid sjön', effekt: '−1 Fiske & sjöfart', kp: 0, bonus: { fiske: -1 } },
    { id: 'hetsig', namn: 'Hetsigt humör', effekt: '−1 Örtkunskap, −1 Jakt', kp: 0, bonus: { orter: -1, jakt: -1 } },
    { id: 'fredlig', namn: 'Ovan vid blankt stål', effekt: '−1 Närstrid', kp: 0, bonus: { strid: -1 } },
    { id: 'frusen', namn: 'Frusen själ', effekt: '−1 Vildmark (tappar mättnad fortare)', kp: 0, bonus: { vildmark: -1 } }
  ];

  const FRI_POANG_MAX = 4;

  let varld = null;
  let kronikaData = { kronikemarken: [], karaktarer: [], kronikor: [] };
  let markeMap = {};
  let karaktarMap = {};
  let kronikaMap = {};
  let state = null;
  let valdBgId = null;
  let valtUrsprungId = 'umbryt';
  let friaPoang = { fiske: 0, jakt: 0, orter: 0, hantverk: 0, handel: 0, strid: 0, vildmark: 0 };
  let valtPosDrag = null;
  let valtNegDrag = null;
  let aktivTab = 'utforska';
  let aktivStadSubtab = 'kvarter';
  let aktivKvarterMap = {};
  let aktivFaltbokTab = 'kronikor';
  let kartZoom = 1;
  let toastTimer = null;

  // ============================================================
  // HJÄLPFUNKTIONER
  // ============================================================
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function slumpInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function t6() {
    if (state && state.lastSlumpT6) {
      const v = state.lastSlumpT6;
      state.lastSlumpT6 = null;
      visaToast(`Använde ditt slumptabellsslag: ${v}`, 'gold');
      return v;
    }
    return slumpInt(1, 6);
  }

  function hamtaArstidNu() {
    if (typeof ExpeditionMotor !== 'undefined') {
      return ExpeditionMotor.hamtaArstid(state ? state.dag : 1);
    }
    return { id: 'host', namn: 'Höst', underrubrik: '', effektText: '', vaderExtra: [], skordBonus: 0, fiskeBonus: 0, jaktBonus: 0, mattnadMod: 0, isVagar: false };
  }

  function arIsledNu(franId, tillId, vagTyp) {
    if (vagTyp !== 'sjo') return false;
    return typeof ExpeditionMotor !== 'undefined' && ExpeditionMotor.arFrusenIsled(franId, tillId, state ? state.dag : 1);
  }

  function viktatVal(lista) {
    if (!lista || !lista.length) return null;
    const sum = lista.reduce((s, x) => s + (x.vikt || 1), 0);
    let r = Math.random() * sum;
    for (const item of lista) {
      r -= (item.vikt || 1);
      if (r <= 0) return item;
    }
    return lista[lista.length - 1];
  }

  function visaToast(text, typ = 'gold') {
    const el = document.getElementById('toast-global');
    if (!el) return;
    el.textContent = text;
    el.className = `toast visible ${typ === 'danger' ? 'toast-danger' : 'toast-gold'}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 3600);
  }

  function spara() {
    if (!state) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function migreraState(s) {
    if (!s) return null;
    if (!Array.isArray(s.kronikemarken)) s.kronikemarken = [];
    if (!s.relationer || typeof s.relationer !== 'object') s.relationer = {};
    if (!Array.isArray(s.mottaKaraktarer)) s.mottaKaraktarer = [];
    if (!s.kronikaStatus || typeof s.kronikaStatus !== 'object') s.kronikaStatus = {};
    if (typeof s.foljeslagare === 'undefined') s.foljeslagare = null;
    if (!s.npcTranadDag || typeof s.npcTranadDag !== 'object') s.npcTranadDag = {};
    if (!s.npcGavaDag || typeof s.npcGavaDag !== 'object') s.npcGavaDag = {};
    if (!s.npcSamtalIdx || typeof s.npcSamtalIdx !== 'object') s.npcSamtalIdx = {};
    if (!s.npcSamtalDag || typeof s.npcSamtalDag !== 'object') s.npcSamtalDag = {};
    if (!s.npcUtlartDag || typeof s.npcUtlartDag !== 'object') s.npcUtlartDag = {};
    if (!s.npcDelatDag || typeof s.npcDelatDag !== 'object') s.npcDelatDag = {};
    if (typeof s.lastSlumpT6 === 'undefined') s.lastSlumpT6 = null;
    if (!Array.isArray(s.landmarken)) s.landmarken = [];
    if (!Array.isArray(s.dynamiskaUppdrag)) s.dynamiskaUppdrag = [];
    if (!Array.isArray(s.bekanta)) s.bekanta = [];
    if (!s.stadsStrov || typeof s.stadsStrov !== 'object') s.stadsStrov = {};
    if (!s.dynMoteState || typeof s.dynMoteState !== 'object') s.dynMoteState = {};
    if (!s.besegrade || typeof s.besegrade !== 'object') s.besegrade = {};
    if (!s.rykte || typeof s.rykte !== 'object') s.rykte = {};
    return s;
  }

  function laddaSparad() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.namn && parsed.platsId) return migreraState(parsed);
    } catch (e) {}
    return null;
  }

  function hamtaPlats(id) {
    return varld.platser.find(p => p.id === id) || varld.platser[0];
  }

  function hamtaForemalDef(id) {
    return varld.foremal[id] || null;
  }

  function antalAv(id) {
    if (!state) return 0;
    return state.inv[id] || 0;
  }

  function geForemal(id, antal = 1) {
    if (!state || !varld.foremal[id] || antal <= 0) return;
    state.inv[id] = (state.inv[id] || 0) + antal;
    if (!state.upptacktForemal.includes(id)) state.upptacktForemal.push(id);
    const def = varld.foremal[id];
    // Utrusta automatiskt bättre vapen / rustning
    if (def.kategori === 'vapen') {
      const nuv = state.vapen ? varld.foremal[state.vapen] : null;
      if (!nuv || (def.skada || 0) > (nuv.skada || 0)) state.vapen = id;
    } else if (def.kategori === 'rustning') {
      const nuv = state.rustning ? varld.foremal[state.rustning] : null;
      if (!nuv || (def.skydd || 0) > (nuv.skydd || 0)) state.rustning = id;
    }
    spara();
  }

  function taForemal(id, antal = 1) {
    if (!state || !state.inv[id]) return false;
    if (state.inv[id] < antal) return false;
    state.inv[id] -= antal;
    if (state.inv[id] <= 0) {
      delete state.inv[id];
      if (state.vapen === id) state.vapen = hittaBastaUtrustning('vapen');
      if (state.rustning === id) state.rustning = hittaBastaUtrustning('rustning');
    }
    spara();
    return true;
  }

  function hittaBastaUtrustning(kategori) {
    let bast = null;
    let bastV = -1;
    Object.keys(state.inv).forEach(id => {
      const def = varld.foremal[id];
      if (!def || def.kategori !== kategori) return;
      const v = kategori === 'vapen' ? (def.skada || 0) : (def.skydd || 0);
      if (v > bastV) { bastV = v; bast = id; }
    });
    return bast;
  }

  function laggLogg(text) {
    if (!state) return;
    const platsLabel = state.resa
      ? `På väg mot ${hamtaPlats(state.resa.tillId).namn}`
      : hamtaPlats(state.platsId).namn;
    state.dagbok.unshift({ dag: state.dag, tid: DYGN[state.passIdx], plats: platsLabel, text });
    if (state.dagbok.length > 80) state.dagbok.length = 80;
  }

  function geXP(fardId, mangd = 1) {
    if (!state || !FARDIGHET_NAMN[fardId]) return;
    const nuv = state.fardigheter[fardId] || 1;
    if (nuv >= 10) return;
    state.xp[fardId] = (state.xp[fardId] || 0) + mangd;
    const krav = nuv * 4;
    if (state.xp[fardId] >= krav) {
      state.xp[fardId] -= krav;
      state.fardigheter[fardId] = nuv + 1;
      if (fardId === 'vildmark') {
        state.kpMax += 2;
        state.kp = Math.min(state.kpMax, state.kp + 2);
      }
      visaToast(`Färdighet ökade! ${FARDIGHET_NAMN[fardId]} nådde nivå ${nuv + 1}.`, 'gold');
      laggLogg(`Förbättrade ${FARDIGHET_NAMN[fardId]} till nivå ${nuv + 1}.`);
    }
  }

  function hamtaFardighetsTotal(fardId) {
    let total = (state.fardigheter[fardId] || 1);
    Object.keys(state.inv).forEach(id => {
      const def = varld.foremal[id];
      if (def && def.verktyg_bonus && def.verktyg_bonus[fardId]) {
        total += def.verktyg_bonus[fardId];
      }
    });
    if (fardId === 'fiske' && antalAv('segelsnipa') > 0) total += 2;
    if (state.foljeslagare && karaktarMap[state.foljeslagare]?.folje_fardighet === fardId) {
      total += 1;
    }
    return total;
  }

  // ============================================================
  // KRÖNIKEMÄRKEN, NAMNGIVNA KARAKTÄRER & RELATIONER (v3.0)
  // ============================================================
  function relationEtikett(poang) {
    if (poang < 0) return { text: 'Misstänksam', cls: 'rel-misstanksam' };
    if (poang >= 7) return { text: 'Förtrogen', cls: 'rel-fortrogen' };
    if (poang >= 4) return { text: 'Vän', cls: 'rel-van' };
    if (poang >= 2) return { text: 'Bekant', cls: '' };
    return { text: 'Främling', cls: '' };
  }

  function hamtaKaraktarPlats(npc) {
    if (!npc || !Array.isArray(npc.rutt) || !npc.rutt.length) return 'umbryt';
    if (state && state.foljeslagare === npc.id) return state.platsId;
    const intervall = npc.bytes_intervall || 3;
    const idx = Math.floor(((state ? state.dag : 1) - 1) / intervall) % npc.rutt.length;
    return npc.rutt[idx];
  }

  function geKronikemarke(markeId) {
    if (!state || !markeId || !markeMap[markeId]) return false;
    if (!Array.isArray(state.kronikemarken)) state.kronikemarken = [];
    if (state.kronikemarken.includes(markeId)) return false;
    state.kronikemarken.push(markeId);
    const m = markeMap[markeId];
    laggLogg(`Förtjänade krönikemärket "${m.namn}": ${m.beskrivning}`);
    visaToast(`✦ Nytt krönikemärke: ${m.namn}!`, 'gold');
    spara();
    return true;
  }

  function andraRelation(npcId, delta) {
    if (!state || !npcId || !karaktarMap[npcId] || !delta) return;
    if (!state.relationer) state.relationer = {};
    if (!state.mottaKaraktarer) state.mottaKaraktarer = [];
    if (!state.mottaKaraktarer.includes(npcId)) state.mottaKaraktarer.push(npcId);
    const fore = relationEtikett(state.relationer[npcId] || 0).text;
    state.relationer[npcId] = (state.relationer[npcId] || 0) + delta;
    const efter = relationEtikett(state.relationer[npcId]).text;
    if (fore !== efter) {
      visaToast(`Din relation till ${karaktarMap[npcId].namn} är nu: ${efter}.`, delta > 0 ? 'gold' : 'danger');
    }
    if (state.foljeslagare === npcId && state.relationer[npcId] < 2) {
      state.foljeslagare = null;
      visaToast(`${karaktarMap[npcId].namn} väljer att gå sin egen väg.`, 'danger');
    }
    kontrolleraAutoMarken();
    spara();
  }

  function kontrolleraAutoMarken() {
    if (!state) return;
    const b = state.besegrade || {};
    if (b.raumas_boljeorm > 0) geKronikemarke('boljeormens_baneman');
    if (b.vedrasils_skogsgrip > 0) geKronikemarke('skogsgripens_baneman');
    if (b.skardmasken > 0) geKronikemarke('skardmaskens_baneman');
    if (b.altrimils_urdrake > 0) geKronikemarke('urdrakens_baneman');
    const vanner = Object.values(state.relationer || {}).filter(v => v >= 4).length;
    if (vanner >= 3) geKronikemarke('folkets_van');
    if ((state.besokta || []).length >= 10 || (state.landmarken || []).length >= 6) {
      geKronikemarke('altronds_stigfinnare');
    }
  }

  function hamtaKampstyrka() {
    const bas = 5 + Math.floor(hamtaFardighetsTotal('strid') * 0.9);
    return bas;
  }

  function hamtaVapenSkada() {
    if (!state.vapen || !varld.foremal[state.vapen]) return 0;
    return varld.foremal[state.vapen].skada || 0;
  }

  function hamtaSkydd() {
    if (!state.rustning || !varld.foremal[state.rustning]) return 0;
    return varld.foremal[state.rustning].skydd || 0;
  }

  function framTid(antalPass = 1, mattnadPerPass = 7) {
    const plats = hamtaPlats(state.platsId);
    const foreArstid = hamtaArstidNu().id;
    for (let i = 0; i < antalPass; i++) {
      state.passIdx += 1;
      if (state.passIdx >= 4) {
        state.passIdx = 0;
        state.dag += 1;
        const nyArs = hamtaArstidNu();
        if (nyArs.id !== foreArstid) {
          laggLogg(`Årstiden skiftade till ${nyArs.namn}: ${nyArs.underrubrik}.`);
          visaToast(`✦ Ny årstid över Altrond: ${nyArs.namn}!`, 'gold');
        }
        // Nytt väder färgat av både plats och årstid!
        const vikter = [...(plats.vader_vikter || ['klart', 'dimma', 'regn']), ...(nyArs.vaderExtra || [])];
        state.vader = vikter[slumpInt(0, vikter.length - 1)];
        // Ny världshändelse var 5:e dag (Världspulsen!)
        if (typeof Varldsvavare !== 'undefined' && state.dag % 5 === 1) {
          const nyVh = Varldsvavare.slumpaVarldshandelse(state.varldshandelseId);
          state.varldshandelseId = nyVh.id;
          laggLogg(`Världsrykte: ${nyVh.rubrik}.`);
          visaToast(`Nytt rykte över Altrond: ${nyVh.rubrik}`, 'gold');
        }
      }
      const ars = hamtaArstidNu();
      const extraFrost = (state.frusenSjal && (state.vader === 'snoyra' || state.vader === 'storm')) ? 3 : 0;
      const effMattnad = Math.max(2, mattnadPerPass + (ars.mattnadMod || 0) + extraFrost);
      state.mattnad = Math.max(0, state.mattnad - effMattnad);
      if (state.mattnad === 0) {
        state.kp = Math.max(1, state.kp - 2);
      }
    }
    spara();
  }

  function aktivVarldshandelse() {
    if (typeof Varldsvavare === 'undefined') return null;
    if (!state.varldshandelseId) {
      state.varldshandelseId = Varldsvavare.VARLDSHANDELSER[0].id;
    }
    return Varldsvavare.hamtaVarldshandelse(state.varldshandelseId);
  }

  function hamtaUppdragById(uid) {
    const statiskt = (varld.uppdrag || []).find(u => u.id === uid);
    if (statiskt) return statiskt;
    return (state.dynamiskaUppdrag || []).find(u => u.id === uid) || null;
  }

  function beraknaPris(foremalId, plats, saljerSpelaren = false) {
    const def = varld.foremal[foremalId];
    if (!def) return 1;
    let mod = (plats.pris_mod && def.tagg && plats.pris_mod[def.tagg]) ? plats.pris_mod[def.tagg] : 1.0;
    const vh = aktivVarldshandelse();
    if (vh && vh.platser.includes(plats.id) && vh.prisMod && def.tagg && vh.prisMod[def.tagg]) {
      mod *= vh.prisMod[def.tagg];
    }
    const ars = hamtaArstidNu();
    if (ars.id === 'vinter' && plats.y < 38 && (def.tagg === 'kott' || def.tagg === 'fisk' || def.kategori === 'mat')) {
      mod *= 1.25;
    }
    if (saljerSpelaren && ars.saljBonus) {
      mod *= ars.saljBonus;
    }
    const handelNiva = hamtaFardighetsTotal('handel');
    const rykte = state.rykte[plats.id] || 0;
    let pris = def.pris * mod;
    if (saljerSpelaren) {
      const faktor = Math.min(0.95, 0.58 + handelNiva * 0.03 + rykte * 0.01);
      return Math.max(1, Math.round(pris * faktor));
    } else {
      const rabatt = Math.max(0.75, 1.0 - (handelNiva - 1) * 0.02 - rykte * 0.01);
      return Math.max(1, Math.round(pris * rabatt));
    }
  }

  // ============================================================
  // INIT & KARAKTÄRSSKAPANDE
  // ============================================================
  function normaliseraVarld(raw) {
    // Konvertera foremal/varelser till uppslagsobjekt om de levereras som arrays
    if (Array.isArray(raw.foremal)) {
      const m = {};
      raw.foremal.forEach(f => { if (f && f.id) m[f.id] = f; });
      raw.foremal = m;
    }
    if (Array.isArray(raw.varelser)) {
      const m = {};
      raw.varelser.forEach(v => { if (v && v.id) m[v.id] = v; });
      raw.varelser = m;
    }
    (raw.platser || []).forEach(p => {
      if (p.hus && !p.hus.id) p.hus.id = `hus_${p.id}`;
      (p.grannar || []).forEach(g => {
        if (!g.id && g.till) g.id = g.till;
        if (!g.typ && g.vag) g.typ = g.vag;
      });
    });
    (raw.uppdrag || []).forEach(u => {
      if (!u.rubrik && u.titel) u.rubrik = u.titel;
    });
    return raw;
  }

  async function init() {
    try {
      const [respV, respK] = await Promise.all([
        fetch(DATA_URL),
        fetch(KRONIKOR_URL).catch(() => null)
      ]);
      varld = normaliseraVarld(await respV.json());
      if (respK && respK.ok) {
        kronikaData = await respK.json();
        markeMap = {};
        (kronikaData.kronikemarken || []).forEach(m => { markeMap[m.id] = m; });
        karaktarMap = {};
        (kronikaData.karaktarer || []).forEach(k => { karaktarMap[k.id] = k; });
        kronikaMap = {};
        (kronikaData.kronikor || []).forEach(c => { kronikaMap[c.id] = c; });
      }
    } catch (e) {
      console.error('Kunde inte ladda världsdata:', e);
      return;
    }

    if (varld.meta?.intro) {
      const introEl = document.getElementById('ow-intro-text');
      if (introEl) introEl.textContent = varld.meta.intro;
    }

    initMusik();
    initStartSkarm();
    bindaGlobalaHändelser();

    const sparad = laddaSparad();
    if (sparad) {
      const bar = document.getElementById('ow-continue-bar');
      const btn = document.getElementById('ow-btn-fortsatt');
      const card = document.getElementById('ow-creation-card');
      if (bar) bar.style.display = 'flex';
      if (btn) {
        const platsInfo = sparad.resa
          ? `På väg mot ${hamtaPlats(sparad.resa.tillId).namn}`
          : hamtaPlats(sparad.platsId).namn;
        btn.textContent = `› Fortsätt som ${sparad.namn} (${platsInfo}, Dag ${sparad.dag})`;
      }
      if (card) card.style.display = 'none';
    }
  }

  function hamtaAllaBakgrunder() {
    const lista = [...(varld.bakgrunder || [])];
    if (!lista.some(b => b.id === 'fri_vandrare')) {
      lista.push({
        id: 'fri_vandrare',
        namn: 'Fri vandrare (eget spår)',
        start_plats: 'umbryt',
        beskrivning: 'Inga gamla skråband — du ger dig av med jämn grund, lite extra silver och friheten att bli exakt den du vill i Altrond.',
        silver: 18,
        kp_max: 22,
        fardigheter: { fiske: 2, jakt: 2, orter: 2, hantverk: 1, handel: 2, strid: 1, vildmark: 2 },
        start_foremal: [{ id: 'resestav', antal: 1 }, { id: 'proviant', antal: 4 }]
      });
    }
    return lista;
  }

  function beraknaSkapandeStats() {
    const bgs = hamtaAllaBakgrunder();
    const bg = bgs.find(b => b.id === valdBgId) || bgs[0];
    const urs = URSPRUNG.find(u => u.id === valtUrsprungId) || URSPRUNG[0];
    const pos = POS_DRAG.find(d => d.id === valtPosDrag) || null;
    const neg = NEG_DRAG.find(d => d.id === valtNegDrag) || null;

    const fard = {};
    Object.keys(FARDIGHET_NAMN).forEach(fid => {
      let v = (bg.fardigheter[fid] || 1)
        + ((urs.bonus && urs.bonus[fid]) || 0)
        + (friaPoang[fid] || 0)
        + ((pos && pos.bonus[fid]) || 0)
        + ((neg && neg.bonus[fid]) || 0);
      fard[fid] = Math.max(1, Math.min(8, v));
    });
    const kpMax = Math.max(14, (bg.kp_max || 22) + (urs.kp || 0) + (pos ? pos.kp : 0) + (neg ? neg.kp : 0));
    const ks = 5 + Math.floor(fard.strid * 0.9);
    return { bg, urs, pos, neg, fard, kpMax, ks };
  }

  function slumpUr(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
  }

  function uppdateraSkapandePreviewCard(calc) {
    const namnEl = document.getElementById('ow-rand-namn');
    const rollEl = document.getElementById('ow-rand-roll');
    const utsEl = document.getElementById('ow-rand-utseende');
    const pillsEl = document.getElementById('ow-rand-pills');
    const malEl = document.getElementById('ow-rand-mal');
    const portEl = document.getElementById('ow-rand-portratt');
    if (!namnEl || !calc) return;

    const namn = (document.getElementById('ow-input-namn')?.value || '').trim() || 'Tova';
    const epitet = (document.getElementById('ow-input-epitet')?.value || '').trim();
    const utseende = (document.getElementById('ow-input-utseende')?.value || '').trim();
    const livsmal = (document.getElementById('ow-input-mal')?.value || '').trim();
    const startId = document.getElementById('ow-select-startplats')?.value || calc.bg.start_plats;
    const startPlats = hamtaPlats(startId);

    namnEl.textContent = epitet ? `${namn} ${epitet}` : namn;
    rollEl.textContent = `${calc.bg.namn} · från ${calc.urs.namn} · börjar i ${startPlats ? startPlats.namn : 'Umbryt'}`;

    if (portEl && typeof TuschGalleri !== 'undefined') {
      portEl.src = TuschGalleri.hamtaKallPortratt(calc.bg.id, true, valtKon);
      portEl.alt = `${namn} — ${calc.bg.namn}`;
    }

    if (utsEl) {
      utsEl.textContent = utseende || 'Välj ett eget utseende eller tryck på Slumpa vandrare för inspiration.';
    }

    if (pillsEl) {
      const toppSkills = Object.entries(calc.fard)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([fid, v]) => `${FARDIGHET_NAMN[fid].split(' ')[0]} ${v}`);
      const pills = [
        `KP ${calc.kpMax}`,
        `KS ${calc.ks}`,
        `${calc.bg.silver} Ag`,
        ...toppSkills
      ];
      if (calc.pos) pills.push(`✦ ${calc.pos.namn}`);
      if (calc.neg) pills.push(`✕ ${calc.neg.namn}`);
      pillsEl.innerHTML = pills.map(t => `<span class="ow-rand-pill">${esc(t)}</span>`).join('');
    }

    if (malEl) {
      malEl.innerHTML = livsmal
        ? `<strong>Livsmål:</strong> ${esc(livsmal)}`
        : '';
      malEl.style.display = livsmal ? 'block' : 'none';
    }
  }

  function uppdateraKulturNamnChips() {
    const kData = KULTUR_NAMN[valtUrsprungId] || KULTUR_NAMN.umbryt;
    const namnLista = (valtKon === 'man' ? kData.man : kData.kvinna).slice(0, 8);
    const linjeLista = (valtKon === 'man' ? kData.linjeMan : kData.linjeKvinna);
    const epLista = [...linjeLista, ...SLUMP_EPITET_ALLMAN.slice(0, 3).map(e => (valtKon === 'man' ? e.m : e.k))];

    const bindChips = (inpId, chipsId, lista) => {
      const inp = document.getElementById(inpId);
      const chips = document.getElementById(chipsId);
      if (!inp || !chips) return;
      chips.innerHTML = lista.map(t => `<button type="button" class="mini-chip">${esc(t)}</button>`).join('');
      chips.querySelectorAll('.mini-chip').forEach(b => b.addEventListener('click', () => {
        inp.value = b.textContent;
        renderaSkapandePoangOchPreview();
      }));
    };
    bindChips('ow-input-namn', 'ow-namn-chips', namnLista);
    bindChips('ow-input-epitet', 'ow-epitet-chips', epLista);
  }

  function uppdateraYrkesKortPortratt() {
    if (typeof TuschGalleri === 'undefined') return;
    document.querySelectorAll('#ow-bg-grid .ow-bg-card').forEach(card => {
      const img = card.querySelector('.ow-bg-portratt');
      if (img && card.dataset.bg) {
        img.src = TuschGalleri.hamtaKallPortratt(card.dataset.bg, true, valtKon);
      }
    });
  }

  function slumpaVandrare(arketypId = valdSlumpArketyp) {
    const ark = SLUMP_ARKETYPER[arketypId] || SLUMP_ARKETYPER.fri;
    const bgs = hamtaAllaBakgrunder();
    const bgPool = ark.bgs ? bgs.filter(b => ark.bgs.includes(b.id)) : bgs;
    const valdBg = slumpUr(bgPool.length ? bgPool : bgs);
    valdBgId = valdBg.id;

    // Slumpa kön (50/50) så porträtt, kulturnamn, grammatiskt epitet och utseende alltid stämmer överens
    valtKon = Math.random() < 0.5 ? 'kvinna' : 'man';

    // Välj ursprungsrike (ibland hemrike, ibland spännande utifrån!)
    const ursPool = ark.ursprung ? URSPRUNG.filter(u => ark.ursprung.includes(u.id)) : URSPRUNG;
    const valdUrs = (Math.random() < 0.72 && ursPool.length) ? slumpUr(ursPool) : slumpUr(URSPRUNG);
    valtUrsprungId = valdUrs.id;

    // Välj startstad (oftast yrkets/ursprungets stad, ibland en oväntad stad i Altrond)
    const stader = varld.platser.filter(p => p.typ === 'stad');
    let startId = valdBg.start_plats;
    const r = Math.random();
    if (ark.preferHighDanger && r < 0.55) {
      const tuffa = stader.filter(p => p.fara >= 3);
      if (tuffa.length) startId = slumpUr(tuffa).id;
    } else if (r < 0.55) {
      startId = valdBg.start_plats;
    } else if (r < 0.78 && stader.some(p => p.id === valdUrs.id)) {
      startId = valdUrs.id;
    } else if (stader.length) {
      startId = slumpUr(stader).id;
    }

    // Slumpa äkta kulturnamn, köns- och kulturkorrekt linjemarkör/epitet, 3-delat utseende och livsmål
    const kData = KULTUR_NAMN[valdUrs.id] || KULTUR_NAMN.umbryt;
    const namn = slumpUr(valtKon === 'man' ? kData.man : kData.kvinna);
    const linjer = valtKon === 'man' ? kData.linjeMan : kData.linjeKvinna;
    const allmEp = SLUMP_EPITET_ALLMAN.map(e => (valtKon === 'man' ? e.m : e.k));
    const epitet = Math.random() < 0.62
      ? slumpUr(linjer)
      : (Math.random() < 0.7 ? slumpUr(allmEp) : '');
    const blickPool = [
      ...SLUMP_UTS_BLICK_GEMENSAM,
      ...(valtKon === 'man' ? SLUMP_UTS_BLICK_MAN : SLUMP_UTS_BLICK_KVINNA)
    ];
    const utseende = `${slumpUr(blickPool)}, ${slumpUr(SLUMP_UTS_KLADSEL)} ${slumpUr(SLUMP_UTS_KANNETECKEN)}.`;
    const mal = slumpUr(SLUMP_MAL);

    // Fördela 4 fria färdighetspoäng (blandar yrkesstyrkor, arketyp och slump)
    const allaSkills = Object.keys(FARDIGHET_NAMN);
    friaPoang = { fiske: 0, jakt: 0, orter: 0, hantverk: 0, handel: 0, strid: 0, vildmark: 0 };
    const starkaBgSkills = allaSkills.filter(fid => (valdBg.fardigheter[fid] || 1) >= 2);
    for (let i = 0; i < FRI_POANG_MAX; i++) {
      let pool = allaSkills;
      const roll = Math.random();
      if (ark.fokusSkills && roll < 0.5) pool = ark.fokusSkills;
      else if (starkaBgSkills.length && roll < 0.82) pool = starkaBgSkills;
      const chosen = slumpUr(pool);
      friaPoang[chosen] = (friaPoang[chosen] || 0) + 1;
    }

    // Slumpa balanserat karaktärsdragspar (~78 %) eller rent bygge (~22 %), utan motsägelser
    if (Math.random() < 0.78) {
      const pos = slumpUr(POS_DRAG);
      const konflikt = DRAG_KONFLIKTER[pos.id];
      const negPool = NEG_DRAG.filter(d => d.id !== konflikt);
      const neg = slumpUr(negPool);
      valtPosDrag = pos.id;
      valtNegDrag = neg.id;
    } else {
      valtPosDrag = null;
      valtNegDrag = null;
    }

    // Synka alla formulärfält, könsväljare, kulturnamnschips & porträtt i gränssnittet
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal('ow-input-namn', namn);
    setVal('ow-input-epitet', epitet);
    setVal('ow-input-utseende', utseende);
    setVal('ow-input-mal', mal);
    setVal('ow-select-startplats', startId);

    document.querySelectorAll('#ow-kon-toggle [data-kon]').forEach(b => {
      b.classList.toggle('active', b.dataset.kon === valtKon);
    });
    document.querySelectorAll('#ow-origin-grid [data-orig]').forEach(c => {
      c.classList.toggle('selected', c.dataset.orig === valtUrsprungId);
    });
    document.querySelectorAll('#ow-bg-grid [data-bg]').forEach(c => {
      c.classList.toggle('selected', c.dataset.bg === valdBgId);
    });
    document.querySelectorAll('#ow-pos-drag-list [data-drag]').forEach(c => {
      c.classList.toggle('selected', c.dataset.drag === valtPosDrag);
      c.classList.toggle('pos', c.dataset.drag === valtPosDrag);
    });
    document.querySelectorAll('#ow-neg-drag-list [data-drag]').forEach(c => {
      c.classList.toggle('selected', c.dataset.drag === valtNegDrag);
      c.classList.toggle('neg', c.dataset.drag === valtNegDrag);
    });

    uppdateraKulturNamnChips();
    uppdateraYrkesKortPortratt();
    renderaSkapandePoangOchPreview();

    const prevCard = document.getElementById('ow-rand-preview');
    if (prevCard) {
      prevCard.classList.remove('ow-rand-flash');
      void prevCard.offsetWidth;
      prevCard.classList.add('ow-rand-flash');
    }
    const fullNamn = epitet ? `${namn} ${epitet}` : namn;
    visaToast(`🎲 Slumpade fram ${fullNamn} (${valdBg.namn} · ${valdUrs.namn})`, 'gold');
  }

  function initStartSkarm() {
    const setupChips = (inpId, chipsId, lista) => {
      const inp = document.getElementById(inpId);
      const chips = document.getElementById(chipsId);
      if (!inp || !chips) return;
      chips.innerHTML = lista.map(t => `<button type="button" class="mini-chip">${esc(t)}</button>`).join('');
      chips.querySelectorAll('.mini-chip').forEach(b => b.addEventListener('click', () => {
        inp.value = b.textContent;
        renderaSkapandePoangOchPreview();
      }));
      inp.addEventListener('input', () => renderaSkapandePoangOchPreview());
    };
    setupChips('ow-input-utseende', 'ow-utseende-chips', UTSEENDE_FORSLAG);
    setupChips('ow-input-mal', 'ow-mal-chips', MAL_FORSLAG);
    document.getElementById('ow-input-namn')?.addEventListener('input', () => renderaSkapandePoangOchPreview());
    document.getElementById('ow-input-epitet')?.addEventListener('input', () => renderaSkapandePoangOchPreview());
    uppdateraKulturNamnChips();

    // Könsväljare (synkar porträtt + kulturnamnsförslag direkt)
    document.querySelectorAll('#ow-kon-toggle [data-kon]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nyttKon = btn.dataset.kon === 'man' ? 'man' : 'kvinna';
        if (nyttKon === valtKon) return;
        valtKon = nyttKon;
        document.querySelectorAll('#ow-kon-toggle [data-kon]').forEach(x => x.classList.toggle('active', x === btn));
        // Byt namn om nuvarande namn är ett förifyllt namn från motsatt kön
        const namnInp = document.getElementById('ow-input-namn');
        const kData = KULTUR_NAMN[valtUrsprungId] || KULTUR_NAMN.umbryt;
        const motsatt = valtKon === 'man' ? kData.kvinna : kData.man;
        if (namnInp && (!namnInp.value.trim() || motsatt.includes(namnInp.value.trim()))) {
          namnInp.value = (valtKon === 'man' ? kData.man : kData.kvinna)[0];
        }
        uppdateraKulturNamnChips();
        uppdateraYrkesKortPortratt();
        renderaSkapandePoangOchPreview();
      });
    });

    // Slumpgeneratorns knappar & arketypfilter
    document.querySelectorAll('#ow-rand-filters [data-ark]').forEach(btn => {
      btn.addEventListener('click', () => {
        valdSlumpArketyp = btn.dataset.ark || 'fri';
        document.querySelectorAll('#ow-rand-filters [data-ark]').forEach(x => x.classList.toggle('active', x === btn));
        slumpaVandrare(valdSlumpArketyp);
      });
    });
    document.getElementById('ow-btn-slumpa-vandrare')?.addEventListener('click', () => slumpaVandrare(valdSlumpArketyp));
    document.getElementById('ow-btn-slumpa-botten')?.addEventListener('click', () => {
      slumpaVandrare(valdSlumpArketyp);
      document.getElementById('ow-randomizer-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('ow-btn-starta-topp')?.addEventListener('click', skapaNyVandrare);

    // Ursprungsriken
    const origGrid = document.getElementById('ow-origin-grid');
    if (origGrid) {
      origGrid.innerHTML = URSPRUNG.map((u, i) => `
        <div class="ow-origin-card${u.id === valtUrsprungId ? ' selected' : ''}" data-orig="${u.id}">
          <strong>${esc(u.namn)}</strong>
          <span>${esc(u.bonusText)}</span>
        </div>
      `).join('');
      origGrid.querySelectorAll('[data-orig]').forEach(c => {
        c.addEventListener('click', () => {
          valtUrsprungId = c.dataset.orig;
          origGrid.querySelectorAll('.ow-origin-card').forEach(x => x.classList.toggle('selected', x === c));
          uppdateraKulturNamnChips();
          renderaSkapandePoangOchPreview();
        });
      });
    }

    // Startstads-väljare (alla städer)
    const startSel = document.getElementById('ow-select-startplats');
    if (startSel) {
      const stader = varld.platser.filter(p => p.typ === 'stad').sort((a, b) => a.fara - b.fara);
      startSel.innerHTML = stader.map(p =>
        `<option value="${p.id}">${esc(p.namn)} (Fara ${p.fara}/5 · ${esc(p.rike)})</option>`
      ).join('');
      startSel.addEventListener('change', () => renderaSkapandePoangOchPreview());
    }

    // Bakgrunder
    const bgs = hamtaAllaBakgrunder();
    const grid = document.getElementById('ow-bg-grid');
    if (grid) {
      valdBgId = bgs[0].id;
      if (startSel) startSel.value = bgs[0].start_plats;
      grid.innerHTML = bgs.map((bg, i) => {
        const bgPort = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKallPortratt(bg.id, true, valtKon) : '';
        return `
        <div class="ow-bg-card${i === 0 ? ' selected' : ''}" data-bg="${bg.id}">
          <div class="ow-bg-card-top">
            ${bgPort ? `<img src="${bgPort}" alt="${esc(bg.namn)}" class="tusch-plate ow-bg-portratt" loading="lazy">` : ''}
            <div class="ow-bg-card-body">
              <h3>${esc(bg.namn)}</h3>
              <p>${esc(bg.beskrivning)}</p>
            </div>
          </div>
          <div class="ow-bg-meta">Rek. start: ${esc(hamtaPlats(bg.start_plats).namn)} &middot; ${bg.silver} Ag &middot; KP ${bg.kp_max}</div>
        </div>
      `;
      }).join('');
      grid.querySelectorAll('[data-bg]').forEach(card => {
        card.addEventListener('click', () => {
          grid.querySelectorAll('.ow-bg-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          valdBgId = card.dataset.bg;
          const bObj = bgs.find(x => x.id === valdBgId);
          if (bObj && startSel) startSel.value = bObj.start_plats;
          renderaSkapandePoangOchPreview();
        });
      });
    }

    // Karaktärsdrag (positiva & negativa)
    const renderaDrag = (elId, lista, arPos) => {
      const el = document.getElementById(elId);
      if (!el) return;
      const valt = arPos ? valtPosDrag : valtNegDrag;
      el.innerHTML = lista.map(d => `
        <div class="ow-drag-card${valt === d.id ? ` selected ${arPos ? 'pos' : 'neg'}` : ''}" data-drag="${d.id}">
          <strong>${esc(d.namn)}</strong>
          <span>${esc(d.effekt)}</span>
        </div>
      `).join('');
      el.querySelectorAll('[data-drag]').forEach(c => {
        c.addEventListener('click', () => {
          const id = c.dataset.drag;
          if (arPos) valtPosDrag = (valtPosDrag === id) ? null : id;
          else valtNegDrag = (valtNegDrag === id) ? null : id;
          renderaDrag('ow-pos-drag-list', POS_DRAG, true);
          renderaDrag('ow-neg-drag-list', NEG_DRAG, false);
          renderaSkapandePoangOchPreview();
        });
      });
    };
    renderaDrag('ow-pos-drag-list', POS_DRAG, true);
    renderaDrag('ow-neg-drag-list', NEG_DRAG, false);

    renderaSkapandePoangOchPreview();
  }

  function renderaSkapandePoangOchPreview() {
    const anvanda = Object.values(friaPoang).reduce((s, n) => s + n, 0);
    const kvar = FRI_POANG_MAX - anvanda;
    const pill = document.getElementById('ow-points-kvar');
    if (pill) pill.textContent = kvar > 0 ? `${kvar} poäng kvar att fördela` : 'Alla 4 poäng fördelade ✦';

    const calc = beraknaSkapandeStats();
    const grid = document.getElementById('ow-alloc-grid');
    if (grid) {
      grid.innerHTML = Object.entries(FARDIGHET_NAMN).map(([fid, namn]) => {
        const extra = friaPoang[fid] || 0;
        const tot = calc.fard[fid];
        return `
          <div class="ow-alloc-row">
            <span>${esc(namn)}</span>
            <div class="ow-alloc-btns">
              <button type="button" data-dec="${fid}" ${extra <= 0 ? 'disabled' : ''}>−</button>
              <span class="ow-alloc-val">${tot}</span>
              <button type="button" data-inc="${fid}" ${kvar <= 0 ? 'disabled' : ''}>+</button>
            </div>
          </div>
        `;
      }).join('');
      grid.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => {
        if (FRI_POANG_MAX - Object.values(friaPoang).reduce((s, n) => s + n, 0) <= 0) return;
        friaPoang[b.dataset.inc] = (friaPoang[b.dataset.inc] || 0) + 1;
        renderaSkapandePoangOchPreview();
      }));
      grid.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => {
        if ((friaPoang[b.dataset.dec] || 0) <= 0) return;
        friaPoang[b.dataset.dec] -= 1;
        renderaSkapandePoangOchPreview();
      }));
    }

    const prev = document.getElementById('ow-stat-preview');
    if (prev) {
      prev.innerHTML = `
        <span><strong>Uthållighet:</strong> ${calc.kpMax} KP</span>
        <span><strong>Kampstyrka:</strong> KS ${calc.ks}</span>
        <span><strong>Startsilver:</strong> ${calc.bg.silver} Ag</span>
        <span><strong>Härkomst:</strong> ${esc(calc.urs.namn)}</span>
      `;
    }

    uppdateraSkapandePreviewCard(calc);
  }

  function skapaNyVandrare() {
    if ((valtPosDrag && !valtNegDrag) || (!valtPosDrag && valtNegDrag)) {
      return visaToast('Välj både 1 positivt och 1 negativt karaktärsdrag — eller avmarkera båda.', 'danger');
    }
    const calc = beraknaSkapandeStats();
    const bg = calc.bg;
    const namn = (document.getElementById('ow-input-namn')?.value || '').trim() || 'Tova';
    const epitet = (document.getElementById('ow-input-epitet')?.value || '').trim();
    const utseende = (document.getElementById('ow-input-utseende')?.value || '').trim();
    const livsmal = (document.getElementById('ow-input-mal')?.value || '').trim();
    const valdPlatsId = document.getElementById('ow-select-startplats')?.value || bg.start_plats;
    const startPlats = hamtaPlats(valdPlatsId);

    state = {
      namn: epitet ? `${namn} ${epitet}` : namn,
      kon: valtKon,
      utseende,
      ursprung: calc.urs.namn,
      livsmal,
      drag: [calc.pos?.namn, calc.neg?.namn].filter(Boolean),
      frusenSjal: valtNegDrag === 'frusen',
      bakgrundNamn: `${bg.namn} · från ${calc.urs.namn}`,
      platsId: startPlats.id,
      dag: 1,
      passIdx: 0,
      vader: (startPlats.vader_vikter || ['klart'])[0],
      kp: calc.kpMax,
      kpMax: calc.kpMax,
      mattnad: 100,
      silver: bg.silver,
      fardigheter: { ...calc.fard },
      xp: {},
      inv: {},
      vapen: null,
      rustning: null,
      vapengift: 0,
      slagBonus: 0,
      hus: [],
      kista: {},
      rykte: {},
      besokta: [startPlats.id],
      resa: null,
      varldshandelseId: typeof Varldsvavare !== 'undefined' ? Varldsvavare.VARLDSHANDELSER[0].id : null,
      landmarken: [],
      dynamiskaUppdrag: [],
      kronikemarken: [],
      relationer: {},
      mottaKaraktarer: [],
      kronikaStatus: {},
      foljeslagare: null,
      npcTranadDag: {},
      npcGavaDag: {},
      npcSamtalIdx: {},
      npcSamtalDag: {},
      uppdragAktiva: [],
      uppdragKlara: [],
      besegrade: {},
      upptacktVarelser: [],
      upptacktForemal: [],
      dagbok: []
    };

    (bg.start_foremal || []).forEach(it => geForemal(it.id, it.antal || 1));
    laggLogg(`Inledde din fria vandring i ${startPlats.namn} som ${state.bakgrundNamn}.${livsmal ? ` Livsmål: "${livsmal}"` : ''}`);
    spara();
    oppnaSpelVy();
  }

  function oppnaSpelVy() {
    document.getElementById('ow-page-start')?.classList.remove('active');
    document.getElementById('ow-page-spel')?.classList.add('active');
    document.body.classList.add('is-reading-page');
    stangHandelse();
    renderaAllt();
    uppdateraMusik();
  }

  // ============================================================
  // RENDERING AV HELA HUVUDVYN
  // ============================================================
  function renderaAllt() {
    if (!state || !varld) return;
    const plats = hamtaPlats(state.platsId);
    const arNatt = state.passIdx === 3;
    const manad = MANADER[Math.floor((state.dag - 1) / 30) % MANADER.length];

    const jPanel = document.getElementById('ow-journey-panel');
    const locCtrl = document.getElementById('ow-location-controls');
    const localStories = document.getElementById('ow-local-stories');

    // OM SPELAREN ÄR PÅ EN PÅGÅENDE DAG-FÖR-DAG-FÄRD:
    if (state.resa) {
      if (localStories) localStories.style.display = 'none';
      stangStoryPanel();
      const fran = hamtaPlats(state.resa.franId);
      const till = hamtaPlats(state.resa.tillId);
      const synPlats = (state.resa.dagNu <= Math.ceil(state.resa.totalDagar / 2)) ? fran : till;

      document.getElementById('ow-plats-rike').textContent = state.resa.underplats || `${fran.namn} → ${till.namn}`;
      const faraEl = document.getElementById('ow-plats-fara');
      const maxFara = Math.max(fran.fara, till.fara);
      faraEl.textContent = `Fara ${maxFara}/5`;
      faraEl.className = `ow-fara-badge${maxFara >= 4 ? ' fara-hog' : ''}`;
      document.getElementById('ow-plats-namn').textContent = state.resa.rubrik || `På väg mot ${till.namn}`;
      document.getElementById('ow-klocka-dag').textContent = `Dag ${state.dag} · ${manad}`;
      const ars = hamtaArstidNu();
      const arsEl = document.getElementById('ow-klocka-arstid');
      if (arsEl) {
        arsEl.textContent = ars.namn;
        arsEl.className = `ow-season-pill s-${ars.id}`;
        arsEl.title = `${ars.underrubrik} — ${ars.effektText}`;
      }
      document.getElementById('ow-klocka-tid').textContent = DYGN[state.passIdx];
      document.getElementById('ow-klocka-vader').textContent = VADER_NAMN[state.vader] || state.vader;

      const pulseEl = document.getElementById('ow-world-pulse');
      const vh = aktivVarldshandelse();
      if (pulseEl && vh) {
        pulseEl.innerHTML = `<strong>Världspuls:</strong> ${esc(vh.rubrik)} — ${esc(vh.text)}`;
      }

      const bildWrap = document.getElementById('ow-bild-wrap');
      if (bildWrap) bildWrap.style.display = 'none';

      const descEl = document.getElementById('ow-plats-beskrivning');
      if (descEl) descEl.innerHTML = '';
      const cityPulseEl = document.getElementById('ow-city-pulse');
      if (cityPulseEl) cityPulseEl.style.display = 'none';

      if (locCtrl) locCtrl.style.display = 'none';
      if (jPanel) {
        jPanel.style.display = 'block';
        renderaFardPanel(jPanel, fran, till);
      }
      renderaSidebar();
      uppdateraMusik();
      return;
    }

    // NORMAL PLATS-VY
    if (jPanel) jPanel.style.display = 'none';
    if (locCtrl) locCtrl.style.display = 'block';
    const bildWrap = document.getElementById('ow-bild-wrap');
    if (bildWrap) bildWrap.style.display = plats.bild ? '' : 'none';

    // Plats-huvud
    const placeHdrEl = document.querySelector('.ow-place-header');
    if (placeHdrEl) placeHdrEl.classList.toggle('mytisk', !!plats.mytisk);
    document.getElementById('ow-plats-rike').textContent = plats.rike || plats.namn;
    const faraEl = document.getElementById('ow-plats-fara');
    faraEl.textContent = `Fara ${plats.fara}/5`;
    faraEl.className = `ow-fara-badge${plats.fara >= 4 ? ' fara-hog' : ''}`;
    document.getElementById('ow-plats-namn').textContent = plats.namn;
    document.getElementById('ow-klocka-dag').textContent = `Dag ${state.dag} · ${manad}`;
    const ars = hamtaArstidNu();
    const arsEl = document.getElementById('ow-klocka-arstid');
    if (arsEl) {
      arsEl.textContent = ars.namn;
      arsEl.className = `ow-season-pill s-${ars.id}`;
      arsEl.title = `${ars.underrubrik} — ${ars.effektText}`;
    }
    document.getElementById('ow-klocka-tid').textContent = DYGN[state.passIdx];
    document.getElementById('ow-klocka-vader').textContent = VADER_NAMN[state.vader] || state.vader;

    const pulseEl = document.getElementById('ow-world-pulse');
    const vh = aktivVarldshandelse();
    if (pulseEl && vh) {
      const lokal = vh.platser.includes(plats.id);
      pulseEl.innerHTML = `<strong>Världspuls${lokal ? ' (känns här!)' : ''}:</strong> ${esc(vh.rubrik)} — ${esc(vh.text)}`;
    }

    const imgEl = document.getElementById('ow-plats-bild');
    if (imgEl && plats.bild) {
      imgEl.src = plats.bild;
      imgEl.alt = plats.namn;
    }

    const descEl = document.getElementById('ow-plats-beskrivning');
    if (descEl) {
      const txt = arNatt ? (plats.beskrivning_natt || plats.beskrivning_dag) : plats.beskrivning_dag;
      descEl.innerHTML = txt.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
    }

    renderaStadspuls(plats);

    // Dölj/visa Stadsfliken på rena vildmarksplatser
    const stadTab = document.getElementById('ow-tab-stad');
    if (stadTab) {
      const arStad = plats.typ === 'stad';
      stadTab.style.display = arStad ? '' : 'none';
      if (!arStad && aktivTab === 'stad') bytTab('utforska');
    }

    renderaLokalaKronikorOchFolk(plats);
    renderaSysslor(plats);
    if (plats.typ === 'stad') renderaStad(plats);
    renderaHantverk();
    renderaResorOchKarta(plats);
    renderaSidebar();
    kollaLeveransUppdrag(plats);
    kontrolleraAutoMarken();
  }

  function bytTab(tab) {
    aktivTab = tab;
    document.querySelectorAll('#ow-tabs .ow-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.ow-tab-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`ow-pane-${tab}`)?.classList.add('active');
  }

  // ============================================================
  // FLIK 1: VILDMARK & SYSSLOR (FISKA, JAGA, SKÖRDA, UTFORSKA)
  // ============================================================
  function renderaSysslor(plats) {
    const grid = document.getElementById('ow-sysslor-grid');
    if (!grid) return;
    const kort = [];

    if (plats.fiske && plats.fiske.length > 0) {
      const bonus = hamtaFardighetsTotal('fiske');
      kort.push(`
        <div class="ow-action-card">
          <div>
            <h3>Fiska i vattnen</h3>
            <p>Kasta lina eller lägg nät vid ${esc(plats.namn)}. Nappar bäst i morgon- och skymningsljus (Fiske ${bonus}).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-syssla="fiska">✦ Fiska (1 pass)</button>
        </div>
      `);
    }

    if (plats.jakt && plats.jakt.length > 0) {
      const bonus = hamtaFardighetsTotal('jakt');
      kort.push(`
        <div class="ow-action-card">
          <div>
            <h3>Jaga vilt</h3>
            <p>Spåra vilt och fågel i omgivningarna kring ${esc(plats.namn)} (Jakt ${bonus}).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-syssla="jaga">✦ Jaga (1 pass)</button>
        </div>
      `);
    }

    if (plats.skord && plats.skord.length > 0) {
      const bonus = hamtaFardighetsTotal('orter');
      kort.push(`
        <div class="ow-action-card">
          <div>
            <h3>Skörda örter &amp; råvaror</h3>
            <p>Sök efter sällsynta växter, svampar och mineraler. Vissa slår bara ut om natten (Örtkunskap ${bonus}).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-syssla="skorda">✦ Skörda (1 pass)</button>
        </div>
      `);
    }

    kort.push(`
      <div class="ow-action-card">
        <div>
          <h3>Utforska vildmarken</h3>
          <p>Ströva bortom allfarvägen — finn gömda ruiner, främlingar, spår eller varelser du aldrig sett förr.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-syssla="utforska">✦ Utforska (1 pass)</button>
      </div>
    `);

    // Djupare 3-skikts-expedition på alla 14 äventyrsplatser (slott, träsk, ruiner, glaciärer, lavafält)!
    if (plats.typ !== 'stad' && typeof ExpeditionMotor !== 'undefined') {
      const mall = ExpeditionMotor.hamtaExpeditionMall(plats);
      kort.push(`
        <div class="ow-action-card" style="border-color:var(--ink-gold);background:#faf3e2">
          <div>
            <h3>✦ ${esc(mall.namn)} (3 skikt)</h3>
            <p>Träng djupare in i ${esc(plats.namn)} steg för steg. Högre risk för varje kammare — vänd åter med ditt byte eller våga dig ända in i hjärtat!</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-syssla="expedition">✦ Inled expedition</button>
        </div>
      `);
    }

    // Kontrollera om ett legendariskt vidunder dväljs i denna region
    const legend = Object.values(varld.varelser).find(v => v.legendarisk && (plats.fiender || []).includes(v.id));
    if (legend) {
      const besegrad = (state.besegrade[legend.id] || 0) > 0;
      kort.push(`
        <div class="ow-action-card" style="border-color:var(--ink-red)">
          <div>
            <h3>Spåra legendariskt vidunder: ${esc(legend.namn)}</h3>
            <p>${besegrad ? 'Du har redan fällt detta urväsen en gång, men dess spår syns åter i vildmarken.' : 'Rykten viskar om ett mäktigt urväsen i dessa trakter. Endast för välutrustade vandrare!'}</p>
          </div>
          <button type="button" class="btn btn-sm" style="border-color:var(--ink-red);color:var(--ink-red)" data-syssla="legend" data-varelse="${legend.id}">⚔ Sök upp ${esc(legend.namn)}</button>
        </div>
      `);
    }

    grid.innerHTML = kort.join('');
    grid.querySelectorAll('[data-syssla]').forEach(btn => {
      btn.addEventListener('click', () => utforSyssla(btn.dataset.syssla, btn.dataset.varelse));
    });

    // Upptäckta, bestående landmärken i denna region!
    const lmWrap = document.getElementById('ow-landmarken-wrap');
    if (lmWrap) {
      const harLm = (state.landmarken || []).filter(l => l.platsId === plats.id);
      if (harLm.length > 0) {
        lmWrap.innerHTML = `
          <h3 class="ow-section-sub">Dina upptäckta landmärken kring ${esc(plats.namn)} (${harLm.length})</h3>
          <div class="ow-landmark-grid">
            ${harLm.map(lm => `
              <div class="ow-landmark-card">
                <div>
                  <h4>✦ ${esc(lm.namn)}</h4>
                  <p>${esc(lm.beskrivning)}</p>
                </div>
                <button type="button" class="btn btn-sm" data-besok-lm="${lm.id}">Utforska landmärke (1 pass)</button>
              </div>
            `).join('')}
          </div>
        `;
        lmWrap.querySelectorAll('[data-besok-lm]').forEach(b => {
          b.addEventListener('click', () => besokLandmarke(b.dataset.besokLm));
        });
      } else {
        lmWrap.innerHTML = '';
      }
    }

    const hint = document.getElementById('ow-sysslor-hint');
    if (hint) {
      const harNattVaxt = (plats.skord || []).some(s => s.tid === 'natt');
      hint.textContent = harNattVaxt
        ? 'Tips: På den här platsen växer sällsynta nattväxter som bara kan skördas under Natt.'
        : 'Tips: Färdigheter växer automatiskt när du utövar dem. Hög mättnad och bra verktyg ökar fångsten.';
    }
  }

  function besokLandmarke(lmId) {
    const lm = (state.landmarken || []).find(l => l.id === lmId);
    const plats = hamtaPlats(state.platsId);
    if (!lm) return;
    lm.besok = (lm.besok || 0) + 1;
    state.slagBonus = (state.slagBonus || 0) + 2; // Upptäckta landmärken ger +2 bonus!
    if (lm.typ === 'fiske' && (plats.fiske || []).length > 0) {
      utforSyssla('fiska');
    } else if (lm.typ === 'jakt' && (plats.jakt || []).length > 0) {
      utforSyssla('jaga');
    } else if (lm.typ === 'skord' && (plats.skord || []).length > 0) {
      utforSyssla('skorda');
    } else {
      framTid(1, 7);
      const scen = typeof Varldsvavare !== 'undefined' ? Varldsvavare.genereraScen(plats, state, varld, 'utforska') : null;
      if (scen) {
        scen.rubrik = `${lm.namn} · ${scen.rubrik}`;
        visaInteraktivHandelse(scen);
      }
      renderaAllt();
    }
  }

  function utforSyssla(typ, extraId = null) {
    const plats = hamtaPlats(state.platsId);
    const vh = aktivVarldshandelse();
    const vhLokal = vh && vh.platser.includes(plats.id);
    const ars = hamtaArstidNu();

    if (typ === 'expedition') {
      startaExpedition(plats);
      return;
    }

    if (typ === 'legend' && extraId && varld.varelser[extraId]) {
      framTid(1, 9);
      startaStrid(varld.varelser[extraId]);
      return;
    }

    if (typ === 'fiska') {
      const tidNamn = DYGN[state.passIdx];
      const bonus = hamtaFardighetsTotal('fiske') + ((state.passIdx === 0 || state.passIdx === 2) ? 1 : 0) + (ars.fiskeBonus || 0) + (vhLokal && vh.fiskeBonus ? vh.fiskeBonus : 0) + (state.slagBonus || 0);
      state.slagBonus = 0;
      framTid(1, 7);
      const slag = t6() + bonus;
      geXP('fiske', 1);
      const mojliga = plats.fiske.filter(f => (f.min_niva || 1) <= hamtaFardighetsTotal('fiske') + 1);
      if (slag >= 7 && mojliga.length > 0) {
        const vald = viktatVal(mojliga);
        const antal = slag >= 12 ? 2 : 1;
        geForemal(vald.foremal, antal);
        const def = hamtaForemalDef(vald.foremal);
        geXP('fiske', 1);
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaFiskeScen(plats, state.vader, tidNamn, true, def, antal).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Du drar upp <strong>${antal} × ${esc(def.namn)}</strong>.</p>`;
        visaHandelseResultat('Lyckat fiske', scenHtml);
      } else {
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaFiskeScen(plats, state.vader, tidNamn, false, null, 0).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Nappen uteblir denna gång.</p>`;
        visaHandelseResultat('Stilla vatten, tom korg', scenHtml);
      }
      renderaAllt();
      return;
    }

    if (typ === 'jaga') {
      const tidNamn = DYGN[state.passIdx];
      const bonus = hamtaFardighetsTotal('jakt') + (ars.jaktBonus || 0) + (vhLokal && vh.jaktBonus ? vh.jaktBonus : 0) + (state.slagBonus || 0);
      state.slagBonus = 0;
      framTid(1, 9);
      geXP('jakt', 1);
      const fiender = (plats.fiender || []).map(id => varld.varelser[id]).filter(v => v && !v.legendarisk);
      if (plats.fara >= 3 && fiender.length > 0 && Math.random() < 0.25) {
        const fi = fiender[slumpInt(0, fiender.length - 1)];
        visaToast(`Spårningen leder dig rakt på: ${fi.namn}!`, 'danger');
        startaStrid(fi);
        return;
      }
      const slag = t6() + bonus;
      const mojliga = plats.jakt.filter(j => (j.min_niva || 1) <= hamtaFardighetsTotal('jakt') + 1);
      if (slag >= 7 && mojliga.length > 0) {
        const vald = viktatVal(mojliga);
        const antal = slag >= 12 ? 2 : 1;
        geForemal(vald.foremal, antal);
        const def = hamtaForemalDef(vald.foremal);
        geXP('jakt', 1);
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaJaktScen(plats, state.vader, tidNamn, true, def, antal).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Du återvänder med <strong>${antal} × ${esc(def.namn)}</strong>.</p>`;
        visaHandelseResultat('God jaktlycka', scenHtml);
      } else {
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaJaktScen(plats, state.vader, tidNamn, false, null, 0).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Viltet försvinner in i snåren.</p>`;
        visaHandelseResultat('Spåren kallnar i vinden', scenHtml);
      }
      renderaAllt();
      return;
    }

    if (typ === 'skorda') {
      const tidNamn = DYGN[state.passIdx];
      const bonus = hamtaFardighetsTotal('orter') + (ars.skordBonus || 0) + (vhLokal && vh.skordBonus ? vh.skordBonus : 0) + (state.slagBonus || 0);
      state.slagBonus = 0;
      const arNatt = state.passIdx === 3;
      framTid(1, 6);
      geXP('orter', 1);
      const mojliga = plats.skord.filter(s => {
        if (s.tid === 'natt' && !arNatt) return false;
        if (s.tid === 'dag' && arNatt) return false;
        return (s.min_niva || 1) <= hamtaFardighetsTotal('orter') + 1;
      });
      const slag = t6() + bonus;
      if (slag >= 7 && mojliga.length > 0) {
        const vald = viktatVal(mojliga);
        const antal = slag >= 12 ? 2 : 1;
        geForemal(vald.foremal, antal);
        const def = hamtaForemalDef(vald.foremal);
        geXP('orter', 1);
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaSkordScen(plats, state.vader, tidNamn, true, def, antal).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Du bärgar <strong>${antal} × ${esc(def.namn)}</strong>.</p>`;
        visaHandelseResultat('Rik örtskörd', scenHtml);
      } else {
        const scenHtml = typeof Reseskildring !== 'undefined'
          ? Reseskildring.skapaSkordScen(plats, state.vader, tidNamn, false, null, 0).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
          : `<p>Du finner inga brukbara växter denna gång.</p>`;
        visaHandelseResultat('Få fynd i marken', scenHtml);
      }
      renderaAllt();
      return;
    }

    if (typ === 'utforska') {
      framTid(1, 8);
      geXP('vildmark', 1);
      if (!Array.isArray(state.landmarken)) state.landmarken = [];
      const harAntalLm = state.landmarken.filter(l => l.platsId === plats.id).length;

      // 25% chans att upptäcka ett helt nytt, bestående landmärke på kartan (upp till 4 per region)!
      if (typeof Varldsvavare !== 'undefined' && harAntalLm < 4 && Math.random() < 0.28) {
        const nyttLm = Varldsvavare.genereraLandmarke(plats, state.landmarken);
        if (nyttLm) {
          state.landmarken.push(nyttLm);
          laggLogg(`Upptäckte ett nytt landmärke kring ${plats.namn}: ${nyttLm.namn}.`);
          spara();
          visaToast(`Nytt landmärke ritat på kartan: ${nyttLm.namn}!`, 'gold');
          visaHandelseResultat(`Nytt landmärke upptäckt: ${nyttLm.namn}`,
            `${esc(nyttLm.beskrivning)}<br><br><em>Du ritar noggrant in <strong>${esc(nyttLm.namn)}</strong> på din egen karta. Du kan nu när som helst återvända dit från Vildmark &amp; Sysslor med förbättrade chanser!</em>`
          );
          renderaAllt();
          return;
        }
      }

      // 20% slumpmässigt vägfararmöte på platsen, 35% handskriven händelse, 25% prosedurell scen, 20% varelsemöte
      const r = Math.random();
      const handelser = (varld.handelser || []).filter(h => h.typ === 'utforska' && (h.platser.includes(plats.id) || h.platser.includes('alla')));
      const fiender = (plats.fiender || []).map(id => varld.varelser[id]).filter(v => v && !v.legendarisk);

      if (r < 0.22 && typeof SamtalsMotor !== 'undefined') {
        const biom = typeof Varldsvavare !== 'undefined' ? Varldsvavare.hamtaBiom(plats.id) : 'flod';
        oppnaVagfararePaPlats(SamtalsMotor.slumpaVagfarare(biom), plats);
      } else if (r < 0.58 && handelser.length > 0) {
        const h = handelser[slumpInt(0, handelser.length - 1)];
        visaInteraktivHandelse(h);
      } else if (r < 0.80 && typeof Varldsvavare !== 'undefined') {
        const gen = Varldsvavare.genereraScen(plats, state, varld, 'utforska');
        visaInteraktivHandelse(gen);
      } else if (fiender.length > 0) {
        const fi = fiender[slumpInt(0, fiender.length - 1)];
        startaStrid(fi);
      } else {
        const mynt = slumpInt(2, 5 + plats.fara * 3);
        state.silver += mynt;
        visaHandelseResultat('Ett oväntat fynd',
          `Längs en halvt övervuxen sidostig finner du ett väderbitet röse och en kvarlämnad läderpung med <strong>${mynt} silvermynt</strong> samt gamla kartanteckningar om trakten.`
        );
      }
      renderaAllt();
    }
  }

  // ============================================================
  // HÄNDELSEPANEL (HANDSKRIVNA MÖTEN & RESULTAT)
  // ============================================================
  function visaHandelseResultat(rubrik, htmlText, extraBtnsHtml = '', onBind = null) {
    const panel = document.getElementById('ow-event-panel');
    if (!panel) return;
    panel.style.display = 'block';
    const bodyHtml = htmlText.trim().startsWith('<p>') ? htmlText : `<p>${htmlText}</p>`;
    panel.innerHTML = `
      <h3>${esc(rubrik)}</h3>
      <div class="para-text">${bodyHtml}</div>
      <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center">
        ${extraBtnsHtml}
        <button type="button" class="btn btn-sm" id="ow-btn-stang-ev">${extraBtnsHtml ? 'Stanna här först' : 'Fortsätt'}</button>
      </div>
    `;
    panel.querySelector('#ow-btn-stang-ev')?.addEventListener('click', stangHandelse);
    if (typeof onBind === 'function') onBind(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function visaInteraktivHandelse(h) {
    const panel = document.getElementById('ow-event-panel');
    if (!panel) return;
    panel.style.display = 'block';
    const stycken = String(h.text || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
    panel.innerHTML = `
      <h3>${esc(h.rubrik)}</h3>
      <div class="para-text">${stycken}</div>
      <div class="ow-event-choices">
        ${h.val.map((v, idx) => {
          const tagg = v.fardighet ? ` <em>(${FARDIGHET_NAMN[v.fardighet] || v.fardighet} · svårighet ${v.svarighet})</em>` : '';
          return `<button type="button" class="val-knapp" data-hval="${idx}">${esc(v.text)}${tagg}</button>`;
        }).join('')}
      </div>
    `;
    panel.querySelectorAll('[data-hval]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = h.val[parseInt(btn.dataset.hval, 10)];
        utforHandelseVal(h.rubrik, v);
      });
    });
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function appliceraHandelseEffekt(eff) {
    if (!eff) return;
    if (eff.kp) state.kp = Math.max(1, Math.min(state.kpMax, state.kp + eff.kp));
    if (eff.silver) state.silver = Math.max(0, state.silver + eff.silver);
    if (eff.mattnad) state.mattnad = Math.max(0, Math.min(100, state.mattnad + eff.mattnad));
    if (eff.foremal) geForemal(eff.foremal, eff.antal || 1);
    if (eff.rykte) {
      state.rykte[state.platsId] = (state.rykte[state.platsId] || 0) + eff.rykte;
    }
    if (eff.xp) {
      Object.entries(eff.xp).forEach(([fid, x]) => geXP(fid, x));
    }
    if (eff.relation) {
      Object.entries(eff.relation).forEach(([nid, d]) => andraRelation(nid, d));
    }
    if (eff.marke) {
      geKronikemarke(eff.marke);
    }
    spara();
  }

  function utforHandelseVal(rubrik, val) {
    if (val.strid_varelse && varld.varelser[val.strid_varelse]) {
      stangHandelse();
      startaStrid(varld.varelser[val.strid_varelse]);
      return;
    }

    if (val.fardighet && val.svarighet) {
      const fTotal = hamtaFardighetsTotal(val.fardighet);
      const t = t6();
      const extra = state.slagBonus || 0;
      state.slagBonus = 0;
      const tot = t + fTotal + extra;
      geXP(val.fardighet, 2);
      if (tot >= val.svarighet) {
        appliceraHandelseEffekt(val.lyckad_effekt);
        visaHandelseResultat(`${rubrik} — Lyckat!`,
          `${esc(val.lyckad_text || 'Det gick vägen!')}<div class="ow-event-result">Slag: ${t} + ${fTotal}${extra ? ` + ${extra}` : ''} = ${tot} (krav ${val.svarighet})</div>`
        );
      } else {
        appliceraHandelseEffekt(val.misslyckad_effekt);
        if (val.misslyckad_effekt && val.misslyckad_effekt.strid_varelse && varld.varelser[val.misslyckad_effekt.strid_varelse]) {
          stangHandelse();
          visaToast(val.misslyckad_text || 'Ett oväntat angrepp!', 'danger');
          startaStrid(varld.varelser[val.misslyckad_effekt.strid_varelse]);
          return;
        }
        visaHandelseResultat(`${rubrik} — Misslyckat`,
          `${esc(val.misslyckad_text || 'Det gick snett.')}<div class="ow-event-result">Slag: ${t} + ${fTotal}${extra ? ` + ${extra}` : ''} = ${tot} (krav ${val.svarighet})</div>`
        );
      }
    } else {
      appliceraHandelseEffekt(val.effekt);
      visaHandelseResultat(rubrik, esc(val.resultat_text || 'Du fortsätter din färd.'));
    }
    renderaAllt();
  }

  function stangHandelse() {
    const panel = document.getElementById('ow-event-panel');
    if (panel) panel.style.display = 'none';
  }

  function stangStoryPanel() {
    const panel = document.getElementById('ow-story-panel');
    if (panel) panel.style.display = 'none';
  }

  // ============================================================
  // LOKALA SIDOKRÖNIKOR & NAMNGIVNA KARAKTÄRER PÅ PLATSEN
  // ============================================================
  function renderaLokalaKronikorOchFolk(plats) {
    const wrap = document.getElementById('ow-local-stories');
    if (!wrap) return;

    const tillgangligaKronikor = [];
    (kronikaData.kronikor || []).forEach(k => {
      const st = (state.kronikaStatus || {})[k.id];
      if (st && st.klar) return;
      if (!st) {
        if (k.start_plats === plats.id) {
          tillgangligaKronikor.push({ kronika: k, kapitel: k.kapitel[0], arNy: true });
        }
      } else {
        const kap = k.kapitel.find(c => c.nr === st.kapitel);
        if (kap && kap.plats === plats.id) {
          tillgangligaKronikor.push({ kronika: k, kapitel: kap, arNy: false });
        }
      }
    });

    const folkHar = (kronikaData.karaktarer || []).filter(npc => hamtaKaraktarPlats(npc) === plats.id);
    const stadProf = (typeof StadslivMotor !== 'undefined') ? StadslivMotor.hamtaStadProfil(plats.id) : null;
    const stadAntal = stadProf?.myller || 3;
    const dynFolk = (typeof SamtalsMotor !== 'undefined' && typeof SamtalsMotor.genereraStadsbesokare === 'function')
      ? (plats.typ === 'stad'
        ? SamtalsMotor.genereraStadsbesokare(plats, state, varld, hamtaArstidNu(), stadAntal)
        : (((state.dag + state.passIdx + plats.fara) % 3 === 0)
          ? SamtalsMotor.genereraStadsbesokare(plats, state, varld, hamtaArstidNu(), 1)
          : []))
      : [];

    if (tillgangligaKronikor.length === 0 && folkHar.length === 0 && dynFolk.length === 0) {
      wrap.style.display = 'none';
      wrap.innerHTML = '';
      return;
    }

    let html = '';
    if (tillgangligaKronikor.length > 0) {
      html += `<div class="ow-local-group-label">✦ Sidokrönika tillgänglig här</div>`;
      html += tillgangligaKronikor.map(({ kronika, kapitel, arNy }) => `
        <div class="ow-chronicle-banner">
          <div class="ow-chronicle-banner-info">
            <div class="ow-chronicle-eyebrow">${arNy ? 'Ny sidokrönika' : 'Fortsätt sidokrönika'} &bull; ${esc(kronika.underrubrik || '')}</div>
            <h4>${esc(kronika.titel)} — ${esc(kapitel.rubrik)}</h4>
            <p>${esc(kapitel.ledtrad || '')}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-oppna-kronika="${kronika.id}">
            ✦ ${arNy ? 'Inled krönikan' : 'Fortsätt kapitel'}
          </button>
        </div>
      `).join('');
    }

    if (folkHar.length > 0 || dynFolk.length > 0) {
      const rubrikRad = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <div class="ow-local-group-label" style="margin:0">Människor i ${esc(plats.namn)} just nu (${DYGN[state.passIdx].toLowerCase()})</div>
          ${plats.typ === 'stad' ? `<button type="button" class="btn btn-sm" id="ow-btn-strova-folk" style="padding:0.15rem 0.55rem;font-size:0.72rem">Ströva vidare efter nya ansikten (1 pass)</button>` : ''}
        </div>
      `;
      const fastaKort = folkHar.map(npc => {
        const rel = relationEtikett((state.relationer || {})[npc.id] || 0);
        const arFolje = state.foljeslagare === npc.id;
        return `
          <div class="ow-npc-card" style="border-color:var(--ink-gold)">
            <div>
              <div class="ow-npc-card-top">
                <h4>✦ ${esc(npc.namn)}</h4>
                <span class="ow-rel-pill ${rel.cls}">${arFolje ? '✦ Följeslagare' : rel.text}</span>
              </div>
              <p>${esc(npc.titel)}</p>
            </div>
            <button type="button" class="btn btn-sm" data-tala-npc="${npc.id}">Tala med ${esc(npc.namn.split(' ')[0])}</button>
          </div>
        `;
      });
      const dynKort = dynFolk.map((p, idx) => `
        <div class="ow-npc-card">
          <div>
            <div class="ow-npc-card-top">
              <h4>${esc(p.namn)}</h4>
              <span class="ow-rel-pill${p.arAterseende ? ' rel-van' : ''}">${p.arAterseende ? '✦ Känner igen dig' : 'Stadsbo / Gäst'}</span>
            </div>
            <p>${esc(p.titel)}</p>
          </div>
          <button type="button" class="btn btn-sm" data-tala-dyn="${idx}">Tala med ${esc(p.namn.split(' ')[0])}</button>
        </div>
      `);
      html += rubrikRad + `<div class="ow-npc-strip">${fastaKort.concat(dynKort).join('')}</div>`;
    }

    wrap.innerHTML = html;
    wrap.style.display = 'flex';

    wrap.querySelectorAll('[data-oppna-kronika]').forEach(btn => {
      btn.addEventListener('click', () => oppnaKronikaKapitel(btn.dataset.oppnaKronika));
    });
    wrap.querySelectorAll('[data-tala-npc]').forEach(btn => {
      btn.addEventListener('click', () => oppnaKaraktarSamtal(btn.dataset.talaNpc));
    });
    wrap.querySelectorAll('[data-tala-dyn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pers = dynFolk[parseInt(btn.dataset.talaDyn, 10)];
        if (pers) oppnaDynamiskPersonSamtal(pers, plats);
      });
    });
    wrap.querySelector('#ow-btn-strova-folk')?.addEventListener('click', () => {
      if (!state.stadsStrov) state.stadsStrov = {};
      state.stadsStrov[plats.id] = (state.stadsStrov[plats.id] || 0) + 1;
      framTid(1, 3);
      stangStoryPanel();
      visaToast(`Du strövar vidare genom ${plats.namn} och ser nya ansikten på gatorna.`, 'gold');
      renderaAllt();
    });
  }

  function sparaBekant(pers, plats) {
    if (!state || !pers) return;
    if (!Array.isArray(state.bekanta)) state.bekanta = [];
    const bef = state.bekanta.find(b => b.id === pers.id);
    if (bef) {
      bef.motesAntal = (bef.motesAntal || 1) + 1;
    } else {
      state.bekanta.unshift({
        id: pers.id,
        namn: pers.namn,
        titel: pers.titel.split(' (')[0],
        hemPlats: pers.hemPlats || plats.id,
        hemNamn: pers.hemNamn || plats.namn,
        villFardighet: pers.vill_lara?.fardighet || 'vildmark',
        utseende: pers.utseende,
        motesAntal: 1
      });
      if (state.bekanta.length > 18) state.bekanta.length = 18;
    }
    spara();
  }

  function oppnaDynamiskPersonSamtal(pers, plats) {
    const panel = document.getElementById('ow-story-panel');
    if (!panel || !pers) return;

    stangHandelse();
    sparaBekant(pers, plats);

    const moteKey = `${pers.id}|d${state.dag}`;
    if (!state.dynMoteState) state.dynMoteState = {};
    if (!state.dynMoteState[moteKey]) {
      state.dynMoteState[moteKey] = { rykte: false, beratta: false, lartIn: false, lartUt: false, arende: false, salt: false, kopt: false, svarHtml: '' };
    }
    const dm = state.dynMoteState[moteKey];

    function rendera() {
      const introHtml = String(pers.intro || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
      const utNiva = hamtaFardighetsTotal(pers.vill_lara.fardighet);
      const kanLaraUt = utNiva >= pers.vill_lara.minNiva && !dm.lartUt;

      const saljVaraId = Object.keys(state.inv || {}).find(fid => {
        const d = hamtaForemalDef(fid);
        return d && d.kategori !== 'fardmedel' && (d.tagg === pers.koper_tagg || d.tagg === 'fisk' || d.tagg === 'kott');
      });
      const saljDef = saljVaraId ? hamtaForemalDef(saljVaraId) : null;
      const saljPris = saljDef ? Math.max(2, Math.round(saljDef.pris * 1.05)) : 0;
      const kopDef = pers.saljer_id ? hamtaForemalDef(pers.saljer_id) : null;

      const dynPort = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKaraktarPortratt(pers.id, pers.titel) : '';
      panel.style.display = 'block';
      panel.innerHTML = `
        <div class="ow-story-panel-header">
          <div class="ow-npc-portrait-wrap">
            ${dynPort ? `<img src="${dynPort}" alt="${esc(pers.namn)}" class="tusch-plate ow-npc-portrait-img">` : ''}
            <div>
              <div class="ow-chronicle-eyebrow">${esc(pers.titel)}${pers.arAterseende ? ' &bull; ✦ Gammal bekant' : ''}</div>
              <h2>${esc(pers.namn)}</h2>
              <div class="ow-story-sub">${esc(pers.utseende)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="ow-dyn-close">Ta farväl</button>
        </div>
        <div class="para-text">${dm.svarHtml || introHtml}</div>
        <div class="ow-npc-actions">
          <button type="button" class="btn btn-sm" data-dyn="rykte" ${dm.rykte ? 'disabled' : ''}>Rykten &amp; handelstips</button>
          <button type="button" class="btn btn-sm" data-dyn="beratta" ${dm.beratta ? 'disabled' : ''}>Dela dina upplevelser</button>
          ${pers.arende ? `
            <button type="button" class="btn btn-sm" data-dyn="arende" ${dm.arende ? 'disabled' : ''}>
              ${dm.arende ? 'Ärende utfört' : `✦ Hjälp till: ${esc(pers.arende.text.slice(0, 44))}... (${esc(FARDIGHET_NAMN[pers.arende.fard]?.split(' ')[0] || pers.arende.fard)} · sv ${pers.arende.sv})`}
            </button>
          ` : ''}
          <button type="button" class="btn btn-sm" data-dyn="larain" ${dm.lartIn ? 'disabled' : ''}>
            ${dm.lartIn ? 'Lärdom tagen' : `Lär dig ${esc(FARDIGHET_NAMN[pers.kan_lara_ut.fardighet])} (${pers.kan_lara_ut.pris} Ag)`}
          </button>
          <button type="button" class="btn btn-sm${kanLaraUt ? ' btn-primary' : ''}" data-dyn="laraut" ${kanLaraUt ? '' : 'disabled'}>
            ${dm.lartUt
              ? 'Undervisning klar'
              : (utNiva >= pers.vill_lara.minNiva
                ? `✦ Lär ut ${esc(FARDIGHET_NAMN[pers.vill_lara.fardighet])} (+${pers.vill_lara.lon} Ag)`
                : `Lär ut ${esc(FARDIGHET_NAMN[pers.vill_lara.fardighet])} (kräver nivå ${pers.vill_lara.minNiva}, du har ${utNiva})`)}
          </button>
          ${saljDef && !dm.salt ? `<button type="button" class="btn btn-sm" data-dyn="salj" data-fid="${saljVaraId}">Sälj 1 ${esc(saljDef.namn)} (+${saljPris} Ag)</button>` : ''}
          ${kopDef && !dm.kopt ? `<button type="button" class="btn btn-sm" data-dyn="kop">Köp 1 ${esc(kopDef.namn)} (${pers.saljer_pris} Ag)</button>` : ''}
        </div>
      `;

      panel.querySelector('#ow-dyn-close')?.addEventListener('click', () => {
        stangStoryPanel();
        renderaAllt();
      });

      panel.querySelectorAll('[data-dyn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.dyn;
          if (act === 'rykte') {
            dm.rykte = true;
            const tips = SamtalsMotor.skapaRykteOchTips(plats, state, varld, kronikaData);
            dm.svarHtml = `<p>${esc(pers.rykte)}</p>` + tips.map(t => `<p>${esc(t)}</p>`).join('');
            geXP('handel', 1);
          } else if (act === 'beratta') {
            dm.beratta = true;
            const upp = SamtalsMotor.skapaUpplevelseBerattelse(state, varld, markeMap);
            const mynt = slumpInt(3, 6 + upp.niv * 3);
            state.silver += mynt;
            state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 1;
            geXP('handel', 1);
            dm.svarHtml = `<p><strong>Du berättar om: ${esc(upp.rubrik)}</strong></p><p>${esc(upp.berattelse)}</p><p><em>${esc(pers.namn)} tackar för en livfull skildring, bjuder på något varmt och sticker ${mynt} silvermynt i din hand. Ditt rykte i ${esc(plats.namn)} växer.</em></p>`;
            visaToast(`God berättelse! +${mynt} silver & +1 rykte i ${plats.namn}.`, 'gold');
          } else if (act === 'arende' && pers.arende) {
            dm.arende = true;
            const fTot = hamtaFardighetsTotal(pers.arende.fard);
            const t = t6();
            const tot = t + fTot;
            geXP(pers.arende.fard, 2);
            if (tot >= pers.arende.sv) {
              state.silver += pers.arende.lon;
              state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 1;
              dm.svarHtml = `<p>Du tar dig an uppgiften med säkra händer — ${esc(pers.arende.text.toLowerCase())}. Arbetet går smidigt (${t} + ${fTot} = ${tot} mot krav ${pers.arende.sv}), och en lättad ${esc(pers.namn)} betalar dig <strong>${pers.arende.lon} silvermynt</strong> och sprider gott ord om dig i ${esc(plats.namn)}.</p>`;
              visaToast(`Ärende utfört! +${pers.arende.lon} silver & +1 rykte.`, 'gold');
            } else {
              dm.svarHtml = `<p>Du gör ett tappert försök (${t} + ${fTot} = ${tot} mot krav ${pers.arende.sv}), men arbetet kärvar mer än väntat. ${esc(pers.namn)} skakar milt på huvudet men tackar dig ändå för besväret med ett par slantar.</p>`;
              state.silver += 2;
            }
          } else if (act === 'larain') {
            if (state.silver < pers.kan_lara_ut.pris) return visaToast('Inte tillräckligt med silver.', 'danger');
            state.silver -= pers.kan_lara_ut.pris;
            dm.lartIn = true;
            geXP(pers.kan_lara_ut.fardighet, 3);
            framTid(1, 4);
            dm.svarHtml = `<p>${esc(pers.kan_lara_ut.text)}</p>`;
            visaToast(`Lärde dig av ${pers.namn}! (+3 XP i ${FARDIGHET_NAMN[pers.kan_lara_ut.fardighet]})`, 'gold');
          } else if (act === 'laraut') {
            dm.lartUt = true;
            state.silver += pers.vill_lara.lon;
            state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 1;
            geXP(pers.vill_lara.fardighet, 1);
            framTid(1, 4);
            const scen = SamtalsMotor.skapaUtlarningsScen(pers.vill_lara.fardighet, pers.namn, pers.vill_lara.lon);
            dm.svarHtml = `<p>${esc(scen)}</p>`;
            laggLogg(`Undervisade ${pers.namn} i ${plats.namn} (+${pers.vill_lara.lon} silver).`);
            visaToast(`Undervisade ${pers.namn}! +${pers.vill_lara.lon} silver & +1 rykte.`, 'gold');
          } else if (act === 'salj') {
            const fid = btn.dataset.fid;
            const def = hamtaForemalDef(fid);
            if (!def || !taForemal(fid, 1)) return;
            const pris = Math.max(2, Math.round(def.pris * 1.05));
            state.silver += pris;
            dm.salt = true;
            geXP('handel', 1);
            dm.svarHtml = `<p>${esc(pers.namn)} betalar genast ${pris} silvermynt för din ${esc(def.namn.toLowerCase())}. ”Bättre färskvara än vad som ligger på torgstånden idag!”</p>`;
            visaToast(`Sålde ${def.namn} direkt till ${pers.namn} (+${pris} Ag).`, 'gold');
          } else if (act === 'kop') {
            if (state.silver < pers.saljer_pris) return visaToast('Inte tillräckligt med silver.', 'danger');
            state.silver -= pers.saljer_pris;
            geForemal(pers.saljer_id, 1);
            dm.kopt = true;
            const kDef = hamtaForemalDef(pers.saljer_id);
            dm.svarHtml = `<p>Du byter ${pers.saljer_pris} silvermynt mot en färsk ${esc(kDef ? kDef.namn.toLowerCase() : 'vara')} direkt ur ${esc(pers.namn)}s korg.</p>`;
            visaToast(`Köpte ${kDef?.namn || 'vara'} av ${pers.namn}.`, 'gold');
          }
          spara();
          renderaSidebar();
          rendera();
        });
      });

      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    rendera();
  }

  function oppnaKronikaKapitel(kronikaId) {
    const k = kronikaMap[kronikaId];
    const panel = document.getElementById('ow-story-panel');
    if (!k || !panel) return;

    stangHandelse();
    const st = (state.kronikaStatus || {})[k.id];
    const kapNr = st ? st.kapitel : 1;
    const kap = k.kapitel.find(c => c.nr === kapNr);
    if (!kap) return;

    const stycken = String(kap.text || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
    const synligaVal = (kap.val || []).map((v, idx) => ({ v, idx })).filter(({ v }) => {
      if (!v.krav_marke) return true;
      return (state.kronikemarken || []).includes(v.krav_marke);
    });

    panel.style.display = 'block';
    panel.innerHTML = `
      <div class="ow-story-panel-header">
        <div>
          <div class="ow-chronicle-eyebrow">✦ Sidokrönika &bull; ${esc(k.titel)}</div>
          <h2>${esc(kap.rubrik)}</h2>
        </div>
        <button type="button" class="btn btn-sm" id="ow-story-close">Lägg undan</button>
      </div>
      <div class="para-text">${stycken}</div>
      <div class="ow-event-choices" style="margin-top:1rem">
        ${synligaVal.map(({ v, idx }) => {
          const markeTagg = v.krav_marke && markeMap[v.krav_marke]
            ? `<span class="ow-marke-badge-inline">✦ ${esc(markeMap[v.krav_marke].namn)}</span>`
            : '';
          const provTagg = v.fardighet
            ? ` <em>(${FARDIGHET_NAMN[v.fardighet] || v.fardighet} · svårighet ${v.svarighet})</em>`
            : '';
          return `<button type="button" class="val-knapp" data-kval="${idx}">${markeTagg}${esc(v.text)}${provTagg}</button>`;
        }).join('')}
      </div>
    `;

    panel.querySelector('#ow-story-close')?.addEventListener('click', stangStoryPanel);
    panel.querySelectorAll('[data-kval]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = kap.val[parseInt(btn.dataset.kval, 10)];
        utforKronikaVal(k, kap, val);
      });
    });
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function utforKronikaVal(k, kap, val) {
    const panel = document.getElementById('ow-story-panel');
    if (!panel) return;
    if (!state.kronikaStatus) state.kronikaStatus = {};

    let utfallRubrik = kap.rubrik;
    let utfallText = '';
    let slagInfo = '';
    let triggadeStrid = null;

    if (val.fardighet && val.svarighet) {
      const fTotal = hamtaFardighetsTotal(val.fardighet);
      const t = t6();
      const extra = state.slagBonus || 0;
      state.slagBonus = 0;
      const tot = t + fTotal + extra;
      geXP(val.fardighet, 2);
      slagInfo = `<div class="ow-event-result">Slag: ${t} + ${fTotal}${extra ? ` + ${extra}` : ''} = ${tot} (krav ${val.svarighet})</div>`;
      if (tot >= val.svarighet) {
        utfallRubrik = `${kap.rubrik} — Lyckat`;
        utfallText = val.lyckad_text || 'Det går vägen.';
        appliceraHandelseEffekt(val.lyckad_effekt);
        if (val.lyckad_effekt?.strid_varelse && varld.varelser[val.lyckad_effekt.strid_varelse]) {
          triggadeStrid = varld.varelser[val.lyckad_effekt.strid_varelse];
        }
      } else {
        utfallRubrik = `${kap.rubrik} — Motstånd`;
        utfallText = val.misslyckad_text || 'Vägarna bjuder hårdare motstånd än du trodde.';
        appliceraHandelseEffekt(val.misslyckad_effekt);
        if (val.misslyckad_effekt?.strid_varelse && varld.varelser[val.misslyckad_effekt.strid_varelse]) {
          triggadeStrid = varld.varelser[val.misslyckad_effekt.strid_varelse];
        }
      }
    } else {
      utfallText = val.resultat_text || 'Ditt val formar fortsättningen.';
      appliceraHandelseEffekt(val.effekt);
      if (val.strid_varelse && varld.varelser[val.strid_varelse]) {
        triggadeStrid = varld.varelser[val.strid_varelse];
      }
    }

    let nastaHtml = '';
    if (val.slutar_kronika || !val.nasta_kapitel) {
      state.kronikaStatus[k.id] = { kapitel: kap.nr, klar: true, utgang: val.text };
      laggLogg(`Avslutade sidokrönikan "${k.titel}".`);
      nastaHtml = `<div class="ow-mark-reaction"><strong>✦ Sidokrönika fullbordad:</strong> ${esc(k.titel)} har nått sitt slut. Ditt vägval ger eko över Altrond.</div>`;
    } else {
      state.kronikaStatus[k.id] = { kapitel: val.nasta_kapitel, klar: false };
      const nastaKap = k.kapitel.find(c => c.nr === val.nasta_kapitel);
      if (nastaKap) {
        const malNamn = hamtaPlats(nastaKap.plats).namn;
        laggLogg(`${k.titel} (${kap.rubrik}): Nästa spår pekar mot ${malNamn}.`);
        nastaHtml = `<div class="ow-mark-reaction"><strong>Nästa spår i krönikan (${esc(malNamn)}):</strong> ${esc(nastaKap.ledtrad || '')}</div>`;
      }
    }

    framTid(1, 5);
    spara();

    const utfallStycken = String(utfallText).split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
    panel.style.display = 'block';
    panel.innerHTML = `
      <div class="ow-story-panel-header">
        <div>
          <div class="ow-chronicle-eyebrow">✦ Sidokrönika &bull; ${esc(k.titel)}</div>
          <h2>${esc(utfallRubrik)}</h2>
        </div>
      </div>
      <div class="para-text">${utfallStycken}</div>
      ${slagInfo}
      ${nastaHtml}
      <div style="margin-top:0.85rem">
        <button type="button" class="btn btn-primary btn-sm" id="ow-story-done">Fortsätt vandringen</button>
      </div>
    `;
    panel.querySelector('#ow-story-done')?.addEventListener('click', () => {
      stangStoryPanel();
      renderaAllt();
    });

    renderaSidebar();
    if (triggadeStrid) {
      startaStrid(triggadeStrid);
    }
  }

  function oppnaKaraktarSamtal(npcId, extraSvarHtml = '') {
    const npc = karaktarMap[npcId];
    const panel = document.getElementById('ow-story-panel');
    if (!npc || !panel) return;

    stangHandelse();
    if (!state.mottaKaraktarer) state.mottaKaraktarer = [];
    const arForsta = !state.mottaKaraktarer.includes(npc.id);
    if (arForsta) {
      state.mottaKaraktarer.push(npc.id);
      if (!state.relationer[npc.id]) state.relationer[npc.id] = 1;
      laggLogg(`Mötte ${npc.namn} (${npc.titel}) i ${hamtaPlats(state.platsId).namn}.`);
      spara();
    }

    const relPoang = (state.relationer || {})[npc.id] || 0;
    const rel = relationEtikett(relPoang);
    const arFolje = state.foljeslagare === npc.id;

    // Kontrollera om karaktären reagerar på något av spelarens Krönikemärken!
    let markeReaktionHtml = '';
    if (npc.marke_reaktioner && (state.kronikemarken || []).length > 0) {
      const matchId = (state.kronikemarken || []).find(mid => npc.marke_reaktioner[mid]);
      if (matchId) {
        const mNamn = markeMap[matchId]?.namn || matchId;
        markeReaktionHtml = `
          <div class="ow-mark-reaction">
            <strong>✦ ${esc(npc.namn)} känner igen ditt rykte (${esc(mNamn)}):</strong><br>
            ”${esc(npc.marke_reaktioner[matchId])}”
          </div>
        `;
      }
    }

    const introStycken = String(npc.intro_text || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
    const kanTrana = (state.dag - ((state.npcTranadDag || {})[npc.id] || -99)) >= 3;
    const kanGeGava = (state.dag - ((state.npcGavaDag || {})[npc.id] || -99)) >= 2;
    const kanDela = (state.dag - ((state.npcDelatDag || {})[npc.id] || -99)) >= 3;
    const kanUtlara = (state.dag - ((state.npcUtlartDag || {})[npc.id] || -99)) >= 4;
    const villLara = (typeof SamtalsMotor !== 'undefined' && SamtalsMotor.NPC_VILL_LARA) ? SamtalsMotor.NPC_VILL_LARA[npc.id] : null;
    const spelarUtlNiva = villLara ? hamtaFardighetsTotal(villLara.fardighet) : 0;
    const harUtlNiva = villLara && spelarUtlNiva >= villLara.minNiva;
    const gavaVal = (npc.favorit_foremal || []).filter(fid => antalAv(fid) > 0);
    const fNamn = FARDIGHET_NAMN[npc.fardighet] || npc.fardighet;

    // Finns en sidokrönika knuten till denna karaktär på denna plats just nu?
    const koppladKronika = (kronikaData.kronikor || []).find(k => {
      if (k.karaktar_id !== npc.id) return false;
      const st = (state.kronikaStatus || {})[k.id];
      if (st && st.klar) return false;
      if (!st) return k.start_plats === state.platsId;
      const kap = k.kapitel.find(c => c.nr === st.kapitel);
      return kap && kap.plats === state.platsId;
    });

    const npcPort = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKaraktarPortratt(npc.id, npc.titel) : '';
    panel.style.display = 'block';
    panel.innerHTML = `
      <div class="ow-story-panel-header">
        <div class="ow-npc-portrait-wrap">
          ${npcPort ? `<img src="${npcPort}" alt="${esc(npc.namn)}" class="tusch-plate ow-npc-portrait-img">` : ''}
          <div>
            <div class="ow-chronicle-eyebrow">${esc(npc.titel)} &bull; <span class="ow-rel-pill ${rel.cls}">${rel.text}</span></div>
            <h2>${esc(npc.namn)}</h2>
            <div class="ow-story-sub">${esc(npc.utseende)}</div>
          </div>
        </div>
        <button type="button" class="btn btn-sm" id="ow-npc-close">Ta farväl</button>
      </div>
      <div class="para-text">${extraSvarHtml || introStycken}</div>
      ${markeReaktionHtml}
      <div class="ow-npc-actions">
        <button type="button" class="btn btn-sm" id="ow-npc-prata">Prata om rykten &amp; handelstips</button>
        <button type="button" class="btn btn-sm" id="ow-npc-dela" ${kanDela ? '' : 'disabled'}>
          ${kanDela ? 'Dela med dig av dina upplevelser' : 'Redan berättat nyligen'}
        </button>
        <button type="button" class="btn btn-sm" id="ow-npc-trana" ${kanTrana ? '' : 'disabled'}>
          ${kanTrana ? `Lär dig ${esc(fNamn)} (${npc.tranings_pris} Ag)` : `Lärdom vilande (${3 - (state.dag - ((state.npcTranadDag || {})[npc.id] || 0))} d)`}
        </button>
        ${villLara ? `
          <button type="button" class="btn btn-sm${harUtlNiva && kanUtlara ? ' btn-primary' : ''}" id="ow-npc-utlara" ${harUtlNiva && kanUtlara ? '' : 'disabled'} title="${esc(villLara.anledning)}">
            ${!kanUtlara
              ? `Redan undervisat (${4 - (state.dag - ((state.npcUtlartDag || {})[npc.id] || 0))} d)`
              : (harUtlNiva
                ? `✦ Lär ut ${esc(FARDIGHET_NAMN[villLara.fardighet] || villLara.fardighet)} (+${villLara.lon} Ag)`
                : `Lär ut ${esc(FARDIGHET_NAMN[villLara.fardighet] || villLara.fardighet)} (kräver nivå ${villLara.minNiva}, du har ${spelarUtlNiva})`)}
          </button>
        ` : ''}
        ${gavaVal.map(fid => {
          const def = hamtaForemalDef(fid);
          return `<button type="button" class="btn btn-sm" data-npc-gava="${fid}" ${kanGeGava ? '' : 'disabled'}>Skänk ${esc(def?.namn || fid)}</button>`;
        }).join('')}
        ${arFolje
          ? `<button type="button" class="btn btn-sm" id="ow-npc-skilj">Skiljs åt för nu</button>`
          : (relPoang >= 4
            ? `<button type="button" class="btn btn-primary btn-sm" id="ow-npc-folj">✦ Be ${esc(npc.namn.split(' ')[0])} slå följe (+1 ${esc(FARDIGHET_NAMN[npc.folje_fardighet] || npc.folje_fardighet)})</button>`
            : `<button type="button" class="btn btn-sm" disabled title="Bli Vän för att resa tillsammans">Slå följe (kräver Vän)</button>`)}
        ${koppladKronika ? `<button type="button" class="btn btn-primary btn-sm" id="ow-npc-kronika">✦ ${esc(koppladKronika.titel)}</button>` : ''}
      </div>
    `;

    panel.querySelector('#ow-npc-close')?.addEventListener('click', () => {
      stangStoryPanel();
      renderaAllt();
    });

    panel.querySelector('#ow-npc-prata')?.addEventListener('click', () => {
      const lista = npc.samtal || [];
      if (!lista.length) return;
      const idx = (state.npcSamtalIdx[npc.id] || 0) % lista.length;
      state.npcSamtalIdx[npc.id] = idx + 1;
      if ((state.dag - (state.npcSamtalDag[npc.id] || -99)) >= 2) {
        state.npcSamtalDag[npc.id] = state.dag;
        andraRelation(npc.id, 1);
      }
      const tips = typeof SamtalsMotor !== 'undefined'
        ? SamtalsMotor.skapaRykteOchTips(hamtaPlats(state.platsId), state, varld, kronikaData)
        : [];
      const tipsHtml = tips.length ? tips.map(t => `<p>${esc(t)}</p>`).join('') : '';
      spara();
      oppnaKaraktarSamtal(npc.id, `<p><em>${esc(npc.namn)} lutar sig närmare och talar stilla:</em></p><p>”${esc(lista[idx])}”</p>${tipsHtml}`);
    });

    panel.querySelector('#ow-npc-dela')?.addEventListener('click', () => {
      if (typeof SamtalsMotor === 'undefined') return;
      state.npcDelatDag[npc.id] = state.dag;
      const upp = SamtalsMotor.skapaUpplevelseBerattelse(state, varld, markeMap);
      const relGain = upp.niv >= 2 ? 2 : 1;
      andraRelation(npc.id, relGain);
      geXP('handel', 1);
      let bonusRad = '';
      if (upp.niv >= 3) {
        const mynt = slumpInt(6, 11);
        state.silver += mynt;
        bonusRad = `<p><em>Djupt gripen av din berättelse insisterar ${esc(npc.namn)} på att bjuda på ett krus och lägga <strong>${mynt} silvermynt</strong> i din hand som tack för nyheter som få levande kan vittna om.</em></p>`;
      } else if (upp.niv >= 2) {
        geForemal('proviant', 1);
        bonusRad = `<p><em>${esc(npc.namn)} lyssnar uppmärksamt och sticker tacksamt till dig <strong>1 proviant</strong> inför dina kommande vägar.</em></p>`;
      }
      spara();
      oppnaKaraktarSamtal(npc.id, `<p><strong>${esc(upp.rubrik)}</strong></p><p>${esc(upp.berattelse)}</p>${bonusRad}`);
      renderaSidebar();
    });

    panel.querySelector('#ow-npc-utlara')?.addEventListener('click', () => {
      if (!villLara || !harUtlNiva || !kanUtlara || typeof SamtalsMotor === 'undefined') return;
      state.npcUtlartDag[npc.id] = state.dag;
      state.silver += villLara.lon;
      geXP(villLara.fardighet, 1);
      andraRelation(npc.id, 2);
      framTid(1, 5);
      const scen = SamtalsMotor.skapaUtlarningsScen(villLara.fardighet, npc.namn, villLara.lon);
      laggLogg(`Undervisade ${npc.namn} i ${FARDIGHET_NAMN[villLara.fardighet]} och tjänade ${villLara.lon} silver.`);
      visaToast(`Undervisade ${npc.namn} (+${villLara.lon} Ag)!`, 'gold');
      spara();
      oppnaKaraktarSamtal(npc.id, `<p>${esc(scen)}</p>`);
      renderaSidebar();
    });

    panel.querySelector('#ow-npc-trana')?.addEventListener('click', () => {
      if (state.silver < npc.tranings_pris) return visaToast('Du saknar tillräckligt med silver för lärdomen.', 'danger');
      state.silver -= npc.tranings_pris;
      state.npcTranadDag[npc.id] = state.dag;
      geXP(npc.fardighet, 3);
      andraRelation(npc.id, 1);
      framTid(1, 5);
      spara();
      oppnaKaraktarSamtal(npc.id, `<p>${esc(npc.traning_text)}</p>`);
      renderaSidebar();
    });

    panel.querySelectorAll('[data-npc-gava]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.npcGava;
        if (!taForemal(fid, 1)) return;
        state.npcGavaDag[npc.id] = state.dag;
        andraRelation(npc.id, 2);
        spara();
        oppnaKaraktarSamtal(npc.id, `<p>${esc(npc.gava_reaktion)}</p>`);
        renderaSidebar();
      });
    });

    panel.querySelector('#ow-npc-folj')?.addEventListener('click', () => {
      state.foljeslagare = npc.id;
      laggLogg(`${npc.namn} slog följe med dig för den fortsatta färden.`);
      visaToast(`${npc.namn} slår följe med dig!`, 'gold');
      spara();
      oppnaKaraktarSamtal(npc.id, `<p>${esc(npc.namn)} slänger sin packning över axeln med en nick. ”${esc(npc.folje_bonus_text)} Då går vi tillsammans tills våra vägar åter skiljs.”</p>`);
      renderaSidebar();
    });

    panel.querySelector('#ow-npc-skilj')?.addEventListener('click', () => {
      state.foljeslagare = null;
      visaToast(`Du och ${npc.namn} skiljs åt som vänner.`, 'gold');
      spara();
      stangStoryPanel();
      renderaAllt();
    });

    panel.querySelector('#ow-npc-kronika')?.addEventListener('click', () => {
      if (koppladKronika) oppnaKronikaKapitel(koppladKronika.id);
    });

    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ============================================================
  // LEVANDE STADSPULS, KVARTER & KULTURELLA HÖGTIDER (v4.4)
  // ============================================================
  function renderaStadspuls(plats) {
    const wrap = document.getElementById('ow-city-pulse');
    if (!wrap) return;
    if (plats.typ !== 'stad' || typeof StadslivMotor === 'undefined') {
      wrap.style.display = 'none';
      return;
    }
    const prof = StadslivMotor.hamtaStadProfil(plats.id);
    if (!prof) {
      wrap.style.display = 'none';
      return;
    }

    const pulsText = StadslivMotor.hamtaDygnPuls(plats.id, state.passIdx, VADER_NAMN[state.vader]);
    const hogtid = StadslivMotor.hamtaAktivHogtid(plats.id, state.dag);
    const hogtidKey = `${plats.id}|d${state.dag}`;
    const deltogHogtid = !!((state.hogtidDeltog || {})[hogtidKey]);

    let html = `
      <div class="ow-city-pulse-card">
        <div class="ow-city-pulse-top">
          <span class="ow-city-scale-tag">✦ ${esc(prof.storlek)}</span>
          <span class="ow-city-culture-tag">${esc(prof.kultur)}</span>
        </div>
        <p class="ow-city-pulse-text">${esc(pulsText)}</p>
        <div class="ow-city-pulse-actions">
          <button type="button" class="btn btn-primary btn-sm" id="ow-pulse-kvarter">✦ Vandra i stadens 4 kvarter</button>
          <button type="button" class="btn btn-sm" id="ow-pulse-myller">Ströva i folkmyllret (1 pass)</button>
        </div>
      </div>
    `;

    if (hogtid) {
      html += `
        <div class="ow-festival-banner">
          <div>
            <div class="ow-chronicle-eyebrow">✦ Kulturell högtid i ${esc(plats.namn)} idag!</div>
            <h4>${esc(hogtid.namn)}</h4>
            <p>${esc(hogtid.beskrivning)} <em>${esc(hogtid.bonusText)}</em></p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="ow-btn-delta-hogtid" ${deltogHogtid ? 'disabled' : ''}>
            ${deltogHogtid ? 'Redan deltagit idag ✓' : `✦ Delta i högtiden (${FARDIGHET_NAMN[hogtid.fard]?.split(' ')[0] || hogtid.fard} · sv ${hogtid.sv})`}
          </button>
        </div>
      `;
    }

    wrap.innerHTML = html;
    wrap.style.display = 'flex';

    wrap.querySelector('#ow-pulse-kvarter')?.addEventListener('click', () => {
      aktivStadSubtab = 'kvarter';
      bytTab('stad');
      renderaStad(plats);
      document.getElementById('ow-pane-stad')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    wrap.querySelector('#ow-pulse-myller')?.addEventListener('click', () => {
      framTid(1, 3);
      const scen = StadslivMotor.genereraGatuScen(plats, state, markeMap);
      visaInteraktivHandelse(scen);
      renderaSidebar();
    });

    wrap.querySelector('#ow-btn-delta-hogtid')?.addEventListener('click', () => {
      if (!hogtid || deltogHogtid) return;
      if (!state.hogtidDeltog) state.hogtidDeltog = {};
      state.hogtidDeltog[hogtidKey] = true;
      framTid(1, 2);
      const t = t6();
      const fTot = hamtaFardighetsTotal(hogtid.fard);
      const tot = t + fTot;
      geXP(hogtid.xpFard || hogtid.fard, 2);
      state.kp = Math.min(state.kpMax, state.kp + 3);
      state.mattnad = Math.min(100, state.mattnad + 20);
      if (tot >= hogtid.sv) {
        const mynt = slumpInt(hogtid.silver[0], hogtid.silver[1]);
        state.silver += mynt;
        state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 2;
        laggLogg(`Utmärkte dig under ${hogtid.namn} i ${plats.namn} (+${mynt} silver & +2 rykte).`);
        visaHandelseResultat(`✦ ${hogtid.namn} — Jubel i folkmassan!`,
          `<p>Du kliver rakt in i festvimlet under <strong>${esc(hogtid.namn)}</strong> och visar upp dina färdigheter inför hundratals hurrande invånare (${t} + ${fTot} = ${tot} mot krav ${hogtid.sv}). Du belönas med <strong>${mynt} silvermynt</strong>, varm festmat (+3 KP) och ett starkt namn i ${esc(plats.namn)}!</p>`
        );
        visaToast(`Högtidsseger! +${mynt} Ag & +2 rykte.`, 'gold');
      } else {
        state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 1;
        visaHandelseResultat(`✦ ${hogtid.namn} — Fest och gemenskap`,
          `<p>Konkurrensen bland lokalborna är knivskarp (${t} + ${fTot} = ${tot} mot krav ${hogtid.sv}), men du sveps med i musiken, bjuds på varm dryck och festmat (+3 KP) och vinner nya vänner bland åskådarna i ${esc(plats.namn)}.</p>`
        );
        visaToast(`Fin stund under ${hogtid.namn}! (+3 KP & +1 rykte)`, 'gold');
      }
      spara();
      renderaAllt();
    });
  }

  // ============================================================
  // FLIK 2: STAD (KVARTER, VÄRDSHUS, MARKNAD, ANSLAGSTAVLA, EGET HEM)
  // ============================================================
  function renderaStad(plats) {
    const subtabs = document.querySelectorAll('#ow-stad-subtabs [data-subtab]');
    const hemBtn = document.getElementById('ow-btn-subtab-hem');
    if (hemBtn) hemBtn.style.display = plats.hus ? '' : 'none';
    if (!plats.hus && aktivStadSubtab === 'hem') aktivStadSubtab = 'kvarter';

    subtabs.forEach(b => {
      b.classList.toggle('active', b.dataset.subtab === aktivStadSubtab);
      b.onclick = () => {
        aktivStadSubtab = b.dataset.subtab;
        renderaStad(plats);
      };
    });

    const box = document.getElementById('ow-stad-content');
    if (!box) return;

    const prof = (typeof StadslivMotor !== 'undefined') ? StadslivMotor.hamtaStadProfil(plats.id) : null;

    if (aktivStadSubtab === 'kvarter' && prof) {
      const valtId = aktivKvarterMap[plats.id] || prof.kvarter[0].id;
      const kv = prof.kvarter.find(k => k.id === valtId) || prof.kvarter[0];
      aktivKvarterMap[plats.id] = kv.id;

      const aktKey = `${plats.id}|${kv.id}|d${state.dag}`;
      const gjordIdag = !!((state.kvarterAktGjord || {})[aktKey]);

      const kortHtml = prof.kvarter.map(k => {
        const arAktiv = k.id === kv.id;
        const klarMark = ((state.kvarterAktGjord || {})[`${plats.id}|${k.id}|d${state.dag}`]) ? ' <span style="color:var(--ink-gold)">✓</span>' : '';
        return `
          <button type="button" class="ow-district-card${arAktiv ? ' active' : ''}" data-valj-kvarter="${k.id}" aria-pressed="${arAktiv}">
            <div class="ow-district-card-head"><span>${k.ikon}</span> <span>${esc(k.namn)}${klarMark}</span></div>
            <small>${esc(k.underrubrik)}</small>
          </button>
        `;
      }).join('');

      box.innerHTML = `
        <div class="ow-district-grid">${kortHtml}</div>
        <div class="ow-district-active-panel">
          <div class="ow-chronicle-eyebrow">${kv.ikon} ${esc(plats.namn)} &bull; ${esc(prof.kultur)}</div>
          <h3>${esc(kv.namn)}</h3>
          <div class="para-text"><p>${esc(kv.beskrivning)}</p></div>
          <div class="ow-district-actions">
            <button type="button" class="btn btn-primary btn-sm" id="ow-kv-aktivitet" ${gjordIdag ? 'disabled' : ''}>
              ${gjordIdag ? 'Upplevt här idag ✓' : `✦ ${esc(kv.aktivitet.knapp)}`}
            </button>
            <button type="button" class="btn btn-sm" id="ow-kv-myller">Ströva i folkmyllret här (1 pass)</button>
            <button type="button" class="btn btn-sm" id="ow-kv-folk">Tala med någon i vimlet</button>
          </div>
        </div>
      `;

      box.querySelectorAll('[data-valj-kvarter]').forEach(btn => {
        btn.addEventListener('click', () => {
          aktivKvarterMap[plats.id] = btn.dataset.valjKvarter;
          renderaStad(plats);
        });
      });

      box.querySelector('#ow-kv-aktivitet')?.addEventListener('click', () => {
        if (gjordIdag) return;
        if (!state.kvarterAktGjord) state.kvarterAktGjord = {};
        state.kvarterAktGjord[aktKey] = true;
        framTid(1, 3);
        const a = kv.aktivitet;

        if (a.typ === 'vila') {
          state.kp = Math.min(state.kpMax, state.kp + (a.kp || 4));
          if (a.bonusSlag) state.slagBonus = (state.slagBonus || 0) + a.bonusSlag;
          if (a.xpFard) geXP(a.xpFard, 1);
          visaHandelseResultat(`${kv.namn}`,
            `<p>${esc(a.lyckad)}</p><p><em>Du återfår +${a.kp || 4} KP${a.bonusSlag ? ` och får +${a.bonusSlag} på ditt nästa prov` : ''}.</em></p>`
          );
          visaToast(`Återhämtning i ${kv.namn} (+${a.kp || 4} KP)!`, 'gold');
        } else {
          const t = t6();
          const fTot = hamtaFardighetsTotal(a.fard);
          const extra = state.slagBonus || 0;
          state.slagBonus = 0;
          const tot = t + fTot + extra;
          geXP(a.fard, a.xp || 2);
          if (tot >= a.sv) {
            const mynt = a.silver ? slumpInt(a.silver[0], a.silver[1]) : 0;
            if (mynt > 0) state.silver += mynt;
            if (a.foremal && varld.foremal[a.foremal]) geForemal(a.foremal, 1);
            if (a.bonusSlag) state.slagBonus = (state.slagBonus || 0) + a.bonusSlag;
            state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 1;
            const fyndTxt = a.foremal && varld.foremal[a.foremal] ? ` + ${hamtaForemalDef(a.foremal).namn}` : '';
            visaHandelseResultat(`✦ ${kv.namn} — Lyckat`,
              `<p>${esc(a.lyckad)}</p><div class="ow-event-result">Slag: ${t} + ${fTot}${extra ? ` + ${extra}` : ''} = ${tot} (krav ${a.sv})${mynt ? ` · +${mynt} Ag` : ''}${esc(fyndTxt)} · +1 rykte</div>`
            );
            visaToast(`Framgång i ${kv.namn}!${mynt ? ` +${mynt} Ag` : ''}${fyndTxt}`, 'gold');
          } else {
            state.silver += 2;
            visaHandelseResultat(`${kv.namn}`,
              `<p>${esc(a.miss)}</p><div class="ow-event-result">Slag: ${t} + ${fTot}${extra ? ` + ${extra}` : ''} = ${tot} (krav ${a.sv}) · +2 Ag · +${a.xp || 2} XP</div>`
            );
          }
        }
        spara();
        renderaAllt();
      });

      box.querySelector('#ow-kv-myller')?.addEventListener('click', () => {
        framTid(1, 3);
        const scen = StadslivMotor.genereraGatuScen(plats, state, markeMap);
        visaInteraktivHandelse(scen);
        renderaSidebar();
      });

      box.querySelector('#ow-kv-folk')?.addEventListener('click', () => {
        if (typeof SamtalsMotor === 'undefined') return;
        if (!state.stadsStrov) state.stadsStrov = {};
        state.stadsStrov[plats.id] = (state.stadsStrov[plats.id] || 0) + 1;
        const folk = SamtalsMotor.genereraStadsbesokare(plats, state, varld, hamtaArstidNu(), 1);
        if (folk[0]) {
          folk[0].intro = `I folkmyllret kring ${kv.namn} möter du ${folk[0].namn}.\n\n${folk[0].intro}`;
          oppnaDynamiskPersonSamtal(folk[0], plats);
        }
      });
      return;
    }

    if (aktivStadSubtab === 'vardshus' && plats.vardshus) {
      const v = plats.vardshus;
      const hogtidNu = (typeof StadslivMotor !== 'undefined') ? StadslivMotor.hamtaAktivHogtid(plats.id, state.dag) : null;
      const harAra = (state.kronikemarken || []).some(id => markeMap[id]?.typ === 'ara' || markeMap[id]?.typ === 'dad');
      const rabatt = (harAra || hogtidNu) ? 0.8 : 1;
      const matPris = Math.max(1, Math.round(v.mat_pris * rabatt));
      const senasteMarke = (state.kronikemarken || []).length > 0 ? markeMap[state.kronikemarken[state.kronikemarken.length - 1]] : null;
      const rykteRad = senasteMarke
        ? `<div class="ow-mark-reaction" style="margin:0.45rem 0 0.65rem">Vid borden tystnar sorlet ett ögonblick när värdshusvärden känner igen dig — ryktet om <strong>${esc(senasteMarke.namn)}</strong> har redan nått ${esc(plats.namn)}.${harAra ? ' Du bjuds på ett lägre pris vid grytan.' : ''}</div>`
        : '';
      const ryktenHtml = (v.rykten || []).map(r => `<li><em>”${esc(r)}”</em></li>`).join('');
      const miljoText = prof?.vardshusKultur?.miljo || 'Härden knastrar, grytan sjuder och resande från hela Altrond byter nyheter över trätallrikarna.';
      const rattHtml = prof?.vardshusKultur?.ratt
        ? `<div class="ow-inn-dish"><strong>Husets skål &amp; gryta:</strong> ${esc(prof.vardshusKultur.ratt)}${hogtidNu ? ` <em>(Högtidspris idag!)</em>` : ''}</div>`
        : '';
      box.innerHTML = `
        <div class="ow-action-card" style="margin-bottom:0.85rem">
          <h3>${esc(v.namn)}</h3>
          <p>${esc(miljoText)}</p>
          ${rattHtml}
          ${rykteRad}
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.5rem">
            <button type="button" class="btn btn-primary btn-sm" id="ow-inn-mat">Ät varm måltid (${matPris} Ag → +5 KP, full mättnad)</button>
            <button type="button" class="btn btn-sm" id="ow-inn-sov">Hyr rum till gryningen (${v.rum_pris} Ag → full KP)</button>
          </div>
        </div>
        <h3 class="ow-section-sub">Rykten vid borden i ${esc(v.namn)}</h3>
        <ul style="padding-left:1.25rem;line-height:1.6">${ryktenHtml}</ul>
      `;
      box.querySelector('#ow-inn-mat')?.addEventListener('click', () => {
        if (state.silver < matPris) return visaToast('Inte tillräckligt med silver.', 'danger');
        state.silver -= matPris;
        state.kp = Math.min(state.kpMax, state.kp + 5);
        state.mattnad = 100;
        spara();
        visaToast('Varm mat och mjöd gör gott! Full mättnad återställd.', 'gold');
        renderaAllt();
      });
      box.querySelector('#ow-inn-sov')?.addEventListener('click', () => {
        if (state.silver < v.rum_pris) return visaToast('Inte tillräckligt med silver.', 'danger');
        state.silver -= v.rum_pris;
        state.kp = state.kpMax;
        state.mattnad = Math.max(state.mattnad, 80);
        state.passIdx = 0;
        state.dag += 1;
        const vikter = plats.vader_vikter || ['klart', 'dimma'];
        state.vader = vikter[slumpInt(0, vikter.length - 1)];
        spara();
        visaToast('Du sover djupt till gryningen och vaknar helt utvilad.', 'gold');
        renderaAllt();
      });
      return;
    }

    if (aktivStadSubtab === 'marknad') {
      const sorteradeKop = [...(plats.marknad_saljer || [])].sort((a, b) => {
        const da = hamtaForemalDef(a), db = hamtaForemalDef(b);
        return (db?.regional ? 1 : 0) - (da?.regional ? 1 : 0);
      });
      const kopLista = sorteradeKop.map(id => {
        const def = hamtaForemalDef(id);
        if (!def) return '';
        const pris = beraknaPris(id, plats, false);
        const redanAgdFardmedel = def.kategori === 'fardmedel' && antalAv(id) > 0;
        const statBadges = [];
        if (def.skada) statBadges.push(`⚔ +${def.skada} skada`);
        if (def.skydd) statBadges.push(`🛡 +${def.skydd} skydd`);
        if (def.verktyg_bonus) {
          Object.entries(def.verktyg_bonus).forEach(([fk, bv]) => statBadges.push(`+${bv} ${FARDIGHET_NAMN[fk]?.split(' ')[0] || fk}`));
        }
        const regBadge = def.regional ? `<span class="ow-regional-tag">✦ Regionalt · ${esc(def.regional)}</span>` : '';
        const statHtml = statBadges.length ? `<div class="ow-item-stats">${statBadges.map(s => `<span>${esc(s)}</span>`).join('')}</div>` : '';
        const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(def.namn, def.kategori) : '';
        return `
          <div class="ow-list-card${def.regional ? ' is-regional' : ''}">
            <div class="gear-row-lead">
              ${gBild ? `<img src="${gBild}" alt="${esc(def.namn)}" data-bild-titel="${esc(def.namn)}" data-bild-info="${esc(def.info)}" data-bild-kategori="${def.kategori === 'vapen' ? 'Vapen' : (def.kategori === 'rustning' ? 'Rustning' : 'Utrustning')}" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-md" loading="lazy">` : ''}
              <div class="ow-list-card-info">
                <h4>${esc(def.namn)} ${regBadge}</h4>
                ${statHtml}
                <p>${esc(def.info)}</p>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <div class="ow-price-tag">${pris} Ag</div>
              <button type="button" class="btn btn-sm${def.regional ? ' btn-primary' : ''}" data-kop="${id}" ${redanAgdFardmedel ? 'disabled' : ''}>${redanAgdFardmedel ? 'Ägs' : 'Köp'}</button>
            </div>
          </div>
        `;
      }).join('');

      const saljLista = Object.entries(state.inv).map(([id, antal]) => {
        const def = hamtaForemalDef(id);
        if (!def || def.kategori === 'fardmedel') return '';
        const pris = beraknaPris(id, plats, true);
        const mod = (plats.pris_mod && def.tagg && plats.pris_mod[def.tagg]) ? plats.pris_mod[def.tagg] : 1.0;
        const prisHint = mod >= 1.25 ? ' <span class="ow-price-high">(Hög efterfrågan!)</span>' : (mod <= 0.85 ? ' <span class="ow-price-low">(Lågt pris här)</span>' : '');
        const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(def.namn, def.kategori) : '';
        return `
          <div class="ow-list-card">
            <div class="gear-row-lead">
              ${gBild ? `<img src="${gBild}" alt="${esc(def.namn)}" data-bild-titel="${esc(def.namn)}" data-bild-info="${esc(def.info)}" data-bild-kategori="${def.kategori === 'vapen' ? 'Vapen' : (def.kategori === 'rustning' ? 'Rustning' : 'Utrustning')}" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-md" loading="lazy">` : ''}
              <div class="ow-list-card-info">
                <h4>${esc(def.namn)} ×${antal}</h4>
                <p>${esc(def.info)}${prisHint}</p>
              </div>
            </div>
            <div style="text-align:right;display:flex;flex-direction:column;gap:0.25rem;align-items:flex-end;flex-shrink:0">
              <div class="ow-price-tag">${pris} Ag/st</div>
              <div style="display:flex;gap:0.25rem;flex-wrap:wrap;justify-content:flex-end">
                <button type="button" class="btn btn-sm" data-salj="${id}">Sälj 1</button>
                ${antal > 1 ? `<button type="button" class="btn btn-sm" data-salj-alla="${id}">Alla (${pris * antal} Ag)</button>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('') || '<p class="notebook-empty">Inget att sälja i din ränsel just nu.</p>';

      box.innerHTML = `
        <div class="ow-market-grid">
          <div>
            <h3 class="ow-section-sub">Köp på torget i ${esc(plats.namn)}</h3>
            ${kopLista}
          </div>
          <div>
            <h3 class="ow-section-sub">Sälj ur din ränsel</h3>
            ${saljLista}
          </div>
        </div>
      `;

      box.querySelectorAll('[data-kop]').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.kop;
          const pris = beraknaPris(id, plats, false);
          if (state.silver < pris) return visaToast('Du har inte nog med silver.', 'danger');
          state.silver -= pris;
          geForemal(id, 1);
          geXP('handel', 1);
          visaToast(`Köpte ${hamtaForemalDef(id).namn} för ${pris} silver.`, 'gold');
          renderaAllt();
        });
      });

      box.querySelectorAll('[data-salj]').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.salj;
          const pris = beraknaPris(id, plats, true);
          if (!taForemal(id, 1)) return;
          state.silver += pris;
          geXP('handel', 1);
          spara();
          visaToast(`Sålde ${hamtaForemalDef(id).namn} för ${pris} silver.`, 'gold');
          renderaAllt();
        });
      });

      box.querySelectorAll('[data-salj-alla]').forEach(b => {
        b.addEventListener('click', () => {
          const id = b.dataset.saljAlla;
          const ant = antalAv(id);
          if (ant <= 0) return;
          const pris = beraknaPris(id, plats, true);
          const total = pris * ant;
          if (!taForemal(id, ant)) return;
          state.silver += total;
          geXP('handel', Math.min(4, ant));
          spara();
          visaToast(`Sålde ${ant} × ${hamtaForemalDef(id).namn} för ${total} silver!`, 'gold');
          renderaAllt();
        });
      });
      return;
    }

    if (aktivStadSubtab === 'tavla') {
      const vecka = Math.floor((state.dag - 1) / 5) + 1;
      if (!Array.isArray(state.dynamiskaUppdrag)) state.dynamiskaUppdrag = [];
      const dynNya = typeof Varldsvavare !== 'undefined' ? Varldsvavare.genereraDynamiskaUppdrag(plats, varld, vecka) : [];
      dynNya.forEach(du => {
        if (!state.dynamiskaUppdrag.some(x => x.id === du.id)) state.dynamiskaUppdrag.push(du);
      });

      const allaPlatsUppdrag = [
        ...(varld.uppdrag || []).filter(u => u.plats === plats.id),
        ...dynNya
      ].filter(u => !state.uppdragKlara.includes(u.id));

      const inlamningsbara = state.uppdragAktiva
        .map(id => hamtaUppdragById(id))
        .filter(u => u && u.mal_plats === plats.id);

      let html = '';
      if (inlamningsbara.length > 0) {
        html += `<h3 class="ow-section-sub">Redovisning i ${esc(plats.namn)}</h3>`;
        inlamningsbara.forEach(u => {
          const redo = arUppdragRedo(u);
          html += `
            <div class="ow-list-card" style="border-color:var(--ink-gold)">
              <div class="ow-list-card-info">
                <h4>${esc(u.rubrik)}</h4>
                <p>${esc(u.beskrivning)}</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-lamna="${u.id}" ${redo ? '' : 'disabled'}>
                ${redo ? `✦ Lämna in (+${u.beloning_silver} Ag)` : 'Ej klart ännu'}
              </button>
            </div>
          `;
        });
      }

      html += `<h3 class="ow-section-sub">Anslagstavlan i ${esc(plats.namn)}</h3>`;
      const lediga = allaPlatsUppdrag.filter(u => !state.uppdragAktiva.includes(u.id));
      if (lediga.length === 0) {
        html += '<p class="notebook-empty">Inga nya anslag här just nu. Nya uppdrag sätts upp efter några dagar eller i andra städer.</p>';
      } else {
        lediga.forEach(u => {
          html += `
            <div class="ow-list-card">
              <div class="ow-list-card-info">
                <h4>${esc(u.rubrik)}</h4>
                <p>${esc(u.beskrivning)} <strong>(Belöning: ${u.beloning_silver} Ag)</strong></p>
              </div>
              <button type="button" class="btn btn-sm" data-ta-uppdrag="${u.id}">Åta dig</button>
            </div>
          `;
        });
      }

      box.innerHTML = html;
      box.querySelectorAll('[data-ta-uppdrag]').forEach(b => {
        b.addEventListener('click', () => {
          const uid = b.dataset.taUppdrag;
          if (!state.uppdragAktiva.includes(uid)) {
            state.uppdragAktiva.push(uid);
            const u = hamtaUppdragById(uid);
            laggLogg(`Åtog dig uppdraget: ${u ? u.rubrik : uid} (${plats.namn}).`);
            spara();
            visaToast(`Nytt uppdrag: ${u ? u.rubrik : uid}`, 'gold');
            renderaAllt();
          }
        });
      });
      box.querySelectorAll('[data-lamna]').forEach(b => {
        b.addEventListener('click', () => slutförUppdrag(b.dataset.lamna));
      });
      return;
    }

    if (aktivStadSubtab === 'hem' && plats.hus) {
      const ager = state.hus.includes(plats.hus.id);
      if (!ager) {
        box.innerHTML = `
          <div class="ow-action-card">
            <h3>${esc(plats.hus.namn)}</h3>
            <p>${esc(plats.hus.beskrivning)}</p>
            <p><strong>Pris:</strong> ${plats.hus.pris} silvermynt. Ger fri sömn (full KP) i ${esc(plats.namn)} och en säker förvaringskista för dina föremål.</p>
            <button type="button" class="btn btn-primary btn-sm" id="ow-btn-kop-hus">✦ Köp ${esc(plats.hus.namn)} (${plats.hus.pris} Ag)</button>
          </div>
        `;
        box.querySelector('#ow-btn-kop-hus')?.addEventListener('click', () => {
          if (state.silver < plats.hus.pris) return visaToast('Du saknar tillräckligt med silver ännu.', 'danger');
          state.silver -= plats.hus.pris;
          state.hus.push(plats.hus.id);
          state.rykte[plats.id] = (state.rykte[plats.id] || 0) + 3;
          laggLogg(`Köpte eget hem: ${plats.hus.namn} i ${plats.namn}!`);
          spara();
          visaToast(`Gratulerar! ${plats.hus.namn} är nu ditt eget hem!`, 'gold');
          renderaAllt();
        });
      } else {
        const kistaId = plats.hus.id;
        if (!state.kista[kistaId]) state.kista[kistaId] = {};
        const kistaInnehall = Object.entries(state.kista[kistaId]).map(([fid, ant]) => `
          <div class="ow-list-card">
            <div class="ow-list-card-info"><h4>${esc(hamtaForemalDef(fid)?.namn || fid)} ×${ant}</h4></div>
            <button type="button" class="btn btn-sm" data-hamta-kista="${fid}">Ta 1</button>
          </div>
        `).join('') || '<p class="notebook-empty">Förvaringskistan är tom.</p>';

        const invAttLagga = Object.entries(state.inv).filter(([fid]) => hamtaForemalDef(fid)?.kategori !== 'fardmedel').map(([fid, ant]) => `
          <div class="ow-list-card">
            <div class="ow-list-card-info"><h4>${esc(hamtaForemalDef(fid)?.namn || fid)} ×${ant}</h4></div>
            <button type="button" class="btn btn-sm" data-lagg-kista="${fid}">Lägg in 1</button>
          </div>
        `).join('') || '<p class="notebook-empty">Inget att lägga i kistan.</p>';

        box.innerHTML = `
          <div class="ow-action-card" style="margin-bottom:1rem">
            <h3>✦ Ditt hem: ${esc(plats.hus.namn)}</h3>
            <p>${esc(plats.hus.beskrivning)}</p>
            <button type="button" class="btn btn-primary btn-sm" id="ow-btn-sov-hem">Sov ut hemma till gryningen (Gratis · full KP)</button>
          </div>
          <div class="ow-market-grid">
            <div><h3 class="ow-section-sub">I din förvaringskista</h3>${kistaInnehall}</div>
            <div><h3 class="ow-section-sub">Lägg in ur ränseln</h3>${invAttLagga}</div>
          </div>
        `;
        box.querySelector('#ow-btn-sov-hem')?.addEventListener('click', () => {
          state.kp = state.kpMax;
          state.mattnad = Math.max(state.mattnad, 85);
          state.passIdx = 0;
          state.dag += 1;
          spara();
          visaToast('Du sover tryggt under eget tak och vaknar helt återhämtad.', 'gold');
          renderaAllt();
        });
        box.querySelectorAll('[data-lagg-kista]').forEach(b => {
          b.addEventListener('click', () => {
            const fid = b.dataset.laggKista;
            if (!taForemal(fid, 1)) return;
            state.kista[kistaId][fid] = (state.kista[kistaId][fid] || 0) + 1;
            spara();
            renderaAllt();
          });
        });
        box.querySelectorAll('[data-hamta-kista]').forEach(b => {
          b.addEventListener('click', () => {
            const fid = b.dataset.hamtaKista;
            if (!state.kista[kistaId][fid]) return;
            state.kista[kistaId][fid] -= 1;
            if (state.kista[kistaId][fid] <= 0) delete state.kista[kistaId][fid];
            geForemal(fid, 1);
            spara();
            renderaAllt();
          });
        });
      }
    }
  }

  function arUppdragRedo(u) {
    if (u.typ === 'samla') return antalAv(u.mal_id) >= (u.mal_antal || 1);
    if (u.typ === 'leverera') return state.platsId === u.mal_plats;
    if (u.typ === 'jaga_varelse') return (state.besegrade[u.mal_id] || 0) >= (u.mal_antal || 1);
    return false;
  }

  function kollaLeveransUppdrag(plats) {
    const leveranser = state.uppdragAktiva
      .map(id => hamtaUppdragById(id))
      .filter(u => u && u.typ === 'leverera' && u.mal_plats === plats.id);
    if (leveranser.length > 0) {
      visaToast(`Du har leveransuppdrag att lämna in på anslagstavlan i ${plats.namn}!`, 'gold');
    }
  }

  function slutförUppdrag(uid) {
    const u = hamtaUppdragById(uid);
    if (!u || !arUppdragRedo(u)) return;
    if (u.typ === 'samla') taForemal(u.mal_id, u.mal_antal || 1);
    state.uppdragAktiva = state.uppdragAktiva.filter(id => id !== uid);
    state.uppdragKlara.push(uid);
    state.silver += u.beloning_silver;
    if (u.beloning_foremal && varld.foremal[u.beloning_foremal]) {
      geForemal(u.beloning_foremal, 1);
    }
    state.rykte[u.mal_plats] = (state.rykte[u.mal_plats] || 0) + (u.beloning_rykte || 2);
    geXP('handel', 2);
    laggLogg(`Slutförde "${u.rubrik}" och erhöll ${u.beloning_silver} silvermynt.`);
    spara();
    visaToast(`Uppdrag slutfört! +${u.beloning_silver} silver och ökat rykte.`, 'gold');
    renderaAllt();
  }

  // ============================================================
  // FLIK 3: LÄGER & HANTVERK
  // ============================================================
  function renderaHantverk() {
    const lista = document.getElementById('ow-recept-lista');
    if (!lista) return;
    const hNiva = hamtaFardighetsTotal('hantverk');
    lista.innerHTML = (varld.recept || []).map(r => {
      const harAlla = r.ingredienser.every(ing => antalAv(ing.id) >= ing.antal) && hNiva >= (r.min_niva || 1);
      const ingTxt = r.ingredienser.map(ing => {
        const def = hamtaForemalDef(ing.id);
        const har = antalAv(ing.id);
        return `${def ? def.namn : ing.id} (${har}/${ing.antal})`;
      }).join(' + ');
      return `
        <div class="ow-list-card">
          <div class="ow-list-card-info">
            <h4>${esc(r.namn)}</h4>
            <p>${esc(r.beskrivning)}<br><em>Kräver: ${esc(ingTxt)}${r.min_niva > 1 ? ` · Hantverk ${r.min_niva}` : ''}</em></p>
          </div>
          <button type="button" class="btn btn-sm${harAlla ? ' btn-primary' : ''}" data-recept="${r.id}" ${harAlla ? '' : 'disabled'}>Tillverka</button>
        </div>
      `;
    }).join('');

    lista.querySelectorAll('[data-recept]').forEach(b => {
      b.addEventListener('click', () => {
        const r = varld.recept.find(x => x.id === b.dataset.recept);
        if (!r) return;
        if (!r.ingredienser.every(ing => antalAv(ing.id) >= ing.antal)) return;
        r.ingredienser.forEach(ing => taForemal(ing.id, ing.antal));
        geForemal(r.resultat.id, r.resultat.antal || 1);
        geXP('hantverk', 2);
        visaToast(`Tillverkade ${r.resultat.antal || 1} × ${hamtaForemalDef(r.resultat.id).namn}!`, 'gold');
        renderaAllt();
      });
    });
  }

  // ============================================================
  // FLIK 4: RESA & INTERAKTIV ATLAS-KARTA (v3.1)
  // ============================================================
  function hamtaPlatsIkon(p) {
    return (p && p.ikon && KART_IKONER[p.ikon]) ? p.ikon : (STANDARD_IKON[p?.id] || (p?.typ === 'stad' ? 'stad' : 'ruin'));
  }

  function harKronikaPaPlats(platsId) {
    return (kronikaData.kronikor || []).some(k => {
      const st = (state.kronikaStatus || {})[k.id];
      if (st && st.klar) return false;
      if (!st) return k.start_plats === platsId;
      const kap = k.kapitel.find(c => c.nr === st.kapitel);
      return kap && kap.plats === platsId;
    });
  }

  function renderaKartLegend(el) {
    if (!el) return;
    el.innerHTML = `
      <span class="ow-legend-item"><span class="ow-legend-dot leg-aktiv"></span>Du är här</span>
      <span class="ow-legend-item"><span class="ow-legend-dot leg-mal"></span>På väg hit</span>
      <span class="ow-legend-item"><span class="ow-legend-dot leg-mytisk"></span>Mytomspunnen plats</span>
      <span class="ow-legend-item"><span class="ow-legend-line leg-plan"></span>Vald resväg</span>
      <span class="ow-legend-item"><span class="ow-legend-line"></span>Landled</span>
      <span class="ow-legend-item"><span class="ow-legend-line leg-sjo"></span>Sjöled</span>
      <span class="ow-legend-item"><span class="ow-legend-line leg-is"></span>Vinter-isled</span>
      <span class="ow-legend-item"><span class="ow-legend-dot leg-besokt"></span>Besökt</span>
      <span class="ow-legend-item"><span class="ow-legend-dot leg-obesokt"></span>Obesökt</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.stad}</span>Stad</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.hamn}</span>Hamn</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.borg}</span>Slott/Borg</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.trask}</span>Träsk</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.ruin}</span>Ruin</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.skog}</span>Skog</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.gruva}</span>Gruva</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.vulkan}</span>Vulkan</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.is}</span>Is/Glaciär</span>
      <span class="ow-legend-item"><span class="ow-legend-svg">${KART_IKONER.mytisk}</span>Mytisk</span>
      <span class="ow-legend-item"><strong>✦</strong> Sidokrönika</span>
      <span class="ow-legend-item"><span class="ow-legend-dot leg-lm"></span>Landmärke</span>
    `;
  }

  function skapaKurvaSvgPath(pts) {
    if (!pts || pts.length < 2) return '';
    if (pts.length === 2) {
      return `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`;
    }
    // Mjuk Catmull-Rom -> kubisk Bézier genom alla kust-/passpunkter
    let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d;
  }

  function centreraKarta(scrollId, stageId, targetPlats) {
    const sc = document.getElementById(scrollId);
    const st = document.getElementById(stageId);
    if (!sc || !st || !targetPlats) return;
    const x = (targetPlats.x / 100) * st.scrollWidth - sc.clientWidth / 2;
    const y = (targetPlats.y / 100) * st.scrollHeight - sc.clientHeight / 2;
    sc.scrollTo({ left: Math.max(0, x), top: Math.max(0, y), behavior: 'smooth' });
  }

  function uppdateraKartZoomOchEtiketter(stageId, resetBtnId, labelBtnId, z) {
    const st = document.getElementById(stageId);
    if (st) {
      st.style.setProperty('--map-zoom', String(z));
      const tier = z >= 1.75 ? 'close' : (z >= 1.3 ? 'mid' : 'far');
      st.dataset.zoomTier = tier;
      st.dataset.labelMode = kartLabelMode;
    }
    const rBtn = document.getElementById(resetBtnId);
    if (rBtn) rBtn.textContent = `${Math.round(z * 100)}%`;
    const lBtn = document.getElementById(labelBtnId);
    if (lBtn) {
      lBtn.textContent = kartLabelMode === 'smart' ? 'Namn: Smart' : (kartLabelMode === 'all' ? 'Namn: Alla' : 'Namn: Dolda');
    }
  }

  function hamtaKurvaPath(aId, bId) {
    const sortedIds = [aId, bId].sort();
    const key = sortedIds.join('--');
    const aPlats = hamtaPlats(sortedIds[0]);
    const bPlats = hamtaPlats(sortedIds[1]);
    const kurvInfo = (varld.rutt_kurvor || {})[key];
    const wps = (kurvInfo && Array.isArray(kurvInfo.punkter)) ? kurvInfo.punkter : [];
    const pts = [[aPlats.x, aPlats.y], ...wps, [bPlats.x, bPlats.y]];
    return { dPath: skapaKurvaSvgPath(pts), kurvInfo, key };
  }

  function beraknaEtappInfo(franId, tillId) {
    const fran = hamtaPlats(franId);
    const granne = (fran.grannar || []).find(g => g.id === tillId);
    if (!granne) return null;
    const harSnipa = antalAv('segelsnipa') > 0;
    const arSjo = granne.typ === 'sjo';
    const arIs = arSjo && arIsledNu(franId, tillId, 'sjo');
    const effVag = arIs ? 'isled' : granne.typ;
    const kostnad = (arSjo && !arIs && !harSnipa) ? (granne.farja_pris || 5) : 0;
    const dagar = (arSjo && !arIs && harSnipa) ? Math.max(2, granne.dagar - 1) : granne.dagar;
    return { franId, tillId, dagar, effVag, kostnad, arIs, arSjo };
  }

  function hittaKortasteVag(franId, tillId) {
    if (!varld || !franId || !tillId || franId === tillId) return null;
    const dist = {};
    const prev = {};
    const besokt = new Set();
    varld.platser.forEach(p => { dist[p.id] = Infinity; });
    dist[franId] = 0;

    while (true) {
      let cur = null;
      let bast = Infinity;
      for (const p of varld.platser) {
        if (!besokt.has(p.id) && dist[p.id] < bast) {
          bast = dist[p.id];
          cur = p.id;
        }
      }
      if (!cur || cur === tillId) break;
      besokt.add(cur);
      const curPlats = hamtaPlats(cur);
      for (const g of (curPlats.grannar || [])) {
        if (besokt.has(g.id)) continue;
        const etapp = beraknaEtappInfo(cur, g.id);
        if (!etapp) continue;
        const nyDist = dist[cur] + etapp.dagar + (etapp.kostnad * 0.02);
        if (nyDist < dist[g.id]) {
          dist[g.id] = nyDist;
          prev[g.id] = { fran: cur, etapp };
        }
      }
    }

    if (!prev[tillId]) return null;
    const steg = [];
    const noder = [tillId];
    let u = tillId;
    while (u !== franId) {
      const pInfo = prev[u];
      if (!pInfo) return null;
      steg.unshift(pInfo.etapp);
      noder.unshift(pInfo.fran);
      u = pInfo.fran;
    }
    const totalDagar = steg.reduce((s, e) => s + e.dagar, 0);
    const totalPris = steg.reduce((s, e) => s + e.kostnad, 0);
    return { steg, noder, totalDagar, totalPris };
  }

  function renderaKartVy(prefix, isDialog = false) {
    const plats = hamtaPlats(state.platsId);
    const pinsEl = document.getElementById(`${prefix}-pins`);
    const svgEl = document.getElementById(`${prefix}-svg`);
    const infoEl = document.getElementById(`${prefix}-info`);
    const legEl = document.getElementById(`${prefix}-legend`);
    const mapImgEl = document.querySelector(`#${prefix}-stage .map-image`);
    if (!pinsEl || !svgEl) return;

    // 3-nivåers kartväxlare: Världskarta · Områdeskarta · Stadskarta
    const regKarta = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaRegionForPlats(plats.id) : null;
    const stadKarta = (!state.resa && typeof TuschGalleri !== 'undefined') ? (TuschGalleri.STAD_KARTOR[plats.id] || null) : null;
    if (kartLageOw === 'stad' && !stadKarta) kartLageOw = 'varld';
    if (kartLageOw === 'region' && !regKarta) kartLageOw = 'varld';

    const modeTabsWrap = document.getElementById(`${prefix}-mode-tabs`);
    const regTabBtn = document.getElementById(`${prefix}-mode-region`);
    const stadTabBtn = document.getElementById(`${prefix}-mode-stad`);
    if (regTabBtn && regKarta) {
      regTabBtn.textContent = `🔍 Områdeskarta (${regKarta.titel.split(' · ')[0]})`;
      regTabBtn.style.display = '';
    } else if (regTabBtn) {
      regTabBtn.style.display = 'none';
    }
    if (stadTabBtn && stadKarta) {
      stadTabBtn.textContent = `🏛 Stadskarta (${plats.namn.split(' · ')[0]})`;
      stadTabBtn.style.display = '';
    } else if (stadTabBtn) {
      stadTabBtn.style.display = 'none';
    }
    if (modeTabsWrap) {
      modeTabsWrap.querySelectorAll('[data-ow-map-mode]').forEach(b => {
        b.classList.toggle('active', b.dataset.owMapMode === kartLageOw);
        b.onclick = () => {
          kartLageOw = b.dataset.owMapMode;
          renderaKartVy(prefix, isDialog);
        };
      });
    }

    // LÄGE 3: INTERAKTIV STADSKARTA (KLICKBARA KVARTER & VÄRDSHUS!)
    if (kartLageOw === 'stad' && stadKarta) {
      if (mapImgEl) mapImgEl.src = stadKarta.bild;
      svgEl.innerHTML = '';
      if (legEl) {
        legEl.innerHTML = `<span class="ow-legend-item"><span class="ow-legend-dot leg-aktiv"></span>Klicka på valfritt kvarter eller värdshus på stadskartan över ${esc(plats.namn)} för att gå direkt dit!</span>`;
      }
      uppdateraKartZoomOchEtiketter(`${prefix}-stage`, `${prefix}-reset`, `${prefix}-labels`, isDialog ? dlgKartZoom : kartZoom);
      pinsEl.innerHTML = '';
      let valdBtn = null;

      function visaStadKort(sp, btn) {
        if (valdBtn) valdBtn.classList.remove('selected');
        if (btn) { btn.classList.add('selected'); valdBtn = btn; }
        if (!infoEl) return;
        const arVardshus = sp.typ === 'vardshus';
        infoEl.innerHTML = `
          <div class="map-info-eyebrow">${esc(plats.namn)} &bull; ${arVardshus ? 'Värdshus' : 'Stadsdel / Kvarter'}</div>
          <h3>${esc(sp.namn)}</h3>
          <p>${esc(sp.text)}</p>
          <div style="margin-top:0.65rem">
            <button type="button" class="btn btn-primary btn-sm" id="${prefix}-go-district">
              ✦ Gå in i ${esc(sp.namn)}
            </button>
          </div>
        `;
        infoEl.querySelector(`#${prefix}-go-district`)?.addEventListener('click', () => {
          if (isDialog) document.getElementById('ow-dialog-karta')?.close();
          if (arVardshus) {
            aktivStadSubtab = 'vardshus';
          } else {
            aktivStadSubtab = 'kvarter';
            aktivKvarterMap[plats.id] = sp.id;
          }
          bytTab('stad');
          renderaStad(plats);
          document.getElementById('ow-pane-stad')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      stadKarta.punkter.forEach(sp => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `map-pin ow-map-pin pin-major pin-besokt${sp.ikon === 'mytisk' ? ' pin-mytisk' : ''}${sp.typ === 'vardshus' ? ' pin-granne' : ''}`;
        btn.style.left = `${sp.x}%`;
        btn.style.top = `${sp.y}%`;
        btn.setAttribute('aria-label', `${sp.namn} i ${plats.namn}`);
        btn.title = `${sp.namn} — klicka för att besöka`;
        btn.innerHTML = `<span class="ow-pin-icon-wrap">${KART_IKONER[sp.ikon] || KART_IKONER.stad}</span><span class="pin-label">${esc(sp.namn.split(' & ')[0])}</span>`;
        btn.addEventListener('click', () => visaStadKort(sp, btn));
        pinsEl.appendChild(btn);
      });
      if (stadKarta.punkter[0]) visaStadKort(stadKarta.punkter[0], pinsEl.firstChild);
      return;
    }

    // LÄGE 2: INZOOMAD OMRÅDESKARTA (KLICKBARA LOKALA PLATSER MED DIREKT AVFÄRD!)
    if (kartLageOw === 'region' && regKarta) {
      if (mapImgEl) mapImgEl.src = regKarta.bild;
      svgEl.innerHTML = '';
      if (legEl) {
        legEl.innerHTML = `<span class="ow-legend-item"><span class="ow-legend-dot leg-aktiv"></span>Du är här</span><span class="ow-legend-item"><span class="ow-legend-dot leg-mytisk"></span>Mytomspunnen plats</span><span class="ow-legend-item">Klicka på en plats i ${esc(regKarta.titel.split(' · ')[0])} för att påbörja färden dit!</span>`;
      }
      uppdateraKartZoomOchEtiketter(`${prefix}-stage`, `${prefix}-reset`, `${prefix}-labels`, isDialog ? dlgKartZoom : kartZoom);
      pinsEl.innerHTML = '';
      let valdBtn = null;

      function visaRegKort(rp, btn) {
        if (valdBtn) valdBtn.classList.remove('selected');
        if (btn) { btn.classList.add('selected'); valdBtn = btn; }
        if (!infoEl) return;
        const pid = rp.id === 'slussvar' ? 'nedrynn' : rp.id;
        const pObj = varld.platser.find(x => x.id === pid);
        if (!pObj) {
          infoEl.innerHTML = `<div class="map-info-eyebrow">${esc(regKarta.titel)}</div><h3>${esc(rp.namn)}</h3><p>Ett välkänt landmärke i ${esc(regKarta.titel.split(' · ')[0])}.</p>`;
          return;
        }
        const rutt = (!state.resa && pObj.id !== state.platsId) ? hittaKortasteVag(state.platsId, pObj.id) : null;
        let knHtml = '';
        if (rutt && rutt.steg.length > 0) {
          const forsta = rutt.steg[0];
          const ikon = forsta.arIs ? '❄' : (forsta.arSjo ? '⛵' : '🥾');
          knHtml = `<div class="ow-route-plan-box"><strong>${rutt.steg.length === 1 ? 'Direktled' : `Färdväg (${rutt.steg.length} etapper)`}</strong> &bull; ${rutt.totalDagar} dagar${rutt.totalPris > 0 ? ` · ca ${rutt.totalPris} Ag` : ' · 0 Ag'}<div style="margin-top:0.45rem"><button type="button" class="btn btn-primary btn-sm" id="${prefix}-reg-go">${ikon} Påbörja resan mot ${esc(pObj.namn)}</button></div></div>`;
        }
        infoEl.innerHTML = `
          <div class="map-info-eyebrow">${esc(pObj.rike)} &bull; Fara ${pObj.fara}/5${pObj.id === state.platsId ? ' &bull; Du är här' : ''}</div>
          <h3>${pObj.mytisk ? '✦ ' : ''}${esc(pObj.namn)}</h3>
          <p>${esc((pObj.beskrivning_dag || '').slice(0, 220))}...</p>
          ${knHtml}
        `;
        infoEl.querySelector(`#${prefix}-reg-go`)?.addEventListener('click', () => {
          const forsta = rutt.steg[0];
          if (isDialog) document.getElementById('ow-dialog-karta')?.close();
          resaTill(forsta.tillId, forsta.dagar, forsta.effVag, forsta.kostnad, rutt.steg.slice(1).map(s => s.tillId));
        });
      }

      regKarta.punkter.forEach(rp => {
        const pid = rp.id === 'slussvar' ? 'nedrynn' : rp.id;
        const arHar = !state.resa && pid === state.platsId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `map-pin ow-map-pin pin-major pin-besokt${rp.mytisk ? ' pin-mytisk' : ''}${arHar ? ' pin-aktiv' : ''}`;
        btn.style.left = `${rp.x}%`;
        btn.style.top = `${rp.y}%`;
        btn.setAttribute('aria-label', rp.namn);
        btn.title = rp.namn;
        btn.innerHTML = `<span class="ow-pin-icon-wrap">${KART_IKONER[rp.ikon] || KART_IKONER.stad}</span><span class="pin-label">${esc(rp.namn.split(' · ')[0])}</span>`;
        btn.addEventListener('click', () => visaRegKort(rp, btn));
        pinsEl.appendChild(btn);
      });
      const startRp = regKarta.punkter.find(rp => (rp.id === 'slussvar' ? 'nedrynn' : rp.id) === state.platsId) || regKarta.punkter[0];
      if (startRp) visaRegKort(startRp, null);
      return;
    }

    // LÄGE 1: VÄRLDSKARTA (HELA ALTROND — 36 PLATSER & DIJKSTRA-RUTTNING)
    if (mapImgEl) mapImgEl.src = 'assets/kartor/altrond_atlas_v2.jpg';
    renderaKartLegend(legEl);
    uppdateraKartZoomOchEtiketter(
      `${prefix}-stage`,
      `${prefix}-reset`,
      `${prefix}-labels`,
      isDialog ? dlgKartZoom : kartZoom
    );

    const resaFranId = state.resa ? state.resa.franId : null;
    const resaTillId = state.resa ? state.resa.tillId : null;

    const ritade = new Set();
    let linesHtml = '';
    varld.platser.forEach(p => {
      (p.grannar || []).forEach(g => {
        const sortedIds = [p.id, g.id].sort();
        const key = sortedIds.join('--');
        if (ritade.has(key)) return;
        ritade.add(key);
        const { dPath, kurvInfo } = hamtaKurvaPath(sortedIds[0], sortedIds[1]);

        const arResa = resaFranId && resaTillId && (
          (sortedIds[0] === resaFranId && sortedIds[1] === resaTillId) ||
          (sortedIds[0] === resaTillId && sortedIds[1] === resaFranId)
        );
        const arSjo = (g.typ === 'sjo' || g.vag === 'sjo' || kurvInfo?.vag === 'sjo');
        const arIs = arSjo && arIsledNu(sortedIds[0], sortedIds[1], 'sjo');
        const aktiv = !state.resa && (sortedIds[0] === plats.id || sortedIds[1] === plats.id);
        const cls = arResa
          ? 'map-route-resa'
          : (arIs ? 'map-route-isled' : `${arSjo ? 'map-route-sjo' : 'map-route-land'}${aktiv ? ' is-aktiv' : ''}`);
        linesHtml += `<path d="${dPath}" class="${cls}" />`;
      });
    });

    // Om spelaren är mitt i en planerad långfärd, rita ut kvarvarande etapper
    let koLinesHtml = '';
    if (state.resa && Array.isArray(state.resa.ruttKo) && state.resa.ruttKo.length > 0) {
      let prevId = state.resa.tillId;
      state.resa.ruttKo.forEach(nextId => {
        const { dPath } = hamtaKurvaPath(prevId, nextId);
        koLinesHtml += `<path d="${dPath}" class="map-route-plan" />`;
        prevId = nextId;
      });
    }

    svgEl.innerHTML = `${linesHtml}<g id="${prefix}-plan-layer">${koLinesHtml}</g>`;

    let valdPinBtn = null;
    let valdPlatsId = null;

    function ritaPlaneradVag(rutt) {
      const layer = document.getElementById(`${prefix}-plan-layer`);
      if (!layer) return;
      if (!rutt || !rutt.steg || rutt.steg.length === 0) {
        layer.innerHTML = koLinesHtml;
        return;
      }
      layer.innerHTML = rutt.steg.map(e => {
        const { dPath } = hamtaKurvaPath(e.franId, e.tillId);
        return `<path d="${dPath}" class="map-route-plan" />`;
      }).join('');
    }

    function startaKlickadRutt(rutt) {
      if (!rutt || !rutt.steg.length) return;
      const forsta = rutt.steg[0];
      const kvarKo = rutt.steg.slice(1).map(s => s.tillId);
      if (isDialog) document.getElementById('ow-dialog-karta')?.close();
      resaTill(forsta.tillId, forsta.dagar, forsta.effVag, forsta.kostnad, kvarKo);
    }

    function visaKort(p, pinBtn = null, autoStartaOmVald = false) {
      const varRedanVald = autoStartaOmVald && valdPlatsId === p.id && !state.resa && p.id !== state.platsId;
      const rutt = (!state.resa && p.id !== state.platsId) ? hittaKortasteVag(state.platsId, p.id) : null;

      if (varRedanVald && rutt) {
        startaKlickadRutt(rutt);
        return;
      }

      if (valdPinBtn) valdPinBtn.classList.remove('selected');
      if (pinBtn) {
        pinBtn.classList.add('selected');
        valdPinBtn = pinBtn;
      }
      valdPlatsId = p.id;
      ritaPlaneradVag(rutt);

      if (!infoEl) return;
      const arHar = !state.resa && p.id === state.platsId;
      const arMal = state.resa && p.id === state.resa.tillId;
      const arFran = state.resa && p.id === state.resa.franId;
      const besokt = (state.besokta || []).includes(p.id);
      const folkHar = (kronikaData.karaktarer || []).filter(n => hamtaKaraktarPlats(n) === p.id).map(n => n.namn);
      const harKr = harKronikaPaPlats(p.id);

      const statusBits = [
        esc(p.rike),
        `Fara ${p.fara}/5`,
        p.mytisk ? '✦ Mytomspunnen plats' : (p.typ === 'stad' ? 'Stad' : 'Äventyrsplats'),
        arHar ? 'Du är här' : (arMal ? `På väg hit (Dag ${state.resa.dagNu}/${state.resa.totalDagar})` : (arFran ? 'Avfärdsplats' : (besokt ? 'Besökt' : 'Outforskad')))
      ];

      let resKnappHtml = '';
      if (rutt && rutt.steg.length === 1) {
        const e = rutt.steg[0];
        const ikon = e.arIs ? '❄' : (e.arSjo ? '⛵' : '🥾');
        const prisTxt = e.arIs ? ' · Frusen isled, 0 Ag' : (e.kostnad > 0 ? ` · Färja ${e.kostnad} Ag` : '');
        resKnappHtml = `
          <div class="ow-route-plan-box">
            <strong>Direktled från ${esc(plats.namn)}</strong> &bull; ${e.dagar} dagar${prisTxt}
            <div style="margin-top:0.5rem;display:flex;gap:0.55rem;align-items:center;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="${prefix}-go-btn">
                ${ikon} Påbörja resan mot ${esc(p.namn)} (${e.dagar} dagar${e.kostnad > 0 ? ` · ${e.kostnad} Ag` : ''})
              </button>
              <span style="font-size:0.78rem;color:var(--ink-muted);font-style:italic">Tips: Klicka på platsen igen för att resa direkt.</span>
            </div>
          </div>
        `;
      } else if (rutt && rutt.steg.length > 1) {
        const forsta = rutt.steg[0];
        const forstaMal = hamtaPlats(forsta.tillId);
        const vagKedja = rutt.noder.map(nid => esc(hamtaPlats(nid).namn.split(' · ')[0])).join(' → ');
        const ikon = forsta.arIs ? '❄' : (forsta.arSjo ? '⛵' : '🥾');
        const totalPrisTxt = rutt.totalPris > 0 ? ` · ca ${rutt.totalPris} Ag i färjor` : ' · 0 Ag';
        resKnappHtml = `
          <div class="ow-route-plan-box">
            <strong>✦ Planerad långfärd (${rutt.steg.length} etapper · Totalt ${rutt.totalDagar} dagar${totalPrisTxt})</strong>
            <div class="ow-route-plan-steps">${vagKedja}</div>
            <div style="margin-top:0.55rem;display:flex;gap:0.55rem;align-items:center;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="${prefix}-go-btn">
                ${ikon} Påbörja resan mot ${esc(p.namn)} (Etapp 1: ${esc(forstaMal.namn.split(' · ')[0])}, ${forsta.dagar} d${forsta.kostnad > 0 ? ` · ${forsta.kostnad} Ag` : ''})
              </button>
            </div>
          </div>
        `;
      }

      infoEl.innerHTML = `
        <div class="map-info-eyebrow">${statusBits.join(' &bull; ')}</div>
        <h3>${p.mytisk ? '✦ ' : ''}${esc(p.namn)}</h3>
        <p>${esc((p.beskrivning_dag || '').slice(0, 230))}...</p>
        ${harKr ? `<p style="margin-top:0.35rem;color:var(--ink-red)"><strong>✦ En sidokrönika har ett öppet kapitel här.</strong></p>` : ''}
        ${folkHar.length > 0 ? `<p style="margin-top:0.3rem;font-size:0.86rem"><em>Kända vandrare här just nu: ${esc(folkHar.join(', '))}</em></p>` : ''}
        ${resKnappHtml}
      `;
      infoEl.querySelector(`#${prefix}-go-btn`)?.addEventListener('click', () => startaKlickadRutt(rutt));
    }

    pinsEl.innerHTML = '';
    varld.platser.forEach(p => {
      const btn = document.createElement('button');
      const arHar = !state.resa ? (p.id === state.platsId) : (p.id === state.resa.franId);
      const arMal = !!(state.resa && p.id === state.resa.tillId);
      const arGranne = !state.resa && (plats.grannar || []).some(g => g.id === p.id);
      const besokt = (state.besokta || []).includes(p.id);
      const harKr = harKronikaPaPlats(p.id);
      const arMytisk = !!p.mytisk || p.ikon === 'mytisk';
      const arMajor = MAJOR_STADER.has(p.id) || arMytisk;
      const ikonKey = hamtaPlatsIkon(p);

      const classes = [
        'map-pin',
        'ow-map-pin',
        p.typ === 'stad' ? 'pin-stad' : 'pin-vildmark',
        arMajor ? 'pin-major' : 'pin-minor',
        besokt ? 'pin-besokt' : 'pin-obesokt'
      ];
      if (arMytisk) classes.push('pin-mytisk');
      if (arGranne) classes.push('pin-granne');
      if (arHar) classes.push('pin-aktiv');
      if (arMal) classes.push('pin-mal');
      if (harKr) classes.push('pin-kronika');

      btn.type = 'button';
      btn.className = classes.join(' ');
      btn.style.left = `${p.x}%`;
      btn.style.top = `${p.y}%`;
      btn.setAttribute('aria-label', `${p.namn} (${p.rike}, Fara ${p.fara} av 5)`);
      btn.title = `${p.namn} (${p.rike} · Fara ${p.fara}/5) — klicka för färdväg`;

      const badgeHtml = arMal
        ? '<span class="ow-pin-badge badge-mal" title="Resmål">⚑</span>'
        : (harKr ? '<span class="ow-pin-badge" title="Sidokrönika här">✦</span>' : '');

      const kortNamn = p.namn.split(' · ')[0];
      btn.innerHTML = `
        <span class="ow-pin-icon-wrap">${KART_IKONER[ikonKey] || KART_IKONER.stad}${badgeHtml}</span>
        <span class="pin-label">${esc(kortNamn)}</span>
      `;
      btn.addEventListener('click', () => visaKort(p, btn, true));
      btn.addEventListener('dblclick', () => {
        if (!state.resa && p.id !== state.platsId) {
          const r = hittaKortasteVag(state.platsId, p.id);
          if (r) startaKlickadRutt(r);
        }
      });
      pinsEl.appendChild(btn);
    });

    // Upptäckta bestående landmärken
    (state.landmarken || []).forEach(lm => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-pin pin-landmark';
      btn.style.left = `${lm.x}%`;
      btn.style.top = `${lm.y}%`;
      btn.title = `${lm.namn} (${hamtaPlats(lm.platsId).namn})`;
      btn.innerHTML = `<span class="pin-dot"></span>`;
      btn.addEventListener('click', () => {
        if (!infoEl) return;
        infoEl.innerHTML = `
          <div class="map-info-eyebrow">✦ Upptäckt landmärke &bull; ${esc(hamtaPlats(lm.platsId).namn)}</div>
          <h3>${esc(lm.namn)}</h3>
          <p>${esc(lm.beskrivning)}</p>
        `;
      });
      pinsEl.appendChild(btn);
    });

    visaKort(state.resa ? hamtaPlats(state.resa.tillId) : plats);
  }

  function oppnaKartaModal() {
    document.getElementById('ow-sidebar')?.classList.remove('mobile-open');
    const dlg = document.getElementById('ow-dialog-karta');
    if (!dlg || !state) return;
    const hintEl = document.getElementById('ow-karta-dlg-hint');
    if (hintEl) {
      hintEl.textContent = state.resa
        ? `På väg från ${hamtaPlats(state.resa.franId).namn} mot ${hamtaPlats(state.resa.tillId).namn} (Dag ${state.resa.dagNu} av ${state.resa.totalDagar}).`
        : `Du befinner dig i ${hamtaPlats(state.platsId).namn}. Besökta platser: ${(state.besokta || []).length} / ${varld.platser.length}.`;
    }
    renderaKartVy('ow-dlg-map', true);
    dlg.showModal();
    setTimeout(() => {
      const fokus = state.resa ? hamtaPlats(state.resa.tillId) : hamtaPlats(state.platsId);
      centreraKarta('ow-dlg-map-scroll', 'ow-dlg-map-stage', fokus);
    }, 60);
  }

  function renderaResorOchKarta(plats) {
    const routesEl = document.getElementById('ow-resvagar-lista');
    const harAsna = antalAv('packasna') > 0;
    const harSnipa = antalAv('segelsnipa') > 0;

    if (routesEl) {
      let planBanner = '';
      if (Array.isArray(state.planeradRutt) && state.planeradRutt.length > 0) {
        const nastaEtapp = beraknaEtappInfo(plats.id, state.planeradRutt[0]);
        const slutPlats = hamtaPlats(state.planeradRutt[state.planeradRutt.length - 1]);
        if (nastaEtapp) {
          const nastaPlats = hamtaPlats(nastaEtapp.tillId);
          const eIkon = nastaEtapp.arIs ? '❄' : (nastaEtapp.arSjo ? '⛵' : '🥾');
          planBanner = `
            <div class="ow-route-card" style="grid-column:1 / -1;border-color:var(--ink-gold);background:#f8efd7">
              <h4>✦ Planerad långfärd pausad &rarr; ${esc(slutPlats.namn)}</h4>
              <div class="ow-route-meta">Nästa etapp: ${esc(nastaPlats.namn)} (${nastaEtapp.dagar} dagar${nastaEtapp.kostnad > 0 ? ` · ${nastaEtapp.kostnad} Ag` : ''}) &bull; ${state.planeradRutt.length} ${state.planeradRutt.length === 1 ? 'etapp' : 'etapper'} kvar</div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
                <button type="button" class="btn btn-primary btn-sm" id="ow-resume-planned">${eIkon} Fortsätt mot ${esc(nastaPlats.namn)}</button>
                <button type="button" class="btn btn-sm" id="ow-clear-planned">Avbryt planerad rutt</button>
              </div>
            </div>
          `;
        }
      }

      routesEl.innerHTML = planBanner + (plats.grannar || []).map(g => {
        const mal = hamtaPlats(g.id);
        const arSjo = g.typ === 'sjo';
        const arIs = arIsledNu(plats.id, mal.id, g.typ);
        const effVag = arIs ? 'isled' : g.typ;
        const kostnad = (arSjo && !arIs && !harSnipa) ? (g.farja_pris || 5) : 0;
        const faktiskaDagar = (arSjo && !arIs && harSnipa) ? Math.max(2, g.dagar - 1) : g.dagar;
        const besokt = (state.besokta || []).includes(mal.id);
        return `
          <div class="ow-route-card">
            <h4>${arIs ? '❄' : (arSjo ? '⛵' : '🥾')} ${mal.mytisk ? '✦ ' : ''}${esc(mal.namn)} ${besokt ? '' : '<small style="color:var(--ink-gold);font-weight:400">(ny plats)</small>'}</h4>
            <div class="ow-route-meta">
              Fara ${mal.fara}/5 &bull; ${faktiskaDagar} ${faktiskaDagar === 1 ? 'dag' : 'dagar'} (dag för dag)${arIs ? ' &bull; Frusen vinter-isled (0 Ag!)' : (kostnad > 0 ? ` &bull; Färja ${kostnad} Ag` : (arSjo ? ' &bull; Egen snipa!' : (harAsna ? ' &bull; Packåsna sparar ranson' : '')))}
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-resa="${g.id}" data-dagar="${faktiskaDagar}" data-typ="${effVag}" data-pris="${kostnad}">
              ✦ Ge dig av mot ${esc(mal.namn)}
            </button>
          </div>
        `;
      }).join('');

      routesEl.querySelector('#ow-resume-planned')?.addEventListener('click', () => {
        const ko = state.planeradRutt || [];
        const etapp = ko.length ? beraknaEtappInfo(plats.id, ko[0]) : null;
        if (etapp) resaTill(etapp.tillId, etapp.dagar, etapp.effVag, etapp.kostnad, ko.slice(1));
      });
      routesEl.querySelector('#ow-clear-planned')?.addEventListener('click', () => {
        state.planeradRutt = [];
        spara();
        renderaResorOchKarta(plats);
      });
      routesEl.querySelectorAll('[data-resa]').forEach(b => {
        b.addEventListener('click', () => {
          resaTill(b.dataset.resa, parseInt(b.dataset.dagar, 10), b.dataset.typ, parseInt(b.dataset.pris, 10));
        });
      });
    }

    renderaKartVy('ow-map', false);
  }

  function hittaAtbarFangst() {
    const ordning = ['halstrad_fisk', 'rokt_vilt', 'honungskaka', 'isroding', 'grottal', 'fjordtorsk', 'ravklo_krabba', 'silvergadda', 'viltkott', 'fjallripa', 'skogshare'];
    return ordning.find(id => antalAv(id) > 0) || null;
  }

  // ============================================================
  // DAG-FÖR-DAG-FÄRDLÄGE (STILLA VANDRINGAR, VÄDER & LÄGER)
  // ============================================================
  function resaTill(malId, dagar, typ, pris, ruttKo = []) {
    if (pris > 0 && state.silver < pris) {
      return visaToast(`Du behöver ${pris} silvermynt för färjan (eller köp en egen Segelsnipa!).`, 'danger');
    }
    if (pris > 0) state.silver -= pris;

    const fran = hamtaPlats(state.platsId);
    const till = hamtaPlats(malId);
    const renKo = Array.isArray(ruttKo) ? ruttKo.filter(Boolean) : [];

    state.planeradRutt = [];
    state.resa = {
      franId: fran.id,
      tillId: till.id,
      dagNu: 1,
      totalDagar: Math.max(2, dagar),
      vagTyp: typ,
      ruttKo: renKo,
      skede: 'dag', // 'dag' | 'handelse' | 'lager'
      handelse: null,
      dagensRastGjord: false
    };

    stangHandelse();
    const slutmalsNotis = renKo.length > 0 ? ` (planerat slutmål: ${hamtaPlats(renKo[renKo.length - 1]).namn})` : '';
    laggLogg(`Gav dig av ${typ === 'isled' ? 'över vinterisen' : (typ === 'sjo' ? 'sjövägen' : 'landvägen')} från ${fran.namn} mot ${till.namn} (${state.resa.totalDagar} dagar)${slutmalsNotis}.`);
    byggResedag();
    spara();
    renderaAllt();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function byggResedag() {
    if (!state.resa) return;
    const fran = hamtaPlats(state.resa.franId);
    const till = hamtaPlats(state.resa.tillId);
    const aktivPlats = (state.resa.dagNu <= Math.ceil(state.resa.totalDagar / 2)) ? fran : till;
    const ars = hamtaArstidNu();

    // Skiftande väder för varje resdag baserat på område + årstid!
    const vikter = [...(aktivPlats.vader_vikter || ['klart', 'dimma', 'regn']), ...(ars.vaderExtra || [])];
    state.vader = vikter[slumpInt(0, vikter.length - 1)];
    state.passIdx = 0; // Gryning/morgon på nya resdagen

    const skildring = typeof Reseskildring !== 'undefined'
      ? Reseskildring.skapaResedagText(fran, till, state.resa.dagNu, state.resa.totalDagar, state.resa.vagTyp, state.vader, antalAv('packasna') > 0, antalAv('segelsnipa') > 0, ars)
      : { rubrik: `Dag ${state.resa.dagNu} av ${state.resa.totalDagar}`, underplats: aktivPlats.namn, text: `Du vandrar vidare mot ${till.namn}.` };

    state.resa.rubrik = skildring.rubrik;
    state.resa.underplats = skildring.underplats;
    state.resa.text = skildring.text;
    state.resa.dagensRastGjord = false;
    state.resa.handelse = null;
    state.resa.vagmote = null;

    // ~55% stilla, händelselösa vandringar genom väder, årstid och landskap;
    // ~45% områdesbaserade slumpade händelser ELLER rika samtal med resenärer längs vägen!
    const handelseChans = Math.min(0.55, 0.36 + aktivPlats.fara * 0.04);
    if (Math.random() < handelseChans) {
      // 42% chans att möta en vägfarare för rikt samtal (rykten, dela upplevelser, lära sig, lära ut!)
      if (typeof SamtalsMotor !== 'undefined' && Math.random() < 0.42) {
        const biom = typeof Varldsvavare !== 'undefined' ? Varldsvavare.hamtaBiom(aktivPlats.id) : 'flod';
        const vf = SamtalsMotor.slumpaVagfarare(biom);
        state.resa.vagmote = {
          vfId: vf.id,
          svarHtml: '',
          rykteGjort: false,
          delatGjort: false,
          lartSig: false,
          utlart: false,
          kopt: false
        };
        state.resa.skede = 'vagmote';
      } else {
        const omradesIds = [fran.id, till.id, 'alla'];
        const handskrivna = (varld.handelser || []).filter(h =>
          h.typ === 'resa' && h.platser.some(pid => omradesIds.includes(pid))
        );
        if (handskrivna.length > 0 && Math.random() < 0.62) {
          state.resa.handelse = handskrivna[slumpInt(0, handskrivna.length - 1)];
        } else if (typeof Varldsvavare !== 'undefined') {
          state.resa.handelse = Varldsvavare.genereraScen(aktivPlats, state, varld, 'resa');
        }
        state.resa.skede = state.resa.handelse ? 'handelse' : 'dag';
      }
    } else {
      state.resa.skede = 'dag';
    }
    spara();
  }

  function renderaVagfarareInnehall(container, vf, vmState, aktivPlats, onDone, onUpdate) {
    const vill = vf.vill_lara;
    const kanLara = vf.kan_lara_ut;
    const spelarNiva = vill ? hamtaFardighetsTotal(vill.fardighet) : 0;
    const kanUtlara = vill && spelarNiva >= vill.minNiva && !vmState.utlart;

    const saljbara = Object.entries(state.inv).filter(([fid]) => {
      const d = hamtaForemalDef(fid);
      return d && d.kategori !== 'fardmedel' && (d.tagg === vf.koper_tagg || d.tagg === 'fisk' || d.tagg === 'kott');
    }).slice(0, 2);

    const kopDef = vf.saljer_id ? hamtaForemalDef(vf.saljer_id) : null;
    const introHtml = String(vf.intro || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');

    const vfPort = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKaraktarPortratt(vf.id, vf.titel) : '';
    container.innerHTML = `
      <div class="ow-vagmote-box">
        <div class="ow-npc-portrait-wrap">
          ${vfPort ? `<img src="${vfPort}" alt="${esc(vf.namn)}" class="tusch-plate ow-npc-portrait-img">` : ''}
          <div>
            <div class="ow-journey-phase-tag">✦ Möte längs vägen &bull; ${esc(vf.titel)}</div>
            <h3>${esc(vf.namn)}</h3>
            <div class="ow-story-sub">${esc(vf.utseende)}</div>
          </div>
        </div>
        <div class="para-text" style="margin-top:0.7rem">${vmState.svarHtml || introHtml}</div>
        <div class="ow-npc-actions">
          <button type="button" class="btn btn-sm" data-vm="rykte" ${vmState.rykteGjort ? 'disabled' : ''}>
            ${vmState.rykteGjort ? 'Hört rykten' : 'Prata om rykten &amp; handelstips'}
          </button>
          <button type="button" class="btn btn-sm" data-vm="dela" ${vmState.delatGjort ? 'disabled' : ''}>
            ${vmState.delatGjort ? 'Redan berättat' : 'Dela med dig av dina upplevelser'}
          </button>
          ${kanLara ? `
            <button type="button" class="btn btn-sm" data-vm="lara" ${vmState.lartSig ? 'disabled' : ''}>
              ${vmState.lartSig ? 'Redan tagit lärdom' : `Lär dig ${esc(FARDIGHET_NAMN[kanLara.fardighet] || kanLara.fardighet)} (${kanLara.pris} Ag)`}
            </button>
          ` : ''}
          ${vill ? `
            <button type="button" class="btn btn-sm${kanUtlara ? ' btn-primary' : ''}" data-vm="utlara" ${kanUtlara ? '' : 'disabled'}>
              ${vmState.utlart
                ? 'Redan undervisat'
                : (spelarNiva >= vill.minNiva
                  ? `✦ Lär ut ${esc(FARDIGHET_NAMN[vill.fardighet] || vill.fardighet)} (+${vill.lon} Ag)`
                  : `Lär ut ${esc(FARDIGHET_NAMN[vill.fardighet] || vill.fardighet)} (kräver nivå ${vill.minNiva}, du har ${spelarNiva})`)}
            </button>
          ` : ''}
          ${kopDef && !vmState.kopt ? `
            <button type="button" class="btn btn-sm" data-vm="kopa">Köp ${esc(kopDef.namn)} (${vf.saljer_pris} Ag)</button>
          ` : ''}
          ${saljbara.map(([fid]) => {
            const def = hamtaForemalDef(fid);
            const bud = Math.max(2, Math.round((def.pris || 4) * 0.85));
            return `<button type="button" class="btn btn-sm" data-vm-salj="${fid}" data-vm-bud="${bud}">Sälj 1 ${esc(def.namn)} (${bud} Ag)</button>`;
          }).join('')}
          <button type="button" class="btn btn-primary btn-sm" data-vm="klar">✦ Ta farväl och fortsätt</button>
        </div>
      </div>
    `;

    container.querySelector('[data-vm="rykte"]')?.addEventListener('click', () => {
      vmState.rykteGjort = true;
      const rLista = vf.rykten || [];
      const r1 = rLista.length ? rLista[slumpInt(0, rLista.length - 1)] : '';
      const tips = SamtalsMotor.skapaRykteOchTips(aktivPlats, state, varld, kronikaData);
      vmState.svarHtml = `<p><em>${esc(vf.namn)} sänker rösten och delar med sig av nyheterna längs vägarna:</em></p>`
        + (r1 ? `<p>”${esc(r1)}”</p>` : '')
        + tips.map(t => `<p>${esc(t)}</p>`).join('');
      geXP('handel', 1);
      spara();
      onUpdate();
    });

    container.querySelector('[data-vm="dela"]')?.addEventListener('click', () => {
      vmState.delatGjort = true;
      const upp = SamtalsMotor.skapaUpplevelseBerattelse(state, varld, markeMap);
      const mynt = upp.niv >= 3 ? slumpInt(8, 14) : (upp.niv >= 2 ? slumpInt(4, 8) : slumpInt(2, 4));
      state.silver += mynt;
      geXP('handel', 1);
      let extra = '';
      if (upp.niv >= 2) {
        geForemal('proviant', 1);
        extra = ' samt <strong>1 proviant</strong> för vägen';
      }
      vmState.svarHtml = `<p><strong>${esc(upp.rubrik)}</strong></p><p>${esc(upp.berattelse)}</p><p><em>Tacksam för din historia skänker ${esc(vf.namn)} dig <strong>${mynt} silvermynt</strong>${extra} innan ni dricker ur era muggar.</em></p>`;
      visaToast(`Delade din berättelse (+${mynt} Ag)!`, 'gold');
      spara();
      onUpdate();
    });

    container.querySelector('[data-vm="lara"]')?.addEventListener('click', () => {
      if (!kanLara) return;
      if (state.silver < kanLara.pris) return visaToast('Inte tillräckligt med silver.', 'danger');
      state.silver -= kanLara.pris;
      vmState.lartSig = true;
      geXP(kanLara.fardighet, 3);
      state.slagBonus = (state.slagBonus || 0) + 1;
      vmState.svarHtml = `<p>${esc(kanLara.text)}</p><p><em>Du märker hur greppen sätter sig i händerna (+3 XP i ${esc(FARDIGHET_NAMN[kanLara.fardighet])} och +1 på ditt nästa prov).</em></p>`;
      visaToast(`Lärde dig nya knep i ${FARDIGHET_NAMN[kanLara.fardighet]}!`, 'gold');
      spara();
      onUpdate();
    });

    container.querySelector('[data-vm="utlara"]')?.addEventListener('click', () => {
      if (!vill || !kanUtlara) return;
      vmState.utlart = true;
      state.silver += vill.lon;
      geXP(vill.fardighet, 1);
      const scen = SamtalsMotor.skapaUtlarningsScen(vill.fardighet, vf.namn, vill.lon);
      vmState.svarHtml = `<p>${esc(scen)}</p>`;
      laggLogg(`Undervisade ${vf.namn} längs vägen i ${FARDIGHET_NAMN[vill.fardighet]} (+${vill.lon} silver).`);
      visaToast(`Undervisade ${vf.namn} (+${vill.lon} Ag)!`, 'gold');
      spara();
      onUpdate();
    });

    container.querySelector('[data-vm="kopa"]')?.addEventListener('click', () => {
      if (!kopDef) return;
      if (state.silver < vf.saljer_pris) return visaToast('Inte tillräckligt med silver.', 'danger');
      state.silver -= vf.saljer_pris;
      geForemal(vf.saljer_id, 1);
      vmState.kopt = true;
      vmState.svarHtml = `<p>Du byter ${vf.saljer_pris} silvermynt mot <strong>${esc(kopDef.namn)}</strong> ur ${esc(vf.namn)}s packning. ”Må det göra nytta innan nästa värdshus,” ler hen.</p>`;
      visaToast(`Köpte ${kopDef.namn}!`, 'gold');
      spara();
      onUpdate();
    });

    container.querySelectorAll('[data-vm-salj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.vmSalj;
        const bud = parseInt(btn.dataset.vmBud, 10);
        if (!taForemal(fid, 1)) return;
        state.silver += bud;
        geXP('handel', 1);
        vmState.svarHtml = `<p>${esc(vf.namn)} väger din <strong>${esc(hamtaForemalDef(fid)?.namn || fid)}</strong> i handen, nickar belåtet och betalar dig <strong>${bud} silvermynt</strong> direkt vid vägkanten.</p>`;
        visaToast(`Sålde för ${bud} Ag!`, 'gold');
        spara();
        onUpdate();
      });
    });

    container.querySelector('[data-vm="klar"]')?.addEventListener('click', onDone);
  }

  function oppnaVagfararePaPlats(vf, plats) {
    const panel = document.getElementById('ow-story-panel');
    if (!panel || !vf) return;
    stangHandelse();
    const vmState = { vfId: vf.id, svarHtml: '', rykteGjort: false, delatGjort: false, lartSig: false, utlart: false, kopt: false };
    panel.style.display = 'block';
    const redraw = () => {
      renderaVagfarareInnehall(panel, vf, vmState, plats, () => {
        stangStoryPanel();
        renderaAllt();
      }, () => {
        redraw();
        renderaSidebar();
      });
    };
    redraw();
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ============================================================
  // 3-SKIKTS-EXPEDITIONER PÅ ÄVENTYRSPLATSER (v4.0)
  // ============================================================
  function startaExpedition(plats) {
    if (typeof ExpeditionMotor === 'undefined') return;
    const panel = document.getElementById('ow-story-panel');
    if (!panel) return;
    stangHandelse();
    const mall = ExpeditionMotor.hamtaExpeditionMall(plats);
    const exp = { skiktIdx: 0, silverSamlat: 0, foremalSamlat: [] };

    function visaSkikt() {
      const sk = mall.skikt[exp.skiktIdx];
      const stycken = sk.text(plats).split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
      const byteRad = (exp.silverSamlat > 0 || exp.foremalSamlat.length > 0)
        ? `<div class="ow-exp-loot-bar"><strong>Bärgat hittills:</strong> ${exp.silverSamlat} silver${exp.foremalSamlat.length ? ` &bull; ${exp.foremalSamlat.map(id => esc(hamtaForemalDef(id)?.namn || id)).join(', ')}` : ''}</div>`
        : '';

      panel.style.display = 'block';
      panel.innerHTML = `
        <div class="ow-story-panel-header">
          <div>
            <div class="ow-chronicle-eyebrow">✦ Expedition i ${esc(plats.namn)} &bull; Skikt ${exp.skiktIdx + 1} av 3</div>
            <h2>${esc(sk.rubrik)}</h2>
          </div>
          <button type="button" class="btn btn-sm" id="ow-exp-exit">Vänd ut till ljuset</button>
        </div>
        ${byteRad}
        <div class="para-text">${stycken}</div>
        <div class="ow-event-choices" style="margin-top:1rem">
          ${sk.val.map((v, i) => `
            <button type="button" class="val-knapp" data-exp-val="${i}">
              ${esc(v.text)} <em>(${FARDIGHET_NAMN[v.fardighet] || v.fardighet} · svårighet ${v.svarighet})</em>
            </button>
          `).join('')}
        </div>
      `;

      panel.querySelector('#ow-exp-exit')?.addEventListener('click', () => avslutaExpedition(true));
      panel.querySelectorAll('[data-exp-val]').forEach(btn => {
        btn.addEventListener('click', () => utforSkiktVal(sk, sk.val[parseInt(btn.dataset.expVal, 10)]));
      });
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function utforSkiktVal(sk, v) {
      framTid(1, 7);
      const t = t6();
      const fTot = hamtaFardighetsTotal(v.fardighet);
      const bonus = state.slagBonus || 0;
      state.slagBonus = 0;
      const tot = t + fTot + bonus;
      geXP(v.fardighet, 2);

      let utfallHtml = '';
      let bakhall = null;

      if (tot >= v.svarighet) {
        const mynt = slumpInt(sk.beloningSilver[0], sk.beloningSilver[1]);
        exp.silverSamlat += mynt;
        const giltiga = (sk.byten || []).filter(id => varld.foremal[id]);
        let fyndNamn = '';
        if (giltiga.length > 0) {
          const fid = giltiga[slumpInt(0, giltiga.length - 1)];
          exp.foremalSamlat.push(fid);
          fyndNamn = hamtaForemalDef(fid)?.namn || fid;
        }
        utfallHtml = `<p>Med lugn hand och stadigt omdöme bemästrar du prövningen i ${esc(sk.rubrik.toLowerCase())}. Du bärgar <strong>${mynt} silvermynt</strong>${fyndNamn ? ` och finner <strong>${esc(fyndNamn)}</strong>` : ''} i skuggan av valvet.</p><div class="ow-event-result">Slag: ${t} + ${fTot}${bonus ? ` + ${bonus}` : ''} = ${tot} (krav ${v.svarighet})</div>`;
      } else {
        const skada = slumpInt(2, 3 + exp.skiktIdx);
        state.kp = Math.max(1, state.kp - skada);
        utfallHtml = `<p>Ett löst stenblock och dolda hinder ställer sig i vägen i mörkret — du skrapar dig illa (−${skada} KP) och tvingas kämpa för fotfästet innan du återfår balansen.</p><div class="ow-event-result">Slag: ${t} + ${fTot}${bonus ? ` + ${bonus}` : ''} = ${tot} (krav ${v.svarighet})</div>`;
        const fiender = (plats.fiender || []).map(id => varld.varelser[id]).filter(x => x && !x.legendarisk);
        if (exp.skiktIdx >= 1 && fiender.length > 0 && Math.random() < 0.65) {
          bakhall = fiender[slumpInt(0, fiender.length - 1)];
        }
      }

      const arSista = exp.skiktIdx >= mall.skikt.length - 1;
      const byteRad = `<div class="ow-exp-loot-bar"><strong>I din expeditionssäck:</strong> ${exp.silverSamlat} silver${exp.foremalSamlat.length ? ` &bull; ${exp.foremalSamlat.map(id => esc(hamtaForemalDef(id)?.namn || id)).join(', ')}` : ''}</div>`;

      panel.innerHTML = `
        <div class="ow-story-panel-header">
          <div>
            <div class="ow-chronicle-eyebrow">✦ Expedition i ${esc(plats.namn)} &bull; Skikt ${exp.skiktIdx + 1} av 3</div>
            <h2>${tot >= v.svarighet ? 'Skiktet bemästrat!' : 'Motstånd i djupet'}</h2>
          </div>
        </div>
        ${byteRad}
        <div class="para-text">${utfallHtml}</div>
        <div class="ow-event-choices" style="margin-top:0.9rem">
          ${!arSista ? `<button type="button" class="val-knapp" id="ow-exp-deeper">⚔ Träng djupare in mot Skikt ${exp.skiktIdx + 2} av 3 (större skatter, men högre fara)</button>` : ''}
          <button type="button" class="val-knapp" id="ow-exp-cashout">✦ ${arSista ? 'Bär hem hela skatten till dagsljuset!' : 'Vänd säkert tillbaka till dagsljuset med det du redan bärgat'}</button>
        </div>
      `;

      panel.querySelector('#ow-exp-deeper')?.addEventListener('click', () => {
        exp.skiktIdx += 1;
        visaSkikt();
      });
      panel.querySelector('#ow-exp-cashout')?.addEventListener('click', () => avslutaExpedition(false));
      renderaSidebar();

      if (bakhall) {
        visaToast(`Något vaknar i djupet: ${bakhall.namn}!`, 'danger');
        startaStrid(bakhall);
      }
    }

    function avslutaExpedition(tidigt) {
      if (exp.silverSamlat > 0) state.silver += exp.silverSamlat;
      exp.foremalSamlat.forEach(fid => geForemal(fid, 1));
      if (exp.silverSamlat > 0 || exp.foremalSamlat.length > 0) {
        laggLogg(`Fullbordade expedition i ${plats.namn} (nådde skikt ${exp.skiktIdx + 1}) och bärgade ${exp.silverSamlat} silver${exp.foremalSamlat.length ? ' samt sällsynta fynd' : ''}.`);
        visaToast(`Expedition avslutad! +${exp.silverSamlat} Ag${exp.foremalSamlat.length ? ` och ${exp.foremalSamlat.length} fynd` : ''}.`, 'gold');
      } else if (tidigt) {
        visaToast(`Du drar dig säkert tillbaka ur ${plats.namn}.`, 'gold');
      }
      spara();
      stangStoryPanel();
      renderaAllt();
    }

    visaSkikt();
  }

  function renderaFardPanel(panel, fran, till) {
    const r = state.resa;
    const aktivPlats = (r.dagNu <= Math.ceil(r.totalDagar / 2)) ? fran : till;
    const proc = Math.round(((r.dagNu - 1 + (r.skede === 'lager' ? 0.65 : 0.25)) / r.totalDagar) * 100);
    const stycken = String(r.text || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');

    let fasHtml = '';

    if (r.skede === 'vagmote' && r.vagmote && typeof SamtalsMotor !== 'undefined') {
      fasHtml = `<div id="ow-journey-vagmote-mount"></div>`;
    } else if (r.skede === 'handelse' && r.handelse) {
      const h = r.handelse;
      const hStycken = String(h.text || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
      fasHtml = `
        <div class="ow-event-panel" style="display:block;margin-top:1.15rem">
          <div class="ow-journey-phase-tag">✦ Händelse längs leden · ${esc(aktivPlats.rike)}</div>
          <h3>${esc(h.rubrik)}</h3>
          <div class="para-text">${hStycken}</div>
          <div class="ow-event-choices">
            ${h.val.map((v, idx) => {
              const tagg = v.fardighet ? ` <em>(${FARDIGHET_NAMN[v.fardighet] || v.fardighet} · svårighet ${v.svarighet})</em>` : '';
              return `<button type="button" class="val-knapp" data-jval="${idx}">${esc(v.text)}${tagg}</button>`;
            }).join('')}
          </div>
        </div>
      `;
    } else if (r.skede === 'dag') {
      const arSistaDagen = r.dagNu >= r.totalDagar;
      const kanFiska = (aktivPlats.fiske || []).length > 0;
      const kanSkorda = (aktivPlats.skord || []).length > 0;
      fasHtml = `
        <div class="ow-journey-choices">
          <div class="ow-journey-phase-tag">✦ Stilla vandringsdag · Välj hur du tar dig an dagen</div>
          <button type="button" class="val-knapp" data-jact="vidare">
            ${arSistaDagen
              ? `✦ Fortsätt den sista sträckan fram till ${esc(till.namn)}`
              : `✦ Håll jämn marsch mot horisonten tills skymningen faller och det är dags att slå läger`}
          </button>
          ${!r.dagensRastGjord && kanFiska ? `<button type="button" class="val-knapp" data-jact="fiska">Stanna en stund vid vattnet längs vägen och kasta ut linan</button>` : ''}
          ${!r.dagensRastGjord && kanSkorda ? `<button type="button" class="val-knapp" data-jact="skorda">Ta en lugn avstickare längs vägkanterna för att söka örter och råvaror</button>` : ''}
          ${!r.dagensRastGjord ? `<button type="button" class="val-knapp" data-jact="spana">Klättra upp på en höjd och spana ut över landskapet (kan avslöja ett nytt landmärke)</button>` : ''}
          <button type="button" class="val-knapp" data-jact="vand">Vänd om tillbaka mot ${esc(fran.namn)} (${r.dagNu} ${r.dagNu === 1 ? 'dag' : 'dagar'} tillbaka)</button>
        </div>
      `;
    } else if (r.skede === 'lager') {
      const harProv = antalAv('proviant') > 0;
      const harAsna = antalAv('packasna') > 0;
      const friNattAsna = harAsna && (r.dagNu % 2 === 0);
      const fangstId = hittaAtbarFangst();
      const fangstDef = fangstId ? hamtaForemalDef(fangstId) : null;
      fasHtml = `
        <div class="ow-event-panel" style="display:block;margin-top:1.15rem">
          <div class="ow-journey-phase-tag">✦ Skymning &amp; Nattläger · Dag ${r.dagNu} av ${r.totalDagar}</div>
          <h3>Natten sänker sig längs vägen</h3>
          <div class="para-text">
            <p>Skuggorna har slutit sig kring leden mellan ${esc(fran.namn)} och ${esc(till.namn)}, och ${VADER_NAMN[state.vader].toLowerCase()} fyller skymningsluften. Du söker lä inför natten och gör dig redo att vila ut innan gryningen tar dig vidare mot ${esc(till.namn)}.</p>
          </div>
          <div class="ow-event-choices">
            ${friNattAsna
              ? `<button type="button" class="val-knapp" data-jlager="asna">✦ Ät ur packåsnans extra förråd och sov varmt vid elden (sparar din proviant · +4 KP)</button>`
              : (harProv
                ? `<button type="button" class="val-knapp" data-jlager="proviant">✦ Ät 1 proviant vid lägerelden och sov ut till gryningen (${antalAv('proviant')} kvar · +4 KP)</button>`
                : '')}
            ${fangstDef
              ? `<button type="button" class="val-knapp" data-jlager="fangst">✦ Halstra och ät 1 ${esc(fangstDef.namn)} över lägerelden (${antalAv(fangstId)} i ränseln · +4 KP)</button>`
              : ''}
            ${!friNattAsna && !harProv && !fangstDef
              ? `<button type="button" class="val-knapp" disabled>Du har varken proviant eller fångst kvar i ränseln</button>`
              : ''}
            <button type="button" class="val-knapp" data-jlager="jaga">Sök egen kvällsmat i skymningen (Jakt/Fiske-prov — lyckat ger varm mat, misslyckat ger hunger)</button>
            <button type="button" class="val-knapp" data-jlager="svalt">Lägg dig utan mat i kylan och spara dina tillgångar (−3 KP, men du når nästa gryning)</button>
          </div>
        </div>
      `;
    }

    const foljeNpc = state.foljeslagare ? karaktarMap[state.foljeslagare] : null;
    const foljeRader = foljeNpc?.folje_fard_rad || [];
    const foljeHtml = foljeNpc && foljeRader.length > 0
      ? `<div class="ow-folje-quote"><strong>${esc(foljeNpc.namn)} vid din sida:</strong> ${esc(foljeRader[(state.dag + r.dagNu) % foljeRader.length])}</div>`
      : '';

    const slutmalInfo = (Array.isArray(r.ruttKo) && r.ruttKo.length > 0)
      ? `<div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:0.35rem">Planerad långfärd &rarr; Slutmål: <strong>${esc(hamtaPlats(r.ruttKo[r.ruttKo.length - 1]).namn)}</strong> (${r.ruttKo.length} ${r.ruttKo.length === 1 ? 'etapp' : 'etapper'} kvar efter denna)</div>`
      : '';

    panel.innerHTML = `
      <div class="ow-journey-progress">
        <div class="ow-journey-route-row">
          <span>${r.vagTyp === 'isled' ? '❄' : (r.vagTyp === 'sjo' ? '⛵' : '🥾')} ${esc(fran.namn)} &rarr; ${esc(till.namn)}</span>
          <span style="display:inline-flex;align-items:center;gap:0.5rem">
            <span>Dag ${r.dagNu} av ${r.totalDagar}</span>
            <button type="button" class="btn btn-sm" id="ow-journey-open-map" style="padding:0.12rem 0.5rem;font-size:0.72rem">Karta</button>
          </span>
        </div>
        ${slutmalInfo}
        <div class="ow-journey-track"><div class="ow-journey-fill" style="width:${Math.min(100, proc)}%"></div></div>
      </div>
      <div class="para-text">${stycken}</div>
      ${foljeHtml}
      ${fasHtml}
    `;

    panel.querySelector('#ow-journey-open-map')?.addEventListener('click', oppnaKartaModal);

    // Mounta rika vägsamtal om vi stött på en resenär idag!
    if (r.skede === 'vagmote' && r.vagmote && typeof SamtalsMotor !== 'undefined') {
      const mount = panel.querySelector('#ow-journey-vagmote-mount');
      const vf = SamtalsMotor.VAGFARARE.find(x => x.id === r.vagmote.vfId) || SamtalsMotor.VAGFARARE[0];
      if (mount && vf) {
        renderaVagfarareInnehall(mount, vf, r.vagmote, aktivPlats, () => {
          r.vagmote = null;
          r.skede = 'dag';
          r.dagensRastGjord = true;
          spara();
          renderaAllt();
        }, () => {
          renderaAllt();
        });
      }
    }

    // Bind händelseval under färd
    panel.querySelectorAll('[data-jval]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = r.handelse.val[parseInt(btn.dataset.jval, 10)];
        const rubrik = r.handelse.rubrik;
        r.handelse = null;
        r.skede = 'dag';
        r.dagensRastGjord = true;
        utforHandelseVal(rubrik, v);
      });
    });

    // Bind dagsval under färd
    panel.querySelectorAll('[data-jact]').forEach(btn => {
      btn.addEventListener('click', () => hanteraFardDagsVal(btn.dataset.jact, aktivPlats, fran, till));
    });

    // Bind kvällslägerval under färd
    panel.querySelectorAll('[data-jlager]').forEach(btn => {
      btn.addEventListener('click', () => hanteraFardLager(btn.dataset.jlager, aktivPlats, till));
    });
  }

  function hanteraFardDagsVal(act, aktivPlats, fran, till) {
    const r = state.resa;
    if (!r) return;

    if (act === 'vidare') {
      geXP('vildmark', 1);
      if (r.vagTyp === 'sjo') geXP('fiske', 1);
      if (r.dagNu >= r.totalDagar) {
        // ANKOMST TILL MÅLET!
        const kvarKo = Array.isArray(r.ruttKo) ? r.ruttKo.filter(Boolean) : [];
        state.platsId = till.id;
        if (!state.besokta.includes(till.id)) state.besokta.push(till.id);
        state.resa = null;
        state.planeradRutt = kvarKo;
        state.passIdx = 2; // Skymning vid ankomst
        laggLogg(`Anlände efter ${r.totalDagar} dagars färd till ${till.namn}.`);
        spara();
        uppdateraMusik();
        bytTab('utforska');

        let extraKnapp = '';
        let bindExtra = null;
        if (kvarKo.length > 0) {
          const nastaEtapp = beraknaEtappInfo(till.id, kvarKo[0]);
          const nastaPlats = hamtaPlats(kvarKo[0]);
          const slutPlats = hamtaPlats(kvarKo[kvarKo.length - 1]);
          if (nastaEtapp) {
            const eIkon = nastaEtapp.arIs ? '❄' : (nastaEtapp.arSjo ? '⛵' : '🥾');
            const prisTxt = nastaEtapp.kostnad > 0 ? ` · ${nastaEtapp.kostnad} Ag` : '';
            const slutTxt = kvarKo.length > 1 ? ` → slutmål ${esc(slutPlats.namn.split(' · ')[0])}` : '';
            extraKnapp = `<button type="button" class="btn btn-primary btn-sm" id="ow-btn-fortsatt-rutt">${eIkon} Fortsätt din planerade färd mot ${esc(nastaPlats.namn.split(' · ')[0])} (${nastaEtapp.dagar} d${prisTxt}${slutTxt})</button>`;
            bindExtra = (evPanel) => {
              evPanel.querySelector('#ow-btn-fortsatt-rutt')?.addEventListener('click', () => {
                resaTill(nastaEtapp.tillId, nastaEtapp.dagar, nastaEtapp.effVag, nastaEtapp.kostnad, kvarKo.slice(1));
              });
            };
          }
        }

        visaHandelseResultat(`Ankomst till ${till.namn}`,
          `<p>Efter ${r.totalDagar} dagars vandring genom skiftande väder och landskap kliver du äntligen in i <strong>${esc(till.namn)}</strong>. Packningen känns tung mot axlarna, stövlarna bär spår av hela färdvägen och doften av ${till.typ === 'stad' ? 'eldar och röster' : 'vildmark, sten och stillhet'} välkomnar dig framme vid målet.</p>`,
          extraKnapp,
          bindExtra
        );
        renderaAllt();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      // Gå vidare till aftonlägret för denna resdag
      state.passIdx = 2; // Skymning
      r.skede = 'lager';
      stangHandelse();
      spara();
      renderaAllt();
      return;
    }

    if (act === 'fiska') {
      r.dagensRastGjord = true;
      const slag = t6() + hamtaFardighetsTotal('fiske');
      geXP('fiske', 1);
      const mojliga = (aktivPlats.fiske || []).filter(f => (f.min_niva || 1) <= hamtaFardighetsTotal('fiske') + 1);
      if (slag >= 7 && mojliga.length > 0) {
        const vald = viktatVal(mojliga);
        geForemal(vald.foremal, 1);
        const def = hamtaForemalDef(vald.foremal);
        const html = Reseskildring.skapaFiskeScen(aktivPlats, state.vader, 'eftermiddag', true, def, 1).split(/\n\n+/).map(s => `<p>${s}</p>`).join('');
        visaHandelseResultat('Fiskerast längs leden', html);
      } else {
        const html = Reseskildring.skapaFiskeScen(aktivPlats, state.vader, 'eftermiddag', false, null, 0).split(/\n\n+/).map(s => `<p>${s}</p>`).join('');
        visaHandelseResultat('Stilla vatten längs leden', html);
      }
      spara();
      renderaAllt();
      return;
    }

    if (act === 'skorda') {
      r.dagensRastGjord = true;
      const slag = t6() + hamtaFardighetsTotal('orter');
      geXP('orter', 1);
      const mojliga = (aktivPlats.skord || []).filter(s => s.tid !== 'natt' && (s.min_niva || 1) <= hamtaFardighetsTotal('orter') + 1);
      if (slag >= 7 && mojliga.length > 0) {
        const vald = viktatVal(mojliga);
        geForemal(vald.foremal, 1);
        const def = hamtaForemalDef(vald.foremal);
        const html = Reseskildring.skapaSkordScen(aktivPlats, state.vader, 'eftermiddag', true, def, 1).split(/\n\n+/).map(s => `<p>${s}</p>`).join('');
        visaHandelseResultat('Örtskörd längs vägkanten', html);
      } else {
        const html = Reseskildring.skapaSkordScen(aktivPlats, state.vader, 'eftermiddag', false, null, 0).split(/\n\n+/).map(s => `<p>${s}</p>`).join('');
        visaHandelseResultat('Få örter längs stigen', html);
      }
      spara();
      renderaAllt();
      return;
    }

    if (act === 'spana') {
      r.dagensRastGjord = true;
      geXP('vildmark', 1);
      if (!Array.isArray(state.landmarken)) state.landmarken = [];
      const antalLm = state.landmarken.filter(l => l.platsId === aktivPlats.id).length;
      if (typeof Varldsvavare !== 'undefined' && antalLm < 4 && Math.random() < 0.55) {
        const nyttLm = Varldsvavare.genereraLandmarke(aktivPlats, state.landmarken);
        if (nyttLm) {
          state.landmarken.push(nyttLm);
          laggLogg(`Spanade ut längs leden och fann landmärket: ${nyttLm.namn} (${aktivPlats.namn}).`);
          visaToast(`Nytt landmärke ritat på kartan: ${nyttLm.namn}!`, 'gold');
          visaHandelseResultat(`Upptäckt från krönet: ${nyttLm.namn}`,
            `<p>Från den vindpinade höjden skymtar du något halvt dolt bortom allfarvägen: <strong>${esc(nyttLm.namn)}</strong>. ${esc(nyttLm.beskrivning)}</p><p>Du märker noggrant ut platsen på din fältkarta — den ligger nu kvar för dig att besöka när du befinner dig i ${esc(aktivPlats.namn)}.</p>`
          );
          spara();
          renderaAllt();
          return;
        }
      }
      visaHandelseResultat('Vidsträckt utsikt över Altrond',
        `<p>Från krönet breder hela nejden kring ${esc(aktivPlats.namn)} ut sig under den växlande himlen. Du läser horisontens höjder, ser var vägen kröker sig vidare mot ${esc(till.namn)} och andas djupt av den klara luften innan du klättrar ned till leden igen.</p>`
      );
      spara();
      renderaAllt();
      return;
    }

    if (act === 'vand') {
      const gamlaFran = r.franId;
      const gamlaTill = r.tillId;
      const stegBak = Math.max(1, r.dagNu);
      r.franId = gamlaTill;
      r.tillId = gamlaFran;
      r.totalDagar = stegBak;
      r.dagNu = 1;
      r.skede = 'dag';
      laggLogg(`Vände om längs vägen och styr åter mot ${fran.namn}.`);
      visaToast(`Du vänder om tillbaka mot ${fran.namn}.`, 'gold');
      byggResedag();
      renderaAllt();
    }
  }

  function hanteraFardLager(val, aktivPlats, till) {
    const r = state.resa;
    if (!r) return;
    let rubrik = 'Nattläger längs leden';
    let text = '';

    if (val === 'asna') {
      state.kp = Math.min(state.kpMax, state.kp + 4);
      state.mattnad = 95;
      text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, true, false, false);
    } else if (val === 'proviant' && taForemal('proviant', 1)) {
      state.kp = Math.min(state.kpMax, state.kp + 4);
      state.mattnad = 95;
      text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, true, false, false);
    } else if (val === 'fangst') {
      const fId = hittaAtbarFangst();
      if (fId && taForemal(fId, 1)) {
        state.kp = Math.min(state.kpMax, state.kp + 4);
        state.mattnad = 95;
        rubrik = `Varm ${hamtaForemalDef(fId)?.namn || 'fångst'} över glöden`;
        text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, false, true, false);
      } else {
        state.kp = Math.max(1, state.kp - 3);
        state.mattnad = Math.max(0, state.mattnad - 25);
        rubrik = 'Kall och hungrig natt';
        text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, false, false, true);
      }
    } else if (val === 'jaga') {
      const bast = Math.max(hamtaFardighetsTotal('jakt'), hamtaFardighetsTotal('fiske'));
      const slag = t6() + bast;
      geXP('jakt', 1);
      if (slag >= 8) {
        state.kp = Math.min(state.kpMax, state.kp + 3);
        state.mattnad = 85;
        rubrik = 'Varm fångst över glöden';
        text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, false, true, false);
      } else {
        state.kp = Math.max(1, state.kp - 3);
        state.mattnad = Math.max(0, state.mattnad - 25);
        rubrik = 'Kall och hungrig natt';
        text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, false, false, true);
      }
    } else {
      state.kp = Math.max(1, state.kp - 3);
      state.mattnad = Math.max(0, state.mattnad - 25);
      rubrik = 'Kall och hungrig natt';
      text = Reseskildring.skapaLagerScen(aktivPlats, state.vader, false, false, true);
    }

    // Ny resdag gryr!
    state.dag += 1;
    if (typeof Varldsvavare !== 'undefined' && state.dag % 5 === 1) {
      const nyVh = Varldsvavare.slumpaVarldshandelse(state.varldshandelseId);
      state.varldshandelseId = nyVh.id;
      laggLogg(`Världsrykte: ${nyVh.rubrik}.`);
    }
    r.dagNu += 1;
    byggResedag();
    const html = text.split(/\n\n+/).map(s => `<p>${s}</p>`).join('');
    visaHandelseResultat(rubrik, html);
    spara();
    renderaAllt();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ============================================================
  // BERÄTTANDE TAKTISK NÄRSTRID (4 TAKTIKER + PROSARADER)
  // ============================================================
  function startaStrid(varelse) {
    if (!state.upptacktVarelser.includes(varelse.id)) {
      state.upptacktVarelser.push(varelse.id);
      spara();
    }

    const modal = document.getElementById('ow-strid-modal');
    if (!modal) return;
    let fiKP = varelse.kp;
    let runda = 1;
    let lasBonus = 0;
    let avslutad = false;
    const spelarKS = hamtaKampstyrka();
    const vapenSk = hamtaVapenSkada();
    const skydd = hamtaSkydd();
    const taktiker = (typeof ExpeditionMotor !== 'undefined' && ExpeditionMotor.STRID_TAKTIKER)
      ? ExpeditionMotor.STRID_TAKTIKER
      : [{ id: 'fast', namn: '⚔ Slå stridsrunda', info: 'Balanserat anfall.', ksMod: 0, skadaMod: 0, skyddMod: 0 }];

    const fiBild = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaFiendeBild(varelse.id || varelse.namn) : '';
    const spBild = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaKallPortratt(state.bakgrundId, true, state.kon || 'kvinna') : '';

    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="strid-kort">
        <div class="dialog-eyebrow">${varelse.legendarisk ? '✦ LEGENDARISKT VIDUNDER' : 'Möte i vildmarken'} &bull; ${esc(varelse.rike)}</div>
        <h2 style="font-family:var(--font-title);margin:0.2rem 0 0.4rem">${esc(varelse.namn)}</h2>
        ${fiBild ? `
          <div class="strid-tusch-banner" style="margin:0.35rem 0 0.65rem;padding:0.45rem 0.5rem">
            ${spBild ? `<img src="${spBild}" alt="${esc(state.namn)}" class="tusch-plate strid-tusch-spelare">` : ''}
            ${spBild ? `<span class="strid-tusch-vs">⚔</span>` : ''}
            <img src="${fiBild}" alt="${esc(varelse.namn)}" class="tusch-plate strid-tusch-fiende">
          </div>
        ` : ''}
        <p style="font-style:italic;margin:0 0 0.85rem;color:var(--ink-muted)">${esc(varelse.beskrivning)}</p>
        <div class="strid-bars">
          <div>
            <strong>${esc(state.namn)}</strong> (KS ${spelarKS}${vapenSk ? `, +${vapenSk} vapen` : ''}${skydd ? `, ${skydd} skydd` : ''})
            <div class="bar-track"><div class="bar-fill" id="ow-strid-sp-bar" style="width:${Math.round(state.kp/state.kpMax*100)}%"></div></div>
            <small id="ow-strid-sp-kp">KP ${state.kp} / ${state.kpMax}</small>
          </div>
          <div>
            <strong>${esc(varelse.namn)}</strong> (KS ${varelse.ks}, skada ${varelse.skada})
            <div class="bar-track"><div class="bar-fill" id="ow-strid-fi-bar" style="width:100%;background:#7d2920"></div></div>
            <small id="ow-strid-fi-kp">KP ${fiKP} / ${varelse.kp}</small>
          </div>
        </div>
        <div class="strid-log" id="ow-strid-log" style="max-height:190px;overflow-y:auto;margin:0.75rem 0"></div>
        <div class="ow-strid-taktiker" id="ow-strid-taktiker">
          ${taktiker.map(tk => `
            <button type="button" class="btn btn-sm ow-taktik-btn" data-taktik="${tk.id}">
              <span>${esc(tk.namn)}</span>
              <small>${esc(tk.info)}</small>
            </button>
          `).join('')}
        </div>
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.65rem">
          <button type="button" class="btn btn-sm" id="ow-btn-laka">Använd läkeört / mat</button>
          <button type="button" class="btn btn-sm" id="ow-btn-fly">Fly ur striden</button>
        </div>
      </div>
    `;

    const logEl = modal.querySelector('#ow-strid-log');
    function logga(txt, cls = '') {
      const div = document.createElement('div');
      div.className = `strid-log-rad ${cls}`;
      div.textContent = txt;
      logEl.appendChild(div);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function synkaBars() {
      modal.querySelector('#ow-strid-sp-bar').style.width = `${Math.max(0, Math.round(state.kp / state.kpMax * 100))}%`;
      modal.querySelector('#ow-strid-sp-kp').textContent = `KP ${state.kp} / ${state.kpMax}`;
      modal.querySelector('#ow-strid-fi-bar').style.width = `${Math.max(0, Math.round(fiKP / varelse.kp * 100))}%`;
      modal.querySelector('#ow-strid-fi-kp').textContent = `KP ${Math.max(0, fiKP)} / ${varelse.kp}`;
    }

    modal.querySelector('#ow-btn-laka').addEventListener('click', () => {
      if (avslutad) return;
      const lakande = Object.keys(state.inv).find(id => {
        const d = hamtaForemalDef(id);
        return d && d.effekt && d.effekt.kp > 0 && (d.kategori === 'ort' || d.kategori === 'mat' || d.kategori === 'ravara');
      });
      if (!lakande) return logga('Du har inga läkeörter eller mat kvar i ränseln.');
      anvandForemal(lakande);
      logga(`Du sväljer snabbt ${hamtaForemalDef(lakande).namn} mitt i andhämtningen (KP nu ${state.kp}/${state.kpMax}).`, 'special');
      synkaBars();
    });

    modal.querySelector('#ow-btn-fly').addEventListener('click', () => {
      if (avslutad) return;
      avslutad = true;
      const sk = Math.max(1, varelse.skada - skydd);
      state.kp = Math.max(1, state.kp - sk);
      spara();
      modal.style.display = 'none';
      visaToast(`Du drar dig ur striden med −${sk} KP.`, 'danger');
      renderaAllt();
    });

    modal.querySelectorAll('[data-taktik]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (avslutad) return;
        const tk = taktiker.find(x => x.id === btn.dataset.taktik) || taktiker[0];
        const st = t6();
        const ft = t6();
        const extraBonus = (state.slagBonus || 0) + lasBonus;
        state.slagBonus = 0;
        lasBonus = 0;
        const gift = state.vapengift || 0;
        state.vapengift = 0;

        const sTot = st + spelarKS + (tk.ksMod || 0) + extraBonus;
        const fTot = ft + varelse.ks;
        logga(`— Runda ${runda++} · ${tk.namn.replace(/^[^A-Za-zÅÄÖåäö]+\s*/, '')} (Du ${sTot} mot ${fTot}) —`, 'special');

        if (tk.geNastaBonus) {
          lasBonus = tk.geNastaBonus;
        }

        if (sTot > fTot) {
          const sk = Math.max(1, Math.floor((sTot - fTot) / 2) + 1 + vapenSk + (tk.skadaMod || 0) + gift);
          fiKP -= sk;
          const rad = typeof ExpeditionMotor !== 'undefined' ? ExpeditionMotor.skapaStridRad(tk.id, 'traff', varelse.namn) : 'Träff!';
          logga(`${rad} (${varelse.namn} −${sk} KP${gift ? ', inkl. vapengift' : ''})`, 'fiende-skada');
        } else if (fTot > sTot) {
          const effSkydd = skydd + (tk.skyddMod || 0);
          const sk = Math.max(1, varelse.skada + Math.floor((fTot - sTot) / 3) - effSkydd);
          state.kp = Math.max(0, state.kp - sk);
          const rad = typeof ExpeditionMotor !== 'undefined' ? ExpeditionMotor.skapaStridRad(tk.id, 'skada', varelse.namn) : 'Motståndaren träffar!';
          logga(`${rad} (Du −${sk} KP)`, 'spelare-skada');
        } else {
          const skF = Math.max(1, 1 + vapenSk + (tk.skadaMod || 0) + gift);
          fiKP -= skF;
          state.kp = Math.max(0, state.kp - 1);
          const rad = typeof ExpeditionMotor !== 'undefined' ? ExpeditionMotor.skapaStridRad(tk.id, 'jamn', varelse.namn) : 'Jämn drabbning!';
          logga(`${rad} (${varelse.namn} −${skF} KP, Du −1 KP)`);
        }

        if (lasBonus > 0 && fiKP > 0 && state.kp > 0) {
          logga(`✦ Du har läst motståndarens rörelse (+${lasBonus} i nästa runda!).`, 'special');
        }

        synkaBars();
        spara();

        if (fiKP <= 0) {
          avslutad = true;
          state.besegrade[varelse.id] = (state.besegrade[varelse.id] || 0) + 1;
          geXP('strid', varelse.legendarisk ? 6 : 2);
          if (varelse.legendarisk) {
            state.rykte[state.platsId] = (state.rykte[state.platsId] || 0) + 5;
            laggLogg(`Fällde det legendariska vidundret ${varelse.namn}!`);
          } else {
            laggLogg(`Besegrade ${varelse.namn} i trakten av ${hamtaPlats(state.platsId).namn}.`);
          }
          kontrolleraAutoMarken();
          spara();
          setTimeout(() => visaPlundring(modal, varelse), 550);
          return;
        }

        if (state.kp <= 0) {
          avslutad = true;
          const forlust = Math.min(state.silver, Math.max(2, Math.floor(state.silver * 0.2)));
          state.silver -= forlust;
          state.kp = Math.ceil(state.kpMax * 0.5);
          state.mattnad = 60;
          laggLogg(`Föll medvetslös mot ${varelse.namn} men räddades tillbaka (förlorade ${forlust} silver).`);
          spara();
          setTimeout(() => {
            modal.style.display = 'none';
            visaHandelseResultat('Omplåstrad efter nederlag',
              `Dina ben vek sig mot ${esc(varelse.namn)}, men förbipasserande vägfarare drog dig i säkerhet. Du vaknar mörbultad i lä (förlorade ${forlust} silver i vårdkostnad).`
            );
            renderaAllt();
          }, 750);
        }
      });
    });
  }

  // ============================================================
  // INTERAKTIV PLUNDRING (LOOT) EFTER VUNNEN STRID (v4.1)
  // ============================================================
  function visaPlundring(modal, varelse) {
    let silverKvar = varelse.silver ? slumpInt(varelse.silver[0], varelse.silver[1]) : 0;
    const lootPoster = [];
    (varelse.byten || []).forEach(b => {
      if (Math.random() <= (b.chans || 1) && varld.foremal[b.id]) {
        lootPoster.push({ id: b.id, tagen: false });
      }
    });
    // Säkerställ minst 1 föremål om listan blev tom så plundring alltid ger fynd!
    if (lootPoster.length === 0 && (varelse.byten || []).length > 0) {
      const forsta = varelse.byten[0].id;
      if (varld.foremal[forsta]) lootPoster.push({ id: forsta, tagen: false });
    }

    const arGenomsok = varelse.plundring_typ === 'genomsok';
    const arBarga = varelse.plundring_typ === 'barga';
    let extraGjord = false;
    let extraMeddelande = '';
    const tagnaNamn = [];
    let tagetSilver = 0;

    function renderaLoot() {
      const finnsKvar = silverKvar > 0 || lootPoster.some(x => !x.tagen);
      const rader = [];

      if (silverKvar > 0) {
        const silverTitel = varelse.skatt_etikett || 'Silvermynt &amp; myntpung';
        rader.push(`
          <div class="ow-loot-row">
            <div>
              <strong>${silverTitel}</strong>
              <div class="ow-loot-sub">${silverKvar} silvermynt (Ag)</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="ow-loot-ta-silver">Ta ${silverKvar} Ag</button>
          </div>
        `);
      }

      lootPoster.forEach((p, idx) => {
        const def = hamtaForemalDef(p.id);
        if (!def) return;
        const stat = def.skada ? `⚔ +${def.skada} skada` : (def.skydd ? `🛡 +${def.skydd} skydd` : `värd ~${def.pris} Ag`);
        const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(def.namn, def.kategori) : '';
        rader.push(`
          <div class="ow-loot-row${p.tagen ? ' is-taken' : ''}">
            <div class="gear-row-lead">
              ${gBild ? `<img src="${gBild}" alt="${esc(def.namn)}" data-bild-titel="${esc(def.namn)}" data-bild-info="${esc(def.info)}" data-bild-kategori="Byte" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-md" loading="lazy">` : ''}
              <div>
                <strong>${esc(def.namn)}</strong> <small>(${esc(stat)})</small>
                <div class="ow-loot-sub">${esc(def.info)}</div>
              </div>
            </div>
            <button type="button" class="btn btn-sm" data-ta-loot="${idx}" ${p.tagen ? 'disabled' : ''}>${p.tagen ? 'Taget ✓' : 'Ta'}</button>
          </div>
        `);
      });

      const fardId = arGenomsok ? 'vildmark' : (arBarga ? 'hantverk' : 'jakt');
      const extraKnappText = arGenomsok
        ? `🔍 Genomsök packning &amp; dolda fickor (Vildmark · svårighet 8)`
        : arBarga
          ? `🔧 Bärga metall &amp; delar ur vraket (Hantverk · svårighet 8)`
          : `🔪 Flå &amp; skär tillvara på bytet (Jakt · svårighet 8)`;
      const segerEtikett = arGenomsok ? '✦ SEGER &bull; PLUNDRA DEN FALLNE' : '✦ SEGER &bull; TA TILLVARA PÅ BYTET';

      modal.innerHTML = `
        <div class="strid-kort">
          <div class="dialog-eyebrow">${segerEtikett}</div>
          <h2 style="font-family:var(--font-title);margin:0.2rem 0 0.35rem">${esc(varelse.namn)} ligger fallen</h2>
          <p style="font-style:italic;margin:0 0 0.85rem;color:var(--ink-muted)">Stillheten sänker sig efter striden. Du böjer dig ned för att bärga vad som kan tas tillvara innan du drar vidare.</p>
          ${extraMeddelande ? `<div class="ow-mark-reaction" style="margin:0 0 0.75rem">${extraMeddelande}</div>` : ''}
          <div class="ow-loot-list">${rader.join('') || '<p class="notebook-empty">Inget mer att bärga här.</p>'}</div>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.85rem">
            ${finnsKvar ? `<button type="button" class="btn btn-primary btn-sm" id="ow-loot-ta-allt">✦ Ta allt byte</button>` : ''}
            ${!extraGjord ? `<button type="button" class="btn btn-sm" id="ow-loot-extra">${extraKnappText}</button>` : ''}
            <button type="button" class="btn btn-sm" id="ow-loot-klar">${finnsKvar ? 'Lämna resten och gå vidare ›' : 'Fortsätt vandringen ›'}</button>
          </div>
        </div>
      `;

      modal.querySelector('#ow-loot-ta-silver')?.addEventListener('click', () => {
        state.silver += silverKvar;
        tagetSilver += silverKvar;
        silverKvar = 0;
        spara();
        renderaSidebar();
        renderaLoot();
      });

      modal.querySelectorAll('[data-ta-loot]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = lootPoster[parseInt(btn.dataset.taLoot, 10)];
          if (!item || item.tagen) return;
          item.tagen = true;
          geForemal(item.id, 1);
          tagnaNamn.push(hamtaForemalDef(item.id)?.namn || item.id);
          renderaSidebar();
          renderaLoot();
        });
      });

      modal.querySelector('#ow-loot-ta-allt')?.addEventListener('click', () => {
        if (silverKvar > 0) {
          state.silver += silverKvar;
          tagetSilver += silverKvar;
          silverKvar = 0;
        }
        lootPoster.forEach(item => {
          if (!item.tagen) {
            item.tagen = true;
            geForemal(item.id, 1);
            tagnaNamn.push(hamtaForemalDef(item.id)?.namn || item.id);
          }
        });
        spara();
        visaToast('Allt byte packades ned i din ränsel!', 'gold');
        renderaSidebar();
        renderaLoot();
      });

      modal.querySelector('#ow-loot-extra')?.addEventListener('click', () => {
        extraGjord = true;
        const tot = t6() + hamtaFardighetsTotal(fardId);
        geXP(fardId, 1);
        if (tot >= 8) {
          if (arGenomsok) {
            const extraMynt = slumpInt(4, 10);
            silverKvar += extraMynt;
            const bonusPool = ['proviant', 'ambertangste', 'eldsliljasalva', 'salt', 'umbryts_stjarnvin'].filter(id => varld.foremal[id]);
            const extraId = bonusPool[slumpInt(0, bonusPool.length - 1)];
            if (extraId) lootPoster.push({ id: extraId, tagen: false });
            extraMeddelande = `<strong>Skarp blick (${tot} mot krav 8)!</strong> I en dold ficka finner du ytterligare <strong>${extraMynt} silver</strong> samt <strong>${esc(hamtaForemalDef(extraId)?.namn || '')}</strong>!`;
          } else {
            const pool = (varelse.byten || []).map(b => b.id).filter(id => varld.foremal[id]);
            const extraId = pool.length ? pool[slumpInt(0, pool.length - 1)] : 'viltkott';
            lootPoster.push({ id: extraId, tagen: false });
            extraMeddelande = `<strong>Skicklig hand (${tot} mot krav 8)!</strong> Du skär rent tillvara på ytterligare <strong>${esc(hamtaForemalDef(extraId)?.namn || extraId)}</strong> utan att skada bytet.`;
          }
        } else {
          extraMeddelande = `<strong>Inget mer att finna (${tot} mot krav 8).</strong> Du söker noggrant igenom den fallne, men inget ytterligare av värde går att rädda.`;
        }
        renderaLoot();
      });

      modal.querySelector('#ow-loot-klar')?.addEventListener('click', () => {
        modal.style.display = 'none';
        if (tagetSilver > 0 || tagnaNamn.length > 0) {
          laggLogg(`Plundrade ${varelse.namn}: ${tagetSilver ? `${tagetSilver} Ag` : ''}${tagetSilver && tagnaNamn.length ? ', ' : ''}${tagnaNamn.join(', ')}.`);
        }
        spara();
        renderaAllt();
      });
    }

    renderaLoot();
  }

  // ============================================================
  // TAKTIL SLUMPTABELL (0–9 · ENSAMMA VARGEN-STIL)
  // ============================================================
  let slumpValdT6 = null;
  function oppnaSlumptabell() {
    document.getElementById('ow-sidebar')?.classList.remove('mobile-open');
    const dlg = document.getElementById('ow-dialog-slumptabell');
    const grid = document.getElementById('ow-slump-grid');
    const resEl = document.getElementById('ow-slump-resultat');
    const lasBtn = document.getElementById('ow-btn-slump-las');
    if (!dlg || !grid) return;

    const tal = [];
    for (let i = 0; i < 100; i++) tal.push(i % 10);
    for (let i = tal.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tal[i], tal[j]] = [tal[j], tal[i]];
    }

    function valjRuta(btn, n) {
      grid.querySelectorAll('.slump-cell').forEach(c => c.classList.remove('vald'));
      btn.classList.add('vald');
      // Skala 0-9 klassiskt till 1-6 (0 = 6!)
      const mapp = { 0: 6, 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5, 9: 6 };
      slumpValdT6 = mapp[n];
      if (resEl) {
        resEl.style.display = 'block';
        resEl.innerHTML = `Du pekade på <strong>${n}</strong> i Slumptabellen — det motsvarar tärningsslaget <strong>${slumpValdT6} av 6</strong>.`;
      }
      if (lasBtn) lasBtn.style.display = 'inline-flex';
    }

    grid.innerHTML = '';
    tal.forEach(n => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slump-cell';
      b.textContent = String(n);
      b.addEventListener('click', () => valjRuta(b, n));
      grid.appendChild(b);
    });
    if (resEl) resEl.style.display = 'none';
    if (lasBtn) lasBtn.style.display = 'none';
    slumpValdT6 = null;

    const draBtn = document.getElementById('ow-btn-slump-dra');
    if (draBtn) {
      draBtn.onclick = () => {
        const cells = grid.querySelectorAll('.slump-cell');
        const idx = slumpInt(0, cells.length - 1);
        valjRuta(cells[idx], parseInt(cells[idx].textContent, 10));
      };
    }
    if (lasBtn) {
      lasBtn.onclick = () => {
        if (!slumpValdT6 || !state) return;
        state.lastSlumpT6 = slumpValdT6;
        spara();
        dlg.close();
        visaToast(`Slumptabellsslaget (${slumpValdT6}) är låst till ditt nästa prov eller stridsrunda!`, 'gold');
      };
    }
    dlg.showModal();
  }

  // ============================================================
  // HANDLINGSTAVLA & FÖREMÅLSANVÄNDNING
  // ============================================================
  function anvandForemal(id) {
    const def = hamtaForemalDef(id);
    if (!def || antalAv(id) <= 0) return;

    if (def.kategori === 'vapen') {
      state.vapen = id;
      spara();
      visaToast(`Aktivt vapen: ${def.namn}`, 'gold');
      renderaSidebar();
      return;
    }
    if (def.kategori === 'rustning') {
      state.rustning = id;
      spara();
      visaToast(`Aktiv rustning: ${def.namn}`, 'gold');
      renderaSidebar();
      return;
    }
    if (def.effekt) {
      if (def.effekt.vapengift) {
        state.vapengift = def.effekt.vapengift;
        taForemal(id, 1);
        visaToast(`${def.namn} struket på ditt vapen (+${state.vapengift} extra skada i nästa stridsrunda).`, 'gold');
      } else {
        const delar = [];
        if (def.effekt.kp) {
          state.kp = Math.min(state.kpMax, state.kp + def.effekt.kp);
          delar.push(`+${def.effekt.kp} KP`);
        }
        if (def.effekt.mattnad) {
          state.mattnad = Math.min(100, state.mattnad + def.effekt.mattnad);
          delar.push(`+${def.effekt.mattnad}% mättnad`);
        }
        if (def.effekt.slag_bonus) {
          state.slagBonus = (state.slagBonus || 0) + def.effekt.slag_bonus;
          delar.push(`+${def.effekt.slag_bonus} på nästa slag`);
        }
        taForemal(id, 1);
        const verb = def.effekt.mattnad ? 'Åt' : 'Använde';
        visaToast(`${verb} ${def.namn}${delar.length ? ` (${delar.join(', ')})` : ''}.`, 'gold');
      }
      spara();
      renderaSidebar();
    }
  }

  function renderaSidebar() {
    if (!state) return;
    const plats = hamtaPlats(state.platsId);

    document.getElementById('ow-sid-namn').textContent = state.namn;
    document.getElementById('ow-sid-bakgrund').textContent = state.bakgrundNamn;
    const owPortWrap = document.getElementById('ow-sid-portratt-wrap');
    const owPortImg = document.getElementById('ow-sid-portratt-img');
    if (owPortWrap && owPortImg && typeof TuschGalleri !== 'undefined') {
      owPortImg.src = TuschGalleri.hamtaKallPortratt(state.bakgrundId, true, state.kon || 'kvinna');
      owPortImg.alt = `${state.namn} — ${state.bakgrundNamn}`;
      owPortWrap.style.display = 'flex';
    }
    const utsEl = document.getElementById('ow-sid-utseende');
    if (utsEl) {
      utsEl.textContent = state.utseende || '';
      utsEl.style.display = state.utseende ? 'block' : 'none';
    }
    const malEl = document.getElementById('ow-sid-mal');
    if (malEl) {
      malEl.textContent = state.livsmal ? `Livsmål: ${state.livsmal}` : '';
      malEl.style.display = state.livsmal ? 'block' : 'none';
    }
    const dragEl = document.getElementById('ow-sid-drag');
    if (dragEl) {
      dragEl.innerHTML = (state.drag || []).map(d => `<span>${esc(d)}</span>`).join('');
    }

    document.getElementById('ow-sid-kp').textContent = `${state.kp} / ${state.kpMax}`;
    document.getElementById('ow-bar-kp').style.width = `${Math.round(state.kp / state.kpMax * 100)}%`;
    document.getElementById('ow-sid-mattnad').textContent = `${state.mattnad}%`;
    document.getElementById('ow-bar-mattnad').style.width = `${state.mattnad}%`;

    document.getElementById('ow-sid-silver').textContent = `${state.silver} Ag`;
    document.getElementById('ow-sid-ks').textContent = `KS ${hamtaKampstyrka()}`;
    document.getElementById('ow-sid-skydd').textContent = String(hamtaSkydd());

    // Färdmedel & hem-brickor
    const pills = [];
    if (antalAv('packasna') > 0) pills.push('<span class="ow-pill-tag">🫏 Packåsna</span>');
    if (antalAv('segelsnipa') > 0) pills.push('<span class="ow-pill-tag">⛵ Segelsnipa</span>');
    if (state.hus.length > 0) pills.push(`<span class="ow-pill-tag">⌂ ${state.hus.length} eget hem</span>`);
    document.getElementById('ow-sid-fardmedel').innerHTML = pills.join('');

    // Följeslagare i Handlingstavlan
    const foljeBox = document.getElementById('ow-sid-foljeslagare');
    if (foljeBox) {
      const fNpc = state.foljeslagare ? karaktarMap[state.foljeslagare] : null;
      if (fNpc) {
        foljeBox.style.display = 'flex';
        foljeBox.innerHTML = `
          <div>
            <strong>✦ ${esc(fNpc.namn)}</strong>
            <span>Följeslagare (+1 ${esc(FARDIGHET_NAMN[fNpc.folje_fardighet] || fNpc.folje_fardighet)})</span>
          </div>
          <button type="button" class="mini-use-btn" id="ow-sid-skilj-folje">Skiljs</button>
        `;
        foljeBox.querySelector('#ow-sid-skilj-folje')?.addEventListener('click', () => {
          state.foljeslagare = null;
          visaToast(`Du och ${fNpc.namn} skiljs åt som vänner.`, 'gold');
          spara();
          renderaAllt();
        });
      } else {
        foljeBox.style.display = 'none';
      }
    }

    // Krönikemärken i Handlingstavlan
    const markenEl = document.getElementById('ow-sid-marken');
    if (markenEl) {
      const mIds = state.kronikemarken || [];
      markenEl.innerHTML = mIds.length > 0
        ? mIds.map(id => {
            const m = markeMap[id];
            if (!m) return '';
            return `<span class="ow-mark-chip typ-${esc(m.typ || 'ara')}" title="${esc(m.beskrivning)}">✦ ${esc(m.namn)}</span>`;
          }).join('')
        : '<div class="equip-empty">Inga krönikemärken ännu — dina stora val och dåd präglas här.</div>';
    }

    // Färdigheter
    document.getElementById('ow-sid-fardigheter').innerHTML = Object.entries(FARDIGHET_NAMN).map(([id, namn]) => {
      const bas = state.fardigheter[id] || 1;
      const tot = hamtaFardighetsTotal(id);
      const extra = tot > bas ? ` (+${tot - bas})` : '';
      return `<div class="ow-skill-row"><span>${namn}</span><span class="ow-skill-lvl">Nivå ${bas}${extra}</span></div>`;
    }).join('');

    // Utrustning & ränsel
    const vDef = state.vapen ? hamtaForemalDef(state.vapen) : null;
    const rDef = state.rustning ? hamtaForemalDef(state.rustning) : null;
    const vEl = document.getElementById('ow-sid-vapen');
    const rEl = document.getElementById('ow-sid-rustning');
    if (vEl) {
      if (vDef) {
        const vb = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(vDef.namn, 'vapen') : '';
        vEl.innerHTML = `<span class="gear-inline-val">${vb ? `<img src="${vb}" alt="${esc(vDef.namn)}" data-bild-titel="${esc(vDef.namn)} (+${vDef.skada})" data-bild-info="${esc(vDef.info)}" data-bild-kategori="Aktivt vapen" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-xs">` : ''}<span>${esc(vDef.namn)} (+${vDef.skada})</span></span>`;
      } else {
        vEl.textContent = 'Obeväpnad';
      }
    }
    if (rEl) {
      if (rDef) {
        const rb = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(rDef.namn, 'rustning') : '';
        rEl.innerHTML = `<span class="gear-inline-val">${rb ? `<img src="${rb}" alt="${esc(rDef.namn)}" data-bild-titel="${esc(rDef.namn)} (+${rDef.skydd})" data-bild-info="${esc(rDef.info)}" data-bild-kategori="Rustning & Skydd" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-xs">` : ''}<span>${esc(rDef.namn)} (+${rDef.skydd})</span></span>`;
      } else {
        rEl.textContent = 'Ingen';
      }
    }

    const giftEl = document.getElementById('ow-sid-gift');
    if (giftEl) {
      if (state.vapengift > 0) {
        giftEl.style.display = 'block';
        giftEl.textContent = `☠ Vapengift aktivt (+${state.vapengift} extra skada)`;
      } else {
        giftEl.style.display = 'none';
      }
    }

    const entries = Object.entries(state.inv);
    document.getElementById('ow-sid-inv-count').textContent = `${entries.length} slag`;
    const invEl = document.getElementById('ow-sid-inv');
    invEl.innerHTML = entries.map(([id, ant]) => {
      const def = hamtaForemalDef(id);
      if (!def) return '';
      const kanAnv = !!(def.effekt || def.kategori === 'vapen' || def.kategori === 'rustning');
      const etikett = (def.kategori === 'vapen' || def.kategori === 'rustning')
        ? 'Utrusta'
        : (def.effekt && def.effekt.mattnad ? 'Ät' : 'Använd');
      const gBild = (typeof TuschGalleri !== 'undefined' && TuschGalleri.hamtaForemalsBild) ? TuschGalleri.hamtaForemalsBild(def.namn, def.kategori) : '';
      return `
        <div class="ow-inv-row" title="${esc(def.info)}">
          <div class="gear-row-lead">
            ${gBild ? `<img src="${gBild}" alt="${esc(def.namn)}" data-bild-titel="${esc(def.namn)}" data-bild-info="${esc(def.info)}" data-bild-kategori="${def.kategori === 'vapen' ? 'Vapen' : (def.kategori === 'rustning' ? 'Rustning' : 'Ränsel & Utrustning')}" title="Klicka för att visa större bild" class="gear-thumb gear-thumb-xs" loading="lazy">` : ''}
            <span class="ow-inv-name">${esc(def.namn)}${ant > 1 ? ` ×${ant}` : ''}</span>
          </div>
          ${kanAnv ? `<button type="button" class="mini-use-btn" data-use="${id}">${etikett}</button>` : ''}
        </div>
      `;
    }).join('') || '<div class="equip-empty">Tom ränsel</div>';

    invEl.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => anvandForemal(b.dataset.use)));

    const aktivaKronikorAntal = Object.values(state.kronikaStatus || {}).filter(x => !x.klar).length;
    document.getElementById('ow-badge-uppdrag').textContent = String(state.uppdragAktiva.length + aktivaKronikorAntal);

    // Mobilrad
    document.getElementById('ow-mob-plats').textContent = state.resa
      ? `På väg (${state.resa.dagNu}/${state.resa.totalDagar})`
      : plats.namn.split(' · ')[0];
    document.getElementById('ow-mob-kp').textContent = `KP ${state.kp}/${state.kpMax}`;
    document.getElementById('ow-mob-silver').textContent = `${state.silver} Ag`;
    document.getElementById('ow-mob-tid').textContent = `Dag ${state.dag}`;
  }

  // ============================================================
  // FÄLTBOK (UPPDRAG, BESTIARIUM, RYKTE, DAGBOK)
  // ============================================================
  function oppnaFaltbok() {
    const dlg = document.getElementById('ow-dialog-faltbok');
    if (!dlg) return;
    renderaFaltbokInnehall();
    dlg.showModal();
  }

  function renderaFaltbokInnehall() {
    const box = document.getElementById('ow-faltbok-content');
    if (!box) return;
    document.querySelectorAll('#ow-faltbok-tabs [data-fbtab]').forEach(b => {
      b.classList.toggle('active', b.dataset.fbtab === aktivFaltbokTab);
      b.onclick = () => { aktivFaltbokTab = b.dataset.fbtab; renderaFaltbokInnehall(); };
    });

    if (aktivFaltbokTab === 'kronikor') {
      const alla = kronikaData.kronikor || [];
      const aktiva = alla.filter(k => state.kronikaStatus?.[k.id] && !state.kronikaStatus[k.id].klar);
      const klara = alla.filter(k => state.kronikaStatus?.[k.id]?.klar);
      const oupptackta = alla.length - aktiva.length - klara.length;
      let html = '';
      if (aktiva.length > 0) {
        html += `<h3 class="ow-section-sub">Pågående sidokrönikor</h3>`;
        html += aktiva.map(k => {
          const st = state.kronikaStatus[k.id];
          const kap = k.kapitel.find(c => c.nr === st.kapitel);
          const platsNamn = kap ? hamtaPlats(kap.plats).namn : 'Okänd plats';
          return `
            <div class="ledtrad-kort" style="border-left-color:var(--ink-red)">
              <div class="ledtrad-meta">${esc(k.underrubrik || '')} &bull; Nästa kapitel i ${esc(platsNamn)}</div>
              <h3>✦ ${esc(k.titel)} — ${esc(kap ? kap.rubrik : '')}</h3>
              <p>${esc(kap?.ledtrad || '')}</p>
            </div>
          `;
        }).join('');
      }
      if (klara.length > 0) {
        html += `<h3 class="ow-section-sub">Fullbordade sidokrönikor (${klara.length}/${alla.length})</h3>`;
        html += klara.map(k => `
          <div class="ledtrad-kort">
            <div class="ledtrad-meta">Avslutad sidokrönika</div>
            <h3>✦ ${esc(k.titel)}</h3>
            <p><em>Ditt avslutande val: ${esc(state.kronikaStatus[k.id].utgang || 'Fullbordad')}</em></p>
          </div>
        `).join('');
      }
      if (aktiva.length === 0 && klara.length === 0) {
        html += `<p class="notebook-empty">Du har ännu inte inlett någon sidokrönika. Res mellan städerna och tala med människorna du möter — sex flerkapitels-krönikor väntar runt om i Altrond.</p>`;
      } else if (oupptackta > 0) {
        html += `<p class="notebook-hint" style="margin-top:0.8rem">Ytterligare <strong>${oupptackta}</strong> okända sidokrönikor väntar ute i Altronds riken.</p>`;
      }
      box.innerHTML = html;
      return;
    }

    if (aktivFaltbokTab === 'folk') {
      const mIds = state.kronikemarken || [];
      let html = `<h3 class="ow-section-sub">Dina Krönikemärken (${mIds.length}/${(kronikaData.kronikemarken || []).length})</h3>`;
      if (mIds.length > 0) {
        html += mIds.map(id => {
          const m = markeMap[id];
          if (!m) return '';
          return `
            <div class="ledtrad-kort">
              <div class="ledtrad-meta">${m.typ === 'skugga' ? 'Skuggmärke' : (m.typ === 'dad' ? 'Bragdmärke' : 'Äromärke')}</div>
              <h3>✦ ${esc(m.namn)}</h3>
              <p>${esc(m.beskrivning)}</p>
            </div>
          `;
        }).join('');
      } else {
        html += `<p class="notebook-empty">Inga krönikemärken ännu. Dina vägval i sidokrönikor, stora bragder och vänskaper präglas här och ger eko i hela världen.</p>`;
      }

      const motta = (kronikaData.karaktarer || []).filter(n => (state.mottaKaraktarer || []).includes(n.id));
      html += `<h3 class="ow-section-sub" style="margin-top:1rem">Namngivna människor du mött (${motta.length}/${(kronikaData.karaktarer || []).length})</h3>`;
      if (motta.length > 0) {
        html += motta.map(n => {
          const rel = relationEtikett((state.relationer || {})[n.id] || 0);
          const nuPlats = hamtaPlats(hamtaKaraktarPlats(n)).namn;
          return `
            <div class="ow-list-card">
              <div class="ow-list-card-info">
                <h4>${esc(n.namn)} <span class="ow-rel-pill ${rel.cls}">${rel.text}</span></h4>
                <p>${esc(n.titel)} &bull; <em>Befinner sig just nu i ${esc(nuPlats)}</em></p>
              </div>
              <div class="ow-price-tag">${esc(FARDIGHET_NAMN[n.fardighet] || n.fardighet)}</div>
            </div>
          `;
        }).join('');
      } else {
        html += `<p class="notebook-empty">Du har ännu inte lärt känna några av Altronds kända vandrare och mästare.</p>`;
      }
      box.innerHTML = html;
      return;
    }

    if (aktivFaltbokTab === 'uppdrag') {
      const aktiva = state.uppdragAktiva.map(id => hamtaUppdragById(id)).filter(Boolean);
      box.innerHTML = aktiva.length > 0
        ? aktiva.map(u => `
            <div class="ledtrad-kort">
              <div class="ledtrad-meta">Lämnas i ${esc(hamtaPlats(u.mal_plats).namn)} &bull; ${u.beloning_silver} Ag</div>
              <h3>${esc(u.rubrik)} ${arUppdragRedo(u) ? '✦ (Redo!)' : ''}</h3>
              <p>${esc(u.beskrivning)}</p>
            </div>
          `).join('')
        : '<p class="notebook-empty">Inga aktiva uppdrag just nu. Besök anslagstavlan i en stad för att hitta arbete och äventyr!</p>';
      return;
    }

    if (aktivFaltbokTab === 'bestiarium') {
      const allaV = Object.values(varld.varelser);
      const sedda = allaV.filter(v => state.upptacktVarelser.includes(v.id));
      const legKlara = allaV.filter(v => v.legendarisk && (state.besegrade[v.id] || 0) > 0).length;
      box.innerHTML = `
        <p class="notebook-hint">Upptäckta varelser: <strong>${sedda.length} / ${allaV.length}</strong> &bull; Fällda legendariska vidunder: <strong>${legKlara} / 4</strong> &bull; Upptäckta föremål/växter: <strong>${state.upptacktForemal.length} / ${Object.keys(varld.foremal).length}</strong></p>
        ${sedda.map(v => {
          const vb = (typeof TuschGalleri !== 'undefined') ? TuschGalleri.hamtaFiendeBild(v.id || v.namn) : '';
          return `
            <div class="ledtrad-kort natur-kort natur-fauna${vb ? ' natur-kort-with-tusch' : ''}">
              ${vb ? `<img src="${vb}" alt="${esc(v.namn)}" class="tusch-plate" loading="lazy">` : ''}
              <div>
                <div class="ledtrad-meta">${v.legendarisk ? '✦ LEGENDARISKT' : 'Varelse'} &bull; ${esc(v.rike)} &bull; Fällda: ${state.besegrade[v.id] || 0}</div>
                <h3>${esc(v.namn)}</h3>
                <p>${esc(v.beskrivning)}</p>
              </div>
            </div>
          `;
        }).join('') || '<p class="notebook-empty">Du har inte mött några säregna varelser ännu.</p>'}
      `;
      return;
    }

    if (aktivFaltbokTab === 'rykte') {
      const rader = varld.platser.map(p => {
        const r = state.rykte[p.id] || 0;
        const besokt = state.besokta.includes(p.id);
        const agerHem = p.hus && state.hus.includes(p.hus.id);
        return `
          <div class="ow-list-card">
            <div class="ow-list-card-info">
              <h4>${esc(p.namn)} ${agerHem ? '⌂ (Eget hem)' : ''}</h4>
              <p>${besokt ? 'Besökt' : 'Ännu outforskad'}</p>
            </div>
            <div class="ow-price-tag">Rykte ${r}</div>
          </div>
        `;
      }).join('');
      box.innerHTML = rader;
      return;
    }

    if (aktivFaltbokTab === 'dagbok') {
      box.innerHTML = (state.dagbok || []).map(d => `
        <div class="ow-log-entry">
          <small>Dag ${d.dag} · ${esc(d.tid)} · ${esc(d.plats)}</small>
          ${esc(d.text)}
        </div>
      `).join('') || '<p class="notebook-empty">Din resedagbok är ännu tom.</p>';
    }
  }

  // ============================================================
  // MUSIK & GLOBALA KNAPPAR
  // ============================================================
  function initMusik() {
    const btn = document.getElementById('btn-musik');
    const audio = document.getElementById('bg-music');
    if (!btn || !audio) return;
    btn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => { btn.textContent = '♪ Musik: På'; }).catch(() => {});
      } else {
        audio.pause();
        btn.textContent = '♪ Musik: Av';
      }
    });
  }

  function uppdateraMusik() {
    if (!state) return;
    const plats = state.resa
      ? (state.resa.dagNu <= Math.ceil(state.resa.totalDagar / 2) ? hamtaPlats(state.resa.franId) : hamtaPlats(state.resa.tillId))
      : hamtaPlats(state.platsId);
    const audio = document.getElementById('bg-music');
    if (!audio || !plats.musik) return;
    if (audio.dataset.track === plats.musik) return;
    const spelar = !audio.paused;
    audio.src = plats.musik;
    audio.dataset.track = plats.musik;
    if (spelar) audio.play().catch(() => {});
  }

  function bindaGlobalaHändelser() {
    document.getElementById('ow-btn-starta')?.addEventListener('click', skapaNyVandrare);
    document.getElementById('ow-btn-fortsatt')?.addEventListener('click', () => {
      state = laddaSparad();
      if (state) oppnaSpelVy();
    });
    document.getElementById('ow-btn-ny-toggle')?.addEventListener('click', () => {
      document.getElementById('ow-creation-card').style.display = 'block';
    });

    document.querySelectorAll('#ow-tabs .ow-tab-btn').forEach(b => {
      b.addEventListener('click', () => bytTab(b.dataset.tab));
    });

    document.getElementById('ow-btn-lager')?.addEventListener('click', () => {
      const harProv = antalAv('proviant') >= 1;
      const fangstId = !harProv ? hittaAtbarFangst() : null;
      if (!harProv && !fangstId) return visaToast('Du behöver 1 proviant eller egen fångst (fisk/vilt) för att slå vildmarksläger!', 'danger');
      const plats = hamtaPlats(state.platsId);
      let matNamn = 'proviant';
      if (harProv) {
        taForemal('proviant', 1);
      } else {
        matNamn = hamtaForemalDef(fangstId)?.namn || fangstId;
        taForemal(fangstId, 1);
      }
      state.kp = Math.min(state.kpMax, state.kp + 8);
      state.mattnad = Math.min(100, state.mattnad + 40);
      framTid(1, 0);
      geXP('hantverk', 1);
      const html = typeof Reseskildring !== 'undefined'
        ? Reseskildring.skapaLagerScen(plats, state.vader, harProv, !harProv, false).split(/\n\n+/).map(s => `<p>${s}</p>`).join('')
        : `<p>Du vilar ut vid en varm lägereld och äter ${esc(matNamn)}.</p>`;
      visaHandelseResultat(`Vildmarksläger vid elden (${matNamn})`, html);
      renderaAllt();
    });

    document.getElementById('ow-btn-vanta')?.addEventListener('click', () => {
      framTid(1, 5);
      visaToast(`Tiden glider framåt — nu är det ${DYGN[state.passIdx].toLowerCase()}.`, 'gold');
      renderaAllt();
    });

    // Karta zoom, centrering & smarta etiketter (inline + dialog)
    const vaxlaEtiketter = () => {
      kartLabelMode = kartLabelMode === 'smart' ? 'all' : (kartLabelMode === 'all' ? 'none' : 'smart');
      uppdateraKartZoomOchEtiketter('ow-map-stage', 'ow-map-reset', 'ow-map-labels', kartZoom);
      uppdateraKartZoomOchEtiketter('ow-dlg-map-stage', 'ow-dlg-map-reset', 'ow-dlg-map-labels', dlgKartZoom);
    };
    const sattInlineZoom = (z) => {
      kartZoom = Math.max(1, Math.min(2.8, Math.round(z * 100) / 100));
      uppdateraKartZoomOchEtiketter('ow-map-stage', 'ow-map-reset', 'ow-map-labels', kartZoom);
    };
    const sattDlgZoom = (z) => {
      dlgKartZoom = Math.max(1, Math.min(2.8, Math.round(z * 100) / 100));
      uppdateraKartZoomOchEtiketter('ow-dlg-map-stage', 'ow-dlg-map-reset', 'ow-dlg-map-labels', dlgKartZoom);
    };
    document.getElementById('ow-map-in')?.addEventListener('click', () => sattInlineZoom(kartZoom + 0.35));
    document.getElementById('ow-map-out')?.addEventListener('click', () => sattInlineZoom(kartZoom - 0.35));
    document.getElementById('ow-map-reset')?.addEventListener('click', () => sattInlineZoom(1));
    document.getElementById('ow-map-labels')?.addEventListener('click', vaxlaEtiketter);
    document.getElementById('ow-map-center')?.addEventListener('click', () => {
      if (state) centreraKarta('ow-map-scroll', 'ow-map-stage', hamtaPlats(state.platsId));
    });

    document.getElementById('ow-dlg-map-in')?.addEventListener('click', () => sattDlgZoom(dlgKartZoom + 0.35));
    document.getElementById('ow-dlg-map-out')?.addEventListener('click', () => sattDlgZoom(dlgKartZoom - 0.35));
    document.getElementById('ow-dlg-map-reset')?.addEventListener('click', () => sattDlgZoom(1));
    document.getElementById('ow-dlg-map-labels')?.addEventListener('click', vaxlaEtiketter);
    document.getElementById('ow-dlg-map-center')?.addEventListener('click', () => {
      if (!state) return;
      const fokus = state.resa ? hamtaPlats(state.resa.tillId) : hamtaPlats(state.platsId);
      centreraKarta('ow-dlg-map-scroll', 'ow-dlg-map-stage', fokus);
    });

    // Mobil-tavla
    document.getElementById('ow-btn-mob-tavla')?.addEventListener('click', () => {
      document.getElementById('ow-sidebar')?.classList.add('mobile-open');
    });
    document.getElementById('ow-btn-stang-mob')?.addEventListener('click', () => {
      document.getElementById('ow-sidebar')?.classList.remove('mobile-open');
    });

    document.getElementById('ow-btn-faltbok')?.addEventListener('click', oppnaFaltbok);
    document.getElementById('ow-btn-karta-modal')?.addEventListener('click', oppnaKartaModal);
    document.getElementById('ow-btn-mob-karta')?.addEventListener('click', oppnaKartaModal);
    document.getElementById('ow-btn-slumptabell')?.addEventListener('click', oppnaSlumptabell);
    document.getElementById('ow-btn-sparfil')?.addEventListener('click', () => document.getElementById('ow-dialog-sparfil')?.showModal());
    document.getElementById('ow-btn-import-start')?.addEventListener('click', () => document.getElementById('ow-dialog-sparfil')?.showModal());

    document.getElementById('ow-btn-ny-vandrare')?.addEventListener('click', () => {
      if (!confirm('Börja en ny vandrare? Din nuvarande sparas över först när du skapar den nya.')) return;
      document.getElementById('ow-page-spel')?.classList.remove('active');
      document.getElementById('ow-page-start')?.classList.add('active');
      document.getElementById('ow-creation-card').style.display = 'block';
    });

    // Export / Import JSON
    document.getElementById('ow-btn-export-json')?.addEventListener('click', () => {
      if (!state) return visaToast('Ingen aktiv vandring att exportera.', 'danger');
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `altrond-fria-stigar-${state.namn.toLowerCase()}.json`;
      a.click();
      visaToast('Sparfil nedladdad!', 'gold');
    });

    document.getElementById('ow-input-import-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !parsed.namn || !parsed.platsId) throw new Error('Ogiltig fil');
          state = migreraState(parsed);
          spara();
          document.getElementById('ow-dialog-sparfil')?.close();
          oppnaSpelVy();
          visaToast(`Importerade ${state.namn} (Dag ${state.dag})!`, 'gold');
        } catch (err) {
          visaToast('Kunde inte läsa sparfilen.', 'danger');
        }
      };
      reader.readAsText(file);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
  return { hamtaState: () => state };
})();
