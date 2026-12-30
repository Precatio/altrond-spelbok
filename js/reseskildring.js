/**
 * reseskildring.js
 * Litterär vandrings-, väder-, landskaps- och vildmarksmotor för ALTROND · Fria stigar.
 * Skapar rika, romanlånga (~135–185 ord) dag-för-dag-skildringar under flerdagarsresor
 * samt sinnliga fiske-, jakt-, skörde- och lägerscener anpassade efter biom, väder och dygnstid.
 */

const Reseskildring = (() => {
  function slump(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // ============================================================
  // 1. LANDSKAPSMÅLNINGAR PER BIOM (STILLA RESDAGAR — LAND & SJÖ)
  // ============================================================
  const BIOM_ETAPP = {
    kust: {
      land: [
        'Kuststigen klättrar högt längs saltstänkta kalkstensklintar där havsvinden böjer de låga enbuskarna inåt land och för med sig den skarpa lukten av blöt tång, drivved och kall skumrök. Långt nedanför branten bryter dyningarna mot svarta rev i ett jämnt, entonigt dån som följer varje steg du tar norrut. Över viken kretsar tysta skarvar och fiskmåsar utan att bry sig om den ensamma figuren på stigen, och på läsidan av ett vittrat stenröse skymtar mörka tuvor av kustört och saltstänkt ljung.',
        'Leden sänker sig ned mot långa, öde klapperstensstränder där gårdagens högvatten lämnat efter sig strängar av gyllene tång, avbrutna åror och runda, vattenslipade stenar som rullar sakta under dina sulor. På havssidan breder vattnet ut sig blygrått och oändligt mot en horisont som knappt låter sig skiljas från molnbanken, medan låga dyner och vresiga skärgårdstallar bildar en tyst, grön mur inåt land. Hela förmiddagen möter du inte en enda människa — bara ljudet av vinden genom strandgräset och din egen jämna andhämtning.'
      ],
      sjo: [
        'Bogen klyver den tunga dyningen i långa, rytmiska hävningar medan råseglet spänner sig stramt i sidvinden och sjöskummet slår in över fördäcket i svala, salta skurar. Längs styrbord glider mörka, sönderskurna klippskär förbi med skummande vit bård kring foten, och långt ut i sundet bryter en enslig fena kort genom vågdalarna innan havet åter sluter sig stilla. Tågverket knarrar stadigt mot masten, och timme efter timme finns inget annat att göra än att hålla kursen mot de avlägsna båkarna och låta sjön bära dig framåt.',
        'Vattnet ligger djupt och mörkgrönt under kölen när ni kryssar förbi låga klippöar där gamla sjömärken av staplad granit står som tysta väktare mot himlen. Saltet kristalliserar sig i fina, vita ränder över dina händer och mantelfållen, och varje gång vinden vrider sig drar du skotet tätare tills skrovet åter lutar mjukt mot vågorna. Ingen annan seglare syns mellan horisonterna; dagen mäts inte i klockslag utan i solens båge över masttoppen och skiftningarna i vattnets färg från grönt till djupt järnblått.'
      ]
    },
    flod: {
      land: [
        'Den breda flodstigen följer vattnets stilla krökar genom ett öppet, böljande kulturlandskap av pilträd, glesa alstrandar och låga ängar där höstgräset står tungt av fukt. Ute i strömmen driver gulnade löv och enstaka tjärade flodpråmar långsamt förbi med stakar som doppas taktmässigt i vattnet, medan avlägsna kvarnhjul någonstans bakom nästa krök sänder ett dovt, tryggt klapper över dalen. Vägen slingrar sig vidare över knarrande träspänger och nötta milstenar utan brådska, som om själva dalgången ännu hämtade andan efter årens långa oro.',
        'Du vandrar fram längs en gammal, vältrampad handelsväg kantad av stengärdsgårdar, björkdungar och låga åsar som sakta höjer sig bortom flodkröken. Ibland hörs ett avlägset rop från en herde på motsatta stranden eller bjällran från en boskapshjord bakom hasselsnåren, men i timmar i sträck ligger vägen helt öde framför dig. Hjulspåren efter otaliga kärror har grävt sig djupt i den mörka myllan, och vid varje bäckövergång stannar du kort för att skölja ansiktet i det kalla, klara vattnet innan du drar packningen högre på axlarna.'
      ],
      sjo: [
        'Flodmynningen vidgar sig sakta mot öppet vatten medan strömmen pressar på under skrovet och bär med sig doften av våt lera, sågspån och friskt älvvatten långt ut bland vågorna. Längs de låga vassbankarna lyfter flockar av sjöfågel med tunga vingslag när båten glider förbi i morgondiset, och bortom de yttersta stenpirarna skiftar vattnet färg där sött och salt möts i långa, skummande virvlar.'
      ]
    },
    skog: {
      land: [
        'Under urskogens mäktiga lövvalv blir dagsljuset grönt och dämpat, silat genom lager på lager av tusenåriga ekgrenar och tunga grankronor som knappt släpper igenom vinden. Marken under dina stövlar fjädrar mjukt av sekelgammal mossa, multnande barr och grova rötter som ringlar sig tvärs över den smala stigen likt sovande ormar. Luften är sval, fuktig och mättad av kåda, fuktig bark och den svaga, fräna doften av skogsfolkets svarta lack långt uppe mellan stammarna. Högt ovan dig knarrar gamla grenar långsamt mot varandra när träden rör sig i vinddraget.',
        'Stigen smyger sig fram genom djupa sänkor där ormbunkar står midjehöga och blekgrön lysmossa glöder svagt i de mörkaste rotvalven även mitt på dagen. En skogsbäck rinner nästan ljudlöst över svarta, mossklädda stenar och försvinner in under ett tjockt valv av sammanflätade alrötter. I timmar vandrar du i en tät, grön stillhet där varje fågelläte och varje rassel i undervegetationen får dig att stanna och lyssna — men bara vinden i de höga kronorna och droppet från fuktiga blad svarar dig längs den långa marschen.'
      ],
      sjo: [
        'Kustlinjen tätnar till en obruten mur av mörkgröna jätteekar och svarta granar som lutar sina yttersta grenar ända ut över bränningarna. Doften av harts och våt skogsmossa blandar sig med havssaltet över däcket medan båten följer de trånga, skyddade sunden mellan skogklädda uddar.'
      ]
    },
    gruva: {
      land: [
        'Bergsleden skär sig djupt in mellan svarta granitväggar där snödrivor ännu ligger kvar i skuggiga skrevor och smältvattnet rinner i tunna, silverklara rännilar över den skrovliga stenen. Längs vägen reser sig gamla stenrösen som malmkaravanerna byggt genom århundraden för att märka ut passet i dimma, och här och var lyser rödgul malmlav som rostfläckar på den mörka klippan. Vinden tjuter lågt genom de smala klyftorna, och långt under dina fötter tycker du ibland att du anar den dova, rytmiska pulsen från avlägsna gruvschakt och vattenslussar.',
        'Du följer en urhuggen bergsgång och smala hyllstigar som klamrar sig fast längs klippväggen högt över rasbranter och kalla bergssjöar. Luften är krispig, tunn och luktar av kall sten, våt skiffer och järn. Då och då passerar du övergivna vaktkurer i kallmurad granit där sotfläckarna efter gamla eldar ännu syns mot klippväggen, men ingen levande själ rör sig i passet idag — bara en ensam klippfalk som seglar ljudlöst mellan de branta stupen medan milen läggs bakom dig.'
      ],
      sjo: [
        'De svarta bergssidorna stupar rakt ned i det blygrå vattnet som smala fjordväggar, och högt uppe under klippöverhängen skymtar blekblå stråk av lysmossa i gamla grottmynningar. Vattnet är spegelblankt i lä av fjället och kastar tillbaka varje åratag i tunga, dova ekon.'
      ]
    },
    vulkan: {
      land: [
        'Under dina stövlar knastrar grov, svart vulkanaska och glasvassa skärvor av obsidian medan stigen slingrar sig över ett kargt, nästan overkligt landskap av stelnade lavavågor och spruckna basaltfält. Horisonten bär en svag, kopparröd ton bakom den tunna slöjan av svaveldis, och ur djupa remnor i marken stiger smala, ljusa strimmor av het ånga som får luften att darra. Bara seg, rödbladig basaltkrasse och enstaka glödorange eldsliljor förmår slå rot i de varma skrevorna, och tystnaden över fälten bryts bara av vindens torra väsande mot den svarta stenen.',
        'Färdvägen klättrar uppför gamla, trappstegsformade basaltåsar där uråldriga malmvägar huggits direkt i berget av Askravels smedjelinjer. Hettan stiger svagt genom sulorna när du passerar nära de djupare sprickorna, och på avstånd skymtar de rökkrönta siluetterna av vulkaniska platåberg mot skyn. Timme efter timme går du över aska, slagg och mörk sten utan att se ett enda hus — ett kargt, storartat ödeland där varje klunk svalt vatten ur läderflaskan känns dyrbar som silver.'
      ],
      sjo: [
        'Svarta basaltklippor reser sig brant ur havet och ångar svagt där heta källådror möter de kalla bränningarna längs kusten.'
      ]
    },
    hogland: {
      land: [
        'Höglandet breder ut sig i oändliga, vindpinade vågor av brunlila ljung, korta grästuvor och grå flyttblock som ligger strödda över heden sedan urtiden. Med jämna mellanrum reser sig gamla, väderbitna minnesstenar och vittrade runblock längs åskammarna, lutande mot vinden som tysta vägvisare över vidderna. Himlen känns dubbelt så stor här uppe; skuggorna av drivande moln sveper långsamt fram över dalarna och sluttningarna i en evig växling mellan kallt silverljus och djup, skiffergrå skugga.',
        'Stigen stiger och sjunker över långa, karga fjällryggar där bara låg krypen och torra bergsörter får fäste i gruset. Långt borta mot horisonten glänser snöklädda toppar och djupa, mörka klyftor där vinden ibland sjunger med en ren, nästan metallisk ton genom stenvalven. Det är en ensam, högtidlig vandring där ljudet av dina egna fotsteg mot berghällen och det eviga vinddraget i öronen långsamt tömmer sinnet på vardagens brus.'
      ],
      sjo: [
        'Höga, molnomspunna fjällkammar reser sig långt bortom kustlinjen medan båten skär genom kalla, klara vågor.'
      ]
    },
    is: {
      land: [
        'Framför dig öppnar sig en gnistrande, skoningslös vidd av hårdpackad snö, vindslipade drivor och långa, blåskimrande sprickor i inlandsisen. Kylan biter skarpt i kinderna och lägger tunn rimfrost över kragen och ögonbrynen redan efter en halvtimmes marsch, medan andedräkten stiger som täta, vita moln i den stilla polarluften. Under sulorna knarrar snön med ett högt, torrt ljud som hörs långt över vidderna, och långt borta i glaciärens djup hörs ibland ett dovt, långdraget brak när tusenårig is långsamt sätter sig.',
        'Du skidar och vadar fram längs kanten av tundran och de frusna vattendragen där valbenskåtorna för längesedan försvunnit bakom snöåsen. Ljuset i norr är lågt, blekt och märkligt klart — varje iskant, varje ensamt flyttblock och varje avlägsen bergstopp står knivskarp mot den stålblå himlen. Hela dagen färdas du genom en värld av vitt, blått och tystnad, där värmen i dina egna muskler och den lilla elden du hoppas tända i kväll är allt som skiljer dig från polarnatten.'
      ],
      sjo: [
        'Skrovet kryssar försiktigt mellan låga, glittrande drivisflak som skrapar dovt mot bordläggningen medan kall polardimma svävar som rök över det svarta vattnet.'
      ]
    },
    ruin: {
      land: [
        'Dalgången sänker sig in mot Altronds äldsta och tystaste hjärta — vidsträckta, dimklädda slätter av blekt höstgräs där övervuxna stensättningar, halvt sjunkna milstenar och brutna pelarbaser ännu sticker upp ur marken. Över de äldsta blocken kryper silvrig valvmossa som doftar svagt av sommarregn och torra pergamentrullar, och långt borta vid horisonten skymtar ibland en flock stilla, gråpälsade skuggvisenter som rör sig tyst genom diset. Här talar man automatiskt lägre, som om själva marken ännu mindes årtusenden av fotsteg.',
        'Vägen genom gränsdalarna går förbi namnlösa ruingrunder som ingen längre kan ange året för, murar där ljung och basaltpil slagit rot mellan svarta, sömlösa stenblock. Luften står märkligt stilla, nästan tung av tystnad, och inte ens kråkorna skränar när de drar fram över de gamla vägarna. Steg för steg vandrar du vidare över slätten med blicken fäst på de avlägsna kammarna som omger kontinentens mittpunkt.'
      ],
      sjo: [
        'Dimmiga, stilla vatten speglar de gamla stenruinerna längs dalens rand i total tystnad.'
      ]
    }
  };

  // ============================================================
  // 2. VÄDERSKILDRINGAR (KOPPLADE TILL AKTUELLT VÄDER & DYGNSRYTM)
  // ============================================================
  const VADER_STYCKE = {
    klart: [
      'Himlen står sällsynt hög och klar över hela vandringen. Solen vandrar sakta längs sin bleka höstbåge och kastar långa, skarpa skuggor över stigen, tills eftermiddagsljuset färgar höjderna i varmt koppar och bärnsten och kvällens första stjärnor — med Orunvel klarast i norr — tänds en efter en över ditt huvud.',
      'Vädret håller sig torrt och klart från gryning till skymning. En sval, ren bris sveper över landskapet och rensar horisonten så att du kan se milsvitt framför dig; varje vägkrök, varje ensam fura och varje avlägsen rökstrimma framträder skarpt i det klara dagsljuset.'
    ],
    dimma: [
      'En tjock, mjölkvit dimma ligger svept kring marken hela förmiddagen och krymper världen till trettio steg i varje riktning. Fukt pärlar sig i håret och på mantelns ylle, och ljuden bär besynnerligt långt genom diset — droppet från osynliga grenar, vattnets porlande och ett ensamt fågelrop ur intet — innan dimman framåt seneftermiddagen sakta lättar i långa, drivande slöjor.',
      'Grå dimbankar rullar tyst in över leden och suddar ut gränsen mellan mark och himmel. Du tvingas hålla noga uppsikt över vägstenar, klippkanter och rötter vid varje steg, och först när skymningen redan börjar mörkna blottas en smal strimma stjärnhimmel högt ovanför det fuktiga diset.'
    ],
    regn: [
      'Redan före middag drar tunga, blygrå moln ihop sig och släpper ett jämnt, ihållande regn över hela trakten. Vattnet trummar taktfast mot huvan, förvandlar hjulspåren till glänsande lerrännor och får varje bäck att svälla och brusa med ett mörkare ljud. Kläderna blir tunga av väta och varje steg kräver lite mer vilja, men doften av regnvåt jord, barr och mossa fyller lungorna med en sällsam, rå friskhet.',
      'Kalla regnbyar avlöser varandra genom hela dagen, drivna på snedden av en envis vind. Du drar kappan tätare om axlarna och sänker blicken mot den våta stigen, tacksam för varje träd eller klipputsprång som ger ett par minuters lä medan skurarna piskar vidare över landskapet.'
    ],
    storm: [
      'En vild, tjutande storm kastar sig över vägen i tunga byar som får både trädtoppar och mantelfållar att piska vilt i luften. Molnen jagar lågt och sönderslitet över himlen, småsten och torra löv virvlar förbi i höjd med ansiktet, och du tvingas luta kroppen snett mot vinden för att hålla balansen och fästet på varje utsatt sträcka. Det är en slitsam dag som tär på krafterna men lämnar blodet varmt av trots.',
      'Ovädret drar fram med rå, skoningslös kraft; vinden tjuter genom varje spricka och ravin så att du knappt hör dina egna steg. Varje halvmil får erövras steg för steg mot vindstötarna, och när kvällen till slut sänker sig känns längtan efter en skyddad eldstad djupare än på länge.'
    ],
    snoyra: [
      'Tät, vit snöyra driver vågrätt över hela nejden och raderar ut dina egna fotspår bara några famnar bakom dig. Kylan tränger in genom sömmarna, ögonfransarna samlar fina iskristaller och världen förvandlas till ett ändlöst, virvlande vitt där bara kompassens nål, rösen och vindens riktning håller dig på rätt kurs genom dagen.',
      'Snön faller först i stora, tysta flingor som bäddar in världen i bomull, men framåt eftermiddagen tar vinden i och piskar upp yrsnö i midjehöga drivor över leden. Varje kilometer kostar andetag och stadiga ben, och tystnaden som lägger sig när vinden kort mojnar är nästan öronbedövande.'
    ],
    askregn: [
      'Ur en koppargrå himmel singlar ett tunt, ljudlöst regn av ljummen vulkanaska som lägger en mjuk, sammetsgrå hinna över axlar, stenar och packning. Luften smakar svagt av sot och varmt järn i gommen, och dagsljuset filtreras till ett dämpat, gulrött skymningssken som gör hela landskapet tidlöst och främmande.',
      'Torra askvindar sveper över vägen och för med sig små, grå flagor långt från vulkanen Brakkos sluttningar. Du drar en tygflik för munnen när byarna tätnar och vandrar vidare genom ett stilla, rökmättat dis där solen hänger som ett blekt glödande mynt bakom molnen.'
    ]
  };

  // ============================================================
  // 3. ETAPP-AVSLUTNING (AVFÄRD / MITT PÅ VÄGEN / MÅLET SKYMTA)
  // ============================================================
  function etappAvslutning(fran, till, dagNu, totalDagar, vagTyp, harAsna, harSnipa) {
    const fardmedelRad = (vagTyp === 'sjo' && harSnipa)
      ? ' Din egen segelsnipa ligger lydigt i vinden och skär stadigt vidare över vattnet.'
      : (vagTyp === 'land' && harAsna)
        ? ' Din trogna packåsna travar lugnt bakom dig med korgarna jämnt balanserade över ryggen.'
        : '';

    if (dagNu === 1 && totalDagar > 1) {
      return `När eftermiddagen övergår i skymning har ${fran.namn} redan sjunkit bort bakom horisonten.${fardmedelRad} Ännu återstår flera dagsmarscher innan du når ${till.namn}, och inför natten måste du bestämma hur du bäst tar dig an skymningen och morgondagen.`;
    }
    if (dagNu >= totalDagar) {
      return `Sent på eftermiddagen skymtar äntligen de första välbekanta konturerna och rökstrimmorna av ${till.namn} långt framme i ljuset.${fardmedelRad} Den långa färden från ${fran.namn} går mot sitt slut — bara den sista sträckan återstår innan du når fram.`;
    }
    return `Du befinner dig nu mitt i ödemarken mellan ${fran.namn} och ${till.namn}, lika långt från gårdagens härd som från morgondagens mål.${fardmedelRad} Medan skuggorna långsamt sträcker sig över landskapet infinner sig den lugna, vakna trötthet som bara en lång dags vandring skänker.`;
  }

  function skapaResedagText(fran, till, dagNu, totalDagar, vagTyp, vader, harAsna, harSnipa, arstidObj = null) {
    // Byt biom gradvis längs resan: första halvan = avgångsbiomet, andra halvan = målbiomet!
    const aktivPlats = (dagNu <= Math.ceil(totalDagar / 2)) ? fran : till;
    const biom = typeof Varldsvavare !== 'undefined' ? Varldsvavare.hamtaBiom(aktivPlats.id) : 'flod';
    const bObj = BIOM_ETAPP[biom] || BIOM_ETAPP.flod;
    const terrangLista = (vagTyp === 'sjo' && bObj.sjo && bObj.sjo.length) ? bObj.sjo : bObj.land;
    const st1 = slump(terrangLista);
    const arstidMen = (arstidObj && arstidObj.resedagMeningsDel && arstidObj.resedagMeningsDel.length)
      ? ' ' + slump(arstidObj.resedagMeningsDel)
      : '';
    const st2 = slump(VADER_STYCKE[vader] || VADER_STYCKE.klart) + arstidMen;
    const st3 = etappAvslutning(fran, till, dagNu, totalDagar, vagTyp, harAsna, harSnipa);
    const typOrd = vagTyp === 'isled' ? 'Över frusen isled' : (vagTyp === 'sjo' ? 'Till sjöss' : 'På vandring');
    return {
      rubrik: `Dag ${dagNu} av ${totalDagar} · ${typOrd} mot ${till.namn}`,
      underplats: aktivPlats.rike || aktivPlats.namn,
      text: `${st1}\n\n${st2}\n\n${st3}`
    };
  }

  // ============================================================
  // 4. LITTERÄRA SCENER FÖR SYSSLOR (FISKE, JAKT, SKÖRD, LÄGER)
  // ============================================================
  function skapaFiskeScen(plats, vader, tidNamn, lyckad, def, antal) {
    const vaderFras = (VADER_STYCKE[vader] || VADER_STYCKE.klart)[0].split('.')[0].toLowerCase();
    if (lyckad && def) {
      return `I ${tidNamn.toLowerCase()}ens skiftande ljus slår du dig ned vid vattenbrynet kring ${plats.namn}, där ${vaderFras}. Du fäster agnet med vana, stadiga fingrar, kastar ut i den mörka strömkanten och låter tystnaden lägga sig omkring dig medan vattnet sakta driver förbi stenarna.\n\nPlötsligt skär linan snett ned mot djupet i ett skarpt, levande ryck. Du håller emot med jämnt spö, känner tyngden bända mot strömmen och halar metodiskt in tills silverglänsande fjäll bryter vattenytan. När passet lider mot sitt slut ligger <strong>${antal} × ${def.namn}</strong> säkert i din korg — redo att halstras över en rykande lägereld till hållbar proviant eller bäras direkt till torgets fiskhandlare.`;
    }
    return `Du tillbringar hela ${tidNamn.toLowerCase()}en vid de svala vattnen kring ${plats.namn}, medan ${vaderFras}. Långsamt låter du linan driva längs djupkanten och prövar två olika platser bakom stenarna, men strömmen går orent och bara små, försiktiga nafs vidrör kroken utan att fastna.\n\nNär du till slut vevar in linan med kalla, fuktiga fingrar är korgen ännu tom — men blicken har blivit lite skarpare på hur strömvirvlarna och bottenstenarna rör sig här vid ${plats.namn}, och nästa gång vet du bättre var fisken står i lä.`;
  }

  function skapaJaktScen(plats, vader, tidNamn, lyckad, def, antal) {
    const vaderFras = (VADER_STYCKE[vader] || VADER_STYCKE.klart)[0].split('.')[0].toLowerCase();
    if (lyckad && def) {
      return `Med lätta, ljudlösa steg ger du dig bort från de upptrampade stigarna kring ${plats.namn} under ${tidNamn.toLowerCase()}en, medan ${vaderFras}. Du läser brutna strån, avskavd bark och färska klöv- eller tassavtryck i den fuktiga marken och arbetar dig tålmodigt runt i motvind för att inte röja din egen vittring.\n\nEfter en lång, spänd väntan i skydd av ett snår får du ett enda rent ögonblick — och handen sviktar inte. När stillheten åter sänker sig över marken bärgar du omsorgsfullt <strong>${antal} × ${def.namn}</strong> i din packning, en välkommen försäkring både mot kommande hungernätter och som eftertraktad handelsvara i närmaste stad.`;
    }
    return `Du följer färska spår långt ut i utmarkerna kring ${plats.namn} under ${tidNamn.toLowerCase()}en, där ${vaderFras}. Halvvägs genom en trång sänka skymtar du rörelse mellan stammarna och fryser mitt i steget, men just då vrider sig vinden och bär din vittring rakt framåt.\n\nEtt kort prassel hörs genom riset och viltet försvinner utom synhåll innan du hinner reagera. Du återvänder tomhänt men med bättre kännedom om traktens växlar och gömställen inför nästa jakt.`;
  }

  function skapaSkordScen(plats, vader, tidNamn, lyckad, def, antal) {
    const vaderFras = (VADER_STYCKE[vader] || VADER_STYCKE.klart)[0].split('.')[0].toLowerCase();
    if (lyckad && def) {
      return `Under ${tidNamn.toLowerCase()}en böjer du dig tålmodigt över klippkanter, mossklädda rötter och vindskyddade sänkor i trakten av ${plats.namn}, där ${vaderFras}. Där en jäktad vägfarare bara skulle se grå sten och ogräs läser dina ögon skiftningarna i jordmån, fukt och skugga.\n\nMed en skarp kniv och lätta handgrepp lossar du utan att skada rotsystemet <strong>${antal} × ${def.namn}</strong> och sveper varsamt in fyndet i vaxat linnetyg så att doft och kraft bevaras. <em>${def.info}</em>`;
    }
    return `Du strövar länge över skrevor, källkanter och skuggiga slänter kring ${plats.namn} under ${tidNamn.toLowerCase()}en, medan ${vaderFras}. Du finner visserligen gamla stjälkar och spår efter tidigare skörd, men antingen har årstiden eller vädret hållit växterna slutna, eller så har någon annan örtplockare hunnit före dig.\n\nDu torkar jorden av knivbladet och lägger platsen på minnet — vissa av Altronds dyrbaraste växter öppnar sig bara under klara nätter eller efter regn.`;
  }

  function skapaLagerScen(plats, vader, atProviant, jagadeLyckat, svalt) {
    const vaderFras = (VADER_STYCKE[vader] || VADER_STYCKE.klart)[0].split('.')[0].toLowerCase();
    if (atProviant) {
      return `I lä av ett stenblock och låga grenar gör du upp en liten, röksvag lägereld medan mörkret sänker sig kring ${plats.namn} och ${vaderFras}. Elden kastar ett varmt, guldskimrande ljus över din packning och driver den värsta fukten ur stövlarna.\n\nDu äter långsamt av din proviant, dricker svalt vatten och låter dagens trötthet rinna av axlarna medan glöden sakta sjunker ihop under stjärnhimlen. När du till slut drar manteln tätare omkring dig faller du i en djup, vilsam sömn som återger krafterna inför gryningen.`;
    }
    if (jagadeLyckat) {
      return `Utan att röra dina sparade ransoner ägnar du sista skymningsljuset åt att lägga snaror och söka föda kring lägerplatsen i ${plats.namn}, där ${vaderFras}. Tålamodet lönar sig — innan natten slutit sig helt återvänder du till elden med varm, färsk föda att halstra över glöden.\n\nDoften av stekt vilt och rök fyller det lilla vindskyddet, och mätt och varm somnar du tryggt till vindens sus utan att behöva tära på din packning.`;
    }
    return `Natten faller kall och lång kring din tillfälliga lägerplats nära ${plats.namn}, där ${vaderFras}. Utan vare sig varm ranson eller fångst att lägga på glöden sveper du kappan så tätt du kan omkring dig och lyssnar till mörkret tills ögonlocken äntligen blir tunga.\n\nHungern gnager dovt i magen och kylan drar genom sulorna ända fram till gryningen, då du reser dig stel och medtagen men fast besluten att finna föda eller tak över huvudet så snart som möjligt.`;
  }

  return {
    skapaResedagText,
    skapaFiskeScen,
    skapaJaktScen,
    skapaSkordScen,
    skapaLagerScen
  };
})();
