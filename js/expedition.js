/**
 * expedition.js
 * Årstidssystem (vinter/vår/sommar/höst), 3-skikts-expeditioner på Altronds 14 äventyrsplatser
 * (sjunkna slott, borgruiner, dimmiga träsk, ruiner, glaciärer, lavafält) samt
 * berättande taktisk stridsprosa för ALTROND · Fria stigar v4.0.
 */

const ExpeditionMotor = (() => {
  function slump(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function slumpInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  // ============================================================
  // 1. LEVANDE ÅRSTIDER (20 DAGAR PER ÅRSTID)
  // ============================================================
  const NORRA_FRYSPLATSER = new Set(['isvaldrim', 'norrhamn', 'dimmon', 'koppargapet', 'skarntal', 'vitglaciaren', 'rimfastet']);

  const ARSTIDER = [
    {
      id: 'host',
      namn: 'Höst',
      underrubrik: 'Dimma över träsken · Rik svamp- och bärnstensskörd',
      effektText: '+1 Örtkunskap i skog och träsk. Mer dimma och höstregn längs kusterna.',
      vaderExtra: ['dimma', 'regn'],
      skordBonus: 1,
      fiskeBonus: 0,
      jaktBonus: 0,
      mattnadMod: 0,
      isVagar: false,
      resedagMeningsDel: [
        'Höstluften biter svagt i kinderna med doft av våta löv, fuktig ljung och rök från avlägsna torvbrasor.',
        'Lågt höstljus lägger långa, gyllene skuggor över landskapet medan flyttfåglar drar i tysta kilar söderut.'
      ]
    },
    {
      id: 'vinter',
      namn: 'Vinter',
      underrubrik: 'Norra fjordar fryser · Isvägar öppnas, dyrt med mat i norr',
      effektText: 'Sjöleder kring Isvaldrim, Norrhamn och Dimmön fryser till gångbara isvägar (ingen färjeavgift!). +1 Jakt på vinterspår, dyrare mat i norr.',
      vaderExtra: ['snoyra', 'storm'],
      skordBonus: -1,
      fiskeBonus: 0,
      jaktBonus: 1,
      mattnadMod: 2,
      isVagar: true,
      resedagMeningsDel: [
        'Vinterkylan gnistrar i rimfrosten över grässtrån och klippor, och varje andetag står som ett vitt moln framför dig.',
        'Längs de frusna sjökanterna knakar kärnisen dovt i vinden, och vinterdagen lutar redan tidigt mot skymning.'
      ]
    },
    {
      id: 'var',
      namn: 'Vår',
      underrubrik: 'Vårflod & rika fiskstim · Nyspirande läkeörter',
      effektText: '+1 Fiske längs kuster och floder, +1 Örtkunskap när nya blad slår ut. Norra sjöleder tinar åter upp.',
      vaderExtra: ['klart', 'regn'],
      skordBonus: 1,
      fiskeBonus: 1,
      jaktBonus: 0,
      mattnadMod: 0,
      isVagar: false,
      resedagMeningsDel: [
        'Smältvattnet porlar i varje bäck och dike längs vägen, och en frisk, grön vårlukt stiger ur den upptinade jorden.',
        'Milda vårvindar driver lätta moln över himlen medan späd grönska och fågelsång åter fyller dalarna.'
      ]
    },
    {
      id: 'sommar',
      namn: 'Sommar',
      underrubrik: 'Öppna högfjällspass · Goda marknadspriser, torra askvindar i öst',
      effektText: 'Lättare att hålla mättnaden under långa marscher och +10 % försäljningspris på marknaderna. Högfjällen ligger öppna.',
      vaderExtra: ['klart', 'klart'],
      skordBonus: 0,
      fiskeBonus: 0,
      jaktBonus: 0,
      mattnadMod: -2,
      saljBonus: 1.1,
      isVagar: false,
      resedagMeningsDel: [
        'Sommarsolen värmer stenarna längs stigen, insekter surrar i det höga gräset och kvällarna dröjer ljusa långt in mot natten.',
        'Varm, klar sommarluft sveper över höjderna och gör till och med de högsta passen framkomliga utan tunga pälsar.'
      ]
    }
  ];

  function hamtaArstid(dag) {
    const idx = Math.floor(((dag || 1) - 1) / 20) % 4;
    return ARSTIDER[idx];
  }

  function arFrusenIsled(franId, tillId, dag) {
    const ars = hamtaArstid(dag);
    if (!ars.isVagar) return false;
    return NORRA_FRYSPLATSER.has(franId) || NORRA_FRYSPLATSER.has(tillId);
  }

  // ============================================================
  // 2. 3-SKIKTS-EXPEDITIONER PÅ ÄVENTYRSPLATSER
  // ============================================================
  const EXP_MALLAR = {
    borg: {
      namn: 'Utforskning av borgens inre',
      skikt: [
        {
          rubrik: 'Skikt I · Yttre borggården & rasade valv',
          text: (p) => `Du kliver över en halvbegravd vindbrygga och in under de vittrade valvbågarna i ${p.namn}. Salt eller fjällvind visslar genom tomma skottgluggar, och på de våta stenplattorna ligger splittrat ektimmer bland tunga rostiga ringar och gamla sigillskärvor.\n\nLängre in leder en smal spiraltrappa ned mot de översvämmade eller skuggfyllda nedre salarna. Luften där nere luktar kallt järn, gammal tjära och stillastående mörker — men ett svagt blänk av metall skymtar bakom en halvrasad arkad.`,
          val: [
            { text: 'Smyg längs murens skuggsida och sök igenom vaktkammaren', fardighet: 'vildmark', svarighet: 8 },
            { text: 'Bänd loss den fastkilade järnkistan under trappvalvet', fardighet: 'hantverk', svarighet: 9 }
          ],
          beloningSilver: [6, 12],
          byten: ['proviant', 'salt', 'urkol', 'klangkristall']
        },
        {
          rubrik: 'Skikt II · Riddersalen & det tysta galleriet',
          text: (p) => `Djupare in i ${p.namn} vidgar sig gången till en hög, halvt raserad pelarsal där vatten eller smältis droppar långsamt från takbjälkarna i ett jämnt eko. Längs väggarna står urblekta stenreliefer av bortglömda skepp, borgvakter och kartor huggna direkt i graniten.\n\nMitt på golvet har något stort dragit tunga spår genom gruset och den mörka mossan, och längst inne bakom ett sprucket altare syns en smal springa ned mot borgens skattkammare.`,
          val: [
            { text: 'Spåra rörelserna i salen och runda faran i tystnad', fardighet: 'jakt', svarighet: 10 },
            { text: 'Gå rakt in med höjt vapen och säkra galleriet', fardighet: 'strid', svarighet: 10 }
          ],
          beloningSilver: [12, 22],
          byten: ['himmelsjarn', 'klangkristall', 'minnesort', 'valvmossa']
        },
        {
          rubrik: 'Skikt III · Borgens gömda skattkammare',
          text: (p) => `Längst nere i hjärtat av ${p.namn} öppnar sig ett smalt, sömlöst stenvälvt rum som mirakulöst motstått både havet, tiden och skälvningarna. En ensam bronslykta hänger ännu i en oxiderad kedja, och på ett lågt stenbord vilar en förseglad mässingscylinder bredvid ett skrin av tjärad ek.\n\nTystnaden är tung som bly; du känner hur varje fotsteg ekar tillbaka från väggarna som om själva stenen höll andan inför vad du tar härifrån.`,
          val: [
            { text: 'Lös upp låsmekanismen och bärga skrinets innehåll med varsam hand', fardighet: 'hantverk', svarighet: 11 },
            { text: 'Läs de gamla ristningarna på väggen innan du tömmer stenbordet', fardighet: 'vildmark', svarighet: 11 }
          ],
          beloningSilver: [22, 38],
          byten: ['himmelsjarn', 'basaltklinga', 'malgurds_brynja', 'stjarnsvamp_brygd']
        }
      ]
    },
    trask: {
      namn: 'Expedition i träskets djup',
      skikt: [
        {
          rubrik: 'Skikt I · De sjunkande kavelbroarna',
          text: (p) => `Du lämnar den fasta marken och prövar fotfästet längs halvt uppruttna kavelbroar som leder djupt in i ${p.namn}. Tät, kylig dimma sluter sig kring knäna, och mellan tuvorna av gulnat starrgräs bubblar svart torvvatten sakta upp mot ytan.\n\nPå en vindfälld al stammar en koloni sällsynta växter i det bleka ljuset, medan en halvt nedsjunken packkärra sticker upp ur dyn bara tio steg från spången.`,
          val: [
            { text: 'Läs de fasta tuvorna och vada fram till den sjunkna kärran', fardighet: 'vildmark', svarighet: 8 },
            { text: 'Skörda försiktigt de rara träskörterna längs alrötterna', fardighet: 'orter', svarighet: 8 }
          ],
          beloningSilver: [5, 11],
          byten: ['skuggsvamp', 'lysmossa', 'skugglavendel', 'rotkrasse']
        },
        {
          rubrik: 'Skikt II · Lysmossans glänta',
          text: (p) => `Längre in i ${p.namn} tätar vassen till väggar högre än en människa, tills allt plötsligt öppnar sig i en stilla lagun där blekblå lysmossa klär varje ruttnande trädstam. Dimman hänger orörlig över vattnet och bär en söt, tung doft av multnande rötter och kåda.\n\nUnder vattenytan skymtar mörka skuggor som glider ljudlöst mellan rötterna — men ute på en liten torvholme i mitten blänker ben, silverringar och en orörd skördekorg.`,
          val: [
            { text: 'Staka dig över med en lång alstör utan att störa djupet', fardighet: 'fiske', svarighet: 10 },
            { text: 'Håll öga på vattnets rörelser och spåra faran innan du vadar över', fardighet: 'jakt', svarighet: 10 }
          ],
          beloningSilver: [11, 20],
          byten: ['stjarnsvamp', 'minnesort', 'blindvavarsilke', 'skuggsvamp']
        },
        {
          rubrik: 'Skikt III · Det sjunkna offerrösret',
          text: (p) => `I det allra innersta av ${p.namn}, dit knappt en människa satt sin fot på mansåldrar, reser sig ett cirkelrunt röse av mörk kalksten mitt ur en bottenlös göl. Mellan stenarna växer sällsynta nattörter som ingen marknad i södern sett på åratal, och i en urgröpt stenskål glimmar gamla silvermynt och ett välbevarat skogsvapen.\n\nVattnet runt holmen krusar sig skarpt när du kliver närmare — träsket ger sällan bort sina skatter utan motstånd.`,
          val: [
            { text: 'Skörda varsamt de heliga rötterna och lägg en sten i gengäld', fardighet: 'orter', svarighet: 11 },
            { text: 'Bärga skatten snabbt med berett stål mot det mörka vattnet', fardighet: 'strid', svarighet: 11 }
          ],
          beloningSilver: [20, 35],
          byten: ['minnesortste', 'stjarnsvamp_brygd', 'jaktdolk', 'valvmossa']
        }
      ]
    },
    ruin: {
      namn: 'Färd in i forntidens valv',
      skikt: [
        {
          rubrik: 'Skikt I · De vittrade pelargångarna',
          text: (p) => `Mellan knäckta monoliter och stenblock täckta av grå lav leder en gammal processionsväg rakt in i ${p.namn}. Vinden drar med en svag, nästan sjungande ton mellan pelarna, och under dina stövlar krasar små skärvor av glaserad keramik och oxiderad koppar.\n\nEn halvt igensandad trappa sänker sig ned under en låg överliggare märkt med uråldriga stjärntecken — där nere anas en orörd gång som leder bort från dagsljuset.`,
          val: [
            { text: 'Granska stjärntecknen och hitta den säkraste vägen ned', fardighet: 'vildmark', svarighet: 9 },
            { text: 'Sök igenom de raserade nischerna efter gamla kartrör och örter', fardighet: 'orter', svarighet: 8 }
          ],
          beloningSilver: [7, 14],
          byten: ['valvmossa', 'minnesort', 'klangkristall', 'ekofjaril']
        },
        {
          rubrik: 'Skikt II · Minneskammarens ekon',
          text: (p) => `Under markytan i ${p.namn} slår en sällsam, sval tystnad emot dig. Väggarna består av sömlöst fogad mörk sten där fina silvertrådar ännu glimtar svagt i skenet av din lykta. På låga hyllor ligger förstenade bokrullar och små askar av koppar som skramlar dovt när du vidrör dem.\n\nPlötsligt fladdrar skuggorna till längs bortre valvet — som om något ur forntiden ännu vakar över den som stör kammarens ro.`,
          val: [
            { text: 'Läs spåren i dammet och närma dig kammarens mitt med is i magen', fardighet: 'vildmark', svarighet: 10 },
            { text: 'Håll fast vid stålet och driv bort skuggorna med bestämdhet', fardighet: 'strid', svarighet: 10 }
          ],
          beloningSilver: [14, 24],
          byten: ['minnesort', 'stjarnsvamp', 'klangkristall', 'himmelsjarn']
        },
        {
          rubrik: 'Skikt III · Det inre stjärnvalvet',
          text: (p) => `I hjärtat av ${p.namn} öppnar sig en kupolformad sal där takets gamla kopparplattor speglar stjärnbilden Orunvel i dämpat dunkel. Mitt på golvet står ett fundament av svart sten som bär en sällsynt gåva från en svunnen tid — silvermynt från sjunkna riken, sällsynta kristaller och mästerligt smitt järn.\n\nLuften vibrerar svagt mot huden; du vet att detta ögonblick bara bjuds en gång per vandrare.`,
          val: [
            { text: 'Lyft varsamt relikerna ur stensockeln utan att rubba balansen', fardighet: 'hantverk', svarighet: 11 },
            { text: 'Studera valvets karta och bärga skatten med lugn hand', fardighet: 'handel', svarighet: 11 }
          ],
          beloningSilver: [25, 42],
          byten: ['himmelsjarnsklinga', 'himmelsjarn', 'stjarnsvamp_brygd', 'klangkristall']
        }
      ]
    },
    is: {
      namn: 'Expedition i blåisens djup',
      skikt: [
        {
          rubrik: 'Skikt I · De sjungande issprickorna',
          text: (p) => `Med knarrande sulor tar du dig in över de glasklara isryggarna vid ${p.namn}, där vinden mejslat fram vassa valv och djupblå korridorer ur glaciären. Långt nere i djupet knäpper och sjunger isen med korta, hårda slag när massan rör sig en hårsmån under kylan.\n\nHalvt infruset i en klar isvägg skymtar skrovet av en gammal släde och tätt lindade säckar av sälskinn.`,
          val: [
            { text: 'Hugg försiktigt loss packningen ur isväggen utan att spräcka valvet', fardighet: 'hantverk', svarighet: 9 },
            { text: 'Pröva isbryggan framför dig och spana efter en säkrare passage', fardighet: 'vildmark', svarighet: 9 }
          ],
          beloningSilver: [8, 15],
          byten: ['frimspack', 'isroding', 'vargskinn', 'rokt_vilt']
        },
        {
          rubrik: 'Skikt II · Isgrottans spegelsal',
          text: (p) => `En smal spricka öppnar sig i en katedral av genomskinlig blåis djupt inne i ${p.namn}. Ljuset bryts i hundra svala speglingar över väggarna, och luften står alldeles vindstilla och gnistrande klar. På isgolvet syns stora, djupa klövmärken och klomärken efter nordliga rovdjur som söker skydd här undan stormarna.\n\nBortom en frusen fors glänser klangkristaller och en tappad harpunspets i rent stål.`,
          val: [
            { text: 'Spåra rovdjurets färska märken och rör dig helt ljudlöst förbi lyan', fardighet: 'jakt', svarighet: 11 },
            { text: 'Stå redo med vapen i hand medan du bärgar fyndet ur isen', fardighet: 'strid', svarighet: 11 }
          ],
          beloningSilver: [15, 26],
          byten: ['klangkristall', 'glaciarharpun', 'frimspack', 'rimulvsfall']
        },
        {
          rubrik: 'Skikt III · Glaciärens frusna gömma',
          text: (p) => `Allra djupast inne i ${p.namn} har den blå kärnisen bevarat en forntida övervintringsplats nästan helt oförändrad genom århundraden: en stapel fruset drivvedstimmer, en tätt beslagen skeppskista med frostiga järnband och sällsynt vildmarksutrustning som skapats för att stå emot polarisens hårdaste vinternätter.\n\nKylan biter obarmhärtigt rakt genom vantarna, och ett djupt, dovt muller långt inne i ismassan påminner dig om att tiden här nere är knappt utmätt.`,
          val: [
            { text: 'Bärga kistan och utrustningen snabbt innan kylan tar överhanden', fardighet: 'vildmark', svarighet: 12 },
            { text: 'Bryt upp det frusna låset med kallt tålamod och töm dess skatter', fardighet: 'hantverk', svarighet: 12 }
          ],
          beloningSilver: [26, 44],
          byten: ['rimulvspansar', 'himmelsjarn', 'glaciarharpun', 'klangkristall']
        }
      ]
    },
    vulkan: {
      namn: 'Expedition i lavafälten',
      skikt: [
        {
          rubrik: 'Skikt I · De rykande basaltrännorna',
          text: (p) => `Värmen stiger skarp genom stövlarna när du klättrar ned i de svarta basaltrännorna vid ${p.namn}, där sprucken lava bildar vassa hyllor över djupt mörker. Tunna slöjor av vit svavelånga ringlar sig långsamt ur skrevorna, och på de varma klippkanterna lyser glödorange eldsliljor som små facklor mot den sotsvarta stenen.\n\nNere i en uttorkad lavatunnel skymtar ådror av blankt, högvärdigt urkol intill resterna efter en gammal malmkaravan som en gång övergav sin last undan ett skred.`,
          val: [
            { text: 'Skörda eldsliljorna och bryt loss rent urkol längs tunnelväggen', fardighet: 'orter', svarighet: 9 },
            { text: 'Läs sprickornas hetta och kryp ned till den övergivna karavanen', fardighet: 'vildmark', svarighet: 9 }
          ],
          beloningSilver: [9, 16],
          byten: ['eldslilja', 'urkol', 'basaltkrasse', 'eldsliljasalva']
        },
        {
          rubrik: 'Skikt II · Glödkammarens valv',
          text: (p) => `Längre in under den stelnade lavaskorpan i ${p.namn} glöder berget svagt kopparrött i djupa remnor. Luften är torr, tung av svavel och får svetten att pärla i pannan på ett ögonblick. Längs en naturlig stenbro över en glödande klyfta vilar råa klimpar av eftertraktat himmelsjärn.\n\nEtt skrapande ljud av sten mot sten ekar från bortre änden av bron — hettans egna väktare vaknar lätt.`,
          val: [
            { text: 'Korsa den smala basaltbron med blixtsnabbt steg och säkert stål', fardighet: 'strid', svarighet: 11 },
            { text: 'Lyft loss himmelsjärnet med din utrustning och dra dig ljudlöst undan', fardighet: 'hantverk', svarighet: 11 }
          ],
          beloningSilver: [16, 28],
          byten: ['himmelsjarn', 'urkol', 'glodbockshorn', 'eldsliljasalva']
        },
        {
          rubrik: 'Skikt III · Vulkanens smedjehjärta',
          text: (p) => `I den djupaste kammaren under ${p.namn} finner du en uråldrig, naturligt upphettad smedjehärd där smeder från en äldre tidsålder en gång arbetade med metall som knappt längre bryts i dagens Altrond. På en låg basaltbänk i skenet från sprickorna ligger ett halvt inbäddat vapen av rent stål intill en tjock skinnpung fylld av tunga silverstycken.\n\nHela berggrunden skälver till svagt av vulkanens tunga andetag och luften bränner i lungorna — det är nu eller aldrig.`,
          val: [
            { text: 'Bärga mästerverket och silvret ur hettan med stadig hand', fardighet: 'hantverk', svarighet: 12 },
            { text: 'Håll ut mot hettan och ta allt du orkar bära ut mot frisk luft', fardighet: 'vildmark', svarighet: 12 }
          ],
          beloningSilver: [28, 46],
          byten: ['glodhammare', 'himmelsjarnsklinga', 'himmelsjarn', 'eldsliljasalva']
        }
      ]
    },
    mytisk: {
      namn: 'Expedition i den mytomspunna helgedomen',
      skikt: [
        {
          rubrik: 'Skikt I · Tröskeln mot urtiden',
          text: (p) => `När du stiger över gränsstenarna i ${p.namn} tycks luften själv bli tätare och tystare, som inne i en kyrka huggen ur mörkt berg. Vittrade reliefer och svagt glimmande ådror i stenen vittnar om en tidsålder före kartritarnas första gille.\n\nLängs de yttre pelargångarna vilar sällsynta växter, klangkristaller och offerkärl som ingen vågat röra på sekler — men varje steg väcker långa, kalla ekon i djupet framför dig.`,
          val: [
            { text: 'Läs urtidens tecken i stenen och följ den säkra stigen inåt', fardighet: 'vildmark', svarighet: 10 },
            { text: 'Sök upp de sällsynta örterna och kristallerna längs valvkanten', fardighet: 'orter', svarighet: 10 }
          ],
          beloningSilver: [14, 24],
          byten: ['klangkristall', 'stjarnsvamp', 'minnesort', 'obsidianlilja']
        },
        {
          rubrik: 'Skikt II · Spegelkammaren & väktarnas gård',
          text: (p) => `Djupare inne i ${p.namn} öppnar sig ett högt, stumt rum där ljuset bryts märkligt över blanka hällar och djupa sprickor. Här har världens äldre krafter lämnat tydliga spår — skuggorna faller mot fel vägg, och luften vibrerar lågt under fotsulorna.\n\nPå ett lågt stenbord mitt i kammaren ligger forntida skrin av mörk metall intill spår efter något vaksamt och gammalt som nyligen rört sig här.`,
          val: [
            { text: 'Stå fast med draget vapen och bryt igenom väktarnas krets', fardighet: 'strid', svarighet: 11 },
            { text: 'Spåra rörelserna i mörkret och bärga skrinen utan att väcka djupet', fardighet: 'jakt', svarighet: 11 }
          ],
          beloningSilver: [22, 36],
          byten: ['himmelsjarn', 'valvmossa', 'stjarnsvamp_brygd', 'minnesortste']
        },
        {
          rubrik: 'Skikt III · Det innersta altaret',
          text: (p) => `Allra längst in i ${p.namn} vilar helgedomens hjärta — en tidlös kammare där luften doftar av ozon, kallt järn och århundradens damm. Runt det spruckna altaret ligger mästerligt smidda reliker, tunga silverstänger från en bortglömd dynasti och rått himmelsjärn som fortfarande sjunger svagt när man rör vid det.\n\nEn tung skälvning går genom golvet som en varning: den som dröjer för länge här riskerar att aldrig finna vägen tillbaka till dagsljuset.`,
          val: [
            { text: 'Lossa mästerverket och skatten ur altarets fästen med stadiga händer', fardighet: 'hantverk', svarighet: 13 },
            { text: 'Håll huvudet kallt mot helgedomens tryck och för ut bytet i ett språng', fardighet: 'vildmark', svarighet: 13 }
          ],
          beloningSilver: [36, 58],
          byten: ['himmelsjarnsklinga', 'himmelsjarn', 'stjarnsvamp_brygd', 'klangkristall']
        }
      ]
    }
  };

  function hamtaExpeditionMall(plats) {
    const ik = plats.ikon || '';
    if (ik === 'mytisk' || plats.mytisk) return EXP_MALLAR.mytisk;
    if (ik === 'borg') return EXP_MALLAR.borg;
    if (ik === 'trask' || ik === 'skog') return EXP_MALLAR.trask;
    if (ik === 'is') return EXP_MALLAR.is;
    if (ik === 'vulkan') return EXP_MALLAR.vulkan;
    if (ik === 'hamn') return EXP_MALLAR.borg; // Vrakbukter & sjunkna skrov
    return EXP_MALLAR.ruin;
  }

  // ============================================================
  // 3. BERÄTTANDE TAKTISK STRID (4 TAKTIKER + PROSARADER)
  // ============================================================
  const STRID_TAKTIKER = [
    {
      id: 'fast',
      namn: '⚔ Fast anfall',
      info: 'Balanserad strid med full kampstyrka och vapen.',
      ksMod: 0, skadaMod: 0, skyddMod: 0
    },
    {
      id: 'gard',
      namn: '🛡 Försiktig gard',
      info: '+2 skydd denna runda, men något lättare motanfall (−1 skada).',
      ksMod: 0, skadaMod: -1, skyddMod: 2
    },
    {
      id: 'utfall',
      namn: '🔥 Hårt utfall / Fackla',
      info: '+2 träff och +2 skada, men du blottar dig (+2 skada om fienden vinner).',
      ksMod: 2, skadaMod: 2, skyddMod: -2
    },
    {
      id: 'las',
      namn: '👁 Läs rörelsen',
      info: 'Avvakta med +1 skydd och läs fiendens mönster (+3 på nästa runda!).',
      ksMod: -1, skadaMod: 0, skyddMod: 1, geNastaBonus: 3
    }
  ];

  const STRID_PROSA_TRAFF = {
    fast: [
      'Du glider snett in innanför motståndarens räckvidd och sätter ett rent, tungt slag rakt mot flanken.',
      'Med stadigt fotfäste parerar du anloppet och svarar blixtsnabbt med ett skarpt hugg som bryter igenom.',
      'Du håller linjen utan att vika en tum och driver ditt vapen hårt framåt i en klar öppning.'
    ],
    gard: [
      'Från din täta gard fångar du upp angreppet, vrider undan tyngden och sticker snabbt in ett välriktat mothugg.',
      'Du låter fienden löpa rakt in i din gard och markerar skarpt tillbaka innan du återtar balansen.'
    ],
    utfall: [
      'Med ett vrål kastar du dig framåt i ett vilt utfall — gnistor och kraft tvingar motståndaren bakåt under en förödande träff!',
      'Du svingar med allt du har bakom axlarna och bryter rakt igenom fiendens försvar i en rasande stöt.'
    ],
    las: [
      'Du glider lätt undan i sidled, läser fiendens tyngdpunkt och ristar en snabb skråma samtidigt som nästa öppning klarnar för dig.'
    ]
  };

  const STRID_PROSA_MISS = {
    fast: [
      'Motståndaren är snabbare än väntat och slår in en tung träff innan du hinner dra tillbaka armen.',
      'Ditt fotfäste glider en aning i gruset, och fienden utnyttjar genast blottan med ett hårt slag.'
    ],
    gard: [
      'Angreppet slår tungt mot din gard — du tar upp merparten av kraften men känner ändå stöten bita genom skyddet.'
    ],
    utfall: [
      'Ditt vågade utfall går en handsbredd förbi målet, och motståndaren slår obarmhärtigt tillbaka i din öppna sida!'
    ],
    las: [
      'Medan du avvaktar pressar fienden på och får in en snuddande träff — men nu vet du exakt hur nästa anfall kommer.'
    ]
  };

  function skapaStridRad(taktikId, utfall, varelseNamn) {
    if (utfall === 'traff') return slump(STRID_PROSA_TRAFF[taktikId] || STRID_PROSA_TRAFF.fast);
    if (utfall === 'skada') return slump(STRID_PROSA_MISS[taktikId] || STRID_PROSA_MISS.fast);
    return `Du och ${varelseNamn} brakar samman i en vild, jämn kraftmätning där båda drar blod innan ni studsar isär.`;
  }

  return {
    ARSTIDER,
    STRID_TAKTIKER,
    hamtaArstid,
    arFrusenIsled,
    hamtaExpeditionMall,
    skapaStridRad
  };
})();
