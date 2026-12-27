/**
 * strid.js
 * Tärningsprov, klassisk 6×6 Slumptabell och närstrid för ALTROND Spelbok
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

  function kastT6() {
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
    const tarning = kastT6();
    const total = tarning + statVarde + bonus;
    const lyckad = total >= svarighet;
    return {
      tarning,
      statVarde,
      bonus,
      total,
      svarighet,
      lyckad,
      margin: total - svarighet
    };
  }

  function stridRunda(spelarKS, motstandare, vapenBonus = 0, skyddBonus = 0) {
    const spelarTarning = kastT6();
    const fiendeTarning = kastT6();

    const spelarTotal = spelarTarning + spelarKS;
    const fiendeTotal = fiendeTarning + motstandare.kampstyrka;
    const skillnad = spelarTotal - fiendeTotal;

    const skydd = typeof skyddBonus === 'boolean' ? (skyddBonus ? 1 : 0) : (skyddBonus || 0);

    let spelarSkada = 0;
    let fiendeSkada = 0;

    if (skillnad > 0) {
      fiendeSkada = Math.max(1, Math.floor(skillnad / 2) + 1) + vapenBonus;
    } else if (skillnad < 0) {
      spelarSkada = motstandare.skada + Math.floor(Math.abs(skillnad) / 3);
      if (skydd > 0) spelarSkada = Math.max(1, spelarSkada - skydd);
    } else {
      spelarSkada = 1;
      fiendeSkada = 1 + vapenBonus;
    }

    const rader = [
      { typ: 'normal', text: `Ditt slag: ${spelarTarning} + KS ${spelarKS} = ${spelarTotal}` },
      { typ: 'normal', text: `Motståndaren: ${fiendeTarning} + KS ${motstandare.kampstyrka} = ${fiendeTotal}` }
    ];

    if (fiendeSkada > 0) {
      rader.push({ typ: 'fiende-skada', text: `Träff — motståndaren förlorar ${fiendeSkada} KP.` });
    }
    if (spelarSkada > 0) {
      rader.push({ typ: 'spelare-skada', text: `Du träffas — du förlorar ${spelarSkada} KP.` });
    }

    return {
      spelarTarning,
      fiendeTarning,
      spelarTotal,
      fiendeTotal,
      spelarSkada,
      fiendeSkada,
      log: rader
    };
  }

  return { SLUMPTABELL_36, kastT6, hamtaSlumptabell, slagMot, stridRunda };

})();
