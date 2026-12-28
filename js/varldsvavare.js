/**
 * varldsvavare.js
 * Prosedurell Världs- & Scenvävare (Lager 1) för ALTROND · Fria stigar.
 * Skapar levande världshändelser, bestående upptäckbara landmärken,
 * kombinatoriska skönlitterära möten och oändliga anslagstavleuppdrag.
 */

const Varldsvavare = (() => {
  function slump(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function slumpInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  const PLATS_BIOM = {
    umbryt: 'kust',
    taravoss: 'kust',
    sundvar: 'kust',
    nedrynn: 'flod',
    bragenor: 'flod',
    veyrdhal: 'skog',
    dalviren: 'skog',
    skarntal: 'gruva',
    cavrallon: 'gruva',
    askravel: 'vulkan',
    altarg: 'hogland',
    eryndral: 'hogland',
    isvaldrim: 'is',
    altrum: 'ruin'
  };

  function hamtaBiom(platsId) {
    return PLATS_BIOM[platsId] || 'flod';
  }

  // ============================================================
  // 1. LEVANDE VÄRLDSHÄNDELSER (VÄRLDSPULSEN — RULLAR VAR 5:E DAG)
  // ============================================================
  const VARLDSHANDELSER = [
    {
      id: 'vh_torsksim',
      rubrik: 'Rika fiskstim utanför västkusten',
      text: 'Enorma stim av fjordtorsk och silvergädda har drivit in mot Taravoss, Sundvar och Umbryt. Fisket nappar lättare i kuststäderna, men fiskpriset på kajerna faller.',
      platser: ['umbryt', 'taravoss', 'sundvar'],
      fiskeBonus: 2,
      prisMod: { fisk: 0.78 }
    },
    {
      id: 'vh_svavel',
      rubrik: 'Glödande svavelvind över Askravel',
      text: 'Vulkanen Brakko andas hett; smederna kring Glodvar arbetar dygnet runt och priset på malm och urkol skjuter i höjden i de södra och västra hamnarna.',
      platser: ['umbryt', 'taravoss', 'bragenor', 'nedrynn'],
      skordBonus: 0,
      prisMod: { malm: 1.38 }
    },
    {
      id: 'vh_skaldefest',
      rubrik: 'Stora höstkvädet i Bragi-häll',
      text: 'Barder och köpmän strömmar samman i Bragenor. Lyxvaror, eko-fjärilar, troféer och sällsynta örter betalar ovanligt väl på torget i Bragi-häll.',
      platser: ['bragenor'],
      prisMod: { lyx: 1.4, orter: 1.3 }
    },
    {
      id: 'vh_ortblomning',
      rubrik: 'Sen örtblomning i urskogen',
      text: 'En mild dimma vilar över Veyrdhal och Dalviren. Örter, kåda och skuggsvamp frodas rikt i mossan (+2 på skörd i skogsrikena).',
      platser: ['veyrdhal', 'dalviren'],
      skordBonus: 2,
      prisMod: { orter: 0.85 }
    },
    {
      id: 'vh_malmfeber',
      rubrik: 'Ny malmåder bruten i Malgurd',
      text: 'Skarntals smeder söker färsk mat och skinn åt nya skiftlag i gruvorna. Fisk, kött och skinn säljer ovanligt dyrt i Skarntal och Cavrallon.',
      platser: ['skarntal', 'cavrallon'],
      prisMod: { fisk: 1.35, kott: 1.35, skinn: 1.3 }
    },
    {
      id: 'vh_rimulvar',
      rubrik: 'Rimulvar driver söderut från packisen',
      text: 'Skarp polarkyla driver rovdjur mot Eryndral och Isvaldrim. Jakten ger rika byten och skinnpriset stiger kraftigt längs norra vägarna.',
      platser: ['isvaldrim', 'eryndral', 'altarg'],
      jaktBonus: 2,
      prisMod: { skinn: 1.35 }
    },
    {
      id: 'vh_lagvatten',
      rubrik: 'Ovanligt lågvatten i Sundvars skär',
      text: 'Ebbvattnet drar sig långt tillbaka vid Fyrbåksön och Vatflodens mynning — ambertång och urgamla vrakskatter ligger blottade för snabba händer.',
      platser: ['sundvar', 'umbryt', 'nedrynn'],
      skordBonus: 2,
      fiskeBonus: 1,
      prisMod: { lyx: 1.15 }
    },
    {
      id: 'vh_pilgrim',
      rubrik: 'Fredliga pilgrimståg mot Valvet Altrim',
      text: 'Resande från alla tolv riken vandrar mot Altrum och Altarg. Vägarna är livliga och behovet av proviant, örter och färdvaror höjer priserna i norr och mitten.',
      platser: ['altrum', 'altarg', 'eryndral', 'bragenor'],
      prisMod: { kott: 1.25, orter: 1.25 }
    }
  ];

  function slumpaVarldshandelse(nuvId = null) {
    const valbara = VARLDSHANDELSER.filter(v => v.id !== nuvId);
    return slump(valbara);
  }

  function hamtaVarldshandelse(id) {
    return VARLDSHANDELSER.find(v => v.id === id) || VARLDSHANDELSER[0];
  }

  // ============================================================
  // 2. UPPTÄCKBARA, BESTÅENDE LANDMÄRKEN PÅ KARTAN
  // ============================================================
  const LANDMARK_MALLAR = {
    kust: [
      { adj: ['Sjunken', 'Dimhöljd', 'Saltstänkt', 'Gammal', 'Kluven'], substantiv: ['fyrtornsruin', 'smugglarvik', 'snäckgrotta', 'kättingkammare', 'vrakbank'], typ: 'fynd',
        beskrivning: 'En gömd klippvik bortom de vanliga sjökorten, där ebbvattnet lämnar glittrande spår av tång, drivved och gamla skeppsplankor.' },
      { adj: ['Stillna', 'Dolda', 'Yttersta', 'Gröna'], substantiv: ['revpölen', 'fiskeskäret', 'tångudden', 'lotsbryggan'], typ: 'fiske',
        beskrivning: 'Ett skyddat klippbad där djupvattensfisk och ambertång samlas ostört av hamntrafiken.' }
    ],
    flod: [
      { adj: ['Övergiven', 'Mossklädd', 'Tjärad', 'Gammal', 'Dold'], substantiv: ['vattenkvarn', 'slusskammare', 'pråmbrygga', 'korgbro', 'källbäck'], typ: 'fiske',
        beskrivning: 'En gammal flodkrök där kvarnhjul och stenvalv ännu drar till sig tjocka fiskstim och bortglömda pråmkistor.' },
      { adj: ['Tyst', 'Vindskyddad', 'Blommande'], substantiv: ['skaldglänta', 'kalkstensskreva', 'vägskälsruin'], typ: 'skord',
        beskrivning: 'En stilla sänka bortom landsvägen där sällsynta örter och gamla resenärsmärken döljer sig bland stenarna.' }
    ],
    skog: [
      { adj: ['Uråldrig', 'Rotvuxen', 'Mörk', 'Lysande', 'Glömd'], substantiv: ['rotkammare', 'korgstuga', 'mosskälla', 'svampglänta', 'ekport'], typ: 'skord',
        beskrivning: 'En djup skogssänka under tusenåriga grenar, upplyst av vild lysmossa och rik på kåda, rotkrasse och skuggsvamp.' },
      { adj: ['Fallen', 'Bortglömd', 'Skuggig'], substantiv: ['jägarhydda', 'stenbro', 'gränsvakt'], typ: 'jakt',
        beskrivning: 'En mossklädd utpost där viltets äldsta stigar korsar varandra i tystnaden.' }
    ],
    gruva: [
      { adj: ['Rasmurad', 'Djup', 'Sval', 'Tyst', 'Glömd'], substantiv: ['malmkammare', 'silkesbro', 'smedsgrotta', 'kristallskreva', 'isvalv'], typ: 'fynd',
        beskrivning: 'Ett sidogalleri uthugget för århundraden sedan, där malmlav lyser längs väggarna och ekot av hammarslag dröjer kvar.' }
    ],
    vulkan: [
      { adj: ['Rykande', 'Svart', 'Glödande', 'Sprucken'], substantiv: ['lavaklyfta', 'obsidiangrotta', 'asksmide', 'svavelkälla', 'basaltbro'], typ: 'skord',
        beskrivning: 'En het sänka vid bergets fot där eldsliljor slår ut i värmen och sovande glodvaskar ibland lämnar efter sig klumpar av urkol.' }
    ],
    hogland: [
      { adj: ['Vindpinad', 'Rest', 'Sjungande', 'Dimhöljd'], substantiv: ['runcirkel', 'klockruin', 'klangklyfta', 'bergskälla', 'stenstuga'], typ: 'fynd',
        beskrivning: 'En höglänt plats där uråldriga stenar bär vindens och fjällens eko — rik på bergsörter, kristaller och gömda reseskattar.' }
    ],
    is: [
      { adj: ['Blåskimrande', 'Frusen', 'Övergiven', 'Tyst'], substantiv: ['isvak', 'fångstkåta', 'glaciärgrotta', 'stjärnsten', 'källspricka'], typ: 'fiske',
        beskrivning: 'En spricka i inlandsisen där varmt källvatten håller vaken öppen året om och lockar både isröding och farliga rovdjur.' }
    ],
    ruin: [
      { adj: ['Namnlös', 'Grå', 'Tyst', 'Sjunken', 'Glömd'], substantiv: ['arkivkammare', 'pelargård', 'tröskelsten', 'timravar-ruin', 'källsal'], typ: 'fynd',
        beskrivning: 'En förvittrad lämning från tiden före Valvkrigen, klädd i silvrig valvmossa och fylld av sköra minnen.' }
    ]
  };

  function genereraLandmarke(plats, befintliga) {
    const biom = hamtaBiom(plats.id);
    const mallar = LANDMARK_MALLAR[biom] || LANDMARK_MALLAR.flod;
    const mall = slump(mallar);
    const namn = `${slump(mall.adj)} ${slump(mall.substantiv)}`;
    if ((befintliga || []).some(l => l.platsId === plats.id && l.namn === namn)) return null;

    // Liten offset på kartan runt moderplatsen
    const dx = (Math.random() * 6 - 3);
    const dy = (Math.random() * 6 - 3);
    return {
      id: `lm_${plats.id}_${Date.now().toString(36)}_${slumpInt(10, 99)}`,
      platsId: plats.id,
      namn,
      typ: mall.typ,
      beskrivning: mall.beskrivning,
      x: Math.max(5, Math.min(95, Number((plats.x + dx).toFixed(1)))),
      y: Math.max(5, Math.min(95, Number((plats.y + dy).toFixed(1)))),
      besok: 0
    };
  }

  // ============================================================
  // 3. KOMBINATORISK SCEN- & MÖTESVÄVARE (TUSENTALS MÖTEN!)
  // ============================================================
  const RESANDE_NAMN = ['Borka', 'Sira', 'Kalarin', 'Veyra', 'Orven', 'Gormen', 'Maren', 'Rorik', 'Lina', 'Tromir', 'Frima', 'Klara', 'Darian', 'Hilda', 'Halvor', 'Elda', 'Brakor', 'Nira'];
  const RESANDE_ROLLER = {
    kust: ['saltstänkt fjordlots', 'tångskördare från skären', 'båtbyggare på vandring', 'fyrväktarlärling'],
    flod: ['nedrynnisk pråmkarl', 'kringresande lutspelare', 'mjölnardotter från Slussvar', 'örtköpman på väg österut'],
    skog: ['kronvävare med repknippe', 'rotlyssnare i grön vadmal', 'bärnstensjägare', 'skogsstigsvandrare'],
    gruva: ['skarntalsk malmletare', 'glasblåsare från Cavrennis', 'lysmosse-odlare', 'djupgångare med gruvlampa'],
    vulkan: ['smältbärare från Glodvar', 'kolsmed på jakt efter urkol', 'klyftspejare i lädermask', 'basaltgjutare'],
    hogland: ['tystlåten stenläsare', 'novis ur Klockorden', 'höglandsherde', 'kristallslipare'],
    is: ['kustjägare ur Nev-ätten', 'stjärnskådare från Frim-hall', 'eremit från inlandsisen', 'slädförare i sälskinn'],
    ruin: ['tyst arkivskrivare', 'pilgrim på väg mot Valvet', 'gammal kartritare', 'stenhuggare från Altarg']
  };

  const VADER_INLEDNING = {
    klart: 'Luften står klar och hög över landskapet',
    dimma: 'En mjölkvit, fuktig dimma driver lågt längs marken',
    regn: 'Ett jämnt, svalt regn trummar mot stenar och axlar',
    storm: 'Vinden sliter hårt i manteln och bär med sig skarpa vindbyar',
    snoyra: 'Tät snöyra yr tvärs över stigen och dämpar varje ljud',
    askregn: 'Lätt, ljummen vulkanaska singlar ljudlöst ur den rödgrå skyn'
  };

  const BIOM_KULISS = {
    kust: ['vid en saltstänkt klippudde nedanför bränningarna', 'intill en uppdragen eka i lä av en svart båk', 'längs den hala tångstranden'],
    flod: ['vid ett murknande brofäste över det strömmande vattnet', 'under en rad lutande pilträd längs flodbanken', 'vid ett gammalt vägskäl med nött milsten'],
    skog: ['i en tyst glänta mellan hundraåriga ekar', 'under en svajande repbro där dimman klättrar uppför stammarna', 'vid en mossklädd rotkälla djupt under lövvalven'],
    gruva: ['i ett svalt bergsgalleri upplyst av blek lysmossa', 'vid en gammal rälsport där vagnar ännu står på spåret', 'vid ett trångt malmschakt med ekande dropp'],
    vulkan: ['längs kanten av en svalnande basaltklyfta', 'i lä av ett rykande obsidianröse', 'intill en varm svavelbäck som ångar mot himlen'],
    hogland: ['mellan två resta runstenar på den öppna ljungheden', 'vid en brant fjälltrappa hängande ovan molnhavet', 'i lä av en kluven granitvägg'],
    is: ['vid kanten av en sprickande blåisvall', 'intill ett lågt vindskydd av valben och packad snö', 'vid en ångande källspricka mitt i drivisen'],
    ruin: ['mellan två väderbitna pelare klädda i silvrig valvmossa', 'vid en sjunken tröskelsten täckt av bleka runor', 'i utkanten av en övergiven stenring']
  };

  function genereraScen(plats, state, varld, typ = 'utforska') {
    const biom = hamtaBiom(plats.id);
    const vaderTxt = VADER_INLEDNING[state.vader] || VADER_INLEDNING.klart;
    const kuliss = slump(BIOM_KULISS[biom] || BIOM_KULISS.flod);
    const tidOrd = state.passIdx === 3 ? 'i nattmörkret' : (state.passIdx === 0 ? 'i det svala gryningsljuset' : (state.passIdx === 2 ? 'i den långa skymningen' : 'mitt på dagen'));
    const roll = slump(RESANDE_ROLLER[biom] || RESANDE_ROLLER.flod);
    const namn = slump(RESANDE_NAMN);

    // Välj ett regionalt föremål som passar platsen
    const lokalaForemal = [
      ...(plats.skord || []).map(s => s.foremal),
      ...(plats.fiske || []).map(f => f.foremal),
      ...(plats.jakt || []).map(j => j.foremal)
    ].filter(id => varld.foremal[id]);
    const lokaltId = lokalaForemal.length ? slump(lokalaForemal) : 'proviant';
    const lokaltDef = varld.foremal[lokaltId] || varld.foremal.proviant;

    const lokalaFiender = (plats.fiender || []).map(id => varld.varelser[id]).filter(v => v && !v.legendarisk);
    const slumpFiende = lokalaFiender.length ? slump(lokalaFiender) : null;

    // Reagera på spelarens egna meriter!
    const fälldaLeg = Object.values(varld.varelser).filter(v => v.legendarisk && (state.besegrade[v.id] || 0) > 0);
    const meritRad = fälldaLeg.length > 0
      ? ` När främlingen känner igen dig som den vandrare som fällde ${fälldaLeg[0].namn} stiger en tydlig vördnad i blicken.`
      : (state.hus.length > 0 ? ` Främlingen nickar igenkännande mot ditt väderbitna utseende och frågar hur vägarna ser ut längre bort.` : '');

    const arketyp = slumpInt(1, 4);

    // ARKETYP 1: Namngiven vägfarare med handel, utbyte eller vägvisning
    if (arketyp === 1) {
      const mynt = slumpInt(4, 7 + plats.fara * 2);
      const sv = 8 + plats.fara;
      return {
        id: `gen_resande_${Date.now()}`,
        rubrik: `Möte med ${namn}, ${roll}`,
        text: `${vaderTxt} när du ${tidOrd} möter ${namn}, en ${roll}, som slagit en kort rast ${kuliss}.${meritRad} Vid sin sida har ${namn} en välbunden packning som doftar av färsk ${lokaltDef.namn.toLowerCase()} och erbjuder både byteshandel och nyheter från stigen bortom ${plats.namn}.`,
        val: [
          {
            text: `Köp eller byt till dig ${lokaltDef.namn} genom skarp köpslagan`,
            fardighet: 'handel',
            svarighet: sv,
            lyckad_text: `Ni når snabbt samförstånd över en klunk varm dryck. ${namn} räcker dig ${lokaltDef.namn} och bjuder dessutom på några extra mynt i mellanskillnad.`,
            lyckad_effekt: { foremal: lokaltId, silver: slumpInt(2, 5), xp: { handel: 2 } },
            misslyckad_text: `${namn} skrattar gott men viker inte en tum på priset — du får åtminstone en bit bröd och goda råd längs vägen.`,
            misslyckad_effekt: { mattnad: 12, xp: { handel: 1 } }
          },
          {
            text: `Dela elden en stund och utbyt vägkännedom om trakten`,
            resultat_text: `Samtalet med ${namn} skänker både vila och nya fältkunskaper om genvägarna kring ${plats.namn}.`,
            effekt: { kp: 3, mattnad: 15, xp: { vildmark: 2 } }
          },
          {
            text: `Erbjud ditt beskydd längs den närmaste etappen mot betalning`,
            fardighet: 'vildmark',
            svarighet: sv + 1,
            lyckad_text: `Du leder ${namn} säkert förbi en hal och svårpasserad sträcka och får ${mynt} blanka silvermynt i tack.`,
            lyckad_effekt: { silver: mynt, xp: { vildmark: 2 } },
            misslyckad_text: `Ni tvingas ta en lerig omväg i blåsten, men ${namn} tackar ändå för sällskapet med ett par silvermynt.`,
            misslyckad_effekt: { silver: 2, kp: -2, xp: { vildmark: 1 } }
          }
        ]
      };
    }

    // ARKETYP 2: Gömt fynd / bortglömd gömma i biomet
    if (arketyp === 2) {
      const sv = 8 + plats.fara;
      const mynt = slumpInt(5, 10 + plats.fara * 3);
      return {
        id: `gen_fynd_${Date.now()}`,
        rubrik: `En gömma ${kuliss.split(' ').slice(0, 4).join(' ')}`,
        text: `${vaderTxt}. Medan du spanar ${tidOrd} ${kuliss} faller din blick på en halvt övertäckt trälåda och färska spår i marken. Någon har gömt förnödenheter — eller övergett sin packning i hast — långt från närmaste vaktpost i ${plats.namn}.`,
        val: [
          {
            text: `Undersök lådan varsamt efter fällor och spår innan du öppnar den`,
            fardighet: 'hantverk',
            svarighet: sv,
            lyckad_text: `Du ser en spänd benhake i locket, lossar den lugnt och bärgar både ${lokaltDef.namn} och ${mynt} silvermynt!`,
            lyckad_effekt: { foremal: lokaltId, silver: mynt, xp: { hantverk: 2 } },
            misslyckad_text: `Locket knäpper till mot knogarna och du river dig på en rostig spik, men får ändå med dig ${lokaltDef.namn}.`,
            misslyckad_effekt: { foremal: lokaltId, kp: -3, xp: { hantverk: 1 } }
          },
          {
            text: `Spåra avtrycken runt gömman för att se vad som skrämde bort ägaren`,
            fardighet: 'jakt',
            svarighet: sv,
            lyckad_text: `Spåren avslöjar tydliga rörelsemönster och leder dig till ännu en kvarlämnad proviantpåse längre bort.`,
            lyckad_effekt: { foremal: 'proviant', antal: 2, xp: { jakt: 2 } },
            misslyckad_text: slumpFiende ? `Du böjer dig för nära — ur skuggorna kastar sig plötsligt en ${slumpFiende.namn}!` : `Spåren suddas ut i vädret och du återvänder tomhänt.`,
            misslyckad_effekt: slumpFiende ? { strid_varelse: slumpFiende.id } : { kp: -2 }
          },
          {
            text: `Låt gömman ligga orörd och vandra tyst vidare`,
            resultat_text: `Du lämnar platsen som du fann den och sparar dina krafter för färden framöver.`,
            effekt: { kp: 1 }
          }
        ]
      };
    }

    // ARKETYP 3: Väder & naturfenomen — sällsynt chans för skörd eller fiske
    if (arketyp === 3) {
      const arVatten = (plats.fiske || []).length > 0;
      const fard = arVatten ? 'fiske' : 'orter';
      const sv = 8 + plats.fara;
      return {
        id: `gen_natur_${Date.now()}`,
        rubrik: arVatten ? `Ett sällsynt skifte i strömmen` : `En oväntad ådra i vildmarken`,
        text: `${vaderTxt} ${tidOrd} ${kuliss}. Naturen kring ${plats.namn} tycks vakna till för ett flyktigt ögonblick: ${arVatten ? 'vattnet virvlar mörkt kring ett grunt parti där stora fenor glimmar precis under ytan' : `en smal vindkorridor blottar en rik förekomst av ${lokaltDef.namn.toLowerCase()} längs en svåråtkomlig brant`}.`,
        val: [
          {
            text: arVatten ? `Kasta lina rakt i strömvirveln innan stimmet drar vidare` : `Klättra ut på kanten och bärga dubbel skörd av ${lokaltDef.namn}`,
            fardighet: fard,
            svarighet: sv,
            lyckad_text: `Med säkra händer utnyttjar du ögonblicket fullt ut och säkrar hela två fina exemplar av ${lokaltDef.namn}!`,
            lyckad_effekt: { foremal: lokaltId, antal: 2, xp: { [fard]: 2 } },
            misslyckad_text: `Underlaget ger vika ett ögonblick och du slår i knät, men lyckas ändå rädda ett exemplar av ${lokaltDef.namn}.`,
            misslyckad_effekt: { foremal: lokaltId, antal: 1, kp: -2, xp: { [fard]: 1 } }
          },
          {
            text: `Ta det säkra före det osäkra och studera platsen för framtida färder`,
            resultat_text: `Du memorerar tecknen i vatten och väder och känner dig märkbart säkrare på traktens natur.`,
            effekt: { xp: { [fard]: 2, vildmark: 1 } }
          }
        ]
      };
    }

    // ARKETYP 4: Farligt spår / varelsemöte med smyg, jakt eller strid
    const fi = slumpFiende || Object.values(varld.varelser)[0];
    const sv = 9 + plats.fara;
    return {
      id: `gen_best_${Date.now()}`,
      rubrik: `Skuggan av en ${fi.namn}`,
      text: `${vaderTxt} när ett lågt, främmande ljud skär genom tystnaden ${tidOrd} ${kuliss}. Mellan skuggorna skymtar du en ${fi.namn} — ${fi.beskrivning.charAt(0).toLowerCase() + fi.beskrivning.slice(1)} Ännu har den inte fått fullt vittring på dig.`,
      val: [
        {
          text: `Gå rakt i närstrid mot ${fi.namn} för ära och byte`,
          strid_varelse: fi.id
        },
        {
          text: `Smyg runt i lä av vinden och plundra det övergivna bytet den vaktar`,
          fardighet: 'jakt',
          svarighet: sv,
          lyckad_text: `Ljudlöst glider du förbi i motvinden och får med dig både ${lokaltDef.namn} och ${slumpInt(4, 9)} silvermynt utan att dra blankt!`,
          lyckad_effekt: { foremal: lokaltId, silver: slumpInt(4, 9), xp: { jakt: 2 } },
          misslyckad_text: `En sten rullar under din klack — ${fi.namn} vänder sig blixtsnabbt rakt mot dig!`,
          misslyckad_effekt: { strid_varelse: fi.id }
        },
        {
          text: `Dra dig tyst tillbaka innan den får vittring på dig`,
          resultat_text: `Du backar steg för steg ut ur ${fi.namn.toLowerCase()}s jaktmark och fortsätter oskadd.`,
          effekt: { xp: { vildmark: 1 } }
        }
      ]
    };
  }

  // ============================================================
  // 4. OÄNDLIG UPPDRAGSGENERATOR FÖR ANSLAGSTAVLORNA
  // ============================================================
  function genereraDynamiskaUppdrag(plats, varld, vecka) {
    if (!plats || plats.typ !== 'stad') return [];
    const resultat = [];

    // 1. Regionalt samlingsuppdrag (fiske / jakt / skörd)
    const samlaPool = [
      ...(plats.fiske || []).map(x => x.foremal),
      ...(plats.skord || []).map(x => x.foremal),
      ...(plats.jakt || []).map(x => x.foremal)
    ].filter(id => varld.foremal[id]);
    if (samlaPool.length > 0) {
      const idx = (plats.id.length * 7 + vecka * 3) % samlaPool.length;
      const fid = samlaPool[idx];
      const def = varld.foremal[fid];
      const antal = 2 + (vecka % 2);
      const beloning = Math.max(12, Math.round(def.pris * antal * 1.65));
      resultat.push({
        id: `dyn_samla_${plats.id}_v${vecka}`,
        plats: plats.id,
        mal_plats: plats.id,
        typ: 'samla',
        mal_id: fid,
        mal_antal: antal,
        rubrik: `Veckans beställning: ${antal} × ${def.namn}`,
        beskrivning: `En lokal köpman i ${plats.namn} söker omgående ${antal} × ${def.namn} och betalar väl vid snabb leverans till anslagstavlan.`,
        beloning_silver: beloning,
        beloning_rykte: 1,
        dynamiskt: true
      });
    }

    // 2. Leverans- eller jaktuppdrag till en grannstad
    const grannStader = (plats.grannar || []).map(g => varld.platser.find(p => p.id === g.id)).filter(p => p && p.typ === 'stad');
    if (grannStader.length > 0) {
      const mal = grannStader[(vecka + plats.fara) % grannStader.length];
      const beloning = 14 + (plats.fara + mal.fara) * 4;
      resultat.push({
        id: `dyn_lev_${plats.id}_${mal.id}_v${vecka}`,
        plats: plats.id,
        mal_plats: mal.id,
        typ: 'leverera',
        mal_id: 'Förseglat handelsbrev',
        mal_antal: 1,
        rubrik: `Kurirpost till ${mal.namn}`,
        beskrivning: `För ett vaxförseglat köpmansbrev från ${plats.namn} till anslagstavlan i ${mal.namn}. Betalas direkt vid ankomst.`,
        beloning_silver: beloning,
        beloning_rykte: 2,
        dynamiskt: true
      });
    }

    return resultat;
  }

  return {
    hamtaBiom,
    VARLDSHANDELSER,
    slumpaVarldshandelse,
    hamtaVarldshandelse,
    genereraLandmarke,
    genereraScen,
    genereraDynamiskaUppdrag
  };
})();
