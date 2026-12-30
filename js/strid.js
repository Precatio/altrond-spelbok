/**
 * strid.js
 * Tärningsprov, klassisk 6×6 Slumptabell (låsbar!) och berättande taktisk närstrid för ALTROND Spelbok (Bok I–VI)
 */

const StridSystem = (() => {

  // Klassisk 6×6 Slumptabell (exakt 6 av varje siffra 1–6, blandad i fast tryckordning)
  const SLUMPTABELL_36 = [
    4, 1, 6, 2, 5, 3,
    2, 5, 3, 6, 1, 4,
    6, 3, 1, 4, 2, 5,
    1, 4, 5, 3, 6, 2,
    5, 2, 4, 1, 3, 6,
    3, 6, 2, 5, 4, 1
  ];

  const STRID_TAKTIKER = [
    {
      id: 'fast',
      namn: '⚔ Fast anfall',
      info: 'Balanserad strid med full Kampstyrka och vapen.',
      ksMod: 0, skadaMod: 0, skyddMod: 0
    },
    {
      id: 'gard',
      namn: '🛡 Försiktig gard',
      info: '+2 skydd denna runda, men något lättare mothugg (−1 skada).',
      ksMod: 0, skadaMod: -1, skyddMod: 2
    },
    {
      id: 'utfall',
      namn: '🔥 Hårt utfall',
      info: '+2 KS och +2 skada, men du blottar dig (+2 skada vid träff emot dig).',
      ksMod: 2, skadaMod: 2, skyddMod: -2
    },
    {
      id: 'las',
      namn: '👁 Läs rörelsen',
      info: '+1 skydd nu och studera mönstret (+3 KS på nästa stridsrunda!).',
      ksMod: -1, skadaMod: 0, skyddMod: 1, geNastaBonus: 3
    }
  ];

  const PROSA_TRAFF = {
    fast: [
      'Du kliver säkert in innanför motståndarens räckvidd och sätter ett rent, tungt slag längs flanken.',
      'Med stadigt fotfäste fångar du upp anloppet och svarar blixtsnabbt med ett skarpt hugg.',
      'Du håller din linje utan att vika en tum och driver ditt vapen rakt in i en öppen blotta.'
    ],
    gard: [
      'Från din täta gard parerar du tyngden i angreppet och sticker snabbt in ett kontrollerat mothugg.',
      'Du låter motståndaren löpa rakt in i din gard och svarar skarpt innan balansen hinner återhämtas.'
    ],
    utfall: [
      'Du kastar dig framåt i ett vilt, kraftfullt utfall — gnistor och kraft tvingar fienden bakåt under en tung träff!',
      'Med allt du har bakom axlarna bryter du rakt igenom motståndarens försvar i en skoningslös stöt.'
    ],
    las: [
      'Du glider smidigt undan i sidled, ristar en snabb skråma och läser samtidigt nästa blotta helt klart.'
    ]
  };

  const PROSA_SKADA = {
    fast: [
      'Motståndaren är snabbare än väntat och slår in en tung träff innan du hinner dra tillbaka garden.',
      'Stöveln slinter en aning mot underlaget och fienden utnyttjar ögonblicket skoningslöst.'
    ],
    gard: [
      'Slaget drämmer tungt mot din gard — skyddet tar upp merparten men stöten biter ändå igenom.'
    ],
    utfall: [
      'Ditt vågade utfall skär en handsbredd förbi målet, och motståndaren slår hårt tillbaka i din öppna sida!'
    ],
    las: [
      'Medan du avvaktar pressar fienden på och får in en snuddande träff — men nu vet du exakt hur nästa anfall kommer.'
    ]
  };

  let lastSlumpT6 = null;

  function slump(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function lasaSlumpT6(val) {
    const n = parseInt(val, 10);
    lastSlumpT6 = (n >= 1 && n <= 6) ? n : null;
  }

  function hamtaLastSlumpT6() {
    return lastSlumpT6;
  }

  function kastT6() {
    if (lastSlumpT6 !== null) {
      const v = lastSlumpT6;
      lastSlumpT6 = null;
      return v;
    }
    return Math.floor(Math.random() * 6) + 1;
  }

  function hamtaSlumptabell(blanda = true) {
    const arr = [...SLUMPTABELL_36];
    if (blanda) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    return arr;
  }

  function slagMot(typ, svarighet, statVarde, bonus = 0) {
    const varSlumptabell = lastSlumpT6 !== null;
    const tarning = kastT6();
    const total = tarning + statVarde + bonus;
    const lyckad = total >= svarighet;
    return {
      tarning,
      varSlumptabell,
      statVarde,
      bonus,
      total,
      svarighet,
      lyckad,
      margin: total - svarighet
    };
  }

  function stridRunda(spelarKS, motstandare, vapenBonus = 0, skyddBonus = 0, taktikId = 'fast') {
    const tk = STRID_TAKTIKER.find(x => x.id === taktikId) || STRID_TAKTIKER[0];
    const spelarTarning = kastT6();
    const fiendeTarning = Math.floor(Math.random() * 6) + 1;

    const effKS = spelarKS + (tk.ksMod || 0);
    const spelarTotal = spelarTarning + effKS;
    const fiendeTotal = fiendeTarning + motstandare.kampstyrka;
    const skillnad = spelarTotal - fiendeTotal;

    const basSkydd = typeof skyddBonus === 'boolean' ? (skyddBonus ? 1 : 0) : (skyddBonus || 0);
    const totalSkydd = basSkydd + (tk.skyddMod || 0);

    let spelarSkada = 0;
    let fiendeSkada = 0;

    if (skillnad > 0) {
      fiendeSkada = Math.max(1, Math.floor(skillnad / 2) + 1 + vapenBonus + (tk.skadaMod || 0));
    } else if (skillnad < 0) {
      spelarSkada = Math.max(1, motstandare.skada + Math.floor(Math.abs(skillnad) / 3) - totalSkydd);
    } else {
      spelarSkada = Math.max(0, 1 - Math.max(0, tk.skyddMod || 0));
      fiendeSkada = Math.max(1, 1 + vapenBonus + (tk.skadaMod || 0));
    }

    const rader = [
      { typ: 'normal', text: `${tk.namn}: Du ${spelarTarning} + KS ${effKS} = ${spelarTotal} mot ${fiendeTarning} + KS ${motstandare.kampstyrka} = ${fiendeTotal}` }
    ];

    if (skillnad > 0) {
      rader.push({ typ: 'fiende-skada', text: `${slump(PROSA_TRAFF[tk.id] || PROSA_TRAFF.fast)} (Motståndaren −${fiendeSkada} KP)` });
    } else if (skillnad < 0) {
      rader.push({ typ: 'spelare-skada', text: `${slump(PROSA_SKADA[tk.id] || PROSA_SKADA.fast)} (Du −${spelarSkada} KP)` });
    } else {
      rader.push({ typ: 'normal', text: `Ni brakar samman i en tät, jämn drabbning — båda byter hugg innan ni studsar isär (Fienden −${fiendeSkada} KP${spelarSkada ? `, Du −${spelarSkada} KP` : ''}).` });
    }

    return {
      taktik: tk,
      geNastaBonus: tk.geNastaBonus || 0,
      spelarTarning,
      fiendeTarning,
      spelarTotal,
      fiendeTotal,
      spelarSkada,
      fiendeSkada,
      log: rader
    };
  }

  return {
    SLUMPTABELL_36,
    STRID_TAKTIKER,
    lasaSlumpT6,
    hamtaLastSlumpT6,
    kastT6,
    hamtaSlumptabell,
    slagMot,
    stridRunda
  };

})();
