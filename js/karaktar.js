/**
 * karaktar.js
 * Handlingstavla, Vapen, Rustning, Ränsel (max 8), Särskilda föremål, Börs (max 50 silver),
 * Minnesankare, Gudabundenhet, Ledtrådar och Krönikemärken för ALTROND Spelbok.
 */

const KaraktarManager = (() => {

  let aktivBokId = 'bok1';
  let STORAGE_KEY = 'altrond_bok1_karaktar';
  let STATE_KEY   = 'altrond_bok1_state';
  const GUDABUNDENHET_STEG = [
    {
      niva: 0,
      namn: 'Ofärgad',
      tecken: 'Dödlig och omärkt. Djur och vakter känner ingen oro i din närhet.',
      regel: 'Proviant ger +3 KP.'
    },
    {
      niva: 1,
      namn: 'Skuggan släpar efter',
      tecken: 'Din andedräkt blir svagt vit i varma rum; din skugga faller en hårsmån fel.',
      regel: '+1 på mät-, lyssnar- & viljeprov. Hundar och hästar blir oroliga.'
    },
    {
      niva: 2,
      namn: 'Tunn hinna',
      tecken: 'Ögonvitorna bär ett svalt askskimmer; regn och gruvdamm fäster knappt på huden.',
      regel: '+1 skada mot Timravar & urväsen · Öppnar dolda tröskelvägar.'
    },
    {
      niva: 3,
      namn: 'Halvt bortom',
      tecken: 'Dina steg ger knappt ljud mot sten; rösten bär ett tunt, dubbelt eko.',
      regel: '+1 på alla SK-prov · +1 skada mot urväsen · Proviant ger endast +2 KP.'
    },
    {
      niva: 4,
      namn: 'På tröskeln',
      tecken: 'Konturerna bleknar i dagsljus; skälvningarna sjunger i benmärgen.',
      regel: '+1 KS · +2 på mytiska prov · Proviant ger endast +1 KP · En åkallan kvar!'
    },
    {
      niva: 5,
      namn: 'Tröskeln överskriden',
      tecken: 'Du har förlorat din mänskliga tyngd och klivit bortom människornas värld.',
      regel: 'Mytiskt bokslut.'
    }
  ];

  const MYSTISKA_FARDIGHETER = new Set([
    'stjarnlasning', 'skymningsbon', 'gruvsang', 'malmhorsel', 'kall_skarpa',
    'stromlasning', 'havssang',
    'rotlyssning', 'vedrasilbon',
    'glodlyssning', 'brakons_eld',
    'stjarnis', 'klockresonans'
  ]);

  function hamtaGudabundenhetSteg() {
    const n = karaktar ? Math.max(0, Math.min(5, karaktar.stats.gudabundenhet || 0)) : 0;
    return GUDABUNDENHET_STEG[n] || GUDABUNDENHET_STEG[0];
  }

  function hamtaProviantLaking() {
    const n = karaktar ? (karaktar.stats.gudabundenhet || 0) : 0;
    if (n >= 4) return 1;
    if (n >= 3) return 2;
    return 3;
  }

  function hamtaGudabundenhetStridBonus(fiendeNamn = '') {
    const n = karaktar ? (karaktar.stats.gudabundenhet || 0) : 0;
    const low = (fiendeNamn || '').toLowerCase();
    const arOvernaturlig = /timravar|väktare|spejare|fältkapten|dyvältare|klyftvävare|vitpanter|skugga|namnlös|askfurste|runbrytare|askjägare|askväktare|sjöfältherre|skogshärförare|isjägare|klockkrossare|mästare|voran|grå garde|glödbock|rimulv|minnesätare|järnväktare|blindvävare|strömrocka|rotkrypare|glodvask|fjällpanter|flodvältare/.test(low);
    return {
      niva: n,
      ksBonus: n >= 4 ? 1 : 0,
      extraSkada: (n >= 2 && arOvernaturlig) ? 1 : 0,
      arOvernaturlig
    };
  }

  const MAX_SILVER  = 50;
  const MAX_VAPEN   = 2;
  const MAX_RANSEL  = 8;

  const BOK_KONFIG = {
    bok1: {
      id: 'bok1',
      startSkalvningar: 0,
      fardigheterUrl: 'data/fardigheter.json?v=55',
      paragraferUrl: 'data/paragrafer.json?v=55',
      storageKey: 'altrond_bok1_karaktar',
      stateKey: 'altrond_bok1_state',
      bookmarksKey: 'altrond_bok1_bokmarken'
    },
    bok2: {
      id: 'bok2',
      startSkalvningar: 2,
      fardigheterUrl: 'data/fardigheter_bok2.json?v=55',
      paragraferUrl: 'data/paragrafer_bok2.json?v=55',
      storageKey: 'altrond_bok2_karaktar',
      stateKey: 'altrond_bok2_state',
      bookmarksKey: 'altrond_bok2_bokmarken'
    },
    bok3: {
      id: 'bok3',
      startSkalvningar: 5,
      fardigheterUrl: 'data/fardigheter_bok3.json?v=55',
      paragraferUrl: 'data/paragrafer_bok3.json?v=55',
      storageKey: 'altrond_bok3_karaktar',
      stateKey: 'altrond_bok3_state',
      bookmarksKey: 'altrond_bok3_bokmarken'
    },
    bok4: {
      id: 'bok4',
      startSkalvningar: 8,
      fardigheterUrl: 'data/fardigheter_bok4.json?v=55',
      paragraferUrl: 'data/paragrafer_bok4.json?v=55',
      storageKey: 'altrond_bok4_karaktar',
      stateKey: 'altrond_bok4_state',
      bookmarksKey: 'altrond_bok4_bokmarken'
    },
    bok5: {
      id: 'bok5',
      startSkalvningar: 11,
      fardigheterUrl: 'data/fardigheter_bok5.json?v=55',
      paragraferUrl: 'data/paragrafer_bok5.json?v=55',
      storageKey: 'altrond_bok5_karaktar',
      stateKey: 'altrond_bok5_state',
      bookmarksKey: 'altrond_bok5_bokmarken'
    },
    bok6: {
      id: 'bok6',
      startSkalvningar: 14,
      fardigheterUrl: 'data/fardigheter_bok6.json?v=55',
      paragraferUrl: 'data/paragrafer_bok6.json?v=55',
      storageKey: 'altrond_bok6_karaktar',
      stateKey: 'altrond_bok6_state',
      bookmarksKey: 'altrond_bok6_bokmarken'
    }
  };

  const POSITIVA_DRAG = [
    {
      id: 'falthardad',
      namn: 'Fälthärdad',
      typ: 'positivt',
      effektText: '+2 max KP',
      beskrivning: 'Van vid snålblåst, våta stövlar och långa nätter under bar himmel (+2 max uthållighet).',
      kpDelta: 2,
      ksDelta: 0,
      fardigheter: []
    },
    {
      id: 'kallblodig',
      namn: 'Kallblodig',
      typ: 'positivt',
      effektText: '+1 vilja, bluff & övertalning',
      beskrivning: 'Håller rösten stadig under hot (+1 på prov med Kall skärpa, Skuggor & handelslist och Skymningsbön).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['kall_skarpa', 'skuggor_handel', 'skymningsbon', 'gruvsang', 'havssang', 'hamnlist', 'vedrasilbon', 'skuggsmyg', 'brakons_eld', 'skaldlist', 'klockresonans', 'snosmyg'],
      slagDelta: 1
    },
    {
      id: 'fingertoppskansla',
      namn: 'Fingertoppskänsla',
      typ: 'positivt',
      effektText: '+1 hantverk, smide & klättring',
      beskrivning: 'Säkra, smidiga händer på rep, lås och verktyg (+1 på Hantverk, Smide & låsverk och Schaktklättring).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['hantverk', 'smide_las', 'schaktklattring', 'skeppssmide', 'riggklattring', 'rotverk', 'kronklattring', 'basaltsmide', 'klyftklattring', 'arkivarbete', 'glaciarklattring'],
      slagDelta: 1
    },
    {
      id: 'skarpogd',
      namn: 'Skarpögd',
      typ: 'positivt',
      effektText: '+1 mätning, smyg & jakt',
      beskrivning: 'Läser spår i mörker och stjärnlinjer med ovanlig skärpa (+1 på Stjärnläsning, Bakgator och skuggor och Malmhörsel).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['stjarnlasning', 'skuggor', 'malmhorsel', 'stromlasning', 'hamnlist', 'rotlyssning', 'skuggsmyg', 'glodlyssning', 'skaldlist', 'stjarnis', 'snosmyg'],
      slagDelta: 1
    },
    {
      id: 'stridsvan',
      namn: 'Stridsvan',
      typ: 'positivt',
      effektText: '+1 Kampstyrka (KS)',
      beskrivning: 'Har stått öga mot öga med skarpt stål förut (+1 Kampstyrka i alla närstrider).',
      kpDelta: 0,
      ksDelta: 1,
      fardigheter: []
    }
  ];

  const NEGATIVA_DRAG = [
    {
      id: 'gammal_skada',
      namn: 'Gammal skada',
      typ: 'negativt',
      effektText: '−2 max KP',
      beskrivning: 'Ett gammalt brott i knä eller skuldra värker när kylan och fukten drar in (−2 max uthållighet).',
      kpDelta: -2,
      ksDelta: 0,
      fardigheter: []
    },
    {
      id: 'hetsig',
      namn: 'Hetsig',
      typ: 'negativt',
      effektText: '−1 smyg, bluff & lugn',
      beskrivning: 'Tålamodet tryter lätt när spänningen stiger (−1 på prov med Bakgator och skuggor, Kall skärpa och Skuggor & handelslist).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['skuggor', 'kall_skarpa', 'skuggor_handel', 'hamnlist', 'skuggsmyg', 'skaldlist', 'snosmyg'],
      slagDelta: -1
    },
    {
      id: 'stelhant',
      namn: 'Stelhänt',
      typ: 'negativt',
      effektText: '−1 hantverk, smide & klättring',
      beskrivning: 'Kalla, stela fingrar gör finmotorik och branta grepp svårare (−1 på Hantverk, Smide & låsverk och Schaktklättring).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['hantverk', 'smide_las', 'schaktklattring', 'skeppssmide', 'riggklattring', 'rotverk', 'kronklattring', 'basaltsmide', 'klyftklattring', 'arkivarbete', 'glaciarklattring'],
      slagDelta: -1
    },
    {
      id: 'nattblind',
      namn: 'Nattblind / Smedssyn',
      typ: 'negativt',
      effektText: '−1 mätning, stjärnor & lyssna',
      beskrivning: 'Ögonen har tagit stryk av glöd eller dunkel (−1 på Stjärnläsning, Malmhörsel och Gruvsång).',
      kpDelta: 0,
      ksDelta: 0,
      fardigheter: ['stjarnlasning', 'malmhorsel', 'gruvsang', 'stromlasning', 'havssang', 'rotlyssning', 'vedrasilbon', 'glodlyssning', 'brakons_eld', 'stjarnis', 'klockresonans'],
      slagDelta: -1
    },
    {
      id: 'tveksam_strid',
      namn: 'Tveksam i närstrid',
      typ: 'negativt',
      effektText: '−1 Kampstyrka (KS)',
      beskrivning: 'Du föredrar ord, list eller flykt framför att dra blankt (−1 Kampstyrka i närstrid).',
      kpDelta: 0,
      ksDelta: -1,
      fardigheter: []
    }
  ];

  const UTSEENDE_FORSLAG = [
    'Ärr över vänstra ögonbrynet, grå vadmalskappa och smala bläckfläckade fingrar',
    'Kortklippt mörkt hår, oljad sjömansrock och en nött silverring på tummen',
    'Bredaxlad med sotiga knogar, grov ylletröja och skarpa, vaksamma grå ögon',
    'Lång och senig, saltstänkt lädermantel och en liten fläta invid tinningen'
  ];

  function hamtaDragObjekt(id) {
    return POSITIVA_DRAG.find(d => d.id === id) || NEGATIVA_DRAG.find(d => d.id === id) || null;
  }

  function sattAktivBok(bokId) {
    const cfg = BOK_KONFIG[bokId] || BOK_KONFIG.bok1;
    aktivBokId = cfg.id;
    STORAGE_KEY = cfg.storageKey;
    STATE_KEY = cfg.stateKey;
    karaktar = null;
    bokData = null;
    return cfg;
  }

  function hamtaAktivBokKonfig() {
    return BOK_KONFIG[aktivBokId] || BOK_KONFIG.bok1;
  }

  function hamtaBok1SparadData() {
    try {
      const raw = localStorage.getItem('altrond_bok1_karaktar');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function hamtaSparadBokData(bokId) {
    try {
      const raw = localStorage.getItem(`altrond_${bokId}_karaktar`);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  const KRONIKEMARKE_BESKRIVNINGAR = {
    'ARKIVETS_SKÄRVA':      'Du bär den isande svarta obsidianskärvan som låg vid gamle Brodes fötter i Umbriatornets källare.',
    'TIDVATTNETS_VARNING':  'Du varnade Södra hamnen när tidvattnet stannade och räddade skepparen Kalarins flodpråm.',
    'OROS_SKULD':           'Du blottade sprickan i Gillesålderman Oros lögner inför Nattväktare Eydis och gillets råd.',
    'ELORAS_TRÅD':          'Väverskan Elora knöt tre varv av ljusblått silke runt kartrullen för att hålla minnet fast.',
    'VELORUNS_MÄRKE':       'Skymningens väverska lade sin svala slöja över dina spår — och lämnade sitt märke i dig.',
    'RULLEN_OFLÄCKAD':      'Altronds kartrulle nådde Gundir av Kalskar torr, hel och ofläckad vid Nedrynns gräns.',
    'SIELVARS_VITTNE':      'Glasvägaren Orven från Sundvar såg din obsidianskärva och anförtrodde dig en lysande saltkristall.',
    'TULLVAKTENS_LÖSENORD': 'Du tjuvlyssnade på stadens tullknektar i Skymningsankaret och lärde dig lösenordet till norra sidoporten.',
    'LINAS_BREV':           'Du bär örtkokaren Linas vaxförseglade brev till hennes bror, slussvakten Tarek i Slussvar.',
    'OROS_OCH_DE_NAMNLÖSA': 'Du såg med egna ögon hur Oros vakter öppnade norra sidoporten för Timravars grå krigare.',
    'GENOM_NORRA_PORTEN':   'Du slapp obemärkt förbi stadsmurens norra blockad ut på landsvägen mot Vatlandet.',
    'SMUGGLARVIKEN':        'Du fann smugglarnas dolda båtvik bakom strandgrottorna och rundade udden osedd.',
    'NATTPRÅMENS_PASSAGE':  'Nattpråmens skepperska förde dig ljudlöst förbi tullkedjan uppför Vatfloden i gryningsdimman.',
    'SKRIVARENS_SANNING':   'Du överhörde Bläckskrivarens ord om Mästaren i norr och det löfte som driver de Namnlösa.',
    'SOREN_RÄDDAD':         'Du befriade den unge novisen Soren ur sjöboden vid kolkajen så att han kunde vittna inför Eydis.',
    'VERAUS_VÄNSKAP':       'Skogsvandraren Tolvir av Verau delade sin visdom om den bakvända floden och Vattubågens östra sidovalv.',
    'VALDRIMYRS_BÄRING':    'Krönikören Malen av Valdrimyr ristade in norra högslättens sanna missvisning i kartrullens marginal.',
    'VATMARKS_TACK':        'Du hjälpte gamle Gerd i Vatmark att hugga bybarnens namn i ek och fick hennes graverade ekbricka.',
    'FÖRGÅNGARENS_BREV':    'Du fann en fallen gilleskurirs varning om att Oros frivilligt lämnade ut nyckeln till Grundskriften.',
    'SIRAS_MÄRKE':          'Gränsspejaren Sira i båktornet gav dig sitt vägvisarmärke och visade getstigen förbi Vattubågen.',
    'KLINTENS_MÄTNING':     'Från det fallna båktornet på Kalkstensklinten mätte du in hela Vatdalen med ditt silverstift.',
    'GRUDVARS_ORD':         'Stenlyssnaren Bolk av Grudvar anförtrodde dig ordet "Skarn-kald" att bära till Gundir av Kalskar.',
    'SKRIVARENS_DAGBOK':    'Du fann Bläckskrivarens fältdagbok och lärde dig hans sanna namn — Varen — och sorgen som driver honom.',
    'VARENS_TVIVEL':        'När du nämnde Varens förflutna i forsdånet vacklade hans grepp om de Namnlösa.',
    'TAREKS_VÄG':           'Slussvakten Tarek i Slussvar anförtrodde dig nyckeln till mjölnarnas dolda loftbro.',
    'SKARNTALS_PASS':       'Du kom över ett skarntalskt gränspass i Slussvars tullhus inför färden in i Malgurd.',
    'VAREN_SPARD':          'På stora korgbron lade Varen ned sitt bläck för sin dotters skull och lät kartrullen passera.',
    'GRUNDSKRIFTENS_FRAGMENT': 'Du bär ett avrivet hörn ur själva Grundskriften, som bekräftar lagen om sex skilda bärare.',
    'EYDIS_AVLEDNING':      'Nattväktare Eydis lovade att blåsa hamnlarmet vid västra piren för att dra bort Oros vakter.',
    'FISKARPOJKENS_TACK':   'Du räddade fiskarpojken vid Fiskartorgets brunn och fick hans fars båtskjulsnyckel.',
    'OROS_PAKT':            'Du fann det halvbrända brevet i Oros eldstad som avslöjar hans pakt med Mästaren i norr.',
    'BRODES_ARV':           'Du fann gamle Brodes dolda anteckningar om Isuldrals Öga och rännan förbi järnkedjan.',
    'EVORS_TECKEN':         'En tyst skymningsvandrare av Evor lämnade en snidad cederbarkstalisman vid din lägerplats vid Dimmossen.',
    'GRÅHOLMS_BÄRING':      'Ur Gråholms spruckna bronsglob ristade du in ännu en sann stjärnbäring mot Valvet i Altrum.',
    'GRÅHOLMS_VÄG':         'Broder Alrik i Gråholms klosterruin visade dig den gamla pilgrimsstigen ut ur Dimmossen.',
    'POSTRYTTARENS_TACK':   'Du befriade den nedrynniske postryttaren Jorik vid Kolmilan och vann hans tack och varning.',
    'HALVARDS_TACK':        'Du räddade sågmästare Halvards dammvall i Vattunäs och vann fritt tillträde vid Höga Bommen.',
    'MIRENS_LÖFTE':         'Du hjälpte den skadade Verau-spejaren Miren i Vattunäs klippkapell och lärde dig skogsmärkena över skifferbrottet.',
    'GRUDVARS_ANKARE':      'Stenlyssnaren Ragna av Grudvar i Slussvars Malmvalv anförtrodde dig en kallsmidd järnring av Valvets mörka malm.',
    'FÄLTKAPTENS_BESEGRARE':'Du fällde Timravars förgyllde fältkapten under fyrtornet på Norra Holmen och tog hans spruckna bronsmedaljong.',
    'MALGURDS_BÄRING':      'Du ristade in Malgurds sanna bergsbäring på Altronds kartrulle ur De Tysta Bibliotekens mässingsplattor.',
    'KALSKARS_TACK':        'Du hjälpte mästersmeden Borka av Kalskar fullborda den 128:e vikningen av himmelsjärn i Malgurd.',
    'SKARNILES_SIGILL':     'Furste Skarnile den Fjärde anförtrodde dig sitt tunga blysigill för färden mot Cavrallon.',
    'JARNKHAL_LOSENORD':    'Du överhörde lösenordet "Bly och bälg" till Gondryn Jarnkhals förbjudna tunnel mot väster.',
    'GRUDVARS_LEJD':        'De tysta Grudvar vid Malgurds djuporter gav dig sin fackelsten och fri lejd mot väster.',
    'VALDRIMYRS_STÄMPEL':   'Det vakna bergsväsendet Valdrimyr märkte Altronds kartrulle med urbergets eget ankare.',
    'SKARNS_MÄRKE':         'Du åkallade Skarn djupt under Trimfjäll och bar bergets tunga stillhet genom tunneln.',
    'LYRIAS_LEJD':          'Lyria Cavrellindís och Cavrennis skuggbörs öppnade smugglarluckan ut till Vindskär.',
    'TARAVOSS_SKULD':       'Sjömän från Taravoss rodde dig under Kavelkajens pelare i tacksamhet för varningen vid Vatfloden.',
    'JARNKHAL_BRUTEN':      'Du fällde Gondryn Jarnkhals mästermördare på Cavrennis yttersta Kavelkaj.',
    'RULLEN_OVER_HAVET':    'Altronds kartrulle fördes oskadd ut genom Kavelporten ombord på Vindskär mot Taravoss.',
    'KAVELKAJENS_VAKT':     'Du höll Kavelkajen mot Jarnkhal och Timravar så att Vindskär kunde föra kartrullen ut på fjorden.',
    'GONDTALS_TACK':        'Du räddade och lagade Klan Gondtals fastkörda malmfora vid vaktstugan i Trimfjälls högpass.',
    'VITPANTERNS_VÄG':      'Med bergets rena klang stillade du en förirrad sexbent vitpanter på östra bergskammen.',
    'GUNDSKARS_TACK':       'Du stängde nödluckan i Klan Gundskars isvalv och räddade Malgurds nedre smedjor.',
    'JARNKHAL_FRAKTBREV':   'Du kom över Gondryn Jarnkhals violettsigillmärkta fraktbrev i Jarndreals skuldbörs.',
    'KORMAKS_SÅNG':         'Den blinde djupgångaren Kormak i Gamla Basaltgalleriet lärde dig Gruvsångens sjunde vilostrof.',
    'MALHALLS_TACK':        'Mästersmeden Hilda av Klan Malhall anförtrodde dig Jarnkhals hemliga nattkod till Svartvattnets växelstation.',
    'SVARTALVENS_ANKARE':   'I De Glömda Smedernas Gravkammare fick du ett uråldrigt stjärnmalmsankare som binder sinnet mot skälvningarna.',
    'VAXELSTATIONENS_BRAND':'Du skickade Gondryn Jarnkhals svartkrutsvagn rakt in i hans eget smuggelförråd vid Svartvattnets växelstation.',
    'ORINS_TACK':           'Du befriade glasköpmannen Orin av Cavrennis ur Jarnkhals fångbur vid Svartvattnets vattenkant.',
    'LYSMOSSANS_LINS':      'Under efterskalvet i Lysmossans glashyttor räddade du Mäster Olen och fick hans kraftfulla stormlins.',
    'VRAKGATTETS_BÄRING':   'Du säkrade vrakgattets ström vid Cavrennis grottmun och fann ebbgången bakom Jarnkhals bakhåll på Kavelkajen.',
    'JARNKHAL_AVSLOJAD':    'Du tog dig in i Klan Jarnkhals övre hall, avslöjade Gondryns pakt med Timravar och säkrade hans eget järnsigill.',
    'MERKAVINS_VAKT':       'Du övertygade Handelsgillets vaktkapten Darian i Cavrennis att skicka sina hillebardknektar mot Jarnkhals män på Kavelkajen.',
    'KAVELPORTENS_KEDJA':   'Sjuttio fot ovanför hamnvattnet stoppade du Jarnkhals sabotörer vid Vågklockan och låste Kavelportens hamnkedja öppen för Vindskär.',
    'TIRANS_SIGILL':        'Överkonsul Tiran av Raumdaval gav dig sitt skriftliga förtroende och tillträde till Fjordrådets arkiv i Tarahavn.',
    'TARAVOSS_BÄRING':      'Med Taravels urgamla mässingsastrolabium ristade du in Taravoss sju fjordars sanna bäring på Altronds kartrulle.',
    'TIRVENS_TACK':         'Skeppsbyggaren Orik av Huset Tirven lät dig rusta och säkra din köl på Tarahavns stora skeppsvarv.',
    'HAVNIMIRS_VÄLSIGNELSE':'Prästinnorna i Raumas Stora Havstempel gav dig saltbönens skydd mot havets skälvningar och glömska.',
    'TROSSAVELS_KORT':      'I Huset Trossavels sjölånebank säkrade du hemliga sjökort över Skärs-grynnorna vid Sundvar.',
    'VARGHAULS_BREV':       'Du kom över bevisen på att Varghaul den Trotslöse öppnat sydfjorden för namnlösa skepp från norr.',
    'KLOCKSKÄRS_TACK':      'Under den sjunde skälvningen räddade du en lotsfamilj med grön gränslykta på Klockskär.',
    'MIRVELS_BÄRING':       'Du läste den varma, glödande strömmen från norra Mirvel-fjorden och märkte djupets förändring på kartan.',
    'SUNDVARS_TULLSIGILL':  'Överkonsul Sundvar Sartovvarin på Fyrbåksön stämplade ditt fribrev med Urtullsigillet i brons.',
    'SUNDVARS_BÄRING':      'Ur Faros-kompassen i Sundvar-rind ristade du in sundets exakta sjölinje på Altronds kartrulle.',
    'FYRBÅKENS_LJUS':       'Du krossade den falska kristallen i Stora Basaltfyren och tände åter Sundvars gyllene fyrljus över Skärs-grynnorna.',
    'RULLEN_TILL_VEYRDHAL': 'Altronds kartrulle nådde torr och hel över sundet till den gröna gränslyktan vid Veyrdhals strand.',
    'FYRBÅKENS_VAKT':       'Du höll Fyrbåksöns vattenport mot tidvattnet och Timravar så att kartrullen kunde segla fritt mot Veyrdhal.',
    'VATMARS_TACK':         'Vatmar-ättens äldste dimlots på Fyrbåksön står i tacksamhetsskuld till dig och håller sundets hemliga leder öppna.',
    'SKÄRBRYTARENS_PASSAGE':'Kapten Bram Vatmar lovade dig och kartrullen säker färd ombord på den snabba tullgalejan Skärbrytaren.',
    'SKÄRBRYTAREN_RÄDDAD':  'Du avvärjde sabotaget på Fyrbåksöns kölvarv och räddade tullgalejan Skärbrytaren inför utseglingen.',
    'SJÖFÄLTHERREN_FÄLLD':  'Du fällde Timravars bronsklädde Sjöfältherre vid Fyrbåksöns vattenport under den åttonde skälvningen.',
    'RIELDHAVRS_BÄRING':    'Vid det heliga linjeträdet Rieldhavr ristade du in Veyrdhals sanna rotbäring på Altronds kartrulle.',
    'LERVENNIAS_EKNOT':     'Grenstings Talare Lervennia Rieldasas anförtrodde dig sitt väktartecken och fredsbåd genom skogen.',
    'GRENMORS_STAL':        'Du vann Östra Grenättens respekt hos Grenmel av Grenmór och fick fri lejd genom gränsfästningarna.',
    'ULMRYDS_SKUGGA':       'Prästinnan Tamdryl i Ulmryds heliga lund skymde dina spår mot Timravars skogsjägare.',
    'STIGARNAS_NYCKEL':     'Du löste de bortglömda stigarnas gåta och fann vägen in i Myrkvedens dolda rotgångar.',
    'ROTGÅNGENS_VÄKTARE':   'Du försvarade de underjordiska rottunnlarna och vann Rotgravyr-linjens tacksamhet.',
    'LIFS_KARTA':           'Den stiglöse vandraren Lif delade sina hemliga skogskartor över Dalviren och östra gränsen.',
    'MORVYRENS_LYKTA':      'Kronornas Råd i Morvyren gav dig ett svalt gnistglas ur Urlyktan för att driva bort skuggor.',
    'SKOGENS_MINNE':        'Vedrasils äldsta stam ankrade dina minnen mot glömskan i Dalvirens djupa dalar.',
    'DRELVELNS_SKULD':      'Du avslöjade vem i skogen som sålt stigar och kartor till Mästaren i norr.',
    'DALVIRENS_PORT':       'Du säkrade passagen över Dalvirens stenbro mot vulkanriket Askravel.',
    'RULLEN_MOT_ASKRAVEL':  'Altronds kartrulle nådde hel och oskadd till den bärnstensfärgade gränslyktan vid Askravels fot.',
    'STIGARNAS_VAKT':       'Du stannade kvar på Dalvirens stenbro för att hålla tillbaka förföljarna medan kartrullen bars vidare mot Askravel.',
    'SKOGSHÄRFÖRAREN_FÄLLD':'Du fällde Timravars mossklädde Skogshärförare mitt på Dalvirens stenbro under den elfte skälvningen.',
    'ASKRAVELS_BÄRING':     'Vid Brakons Urstäde i Glodvar ristade du in vulkanen Brakkos och Askravels sanna bäring på Altronds kartrulle.',
    'RAVALKIMAS_SIGILL':    'Smidsfurst Ravalkima Brandgyrkím stämplade ditt fribrev med Glodvars tunga obsidiansigill.',
    'GLODKIMS_PAKT':        'Du avslöjade kusindottern Glódkíms hemliga samröre med Timravars askklädda sändebud inför Smidesrådet.',
    'SLUSSARNAS_VAKT':      'Du tätade och räddade Glodvars basalt-slussar när den tolfte skälvningen fick lavan att stiga.',
    'ASKRONS_VILA':         'Den blinde mästersmeden Askron vid basalt-slussarna grundade ditt sinne och gav dig ugnshusets välsignelse.',
    'GLÖDKLYFTANS_BRO':     'Du korsade den smala basaltbron över Glödklyftan och fann den dolda leden upp mot Altarg.',
    'ALTARGS_BÄRING':       'Genom Gorms Bergkristallslins vid Urrunan ristade du in Altargs höglandsbäring på Altronds kartrulle.',
    'GORMS_MEJSEL':         'Stenvisman Gorm Tromkyn lät dig röra vid Urmejseln i obsidian och gav dig Altarg-rådets fria lejd.',
    'RUNORNAS_SKYDDSORD':   'Du räddade trettiotvå urrunor undan Timravars Runbrytare under den trettonde skälvningen i Stenkrigens klyfta.',
    'RUNBRYTAREN_FÄLLD':    'Du besegrade Timravars Runbrytare bland Altargs fallna valvbågar och säkrade bergkristallen.',
    'BRAGENORS_BÄRING':     'Ur Urkvädenas Pergament i Bragi-häll ristade du in mellanlandets sanna bäring på Altronds kartrulle.',
    'BRAGIS_SÅNG':          'Skaldemästare Bragi Skaldar V lät Urlutans toner lugna ditt sinne och samlade barderna till ditt stöd.',
    'FALSK_SKALD_AVSLOJAD': 'Du avslöjade Mästarens förklädde spejare bland gästgivargårdens barder i Bragi-häll.',
    'ASKFURSTEN_FÄLLD':     'Du fällde Timravars brände Askfurste på Norra Gränsbron under den fjortonde skälvningen.',
    'RULLEN_MOT_ISVALDRIM': 'Altronds kartrulle och silverstiftet nådde hel och oskadd den isblå gränslyktan på väg mot Isvaldrim.',
    'RUNORNAS_VAKT':        'Du höll Norra Gränsbron mot Askfursten medan kartrullen bars säkert in i Frostskogen mot Isvaldrim.',
    'ISVALDRIMS_BÄRING':    'Mot Urnarvalstandens Stjärnkarta i Frim-hall ristade du in Isvaldrims polara bäring på Altronds kartrulle.',
    'RIMRÅDETS_MÄRKE':      'Talaren Frimvel Isuldrimras gav dig Rimrådets välsignelse och fri lejd över inlandsisen.',
    'NEVRULS_SKULD':        'Du blottade Nev-skepparens hemliga handel med Mästarens utsände i Frim-hall.',
    'ISULVARS_VILA':        'Eremiten Rul-eim IV grundade ditt sinne vid den varma källan under inlandsisen och visade leden till Snöpasset.',
    'ERYNDRALS_BÄRING':     'Under Storklockan Klár-häll på Vosstind ristade du in Eryndrals sanna fjällbäring på Altronds kartrulle.',
    'KLARHALLS_VAKT':       'Du avvärjde Timravars Klockkrossare under den sextonde skälvningen och räddade Storklockan Klár-häll.',
    'SKYRDRELS_VÄLSIGNELSE':'Högpräst Skyrdrel II Eryndaril anförtrodde dig Klockordens silverklang inför marschen mot Altrum.',
    'VALVETS_FRID':         'Överväktare Altros Tedroskaras grundade ditt sinne i Tröskelstenens kammare och öppnade Djuparkivet.',
    'ALTRUMS_SANNING':      'I Altrums Djuparkiv fann du sanningen om Valvkrigen, Timravars fall och Mästare Vorans sorg.',
    'MÄSTAREN_BESEGRAD':    'Du besegrade Mästare Voran av Timravar vid Tröskelstenen innan den artonde skälvningen slöt Valvet.',
    'TIMRAVARS_NAMN_ÅTERFÖTT':'Du ristade in det förlorade Timravars gamla namn i Altronds kartrulle och gav dess skuggor frid i Nollpunkten.',
    'ALTROND_BEVARAT':      'Du lade Altronds kartrulle på Tröskelstenen och drog den sista linjen i Nollpunkten — hela kontinenten består in i den nya tidsåldern.',
    'NOLLPUNKTENS_VÄKTARE': 'Du fullbordade kartan i Valvet Altrim och tog själv platsen som Nollpunktens tyste väktare för att hålla balansen.'
  };

  // Katalog som anger kategori, regelbeskrivning och eventuell aktiv effekt
  const FOREMAL_KATALOG = [
    { match: 'altronds kartrulle',      kategori: 'sarskilt', info: 'Världskartan på nyberett kalvskinn. Måste nå Gundir i Slussvar.' },
    { match: 'silverstift',             kategori: 'sarskilt', info: 'Smitt i himmelsjärn. Ristar linjer som inte raderas av skälvningarna.' },
    { match: 'eloras blå silketråd',    kategori: 'sarskilt', info: 'Ankrar ditt sinne mot den andra skälvningen i Slussvar.' },
    { match: 'obsidianskärva',          kategori: 'sarskilt', info: 'Kallkluvet urglas från arkivet. Öppnar samtal med smeder och lärda.' },
    { match: 'graverad ekbricka',       kategori: 'sarskilt', info: 'Gerds minnesbricka i ek. Skyddar ditt sinne mot glömskan.' },
    { match: 'linas förseglade brev',   kategori: 'sarskilt', info: 'Adresserat till slussvakten Tarek vid västra kvarnhjulet i Slussvar.' },
    { match: 'siras vägvisarmärke',     kategori: 'sarskilt', info: 'Känt av Nedrynns vakter; öppnar getstigen förbi Vattubågen.' },
    { match: 'varens dagbok',           kategori: 'sarskilt', info: 'Bläckskrivarens nötta dagbok — rymmer sanningen om Varen och hans dotter Lira.' },
    { match: 'skarntalskt vägpass',     kategori: 'sarskilt', info: 'Stämplat gränspass mot Malgurd, värdefullt för nästa bärare i Bok II.' },
    { match: 'grundskriftens fragment', kategori: 'sarskilt', info: 'Avrivet hörn av Grundskriften som slår fast lagen om sex skilda bärare.' },
    { match: 'cederbarkstalisman',      kategori: 'sarskilt', info: 'Skymningsvandrarens tecken av rödbrun cederbark. Skymmer dina spår för de Namnlösa i dimman.' },
    { match: 'grudvars järnring',       kategori: 'sarskilt', info: 'Kallsmidd järnring från Ragna av Grudvar. Tvingar Timravars äldsta väktare att rygga tillbaka.' },
    { match: 'timravars bronsmedaljong',kategori: 'sarskilt', info: 'Sprucken medaljong från ett förlorat rike. Vittnesbörd inför Bok II.' },
    { match: 'furste skarniles sigill', kategori: 'sarskilt', info: 'Tungt blysigill från Skarntals furste. Öppnar dörrar i Malgurd och Cavrennis.' },
    { match: 'grudvars fackelsten',     kategori: 'sarskilt', info: 'Självlysande, rökfri djupsten från Grudvar. Skrämmer Jarnkhals vakter i tunneln.' },
    { match: 'lyrias smugglarnyckel',   kategori: 'ransel',   info: 'Tunn mässingsnyckel till skuggbörsens lucka ut mot Vindskär vid Kavelkajen.' },
    { match: 'jarnkhals fraktbrev',     kategori: 'sarskilt', info: 'Violettsigillmärkt fraktbrev från Cavrallons bankgille. Öppnar Jarnkhals smuggeltunnel.' },
    { match: 'lysmossans stormlins',    kategori: 'sarskilt', info: 'Slipat glasprisma från Mäster Olen. Bländar fiender i mörkret och bryter dimman vid Kavelkajen.' },
    { match: 'gondryns järnsigill',     kategori: 'sarskilt', info: 'Gondryn Jarnkhals eget tunga järnsigill och förräderibrev. Öppnar hans västra tunnel och fäller honom inför Cavrennis råd.' },
    { match: 'mässingskompass',         kategori: 'ransel',   info: 'Fjordlotsens pålitliga sjökompass. Hjälper dig hålla bäringen i tät dimma.' },
    { match: 'tjugo alnar tjärad kastlina', kategori: 'ransel', info: 'Saltbeständig kastlina för äntring, klippklättring och räddning i storm.' },
    { match: 'trossavels kopparvåg',    kategori: 'ransel',   info: 'Avslöjar falska mynt och väger salt, silver och hemliga sigill.' },
    { match: 'vattentät vaxpåse',       kategori: 'ransel',   info: 'Skyddar dokument, kartor och brev från havsskum och dykningar.' },
    { match: 'flintstål och stormlykta',kategori: 'ransel',   info: 'Vindfast oljelykta som lyser säkert i regn, dimma och kajgrottor.' },
    { match: 'tirans rådsbrev',         kategori: 'sarskilt', info: 'Förseglat brev från Överkonsul Tiran av Raumdaval. Ger auktoritet i Taravoss och på Fyrbåksön.' },
    { match: 'skärs-grynnornas sjökort',kategori: 'sarskilt', info: 'Hemligt revkort från Huset Trossavel som visar den säkra djuprännan genom Sundet.' },
    { match: 'sundvars tullsigill',     kategori: 'sarskilt', info: 'Överkonsul Sundvar Sartovvarins tunga bronssigill. Öppnar Fyrbåksöns vattenport utan strid.' },
    { match: 'havnimirs saltamulett',   kategori: 'sarskilt', info: 'Tätad glasampull med vigd sjösalt från Raumas tempel. Skyddar sinnet mot skälvningarnas glömska.' },
    { match: 'varghauls fraktkontrakt', kategori: 'sarskilt', info: 'Bevis på Varghaul den Trotslöses hemliga förbund med skepp från norr.' },
    { match: 'suldrals skeppspass',     kategori: 'sarskilt', info: 'Strandade sjömäns förseglade pass från Huset Suldral. Ger fritt tillträde vid sydfjordens kajer.' },
    { match: 'trankokeriets mässingsnyckel', kategori: 'ransel', info: 'Oljig mässingsnyckel till bakdörren i Varghauls trankokeri.' },
    { match: 'fiskenät',                kategori: 'ransel',   info: 'Tätknutet hampanät för fiske och sjöfågeljakt längs skären.' },
    { match: 'tullkättingens fälgkrok', kategori: 'ransel',   info: 'Smidd järnkrok för att gripa och låsa Sundvars tunga tullkättingar.' },
    { match: 'tätad signalbloss',       kategori: 'ransel',   info: 'Vattentätt magnesium- och tjärbloss som skär rakt genom tjockaste sjödimma.' },
    { match: 'tjugo alnar klätterranka',kategori: 'ransel',   info: 'Flätad, seg lindbastlina för klättring i trädkronor och raviner.' },
    { match: 'snidad lövkompass',       kategori: 'ransel',   info: 'Hålkarvad ekkompass som pekar mot Rieldhavrs gamla rotlinjer.' },
    { match: 'flaska med nattkåda',     kategori: 'ransel',   info: 'Bitter, glödande skogskåda som lyser svagt i rottunnlar och driver undan skogsodjur.' },
    { match: 'eldstål och näverrulle',  kategori: 'ransel',   info: 'Torrt björknäver och eldstål som tänder röksvaga lägereldar även i våt urskog.' },
    { match: 'lervennias eknötssigill', kategori: 'sarskilt', info: 'Avtryck av Den Förstenade Eknöten från Grenstings Talare. Ger fri lejd i kronbyarna.' },
    { match: 'lifs rottunnelkarta',     kategori: 'sarskilt', info: 'Oljat kalvskinn med Myrkvedens dolda underjordiska gångar inristade av vandraren Lif.' },
    { match: 'urlyktans gnistglas',     kategori: 'sarskilt', info: 'Kallt grönskimrande glasfragment från Morvyrens Urlykta. Håller mörkrets väsen på avstånd.' },
    { match: 'vedrasils stilla pil',    kategori: 'sarskilt', info: 'Uråldrig rotpil snidad i Ulmryds lund som biter även på Timravars äldsta krigare.' },
    { match: 'förrädarens skogskarta',  kategori: 'sarskilt', info: 'Stulen kopia av Veyrdhals hemliga stigar ämnad för Mästaren i norr — bevis på förräderi.' },
    { match: 'grenmórs järnmärke',      kategori: 'sarskilt', info: 'Östra Grenättens hamrade järntecken från Grenmel av Grenmór. Öppnar fästningsportar i Dalviren.' },
    { match: 'skuggmask av ek',         kategori: 'ransel',   info: 'Fint snidad skuggmask från Morvyren. Döljer ditt ansikte bland främlingar och vakter.' },
    { match: 'timravars klätterkrokar', kategori: 'ransel',   info: 'Ärgade bronskrokar bärgade i kronorna. Ger säkert fäste i bark, rötter och sten.' },
    { match: 'gjutform i svart basalt', kategori: 'ransel',   info: 'Smältbärarens märkta basaltform från Brandgyrs ugnshus. Ger tillträde i Glodvars smedjor.' },
    { match: 'slipat bergkristallglas', kategori: 'ransel',   info: 'Altargs läskristall som avslöjar dolda runor, sprickor och falska skuggor.' },
    { match: 'tjugo alnar järnlänksrep',kategori: 'ransel',   info: 'Flätat värmetåligt kättingrep för branta lavaklyftor och raserade stenbroar.' },
    { match: 'glodvars basaltsigill',   kategori: 'sarskilt', info: 'Smidsfurst Ravalkimas tunga obsidiansigill. Öppnar malmportar och ger fri lejd norrut.' },
    { match: 'den glödande tången',     kategori: 'sarskilt', info: 'Meteoritstålstång från Askravels skattkammare som tål både vulkaneld och frost.' },
    { match: 'glódkíms skuldbrev',      kategori: 'sarskilt', info: 'Förseglat bevis på kusindottern Glódkíms pakt med främmande sändebud från norr.' },
    { match: 'urmejseln i obsidian',    kategori: 'sarskilt', info: 'Skärva och avgjutning av Altarg I:s urgamla mejsel från Altarg-rådet. Binder urrunorna.' },
    { match: 'gorms bergkristallslins', kategori: 'sarskilt', info: 'Slipad höglandskristall som skär genom rök, dimma och skälvningarnas bländverk.' },
    { match: 'trom-pergamentets avskrift', kategori: 'sarskilt', info: 'Utdrag ur Altargs 344 urrunor som avslöjar spricklinjerna under mellanlandet.' },
    { match: 'urlutans silversträng',   kategori: 'sarskilt', info: 'En stämd sträng ur Bragi-hälls urluta. Klingar klart och skingrar Timravars tystnad.' },
    { match: 'bragis gästgivarbrev',    kategori: 'sarskilt', info: 'Skaldemästare Bragi Skaldar V:s vägmärke — öppnar varje gästgivargård i Bragenor.' },
    { match: 'slussnyckel i meteoritjärn', kategori: 'ransel', info: 'Värmetålig gjutjärnsnyckel till Glodvars tredje lavasluss och räddningsgång.' },
    { match: 'askfältsmask i läder',    kategori: 'ransel',   info: 'Oljad skyddsmask med ullfilter som skyddar lungorna i Brakkos svavelrök.' },
    { match: 'runstenens kalkkrita',    kategori: 'ransel',   info: 'Vit höglandskrita för att ta avtryck av slitna urrunor i dimma och mörker.' },
    { match: 'ljungtinktur',            kategori: 'ransel',   info: 'Värmande höglandsdryck som driver ut kyla och skärper sinnet i storm.' },
    { match: 'spejarens frostlykta',    kategori: 'ransel',   info: 'Kallblå signal- och spårlykta tagen från Mästarens utsände i Bragi-häll.' },
    { match: 'isul-kompass i ben',      kategori: 'ransel',   info: 'Stjärnskådarens snidade benkompass från Frim-hall. Visar bäring i tät snöyra.' },
    { match: 'bronskläpp med sidensnöre', kategori: 'ransel', info: 'Liten vigd klockkläpp från Eryndral vars klara ton skingrar tystnad och bländverk.' },
    { match: 'isdubbar och sälskinnslina', kategori: 'ransel', info: 'Glaciärvandrarens räddningslina och härdade isdubbar för sprickande packis.' },
    { match: 'narvalstandens ritskärva',kategori: 'sarskilt', info: 'Gammalt stjärnmärke skuret ur polarnattens karta i Frim-hall. Öppnar Rimrådets vägar.' },
    { match: 'rimkrona i valben',       kategori: 'sarskilt', info: 'Rimrådets vita väktartecken i valben och bergkristall. Bryter mörker och frost.' },
    { match: 'isulvars källflaska',     kategori: 'ransel',   info: 'Varmt, mineralrikt vatten ur källan under inlandsisen. Återger värme och kraft i storm.' },
    { match: 'resonansstaven i silver', kategori: 'sarskilt', info: 'Högpräst Skyrdrels stämgaffelstav av rent silver. Klingar rent mot Timravars tystnad.' },
    { match: 'skyrdrels klocksigill',   kategori: 'sarskilt', info: 'Klockordens tunga bronsmärke som öppnar Altrums vaktdörrar och lugnar sändebuden.' },
    { match: 'tröskelnyckeln i obsidian', kategori: 'sarskilt', info: 'Altrums heliga stav av obsidian och silver från Altros Tedroskaras. Öppnar Valvets tröskel.' },
    { match: 'altrímils förseglade rulle', kategori: 'sarskilt', info: 'En omsluten avskrift ur Altrums Djuparkiv som avslöjar Mästare Vorans sanna namn.' },
    { match: 'sältran och tinderdosa',  kategori: 'ransel',   info: 'Röksvagt arktiskt bränsle och eldstål som tänder värmande eld även i polarkyla.' },
    { match: 'fjällrep och isyxor',     kategori: 'ransel',   info: 'Klätterutrustning från Eryndrals kloster för snötäckta fjällbranter.' },
    { match: 'vargfäll i mörkt skinn',  kategori: 'ransel',   info: 'Tjock, vindtät vargfäll som skyddar mot förfrysning under polarnatten.' },
    { match: 'ulvfäll',                 kategori: 'ransel',   info: 'Tät, varm vargfäll flådd efter strid. Skyddar mot nattkyla och värderas högt av pälshandlare.' },
    { match: 'vitpanterfäll',           kategori: 'ransel',   info: 'Snövit, smidig päls från en sexbent vitpanter i Trimfjäll.' },
    { match: 'rimulvsfäll',             kategori: 'ransel',   info: 'Glasklar polarvargspäls från Isvaldrim som stänger ute den bistraste frosten.' },
    { match: 'blå lysmossa',            kategori: 'ransel',   info: 'Självlysande, rökfri grottmossa som sprider kallt blågrönt sken i mörker.' },
    { match: 'umbryms stjärndolk',      kategori: 'vapen',    info: 'Slank koppar- och ståldolk smidd efter Umbrym Kuppelbyggarens gamla gillesmönster (+2 skada i strid).' },
    { match: 'vators flodsigill i brons', kategori: 'sarskilt', info: 'Ärgat bronssigill från Nedrynns förste slussbyggare Vator. Ger respekt hos pråmfolk och vakter.' },
    { match: 'gondtals malmhammare',    kategori: 'vapen',    info: 'Tung skarntalsk klanhammare smidd till minne av Gondtal den Enande och Malgurd-pakten (+2 skada i strid).' },
    { match: 'kormaks klangstav i himmelsjärn', kategori: 'vapen', info: 'Klangstämd gruvstav av himmelsjärn från Hallkrigens slut — dämpar eko och biter hårt (+2 skada i strid).' },
    { match: 'tavrinaurs saltamulett',  kategori: 'sarskilt', info: 'Blå glasampull med vigd sjösalt från prästinnan Tavrinaurs tempel efter Raumas Sorg. Ankrar sinnet mot skälvningar.' },
    { match: 'havnits sjömanshuggare',  kategori: 'vapen',    info: 'Bredbladig brons- och stålhuggare från De Tre Havens Krig vid Saurhaum (+2 skada i strid).' },
    { match: 'gräns-ekens barkharnesk', kategori: 'rustning', info: 'Tätflätat, härdat kärneks- och barkharnesk från Freden vid Gräns-Eken 432 f.V. (+2 skydd i strid).' },
    { match: 'indravels skuggmantel',   kategori: 'rustning', info: 'Ljudlös, mossfärgad rotvandrar-mantel från Skuggbrotet i Dalviren 471 f.V. (+2 skydd i strid).' },
    { match: 'ogdruns runklinga i basaltstål', kategori: 'vapen', info: 'Vulkanhärdad klinga märkt med Altargs urrunor till minne av runläsaren Ogdrun (+2 skada i strid).' },
    { match: 'syravels kvädesbok',      kategori: 'sarskilt', info: 'Läderinbunden samling av Bragenors urkväden och gränshistoria. Skänker lugn och anseende i varje sal.' },
    { match: 'bragenors skaldeklinga',  kategori: 'vapen',    info: 'Välbalanserat resesvärd med silverlindat fäste från Bragi-hälls vapensal (+2 skada i strid).' },
    { match: 'skyrhälls silverkläpp',   kategori: 'sarskilt', info: 'Vigd miniatyrkläpp från silverklockan Skyrhäll efter Himdar-schismet. Grundar sinnet och dämpar skälvningarnas tystnad.' },
    { match: 'tedroskars väktarklinga', kategori: 'vapen',    info: 'Forntida arkivklinga från Valvkrigen 455 f.V., märkt med Altrimal-runor (+2 skada i strid).' },
    { match: 'orins glasbricka',        kategori: 'sarskilt', info: 'Blåskimrande glastavla från Orin av Cavrennis. Öppnar Mäster Olens glashytta ovanför hamnen.' },
    { match: 'svartvattnets slussnyckel', kategori: 'ransel', info: 'Tung järnnyckel till västra gallerporten ut från Svartvattnets växelstation.' },
    { match: 'klätterhakar',            kategori: 'ransel',   info: 'Smidda järnhakar från Klan Malhall som greppar våt basalt och branta gruvstegar.' },
    { match: 'tjugo alnar malmrep',     kategori: 'ransel',   info: 'Starkt gruvrep som säkrar dig över isbranter och djupa schakt.' },
    { match: 'talglampa i mässing',     kategori: 'ransel',   info: 'Djupgångarens pålitliga gruvlampa för de ljusdöda schakten.' },
    { match: 'silverstämgaffel',        kategori: 'ransel',   info: 'Klangläsarens instrument för att läsa sprickor i stål, urberg och mässingsplattor.' },
    { match: 'tunn silkeshandsksats',   kategori: 'ransel',   info: 'Skyddar mässingsplattor och sköra klingor i De Tysta Biblioteken.' },
    { match: 'eldstål och tinder',      kategori: 'ransel',   info: 'Slår gnista för lägereldar och för att driva undan klyftvävare i mörkret.' },
    { match: 'tareks loftnyckel',       kategori: 'ransel',   info: 'Blanksliten järnnyckel till fjärde magasinets dolda loftbro i Slussvar.' },
    { match: 'änterhake och hamparep',  kategori: 'ransel',   info: 'Starkt hamparep med järnhake. Underlättar klättring och smygpassager under broar.' },
    { match: 'fiskarnyckeln',           kategori: 'ransel',   info: 'Mässingsnyckel till båtskjulet vid fjärde piren; ger bultsax vid tullkedjan.' },
    { match: 'verau-kåda',              kategori: 'ransel',   info: 'Läkande skogssalva. Använd för att återfå +5 KP eller bota skadade.', anvand: 'verau_kada' },
    { match: 'skugglavendel',           kategori: 'ransel',   info: 'Djuplila kustört från Umbryt. Använd för +4 KP och +1 på ditt nästa slag.', anvand: 'skugglavendel' },
    { match: 'ambertångste',            kategori: 'ransel',   info: 'Gyllene tångavkok från Taravoss skärgård. Använd för +4 KP och kraft mot sjökyla.', anvand: 'ambertang' },
    { match: 'eldsliljasalva',          kategori: 'ransel',   info: 'Värmande salva från Brakkos glödsluttningar. Använd för +4 KP och +1 på nästa slag.', anvand: 'eldslilja' },
    { match: 'minnesört',               kategori: 'ransel',   info: 'Blåbladig ört från Altrums källsprång. Använd för +2 på nästa slag och skydd mot glömska.', anvand: 'minnesort' },
    { match: 'stjärnsvamp',             kategori: 'ransel',   info: 'Sällsynt gyllene underjordssvamp. Använd för +5 KP och +1 på ditt nästa slag.', anvand: 'stjarnsvamp' },
    { match: 'strömrocksgift',          kategori: 'ransel',   info: 'Självlysande gift ur Sundvars strömrockor. Använd för att stryka på ditt vapen (+2 skada i nästa stridsrunda).', anvand: 'vapengift' },
    { match: 'rotkrypargift',           kategori: 'ransel',   info: 'Skarpt skogsgift mjölkat ur Myrkvedens rotkrypare. Använd för att stryka på ditt vapen (+2 skada i nästa stridsrunda).', anvand: 'vapengift' },
    { match: 'blindvävarsilke',         kategori: 'ransel',   info: 'Stålstarkt, klibbigt grottspindelsilke från Cavrallon. Färgar förfalskat bläck blodrött och håller som ankarlina.' },
    { match: 'urkol i järndosa',        kategori: 'ransel',   info: 'Brännhett kol skrapat från en sovande Glodvasks ryggsköld. Brinner tre gånger hetare än vanligt kol.' },
    { match: 'eko-fjäril i glaslykta',  kategori: 'sarskilt', info: 'Bragenors sällsamma nattfjäril i varm glaslykta. Vingmembranen spelar upp de sista orden den hörde.' },
    { match: 'frimspäck i benburk',     kategori: 'ransel',   info: 'Späck från Isvaldrims sexbetade Frimbetar. Brinner med kall, blå, helt rökfri låga i trånga isvalv.' },
    { match: 'klangkristallskärva',     kategori: 'ransel',   info: 'Sjungande bergkristall från Eryndral. Sänder vibrationer genom urberget som kan stilla eller kalla på fjällpantrar.' },
    { match: 'glödbockshorn',           kategori: 'sarskilt', info: 'Skärva av rutilrött horn från Askravels basaltbock. Fruktas av skuggväsen och öppnar smidesdörrar.' },
    { match: 'obsidianlilja',           kategori: 'ransel',   info: 'Svart nattblomma från Umbryts klippor som bara slår ut under klar stjärnhimmel.' },
    { match: 'malmlav',                 kategori: 'ransel',   info: 'Rödgul höglandslav som växer över rika ådror av himmelsjärn och vägleder bergsmän i mörker.' },
    { match: 'rotkrasse',               kategori: 'ransel',   info: 'Seg, näringsrik underjordisk rot från Myrkvedens tunnlar.' },
    { match: 'skuggsvamp',              kategori: 'ransel',   info: 'Lila urskogssvamp vars sporer söver förföljare om den krossas i vinden.' },
    { match: 'valvmossa',               kategori: 'ransel',   info: 'Silvrigt lysande mossa från Altrum som dämpar fotsteg och doftar av regn och gamla pergament.' },
    { match: 'basaltkrasse',            kategori: 'ransel',   info: 'Rödbladig, metallsmakande klyftväxt från Askravel som lindrar rökhosta och utmattning i svaveldiset.' },
    { match: 'sielvars saltkristall',   kategori: 'ransel',   info: 'Lyser upp mörka gångar och skymmer din skugga för de Namnlösa.' },
    { match: 'veyras bärnstensflaska',  kategori: 'ransel',   info: 'Varm tempellåga som lyser i beckmörker och hejdar vilsekomna skuggor.' },
    { match: 'nedrynniskt tullbrev',    kategori: 'ransel',   info: 'Grönvaxat slusspapper som öppnar norra sidoporten och Vatrynns sluss.' },
    { match: 'nedrynnisk slussnyckel',  kategori: 'ransel',   info: 'Tredje slussgillets bronsnyckel; öppnar bommen vid Vatrynn.' },
    { match: 'blå oljelykta',           kategori: 'ransel',   info: 'Nattväktarens lykta. Lyser säkert genom smugglarsprickor och valv.' },
    { match: 'mässingsastrolabium',     kategori: 'ransel',   info: 'Stjärnmätarinstrument för höjdvinklar och bäringar.' },
    { match: 'nystan av blått lin',     kategori: 'ransel',   info: 'Kajvävarens igenkänningstecken bland hamnens pråmkarlar.' },
    { match: 'skifferkarta',            kategori: 'ransel',   info: 'Inristad karta över Umbryts bakgator och utlopp.' },
    { match: 'vyrkflaska',              kategori: 'ransel',   info: 'Svart tinktur (spåras under Vyrkdoser). Dövar skräck och glömska.' }
  ];

  // ============================================================
  // BESTIARIUM & HERBARIUM — ALTRONDS SÄREGNA FAUNA & FLORA
  // ============================================================
  const NATUR_KATALOG = [
    // FAUNA (16)
    { id: 'klippuv', typ: 'fauna', namn: 'Fyrögd klippuv', rike: 'Umbryt', nyckelord: /klippuv/i,
      beskrivning: 'Stor nattrovfågel med fyra ögon som häckar under Umbriatornets kopparkupol. Det undre ögonparet ser värme rakt genom dimma och snö.',
      nytta: 'Gillets optiker slipar linser ur gamla fåglars ögon för att se slocknade eller varma himlakroppar.' },
    { id: 'flodvaltare', typ: 'fauna', namn: 'Flodvältare', rike: 'Nedrynn', nyckelord: /flodvältar/i,
      beskrivning: 'Husstor, bepansrad flodbest som plöjer genom Vatflodens och Nedrynns djupa strömmar och tvingar pråmstäderna att vinschas upp på land.',
      nytta: 'Dess ömsade, benhårda ryggfjäll rostar aldrig och snidas till kugghjul i Slussvars vattenkvarnar.' },
    { id: 'dyvaltare', typ: 'fauna', namn: 'Dyvältare', rike: 'Vatlandet & Sundvar', nyckelord: /dyvältar/i,
      beskrivning: 'Trög, pansarhudat träsk- och grunda-vatten-rovdjur som ruvar i slam och vrakfält och reagerar häftigt när skälvningarna rubbar bottnen.',
      nytta: 'Dess tjocka bukskinn ger vattenavvisande sulor och båtklädsel.' },
    { id: 'vitpanter', typ: 'fauna', namn: 'Sexbent vitpanter', rike: 'Skarntal', nyckelord: /vitpanter/i,
      beskrivning: 'Ljudlös, kritvit bergspredator med sex seniga ben som jagar längs Trimfjälls snöskrevor och känner gruvornas klang genom trampdynorna.',
      nytta: 'Kan stillas av en ren, orädd gruvsång i urbergets ton.' },
    { id: 'klyftvavare', typ: 'fauna', namn: 'Klyftvävare', rike: 'Malgurd', nyckelord: /klyftvävar/i,
      beskrivning: 'Mörkerälskande klipp- och schaktvarelse som dras till fackelrök och rå metall i Trimfjälls övergivna gångar.',
      nytta: 'Skyr skarpt blått lysmossesken och klara gnistor från eldstål.' },
    { id: 'jarnvaktare', typ: 'fauna', namn: 'Glödparasit & Järnväktare', rike: 'Skarntal · Malgurd', nyckelord: /glödparasit|järnväktar/i,
      beskrivning: 'Värmeätande djuplevande organism som Skarntals smeder lockar in i ihåliga järnrustningar. Där kyler den heta gruvschakt och lyfter klippblock.',
      nytta: 'Utan sina värmematningar blir en Järnväktare trög — men väckt i strid är den nästan okrossbar.' },
    { id: 'blindvavare', typ: 'fauna', namn: 'Blindvävare', rike: 'Cavrallon', nyckelord: /blindvävar/i,
      beskrivning: 'Oxstor, blek grottspindel tämjd av Cavrallons bankgille för att spinna svajande hängbroar över schakt där stenen rör sig.',
      nytta: 'Tunna trådar av dess klibbiga silke vävs in i skuldebrev och färgar förfalskat bläck blodrött.' },
    { id: 'tidvattenvarg', typ: 'fauna', namn: 'Tidvattenvarg', rike: 'Taravoss', nyckelord: /tidvattenvarg/i,
      beskrivning: 'Amfibiskt, sälliknande rovdjur som jagar i tysta flockar genom Taravoss fjordlabyrinter när strömmen vänder.',
      nytta: 'Dess torkade stämband hummar vid minsta lufttrycksfall och varnar sjömän långt före en storm.' },
    { id: 'stromrocka', typ: 'fauna', namn: 'Strömrocka', rike: 'Sundvar', nyckelord: /strömrock/i,
      beskrivning: 'Platt, segelstor och dödligt giftig havsrocka som Sundvars garnison kedjar fast i bottnen under tullkedjorna mot dykande smugglare.',
      nytta: 'Dess självlysande giftslem används både till tullstämplar och som fruktat vapengift.' },
    { id: 'rotkrypare', typ: 'fauna', namn: 'Rotkrypare', rike: 'Veyrdhal & Myrkveden', nyckelord: /rotkrypar/i,
      beskrivning: 'Metertjock, kolsvart jättetusenfoting som krälar i Myrkvedens fuktiga undervegetation där solen aldrig når marken.',
      nytta: 'Skogsjägare mjölkar dess giftkörtlar för att blanda ett kolsvart lack som hindrar trä från att ruttna.' },
    { id: 'tradslukare', typ: 'fauna', namn: 'Trädslukare', rike: 'Veyrdhal', nyckelord: /trädslukar/i,
      beskrivning: 'Massiv, pansarvingad savdrickare vars bett får Veyrdhals tusenåriga urekar att långsamt vrida sina grenar och ändra hela kronbyars balans.',
      nytta: 'Kronvävarna måste ständigt flytta korg-husens repfästen efter deras vandring genom lövverket.' },
    { id: 'glodvask', typ: 'fauna', namn: 'Glodvask', rike: 'Askravel', nyckelord: /glodvask/i,
      beskrivning: 'Kolossal, trög best täckt av svalnande lavasten som dricker magma ur Brakkos klyftor och filtrerar bort slagget i sin buk.',
      nytta: 'När den sover svettas den ut Urkol genom ryggskölden — smidesbränsle tre gånger hetare än vanligt kol.' },
    { id: 'glodbock', typ: 'fauna', namn: 'Glödbock', rike: 'Askravel', nyckelord: /glödbock/i,
      beskrivning: 'Mäktig basaltbock med horn av rutilrött himmelsjärn och man av sprakande aska som vaktar ugnshusens heliga bergspass.',
      nytta: 'Lämnar smälta obsidianspår i stenen; respekterar endast den som visar vördnad inför elden.' },
    { id: 'ekofjaril', typ: 'fauna', namn: 'Eko-fjäril', rike: 'Bragenor', nyckelord: /eko-fjäril|ekofjäril/i,
      beskrivning: 'Sällsam nattfjäril från Bragenors dalar vars tunna vingmembran fångar ljudvågor i luften och lagrar dem i tystnad.',
      nytta: 'Infångad i en varm glaslykta slår den med vingarna och spelar upp de sista orden eller sångerna den hörde.' },
    { id: 'frimbete', typ: 'fauna', namn: 'Frimbete', rike: 'Isvaldrim', nyckelord: /frimbet/i,
      beskrivning: 'Enormt, sexbetat polarvidunder i Nordanhavets drivisbälten, jagat av Nev-ättens harpunerare i polarnattens kyla.',
      nytta: 'Dess späck brinner med en kall, blå, helt rökfri låga som lyser upp Frim-halls isvalv utan att smälta isen.' },
    { id: 'rimulv', typ: 'fauna', namn: 'Rimulv', rike: 'Isvaldrim', nyckelord: /rimulv/i,
      beskrivning: 'Glasklar polarvarg med päls av stelnade istappar och lilavita ögon vars ylande får stillastående vatten att frysa till is.',
      nytta: 'Fällen skyddar bäraren mot den djupaste polarkylan.' },
    { id: 'fjallpanter', typ: 'fauna', namn: 'Klangstyrd fjällpanter', rike: 'Eryndral', nyckelord: /fjällpanter|snöpanter/i,
      beskrivning: 'Ståtlig, helt döv sexbent snöpanter tämjd av Eryndrals Klockorden. Den orienterar sig enbart via markvibrationer från Klangkristaller.',
      nytta: 'Ett rent anslag mot en klangkristall kan både kalla på den miltals bort och stilla dess anfall.' },
    { id: 'arkivmal', typ: 'fauna', namn: 'Arkivmal', rike: 'Altrum', nyckelord: /arkivmal/i,
      beskrivning: 'Svärmande, metallglänsande parasit i Altrums Djuparkiv som på minuter kan förtära pergament, bläck och tunn mässing.',
      nytta: 'Avskyr giftigt bly och stjärnmalm; därför kläs Altrums äldsta lagvalv i blyplattor.' },

    // FLORA (12)
    { id: 'obsidianlilja', typ: 'flora', namn: 'Obsidianlilja', rike: 'Umbryt', nyckelord: /obsidianlilj/i,
      beskrivning: 'Gåtfull klippblomma med kolsvarta kronblad som endast slår ut när natthimlen är klar och kastar tillbaka stjärnljuset likt slipat glas.',
      nytta: 'Stjärnskådarna läser väderomslag och himlens stillhet i hennes kronblad.' },
    { id: 'skugglavendel', typ: 'flora', namn: 'Skugglavendel', rike: 'Umbryt & Nedrynn', nyckelord: /skugglavendel/i,
      beskrivning: 'Djuplila, starkt doftande kustört som växer i kalkstenssprickorna kring Umbryt och Dimmossen.',
      nytta: 'Tuggad eller bryggd ger den lugn, läker +4 KP och skärper nästa prov (+1).' },
    { id: 'malmlav', typ: 'flora', namn: 'Malmlav', rike: 'Skarntal', nyckelord: /malmlav/i,
      beskrivning: 'Rödgul, skör bergslav som enbart fäster på granit där järn- och himmelsmalmådror löper nära ytan.',
      nytta: 'Vägleder djupgångare genom rasbranter mot dolda malmgångar.' },
    { id: 'skarnros', typ: 'flora', namn: 'Skarnros', rike: 'Skarntal', nyckelord: /skarnros/i,
      beskrivning: 'Hård, mörkröd bergsblomma som slår rot direkt i torr granit utan en handfull jord.',
      nytta: 'Klanerna ser henne som Skarns eget märke på uthållighet i karg sten.' },
    { id: 'lysmossa', typ: 'flora', namn: 'Lysmossa', rike: 'Cavrallon & Veyrdhal', nyckelord: /lysmoss/i,
      beskrivning: 'Mjuk, fuktälskande grott- och barkmossa som lyser med ett jämnt blågrönt sken utan eld eller rök.',
      nytta: 'Lyser upp Cavrennis grotthamn och Veyrdhals hängande korglyktor och håller skuggväsen på avstånd.' },
    { id: 'ambertang', typ: 'flora', namn: 'Ambertång', rike: 'Taravoss & Sundvar', nyckelord: /ambertång/i,
      beskrivning: 'Gyllene, kryddoftande skärgårdstång som spolas upp på skären efter hårda tidvattenvändningar.',
      nytta: 'Bryggs till stärkande Ambertångste som driver ut havskyla och återställer +4 KP.' },
    { id: 'veraukada', typ: 'flora', namn: 'Verau-kåda', rike: 'Veyrdhal & Verau', nyckelord: /verau-kåda/i,
      beskrivning: 'Bärnstensfärgad, bittert doftande kåda tappad ur urskogens äldsta stammar under nymåne.',
      nytta: 'Kontinentens främsta sårsalva; sluter snabbt djupa hugg (+5 KP).' },
    { id: 'rotkrasse', typ: 'flora', namn: 'Rotkrasse', rike: 'Veyrdhal & Myrkveden', nyckelord: /rotkrass/i,
      beskrivning: 'Seg, pepprig knölrot som slingrar sig längs väggarna i Myrkvedens underjordiska rottunnlar.',
      nytta: 'Håller skogsfolket mätta under långa vandringar långt från dagsljuset.' },
    { id: 'skuggsvamp', typ: 'flora', namn: 'Skuggsvamp', rike: 'Myrkveden & Dalviren', nyckelord: /skuggsvamp/i,
      beskrivning: 'Stor urskogssvamp med sammetslila hatt vars täta spormoln gör oskyddade vandrare tunga i ögonlocken.',
      nytta: 'Kokad är den näringsrik, men krossad i medvind söver dess sporer förföljande vakter.' },
    { id: 'eldslilja', typ: 'flora', namn: 'Eldslilja', rike: 'Askravel', nyckelord: /eldslilj/i,
      beskrivning: 'Glödande orange blomma som bara slår ut när vulkanvinden från Brakko sveper het över basaltklyftorna.',
      nytta: 'Pressas till Eldsliljasalva som värmer genomfrusna lemmar (+4 KP och +1 på nästa slag).' },
    { id: 'basaltkrasse', typ: 'flora', namn: 'Basaltkrasse', rike: 'Askravel & Altarg', nyckelord: /basaltkrass/i,
      beskrivning: 'Rödbladig, metallsmakande klyftväxt som suger upp järn och svavel ur svalnad lavasten.',
      nytta: 'Tuggas av klyftspejare för att motverka rökhosta och utmattning i svaveldiset.' },
    { id: 'valvmossa', typ: 'flora', namn: 'Valvmossa', rike: 'Altrum', nyckelord: /valvmoss/i,
      beskrivning: 'Silvrigt glimmande mossa över Altrums gamla stenblock som doftar av regn och torra pergamentrullar.',
      nytta: 'Dämpar ljudet av steg och skänker en sällsam ro när skälvningarna närmar sig.' },
    { id: 'minnesort', typ: 'flora', namn: 'Minnesört', rike: 'Altrum', nyckelord: /minnesört/i,
      beskrivning: 'Finbladig, djupblå ört kring Altrums källsprång vars blad darrar tyst inför varje skälvning.',
      nytta: 'Tuggad ger den +2 på nästa slag och ett värn mot skälvningarnas glömska.' },
    { id: 'stjarnsvamp', typ: 'flora', namn: 'Stjärnsvamp', rike: 'Altrum & Eryndral', nyckelord: /stjärnsvamp/i,
      beskrivning: 'Sällsynt, mandeldoftande underjordisk svamp som skimrar svagt i guld i närheten av Valvet Altrim.',
      nytta: 'Återställer kraft och skärpa (+5 KP och +1 på nästa slag).' }
  ];

  function skannaOchUpptackNatur(para) {
    if (!karaktar || !para) return [];
    if (!Array.isArray(karaktar.upptackt_natur)) karaktar.upptackt_natur = [];
    const samladText = `${para.titel || ''} ${para.text || ''} ${para.bildtext || ''} ${JSON.stringify(para.val || '')}`;
    const explicita = Array.isArray(para.bestiarium) ? para.bestiarium : [];
    const nya = [];
    NATUR_KATALOG.forEach(post => {
      if (karaktar.upptackt_natur.includes(post.id)) return;
      if (explicita.includes(post.id) || (post.nyckelord && post.nyckelord.test(samladText))) {
        karaktar.upptackt_natur.push(post.id);
        nya.push(post);
      }
    });
    if (nya.length > 0) sparaKaraktar();
    return nya;
  }

  function hamtaUpptacktNatur() {
    if (!karaktar || !Array.isArray(karaktar.upptackt_natur)) return [];
    return NATUR_KATALOG.filter(p => karaktar.upptackt_natur.includes(p.id));
  }

  function harVapengift() {
    return !!(karaktar && karaktar.modifieringar && karaktar.modifieringar.vapengift_skada > 0);
  }

  function konsumeraVapengiftSkada() {
    if (!karaktar || !karaktar.modifieringar || !karaktar.modifieringar.vapengift_skada) return 0;
    const bonus = karaktar.modifieringar.vapengift_skada;
    delete karaktar.modifieringar.vapengift_skada;
    sparaKaraktar();
    return bonus;
  }

  let karaktar = null;
  let bokData = null;

  async function laddaBokData(tvingaLadda = false) {
    if (bokData && !tvingaLadda) return bokData;
    try {
      const cfg = hamtaAktivBokKonfig();
      const resp = await fetch(cfg.fardigheterUrl);
      bokData = await resp.json();
      return bokData;
    } catch (e) {
      console.error('Kunde inte ladda bokdata:', e);
      return null;
    }
  }

  function klassificeraForemal(namn) {
    const low = (namn || '').toLowerCase();
    const skadaMatch = namn.match(/\+(\d+)\s*skada/i);
    if (skadaMatch) {
      return {
        namn,
        kategori: 'vapen',
        bonus: parseInt(skadaMatch[1], 10),
        info: `Närstridsvapen (+${skadaMatch[1]} extra skada vid träff).`
      };
    }
    const skyddMatch = namn.match(/\+(\d+)\s*skydd/i);
    if (skyddMatch) {
      return {
        namn,
        kategori: 'rustning',
        bonus: parseInt(skyddMatch[1], 10),
        info: `Skydd i strid (minskar inkommande skada med ${skyddMatch[1]}, minst 1).`
      };
    }
    const hit = FOREMAL_KATALOG.find(e => low.includes(e.match));
    if (hit) {
      return { namn, kategori: hit.kategori, info: hit.info, anvand: hit.anvand || null };
    }
    return { namn, kategori: 'ransel', info: 'Utrustning i din ränsel.', anvand: null };
  }

  function migreraKaraktar(k) {
    if (!k) return null;
    if (!k.stats) k.stats = { KS: 6, SK: 8, KP: 20, KP_MAX: 20, vyrk: 0, gudabundenhet: 0 };
    if (k.stats.silver === undefined) k.stats.silver = (k.kall && k.kall.start_silver !== undefined) ? k.kall.start_silver : 3;
    if (k.stats.proviant === undefined) k.stats.proviant = (k.kall && k.kall.start_proviant !== undefined) ? k.kall.start_proviant : 2;
    if (!Array.isArray(k.inventarie)) k.inventarie = [];
    if (!Array.isArray(k.kronikemarken)) k.kronikemarken = [];
    if (!Array.isArray(k.ledtradar)) k.ledtradar = [];
    if (!Array.isArray(k.upptackt_natur)) k.upptackt_natur = [];
    if (!Array.isArray(k.karaktarsdrag)) k.karaktarsdrag = [];
    if (typeof k.utseende !== 'string') k.utseende = '';
    if (typeof k.egna_anteckningar !== 'string') k.egna_anteckningar = '';
    if (!k.modifieringar) k.modifieringar = { skymningsbon_anvand: false };
    // Säkerställ giltigt aktivt vapen
    const vapen = k.inventarie.filter(f => klassificeraForemal(f).kategori === 'vapen');
    if (!k.aktivt_vapen || !vapen.includes(k.aktivt_vapen)) {
      k.aktivt_vapen = vapen.sort((a, b) => klassificeraForemal(b).bonus - klassificeraForemal(a).bonus)[0] || null;
    }
    return k;
  }

  function skapaKaraktar({ namn, utseende = '', kallId, fardighetIds, dragIds = [], minnen, startKronikemarken = [] }) {
    if (!bokData) return null;
    const valtKall = bokData.kall.find(k => k.id === kallId) || bokData.kall[0];
    const valdaFard = bokData.fardigheter.filter(f => fardighetIds.includes(f.id));
    const valdaDrag = (dragIds || []).map(hamtaDragObjekt).filter(Boolean);
    const renaMarken = Array.from(new Set((startKronikemarken || []).filter(Boolean)));

    const dragKs = valdaDrag.reduce((s, d) => s + (d.ksDelta || 0), 0);
    const dragKp = valdaDrag.reduce((s, d) => s + (d.kpDelta || 0), 0);
    const startKs = Math.max(3, valtKall.ks + dragKs);
    const startKp = Math.max(12, valtKall.kp + dragKp);

    karaktar = migreraKaraktar({
      namn: (namn && namn.trim()) ? namn.trim() : (bokData.namnforslag?.[0] || 'Sorin'),
      utseende: (utseende || '').trim(),
      kall: valtKall,
      fardigheter: valdaFard,
      karaktarsdrag: valdaDrag,
      stats: {
        KS: startKs,
        SK: valtKall.sk,
        KP: startKp,
        KP_MAX: startKp,
        vyrk: valtKall.start_vyrk || 0,
        silver: valtKall.start_silver !== undefined ? valtKall.start_silver : 4,
        proviant: valtKall.start_proviant !== undefined ? valtKall.start_proviant : 2,
        gudabundenhet: 0
      },
      minnen: [
        { typ: 'namn',      etikett: 'Namnet',     text: minnen.namn || bokData.minnesankare_forslag.namn[0],           glomt: false },
        { typ: 'hantverk',  etikett: 'Hantverket', text: minnen.hantverk || bokData.minnesankare_forslag.hantverk[0],   glomt: false },
        { typ: 'hemlighet', etikett: 'Hemligheten',text: minnen.hemlighet || bokData.minnesankare_forslag.hemlighet[0], glomt: false }
      ],
      inventarie: [...(valtKall.start_foremal || [])],
      kronikemarken: renaMarken,
      ledtradar: [],
      upptackt_natur: [],
      egna_anteckningar: '',
      modifieringar: {
        skymningsbon_anvand: false
      }
    });

    sparaKaraktar();
    return karaktar;
  }

  function hamtaKaraktar() { return karaktar; }

  function hamtaUtrustningUppdelad() {
    if (!karaktar) return { vapen: [], rustning: [], ransel: [], sarskilt: [] };
    const grp = { vapen: [], rustning: [], ransel: [], sarskilt: [] };
    karaktar.inventarie.forEach(item => {
      const info = klassificeraForemal(item);
      grp[info.kategori].push(info);
    });
    return grp;
  }

  function uppdateraStat(stat, delta) {
    if (!karaktar) return 0;
    karaktar.stats[stat] = (karaktar.stats[stat] || 0) + delta;
    if (stat === 'KP') {
      karaktar.stats.KP = Math.max(0, Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP));
    }
    if (stat === 'silver') {
      karaktar.stats.silver = Math.max(0, Math.min(MAX_SILVER, karaktar.stats.silver));
    }
    if (['vyrk', 'proviant'].includes(stat)) {
      karaktar.stats[stat] = Math.max(0, karaktar.stats[stat]);
    }
    if (stat === 'gudabundenhet') {
      karaktar.stats.gudabundenhet = Math.max(0, Math.min(5, karaktar.stats.gudabundenhet));
    }
    sparaKaraktar();
    return karaktar.stats[stat];
  }

  function atProviant() {
    if (!karaktar) return { ok: false, meddelande: 'Ingen aktiv rollperson.' };
    if (karaktar.stats.proviant <= 0) return { ok: false, meddelande: 'Du har ingen proviant kvar i packningen.' };
    if (karaktar.stats.KP >= karaktar.stats.KP_MAX) return { ok: false, meddelande: 'Din uthållighet är redan full.' };
    const fore = karaktar.stats.KP;
    const laking = hamtaProviantLaking();
    karaktar.stats.proviant -= 1;
    karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + laking);
    const vinst = karaktar.stats.KP - fore;
    sparaKaraktar();
    return { ok: true, vinst, laking, kvar: karaktar.stats.proviant };
  }

  function drickVyrkForSkarpa() {
    if (!karaktar) return { ok: false, meddelande: 'Ingen aktiv rollperson.' };
    if ((karaktar.stats.vyrk || 0) <= 0) return { ok: false, meddelande: 'Du har ingen vyrk kvar.' };
    if (karaktar.stats.KP <= 1) return { ok: false, meddelande: 'Din kropp är för svag för vyrk just nu.' };
    karaktar.stats.vyrk -= 1;
    karaktar.stats.KP = Math.max(1, karaktar.stats.KP - 1);
    karaktar.modifieringar.nasta_slag_bonus = (karaktar.modifieringar.nasta_slag_bonus || 0) + 2;
    sparaKaraktar();
    return { ok: true, meddelande: 'Bitter aska bränner i halsen (−1 KP). Ditt nästa slag eller stridsrunda får +2.' };
  }

  function anvandForemal(namn) {
    if (!karaktar) return { ok: false, meddelande: 'Ingen rollperson.' };
    const info = klassificeraForemal(namn);
    if (info.anvand === 'verau_kada') {
      if (karaktar.stats.KP >= karaktar.stats.KP_MAX) {
        return { ok: false, meddelande: 'Du är inte skadad — spara Verau-kådan tills den behövs.' };
      }
      const fore = karaktar.stats.KP;
      karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + 5);
      taBortForemal(namn);
      return { ok: true, meddelande: `Verau-kådan sluter dina sår (+${karaktar.stats.KP - fore} KP).` };
    }
    if (info.anvand === 'skugglavendel') {
      const fore = karaktar.stats.KP;
      karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + 4);
      karaktar.modifieringar.nasta_slag_bonus = (karaktar.modifieringar.nasta_slag_bonus || 0) + 1;
      taBortForemal(namn);
      const lakt = karaktar.stats.KP - fore;
      return { ok: true, meddelande: `Skugglavendeln lugnar pulsen (${lakt > 0 ? `+${lakt} KP, ` : ''}+1 på ditt nästa slag).` };
    }
    if (info.anvand === 'ambertang') {
      if (karaktar.stats.KP >= karaktar.stats.KP_MAX) {
        return { ok: false, meddelande: 'Du har full uthållighet — spara Ambertångsteet tills kylan biter.' };
      }
      const fore = karaktar.stats.KP;
      karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + 4);
      taBortForemal(namn);
      return { ok: true, meddelande: `Det varma Ambertångsteet återger dig kraft (+${karaktar.stats.KP - fore} KP).` };
    }
    if (info.anvand === 'eldslilja') {
      const fore = karaktar.stats.KP;
      karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + 4);
      karaktar.modifieringar.nasta_slag_bonus = (karaktar.modifieringar.nasta_slag_bonus || 0) + 1;
      taBortForemal(namn);
      const lakt = karaktar.stats.KP - fore;
      return { ok: true, meddelande: `Eldsliljasalvan sprider klar hetta i lederna (${lakt > 0 ? `+${lakt} KP, ` : ''}+1 på nästa slag).` };
    }
    if (info.anvand === 'minnesort') {
      karaktar.modifieringar.nasta_slag_bonus = (karaktar.modifieringar.nasta_slag_bonus || 0) + 2;
      karaktar.modifieringar.minnesskydd = true;
      taBortForemal(namn);
      return { ok: true, meddelande: 'Minnesörten klarnar varje tanke (+2 på ditt nästa slag och skydd mot glömska).' };
    }
    if (info.anvand === 'stjarnsvamp') {
      const fore = karaktar.stats.KP;
      karaktar.stats.KP = Math.min(karaktar.stats.KP_MAX, karaktar.stats.KP + 5);
      karaktar.modifieringar.nasta_slag_bonus = (karaktar.modifieringar.nasta_slag_bonus || 0) + 1;
      taBortForemal(namn);
      const lakt = karaktar.stats.KP - fore;
      return { ok: true, meddelande: `Stjärnsvampens milda mandelsmak gjuter ny styrka i dig (${lakt > 0 ? `+${lakt} KP, ` : ''}+1 på nästa slag).` };
    }
    if (info.anvand === 'vapengift') {
      if (arObevapnad()) {
        return { ok: false, meddelande: 'Du bär inget aktivt vapen att stryka giftet på.' };
      }
      karaktar.modifieringar.vapengift_skada = 2;
      taBortForemal(namn);
      return { ok: true, meddelande: `Du stryker ${namn} längs eggen på ${karaktar.aktivt_vapen} (+2 extra skada i nästa stridsrunda).` };
    }
    return { ok: false, meddelande: info.info };
  }

  function valjAktivtVapen(namn) {
    if (!karaktar) return false;
    if (!karaktar.inventarie.includes(namn)) return false;
    if (klassificeraForemal(namn).kategori !== 'vapen') return false;
    karaktar.aktivt_vapen = namn;
    sparaKaraktar();
    return true;
  }

  function laggTillForemal(foremal) {
    if (!karaktar || !foremal) return;
    const lista = Array.isArray(foremal) ? foremal : [foremal];
    lista.forEach(item => {
      if (karaktar.inventarie.includes(item)) return;
      const nyInfo = klassificeraForemal(item);
      const grp = hamtaUtrustningUppdelad();

      // Vapen: max 2 — om fullt, byt ut svagaste vapnet automatiskt
      if (nyInfo.kategori === 'vapen' && grp.vapen.length >= MAX_VAPEN) {
        const svagast = [...grp.vapen].sort((a, b) => a.bonus - b.bonus)[0];
        if (svagast && nyInfo.bonus >= svagast.bonus) {
          taBortForemal(svagast.namn);
        } else {
          return;
        }
      }
      // Rustning: behåll starkaste skyddet
      if (nyInfo.kategori === 'rustning' && grp.rustning.length >= 1) {
        const nuv = grp.rustning[0];
        if (nyInfo.bonus > nuv.bonus) {
          taBortForemal(nuv.namn);
        } else {
          return;
        }
      }

      karaktar.inventarie.push(item);

      if (nyInfo.kategori === 'vapen') {
        const aktivInfo = karaktar.aktivt_vapen ? klassificeraForemal(karaktar.aktivt_vapen) : null;
        if (!aktivInfo || nyInfo.bonus > (aktivInfo.bonus || 0)) {
          karaktar.aktivt_vapen = item;
        }
      }
    });
    sparaKaraktar();
  }

  function taBortForemal(foremal) {
    if (!karaktar || !foremal) return;
    const lista = Array.isArray(foremal) ? foremal : [foremal];
    lista.forEach(item => {
      const idx = karaktar.inventarie.findIndex(f => f.toLowerCase().includes(item.toLowerCase()));
      if (idx !== -1) {
        const borttagen = karaktar.inventarie[idx];
        karaktar.inventarie.splice(idx, 1);
        if (karaktar.aktivt_vapen === borttagen) {
          const kvarVapen = karaktar.inventarie.filter(f => klassificeraForemal(f).kategori === 'vapen');
          karaktar.aktivt_vapen = kvarVapen[0] || null;
        }
      }
    });
    sparaKaraktar();
  }

  function laggTillKronikemarke(marke) {
    if (!karaktar || !marke) return;
    const lista = Array.isArray(marke) ? marke : [marke];
    lista.forEach(m => {
      if (!karaktar.kronikemarken.includes(m)) {
        karaktar.kronikemarken.push(m);
      }
    });
    sparaKaraktar();
  }

  function beskrivKronikemarke(marke) {
    return KRONIKEMARKE_BESKRIVNINGAR[marke] || marke.replace(/_/g, ' ');
  }

  function laggTillLedtrad(ledtrad) {
    if (!karaktar || !ledtrad) return;
    const lista = Array.isArray(ledtrad) ? ledtrad : [ledtrad];
    lista.forEach(l => {
      if (!l || !l.id) return;
      if (!karaktar.ledtradar.some(x => x.id === l.id)) {
        karaktar.ledtradar.push({
          id: l.id,
          rubrik: l.rubrik || 'Anteckning',
          plats: l.plats || '',
          text: l.text || ''
        });
      }
    });
    sparaKaraktar();
  }

  function sparaEgnaAnteckningar(text) {
    if (!karaktar) return;
    karaktar.egna_anteckningar = text || '';
    sparaKaraktar();
  }

  function strykMinne(typ) {
    if (!karaktar) return false;
    const m = karaktar.minnen.find(x => x.typ === typ && !x.glomt);
    if (!m) return false;
    m.glomt = true;
    sparaKaraktar();
    return true;
  }

  function aktivaMinnen() {
    if (!karaktar) return [];
    return karaktar.minnen.filter(m => !m.glomt);
  }

  function harMinne(typ) {
    if (!karaktar) return false;
    return karaktar.minnen.some(m => m.typ === typ && !m.glomt);
  }

  function harFardighet(id) {
    if (!karaktar) return false;
    return karaktar.fardigheter.some(f => f.id === id);
  }

  function harForemal(namn) {
    if (!karaktar) return false;
    return karaktar.inventarie.some(f => f.toLowerCase().includes(namn.toLowerCase()));
  }

  function harKronikemarke(marke) {
    if (!karaktar) return false;
    return karaktar.kronikemarken.includes(marke);
  }

  function utforGudaAkallan() {
    if (!karaktar) return { gudabundenhet: 0, kpKostnad: 0, steg: GUDABUNDENHET_STEG[0] };
    let kpKostnad = 1;
    if (harFardighet('skymningsbon') && !karaktar.modifieringar.skymningsbon_anvand) {
      kpKostnad = 0;
      karaktar.modifieringar.skymningsbon_anvand = true;
    }
    if (kpKostnad > 0) uppdateraStat('KP', -kpKostnad);
    const nyNiva = uppdateraStat('gudabundenhet', 1);
    return { gudabundenhet: nyNiva, kpKostnad, steg: hamtaGudabundenhetSteg() };
  }

  function applicera(effekter) {
    if (!karaktar || !effekter) return;
    if (effekter.modifiera) {
      const m = effekter.modifiera;
      ['KP', 'KS', 'SK', 'vyrk', 'silver', 'proviant', 'gudabundenhet'].forEach(s => {
        if (m[s] !== undefined) uppdateraStat(s, m[s]);
      });
      Object.keys(m).forEach(key => {
        if (!['KP', 'KS', 'SK', 'vyrk', 'silver', 'proviant', 'gudabundenhet'].includes(key)) {
          karaktar.modifieringar[key] = m[key];
        }
      });
    }
    if (effekter.ge_foremal) laggTillForemal(effekter.ge_foremal);
    if (effekter.ta_bort_foremal) taBortForemal(effekter.ta_bort_foremal);
    if (effekter.kronikemarke) laggTillKronikemarke(effekter.kronikemarke);
    if (effekter.ge_ledtrad) laggTillLedtrad(effekter.ge_ledtrad);
    if (effekter.glomska) {
      const forstaAktiv = aktivaMinnen()[0];
      if (forstaAktiv) strykMinne(forstaAktiv.typ);
    }
    sparaKaraktar();
  }

  function hamtaSlagBonus(typ, fardighetBonusId) {
    if (!karaktar) return 0;
    let bonus = 0;
    if (fardighetBonusId && harFardighet(fardighetBonusId)) {
      bonus += 2;
    }
    // Karaktärsdrag (positiva +1 / negativa −1 på matchande färdighetsprov)
    if (fardighetBonusId && Array.isArray(karaktar.karaktarsdrag)) {
      karaktar.karaktarsdrag.forEach(drag => {
        if (drag.slagDelta && Array.isArray(drag.fardigheter) && drag.fardigheter.includes(fardighetBonusId)) {
          bonus += drag.slagDelta;
        }
      });
    }
    // Gudabundenhetens skärpta sinnen vid färdighetsprov
    const gb = karaktar.stats.gudabundenhet || 0;
    if (typ === 'skicklighet' && gb > 0) {
      const arMystisk = fardighetBonusId && MYSTISKA_FARDIGHETER.has(fardighetBonusId);
      if (gb >= 4 && arMystisk) {
        bonus += 2;
      } else if (gb >= 3 || (gb >= 1 && arMystisk)) {
        bonus += 1;
      }
    }
    if (karaktar.modifieringar && karaktar.modifieringar.nasta_slag_bonus) {
      bonus += karaktar.modifieringar.nasta_slag_bonus;
      delete karaktar.modifieringar.nasta_slag_bonus;
      sparaKaraktar();
    }
    return bonus;
  }

  function hamtaAktivtVapen() {
    if (!karaktar || !karaktar.aktivt_vapen) return null;
    return klassificeraForemal(karaktar.aktivt_vapen);
  }

  function hamtaVapenBonus() {
    const v = hamtaAktivtVapen();
    return v ? (v.bonus || 0) : 0;
  }

  function arObevapnad() {
    return !hamtaAktivtVapen();
  }

  function hamtaSkyddBonus() {
    if (!karaktar) return 0;
    let maxBonus = 0;
    karaktar.inventarie.forEach(item => {
      const m = item.match(/\+(\d+)\s*skydd/i);
      if (m) maxBonus = Math.max(maxBonus, parseInt(m[1], 10));
    });
    return maxBonus;
  }

  function harRustning() {
    return hamtaSkyddBonus() > 0;
  }

  function arVidLiv() { return karaktar && karaktar.stats.KP > 0; }

  function kpProcent() {
    if (!karaktar) return 100;
    return Math.max(0, Math.min(100, (karaktar.stats.KP / karaktar.stats.KP_MAX) * 100));
  }

  function sparaKaraktar() {
    if (karaktar) localStorage.setItem(STORAGE_KEY, JSON.stringify(karaktar));
  }

  function sattKaraktar(k) {
    karaktar = migreraKaraktar(JSON.parse(JSON.stringify(k)));
    sparaKaraktar();
    return karaktar;
  }

  function laddaKaraktar() {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s) {
        karaktar = migreraKaraktar(JSON.parse(s));
        return karaktar;
      }
    } catch (e) {}
    return null;
  }

  function rensaKaraktar() {
    karaktar = null;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STATE_KEY);
  }

  return {
    get STORAGE_KEY() { return STORAGE_KEY; },
    get STATE_KEY() { return STATE_KEY; },
    MAX_SILVER, MAX_VAPEN, MAX_RANSEL,
    sattAktivBok, hamtaAktivBokKonfig, hamtaBok1SparadData, hamtaSparadBokData,
    GUDABUNDENHET_STEG, hamtaGudabundenhetSteg, hamtaProviantLaking, hamtaGudabundenhetStridBonus,
    POSITIVA_DRAG, NEGATIVA_DRAG, UTSEENDE_FORSLAG, hamtaDragObjekt,
    NATUR_KATALOG, skannaOchUpptackNatur, hamtaUpptacktNatur, harVapengift, konsumeraVapengiftSkada,
    laddaBokData, skapaKaraktar, hamtaKaraktar,
    klassificeraForemal, hamtaUtrustningUppdelad,
    uppdateraStat, atProviant, drickVyrkForSkarpa, anvandForemal, valjAktivtVapen,
    laggTillForemal, taBortForemal,
    laggTillKronikemarke, beskrivKronikemarke,
    laggTillLedtrad, sparaEgnaAnteckningar,
    strykMinne, aktivaMinnen, harMinne,
    harFardighet, harForemal, harKronikemarke,
    utforGudaAkallan, applicera, hamtaSlagBonus,
    hamtaAktivtVapen, hamtaVapenBonus, arObevapnad, hamtaSkyddBonus, harRustning,
    arVidLiv, kpProcent,
    sparaKaraktar, sattKaraktar, laddaKaraktar, rensaKaraktar
  };

})();
