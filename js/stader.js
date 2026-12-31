/**
 * stader.js
 * Levande Städer & Kulturmotor för ALTROND · Fria stigar (v4.4)
 * Ger alla 16 städer 4 egna besökbara kvarter (64 kvarter), kulturprofil,
 * dygnspuls (morgon/dag/skymning/natt), återkommande högtider & marknadsdagar,
 * lokala värdshusrätter samt myllrande gatuscener.
 */

const StadslivMotor = (() => {
  function slump(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function slumpInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  const STAD_PROFILER = {
    umbryt: {
      storlek: 'Storstad · ca 14 000 invånare',
      kultur: 'Stjärnskådarnas & kartritarnas nattstad',
      myller: 4,
      puls: [
        'Morgondimman glider av Vatflodens mynning medan dussintals fiskebåtar lägger till vid Sjätte piren, vävstolarna vaknar i kalkstensgränderna och kopparkupolen på Umbriatornet glöder blekrött.',
        'Rop från fiskmånglare, knarrande kärror lastade med spannmål från nedrynniska pråmar och gillets kopparlinser som blänker i fönstren fyller gatorna kring hamntorget med jämnt sorl.',
        'Nattväktarna tänder sina blå glaslyktor längs kalkstensbågarna, bärnstensskålarna flammar upp nere vid Veloruns svarta strand och doften av rostad fisk sprider sig från krogarna.',
        'Staden vakar hellre än sover: uppe i det höga syenittornet mäts stjärnan Orunvels höjd, och nere i hamngränderna rör sig kåpklädda skrivare och sjöfolk i det blå lyktskenet.'
      ],
      vardshusKultur: {
        ratt: 'Halstrad silvergädda med dillbröd & varmt bärnstensmjöd',
        miljo: 'Låga ektak svärtade av tranlampor, blå glaskulor i fönsternischerna och långbord fulla av sjökaptener, vävare och yngre kartritarlärlingar som skissar kustlinjer i spillt öl.'
      },
      hogtid: {
        namn: 'Nattlyktornas & Stjärnmätningens Afton',
        intervall: 7, offset: 1,
        beskrivning: 'Hundratals blå pappers- och glaslyktor hängs mellan kalkstenshusen medan Kartritargillet läser upp årets tidvattenstabeller på torget och krögarna bjuder på kryddat bärnstensmjöd.',
        bonusText: 'Stämningen sänker matpriset, och gillets öppna utfrågning ger chans till både silver och kunskap.',
        fard: 'handel', sv: 8, silver: [9, 15], xpFard: 'handel'
      },
      kvarter: [
        {
          id: 'stjarntornet', namn: 'Stjärntornets Trappor & Arkivgård', underrubrik: 'Syenittornet, kopparkupolen & linsverkstäderna', ikon: '🔭',
          beskrivning: 'Breda, saltvittrade stentrappor vindlar upp mot Umbriatornets mäktiga syenitfot. Här uppe är luften svalare och fylld av klirret från slipade glaslinser, doften av bläck och nyberett kalvskinn samt lågmälda gräl mellan lärlingar i mörkblå kåpor. På räcket sitter fyrögda klippuvar och vakar tyst över flodmynningens myller långt nedanför.',
          aktivitet: { knapp: 'Lyssna till gillets kartföreläsning (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [6, 11], bonusSlag: 1,
            lyckad: 'Du delar egna iakttagelser från rikets vägar med en äldre skrivare. Imponerad skänker hen dig mynt för dina fältnotiser och visar ett grepp för säkrare orientering.',
            miss: 'Skrivarna avfärdar dina anteckningar med höjda ögonbryn, men bara att studera deras kopparmodeller ger dig ändå värdefull vana.' }
        },
        {
          id: 'sjatte_piren', namn: 'Sjätte Pirens Fiskkaj & Tjärbodar', underrubrik: 'Klinkbåtar, nedrynniska pråmar & ropande månglare', ikon: '⚓',
          beskrivning: 'Längs de tunga ektimrade bryggorna trängs nyss inkomna klinkbåtar med breda, plattbottnade flodpråmar från Nedrynn. Sjöfolk i tjärade oljerockar slänger glänsande fångst i våta träkorgar medan fiskmånglare ropar ut dagens priser så att det ekar över viken. Luften är tät av tång, färsk tjära, rått salt och rop mellan styrmännen.',
          aktivitet: { knapp: 'Hjälp till att lasta och sortera fångsten (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [7, 12], foremal: 'silvergadda',
            lyckad: 'Dina raska händer imponerar på kajmästaren. Du får dagslön i silver samt en stor, blänkande silvergädda nedstucken i ränseln.',
            miss: 'Trängseln på den hala bryggan sinkar arbetet, men du lär dig ett nytt grepp med båthaken och får några små slantar för mödan.' }
        },
        {
          id: 'vavargrand', namn: 'Vävargränderna & Kalkstensbågarna', underrubrik: 'Taktfasta vävstolar, färgerier & kryddbodar', ikon: '🧵',
          beskrivning: 'Bakom vita kalkstensmurar och välvda portgångar dunkar stadens hundratals vävstolar i en obruten, hemtrevlig puls. Färgat ylle i mörkt indigoblått, ockra och rött hänger på tork tvärs över de trånga gränderna som högtidsvimplar. Barn pilar mellan korgmakarnas stånd medan äldre gummor säljer varma brödkakor och torkad ambertång.',
          aktivitet: { knapp: 'Pruta och byt historier i färgerigränderna (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [8, 13],
            lyckad: 'En tygmästare älskar dina berättelser från andra riken och låter dig förmedla ett lönsamt parti blått kläde mot god provision.',
            miss: 'Vävarna är skarpare köpslåare än de ser ut, men du går därifrån med varmt nygräddat bröd och bättre öga för stadspriser.' }
        },
        {
          id: 'svarta_stranden', namn: 'Veloruns Svarta Strand & Pelarna', underrubrik: 'Obsidianpelarna, bärnstensskålarna & skymningsro', ikon: '🕯️',
          beskrivning: 'Nedanför stadsmurens sydsida breder den kolsvarta tidvattensstranden ut sig mellan två väldiga, kluvna obsidianpelare. I urgröpta stenskålar brinner doftande bärnstenskåda mot havsbrisen. Sjöfarare ställer sig barfota i skummet för att kasta en liten tångknut i vågorna, och över vattnet drar stilla viskningar från skymningens väverskor.',
          aktivitet: { knapp: 'Vila i tystnad mellan obsidianpelarna (Återhämtning)', typ: 'vila', kp: 4, bonusSlag: 1, xpFard: 'orter',
            lyckad: 'Saltvinden och den milda bärnstensröken rensar bort resans trötthet. Du återhämtar styrka och känner ett märkligt, skarpt lugn inför nästa prövning.' }
        }
      ]
    },

    nedrynn: {
      storlek: 'Storstad · ca 11 000 invånare',
      kultur: 'Flodlandets kvarnstad & pråmgille',
      myller: 4,
      puls: [
        'Trettiotvå tjärade vattenkvarnar mullrar i morgondimman medan mjölnardrängar kastar vita säckar ned på väntande flodpråmar och korgbroarna gungar under tidiga fotsteg.',
        'Pråmhamnen sjuder av liv: tullbommar höjs och sänks, skeppare grälar glatt över förtöjningspålar och doften av nybakat rågbröd och rökt ål sveper över flodholmarna.',
        'Skymningslyktor tänds längs de hängande vidjebroarna, vattnet speglar hundratals små lågor och från kvarnstugorna hörs dragspel, skratt och skramlande muggar.',
        'Under natten fortsätter kvarnhjulen sitt tunga, sövande dån i forsen medan nattvakter med båtshake patrullerar tullbryggorna mot smygande flodpråmar.'
      ],
      vardshusKultur: {
        ratt: 'Tjock mjölnargryta med rökt flodål & färskt vörtbröd',
        miljo: 'Hela golvet vibrerar svagt av kvarnhjulet i källarvåningen. Mjöldammiga drängar, flodlotsar och kurirer på väg norrut trängs kring den breda tegelugnen.'
      },
      hogtid: {
        namn: 'Kvarnhjulens & Skördepråmarnas Marknad',
        intervall: 6, offset: 2,
        beskrivning: 'Samtliga trettiotvå kvarnar kläs med sädeskärvar och röda band. Pråmkarlarna tävlar i stake-rodd genom slussarna medan bagarna bjuder på varma vörtkakor längs hela strandpromenaden.',
        bonusText: 'Pråmgillets tävlingar ger god chans till extra silver och starkt rykte i flodlandet.',
        fard: 'fiske', sv: 8, silver: [9, 15], xpFard: 'fiske'
      },
      kvarter: [
        {
          id: 'kvarndammen', namn: 'Trettiotvå Kvarnars Damm', underrubrik: 'Dånande skovelhjul, mjöldamm & stenbroar', ikon: '⚙️',
          beskrivning: 'Där Vatfloden delar sig i sju brusande fåror reser sig trettiotvå kolsvarta, tjärade vattenkvarnar sida vid sida på grova stenfundament. Vitt mjöldamm dansar i solstrålarna som lätt snö, skovelhjulen kastar svalt vattenspray över förbipasserande och skrikande mjölnardrängar hissar säckar genom öppna vindsgluggar.',
          aktivitet: { knapp: 'Hjälp kvarnsnickarna kila om ett slitet hjul (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [8, 13], foremal: 'proviant',
            lyckad: 'Kvarnmästaren dunkar dig hjärtligt i ryggen när hjulet åter löper jämnt. Du belönas med silver och ett knyte nybakad färdkost.',
            miss: 'Trätapparna bjuder hårdare motstånd i det våta ektimret, men du lär dig en hel del om flodlandets maskineri.' }
        },
        {
          id: 'pramhamnen', namn: 'Pråmhamnen & Tullbommarna', underrubrik: 'Skramlande kättingar, spannmålspråmar & tullskrivare', ikon: '🛶',
          beskrivning: 'Skrov vid skrov ligger breda flodpråmar från hela södra Altrond tätt packade framför de tunga ekbommarna. Tullskrivare med vaxstämplar och långa räknerullar kliver stadigt från reling till reling medan bärare i tjocka läderok kånkar fat med tjära, öl, ull och saltad fisk uppför de slippriga strandramperna.',
          aktivitet: { knapp: 'Värdera laster och fynda vid pråmhandeln (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [9, 14],
            lyckad: 'Du synar en felmärkt last av kryddor och salt innan tullskrivaren hinner höja taxan och går därifrån med god vinst i börsen.',
            miss: 'Pråmkarlarna skrattar gott åt ditt bud och skålar med dig, men du plockar ändå upp skarpa nyheter om priserna uppströms.' }
        },
        {
          id: 'korgbroarna', namn: 'Korgbroarnas Hängkvarter', underrubrik: 'Gungande vidjebroar, tvättlinor & ålfiskare', ikon: '🧺',
          beskrivning: 'Mellan de lummiga flodholmarna sträcker sig ett helt spindelnät av flätade vidje- och repbroar i två våningar. Under broarna sitter gubbar och barn med smala ålryssjor, över dem hänger brokiga tvättlinor och små örtagårdar i halvtunnor, och hela stadsdelen doftar av nykokt videbark, blött gräs och söt flodvass.',
          aktivitet: { knapp: 'Vittja ålryssjorna med holmarnas fiskare (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [5, 9], foremal: 'silvergadda',
            lyckad: 'Ryssjorna är tunga av blank fisk! Du får din del av fångsten och ett par silvermynt i tack för hjälpen.',
            miss: 'Vattnet står högt och strömt, så nätet ger mest sjögräs — men fiskarna delar glatt med sig av sina knep.' }
        },
        {
          id: 'gryningsbryggan', namn: 'Gryningsbryggans Kurirtorg', underrubrik: 'Sadlade packhästar, läderväskor & landsvägsnytt', ikon: '📯',
          beskrivning: 'Vid den yttersta norra landningsbryggan möts floden och de stora inlandsvägarna mot Bragenor och Skarntal. Här ryker andedräkten från otåliga kurirhästar, hovslagare bankar ut nya skor under ett öppet skjul och budbärare i vaxade kappor ropar ut de senaste nyheterna från höglandet över skramlet av kärrhjul.',
          aktivitet: { knapp: 'Samla vägskisser och ruttnyheter (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [6, 10], bonusSlag: 1,
            lyckad: 'En återvändande kurir ritar in genvägar och torra lägerplatser åt dig och betalar för dina uppgifter om vägarna du nyligen färdats.',
            miss: 'Kurirerna har bråttom iväg, men bara samtalet vid vattningstråget skärper din blick för kommande etapper.' }
        }
      ]
    },

    bragenor: {
      storlek: 'Storstad · ca 10 500 invånare',
      kultur: 'Skaldernas gästvänliga korsväg & karavanhjärta',
      myller: 4,
      puls: [
        'Karavaner från norr, öster och söder rullar ut genom Bragenors öppna träportar medan bagarna lyfter plåtar med gyllene honungskaka och skalderna stämmer sina lutor på trappan.',
        'Urlutans stora torg myllrar av resande i alla rikens dräkter — från isvaldrimska pälskappor till taravossiska sjörockar — under röster, strängaspel och prutande hästhandlare.',
        'Gästeldarna flammar upp kring korsvägsängen, långa kväden om Altronds hjältar och gamla riken sjungs under stjärnorna och doften av kanelmjöd drar över hela staden.',
        'Långt in på småtimmarna klingar ensamma strängar från pergamentgränderna medan vagnvakter vakar tyst kring de parkerade köpmansfororna.'
      ],
      vardshusKultur: {
        ratt: 'Helstekt viltbog, varm bragenorsk honungskaka & kryddat gästöl',
        miljo: 'Väggarna är fulla av upphängda reselutor, inristade vandrarnamn och kartlappar från hela kontinenten. Vid varje bord blandas tre olika dialekter i hög stämning.'
      },
      hogtid: {
        namn: 'Urlutans Stora Skaldetävling & Karavanmässa',
        intervall: 6, offset: 3,
        beskrivning: 'Skalder från alla fjorton riken kappas på Sångtrappan om den förgyllda stämgaffeln medan köpmän från hela kontinenten reser färgglada tält på korsvägsängen.',
        bonusText: 'Den som delar egna äventyr på scenen kan vinna både rikligt silver och ära.',
        fard: 'handel', sv: 8, silver: [11, 18], xpFard: 'handel'
      },
      kvarter: [
        {
          id: 'urlutans_torg', namn: 'Urlutans Stora Torg & Sångtrappan', underrubrik: 'Skalder, strängaspel & klappande åhörare', ikon: '🪕',
          beskrivning: 'Runt den breda stentrappan mitt i staden har hundratals åhörare slagit sig ned på tunnor, vagnsskärmar och ullmattor. En skald i broderad väst sjunger om forna färder med röst som bär ända till husgavlarna, medan unga lärlingar skickar runt mässingsskålar och försäljare ropar ut rostade nötter och varmt honungsvatten.',
          aktivitet: { knapp: 'Kliv upp på trappan och skildra dina färder (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [9, 15],
            lyckad: 'Folkmassan tystnar av spänning och brister ut i jubel när du slutar! Mässingsskålen fylls snabbt av klingande silvermynt.',
            miss: 'Din röst dränks halvt i sorlet från ett ölfat som rullas förbi, men skalderna nickar uppmuntrande och bjuder på en mugg varmt mjöd.' }
        },
        {
          id: 'karavangarden', namn: 'Sju Vägars Karavangård', underrubrik: 'Vagnspår, mulåsnor & långväga köpmän', ikon: '🛞',
          beskrivning: 'En väldig, trampad gårdsplan inramad av timrade stall och skjul där över femtio täckta vagnar från kontinentens alla hörn står i rader. Här luktar det starkt av läderfett, hästsvett, kryddnejlika och torkat hö. Vagnmakare hamrar nya hjulekrar medan köpmän väger silver mot rullar av siden, bärnsten och norrländska skinn.',
          aktivitet: { knapp: 'Hjälp en karavan se över seldon och last (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [8, 13], foremal: 'honungskaka',
            lyckad: 'Karavanmästaren prisar ditt handlag, räcker dig silvermynt och skickar med en färsk, söt honungskaka till din packning.',
            miss: 'En tjurig packmula sparkar omkull verktygslådan, men du får ändå några slantar och god träning i vagnsarbete.' }
        },
        {
          id: 'pergamentgrand', namn: 'Skaldeskolans Arkiv & Pergamentgränd', underrubrik: 'Lutbyggare, bokbindare & stilla läsesalar', ikon: '📜',
          beskrivning: 'I de lugnare gränderna bakom torget doftar det av hyvlad gran, linolja och gammalt skinnband. Genom breda verkstadsfönster ser man lutbyggare böja tunna träribbor över ånggrytor och skrivare pränta ner visor från utdöda dalar innan de glöms bort. Här rör sig lärda vandrare som gärna köper pålitliga vittnesmål från fjärran trakter.',
          aktivitet: { knapp: 'Studera gamla färdvisor och kartskisser (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [6, 10], bonusSlag: 1,
            lyckad: 'Arkivets mästare betalar för dina senaste resenotiser och ger dig en gammal visdomsvers som skärper ditt sinne inför nästa prövning.',
            miss: 'Skrifterna är svårlästa, men doften av bläck och lugnet i salen ger dig ändå nytt perspektiv på vägarna.' }
        },
        {
          id: 'gasteldarna', namn: 'Korsvägens Lägeräng & Gästeldarna', underrubrik: 'Öppna eldar, gemensamma grytor & resesällskap', ikon: '🔥',
          beskrivning: 'Utanför den östra stadsvallen brinner ett dussin stora, gemensamma gästeldar där ingen vandrare nekas en plats på stockarna. Smeder från Askravel delar bröd med skogsjägare från Veyrdhal och fiskare från Sundvar, medan eldens värme och gemensamma sånger gör hela ängen till Altronds största vardagsrum under bar himmel.',
          aktivitet: { knapp: 'Värm dig vid gästeldarna och hämta kraft (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 0, xpFard: 'vildmark',
            lyckad: 'Med en varm soppskål i händerna och skratt från hela kontinenten omkring dig läker kropp och sinne märkbart.' }
        }
      ]
    },

    taravoss: {
      storlek: 'Storstad · ca 15 000 invånare',
      kultur: 'De Sju Fjordhusens livliga sjörepublik',
      myller: 4,
      puls: [
        'Måsarna skriker över de sju målade fjordhusens gavlar medan auktionskajen exploderar av rop, skramlande fisklådor och segel som hissas i den friska morgonbrisen.',
        'Kanalerna mellan pålhusen glittrar av tätt trafikerade roddbåtar, skeppsvarven dånar av träklubbor och köpmän i röda yllekappor gestikulerar livligt från sina balkonger.',
        'Bärnstenslyktor tänds längs varje brygga och skeppsmast tills hela hamnen liknar en sjunken stjärnhimmel, medan sjömanssånger stiger ur källarkrogarna vid vattnet.',
        'Tidvattnet kluckar djupt under pålverken, nattskeppare smugglar tyst ut sina lastpråmar förbi piren och Raumas tempelklocka slår långsamt över den svarta fjorden.'
      ],
      vardshusKultur: {
        ratt: 'Tät fjordgryta på torsk, krabba och räkor med starkt sjömansöl',
        miljo: 'Hela källarsalen ligger strax under vattenlinjen så man hör vågorna slå mot stenväggen. Skeppare, dykare och redarombud slår nävarna i borden över fraktsedlar och tärningsspel.'
      },
      hogtid: {
        namn: 'De Sju Fjordhusens Stora Kappsegling',
        intervall: 7, offset: 4,
        beskrivning: 'Brokiga vimplar spänns över kanalerna när alla sju köpmanshus sänder ut sina snabbaste klinkbåtar genom fjorden. Hela staden står tätt på bryggorna och hurrar under trummor och horn.',
        bonusText: 'Auktioner och skeppsvadslagning ger chans till stor vinst för den sjökunnige.',
        fard: 'fiske', sv: 8, silver: [11, 18], xpFard: 'fiske'
      },
      kvarter: [
        {
          id: 'fjordhusen', namn: 'De Sju Fjordhusens Terrasser', underrubrik: 'Målade pålhus, redarbalkonger & vimplar i vinden', ikon: '🏛️',
          beskrivning: 'Höga, färgstarka handelshus i ockra, sjögrönt och falurött reser sig i etager på grova ekpålar rakt ute i fjorden. Snidade trägallerier och smala spänger binder ihop våningarna där skrivare springer med förseglade fraktbrev, medan rika redare blickar ned över inloppets skog av master.',
          aktivitet: { knapp: 'Förhandla fraktrutter med redarnas ombud (Handel · sv 9)', typ: 'prov', fard: 'handel', sv: 9, xp: 2, silver: [10, 16],
            lyckad: 'Dina skarpa upplysningar om hamnpriserna i grannrikena slår an direkt — ett av fjordhusen betalar rundhänt för ditt råd.',
            miss: 'Redarna är hårda som ekplankor och släpper inte ifrån sig ett extra mynt, men du lär dig läsa deras knepiga bokföring.' }
        },
        {
          id: 'raumas_tempel', namn: 'Raumas Stora Havstempel', underrubrik: 'Bärnstenslyktor, salta offerkärl & vindböner', ikon: '🌊',
          beskrivning: 'Över en naturlig bränningsklippa öppnar sig Raumas breda pelarhall utan ytterväggar mot havet, så saltstänket ständigt glänser över det slitna stengolvet. Hundratals bärnstenslyktor vaggar i kedjor från takbjälkarna, och sjöfolk binder tångknutar kring kopparstänger medan sjöprästerna sjunger ut ebb och flod.',
          aktivitet: { knapp: 'Bind en vindknut och ta del av sjövälsignelsen (Återhämtning)', typ: 'vila', kp: 4, bonusSlag: 1, xpFard: 'fiske',
            lyckad: 'Den djupa tempelsången och havsvinden ger nya krafter i axlarna och klar skärpa inför dina kommande färder.' }
        },
        {
          id: 'skeppsvarven', namn: 'Skeppsvarven & Tjärbassängerna', underrubrik: 'Ångande ekbord, träklubbor & repbanor', ikon: '⛵',
          beskrivning: 'Längs södra stranden står fem halvfärdiga skeppsskrov som väldiga valrevben mot himlen. Hundratals timmermän driver drevgarn mellan borden i taktfast dån, rykande tjärgrytor sprider en stark, frisk doft över hela viken och längs den långa repbanan tvinnas ankarlinor tjocka som en mansarm.',
          aktivitet: { knapp: 'Hugga in som hjälphand på varvsbädden (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [8, 13],
            lyckad: 'Varvsmästaren nickar belåtet åt dina rena träsnitt och lägger dagens silverlön i din hand före kvällsklockan.',
            miss: 'Svetten lackar och tjäran fastnar på knogarna, men du snappar upp värdefull kunskap om skeppsbygge.' }
        },
        {
          id: 'auktionskajen', namn: 'Auktionskajen & Kanalbasaren', underrubrik: 'Fiskutrop, sälskinn & trängsel av roddbåtar', ikon: '🐟',
          beskrivning: 'Här finns knappt en tums ledig stenplatta: fiskare, dykare, kryddförsäljare och småhandlare trängs i ett hav av rop, skratt och skramlande vågskålar. Från de guppande roddbåtarna langas blänkande torsk, rävklo-krabbor, sälskinn och polerad strandbärnsten rakt upp till de väntande korgarna på kajkanten.',
          aktivitet: { knapp: 'Gör ett kvickt fynd mitt i auktionsropen (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [6, 11], foremal: 'fjordtorsk',
            lyckad: 'Du synar kvickt bästa korgen före de stora uppköparna och går därifrån med både förtjänst och en fet fjordtorsk.',
            miss: 'Utroparen är snabbare i käften än väntat, men myllret på kajen bjuder på gott humör och färska rykten.' }
        }
      ]
    },

    sundvar: {
      storlek: 'Mellanstor fästningsstad · ca 6 500 invånare',
      kultur: 'Basaltfyrarnas lotsstad & sjötullens fäste',
      myller: 3,
      puls: [
        'Röken från de tre kolossala basaltfyrarna drar ut över Skärs-grynnorna medan lotsbåtarna ror ut för att möta dagens första handelsskepp vid kättingporten.',
        'Trappgränderna mellan de svarta klippblocken sjuder av lotsar, tullvakter och sjömän som väntar på klart väder för överfarten mellan Umbryt och Taravoss.',
        'Fyrvaktarna bär upp färska oljefat längs klipptrapporna och de tre eldarna slår ut som gyllene stjärnor över det mörknande sundet.',
        'Under natten dånar bränningarna runt hela ön medan fyrljuset sveper i långa stråk över de fuktiga skiffertaken och vakternas lyktor rör sig längs murkrönet.'
      ],
      vardshusKultur: {
        ratt: 'Rökt sunds-torsk, grovt sjökex & brännande kumminbrygd',
        miljo: 'Hela krogen är murad av svart basalt med sjökort spikade direkt på väggarna. Lotsar märker ut nya skär med krita medan regnet slår mot de tjocka blyinfattade rutorna.'
      },
      hogtid: {
        namn: 'Fyrvaktarnas Eldskifte & Lotsgille',
        intervall: 7, offset: 5,
        beskrivning: 'De tre fyrarna bränns med kopparsalt så lågorna slår grönblått mot natthimlen. Lotsarna håller styrprov mellan grynnorna och hela klippstaden festar kring rökugnarna.',
        bonusText: 'Starkt sammanhållning och god chans till silver vid lotsarnas styrprov.',
        fard: 'fiske', sv: 9, silver: [10, 16], xpFard: 'fiske'
      },
      kvarter: [
        {
          id: 'basaltfyrarna', namn: 'De Tre Basaltfyrarnas Krön', underrubrik: 'Rykande oljeeldar, signalflaggor & vy över sundet', ikon: '🔥',
          beskrivning: 'Högst upp på öns svarta rygg reser sig de tre väldiga fyrtornen som vakat över sundets förrädiska grynnor i århundraden. Vinden sliter hårt i kläderna här uppe, oljeeldarna dånar i sina järnkorgar och signalmän hissar färgglada flaggor för att styra förbipasserande skepp genom det smala inloppet.',
          aktivitet: { knapp: 'Hjälp fyrvaktarna spana över grynnorna (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [7, 12], bonusSlag: 1,
            lyckad: 'Din skarpa blick upptäcker ett grundstött drivtimmer i tid. Fyrvaktaren belönar dig med silver och en klar känsla för vind och avstånd.',
            miss: 'Sjödimman tätar snabbt över horisonten, men tiden uppe vid eldarna härdar både kropp och öga.' }
        },
        {
          id: 'tullkajen', namn: 'Överkonsulns Tullkaj & Kättingporten', underrubrik: 'Järnkättingar, skeppspass & skramlande vågar', ikon: '⛓️',
          beskrivning: 'En väldig järnkätting spänd mellan två klippbastioner vaktar hamninloppet. Längs den långa stenkajen står skeppare på rad med sina vaxstämplade lastbrev medan Överkonsulns vakter i tjocka, vaxade sjörockar räknar tunnor, lyssnar efter ihåliga bottnar och ropar ut avgifter över måsskriket.',
          aktivitet: { knapp: 'Medla vid tullvägningen och gör en affär (Handel · sv 9)', typ: 'prov', fard: 'handel', sv: 9, xp: 2, silver: [9, 15],
            lyckad: 'Du hjälper en främmande skeppare räkna om viktmått från Nedrynn och får en generös slant för din skicklighet.',
            miss: 'Tullskrivaren fnyser åt dina uträkningar, men du lär dig precis hur sundets avgifter fungerar.' }
        },
        {
          id: 'lotsgranderna', namn: 'Lotsarnas Trappgränder', underrubrik: 'Uthuggna stentrappor, fisknät & rökugnar', ikon: '🪜',
          beskrivning: 'Husen klamrar sig fast på avsatser rakt i den svarta klippan, sammanbundna av branta trappor där varken häst eller kärra tar sig fram. Överallt torkar grova kastnät mot väggarna, ur små stenugnar stiger ljuvlig rök av alved och torsk, och äldre lotsar sitter på trappstegen och täljer nya styråror.',
          aktivitet: { knapp: 'Röka fisk och lära sjögrepp med lotsarna (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [5, 9], foremal: 'halstrad_fisk',
            lyckad: 'Lotsarna gillar din respekt för havet, bjuder på varm halstrad fisk för packningen och sticker till dig ett par silvermynt.',
            miss: 'Röken sticker i ögonen, men de gamla lotsarnas berättelser om strömmarna är guld värda.' }
        },
        {
          id: 'sjomagasinen', namn: 'Klippgrottornas Sjömagasin', underrubrik: 'Fackelbelysta valv, ankartross & bärgat vrakgods', ikon: '📦',
          beskrivning: 'Djupt in i basaltklippans fot har öns byggmästare sprängt ut rymliga förrådsvalv som håller lasten torr genom höstens värsta stormar. I fladdrande fackelsken travas segelduk, tjärfat, kopparspik och bärgat skeppsvirke från Skärs-grynnorna medan bärgare och skeppstimmermän granskar fynden.',
          aktivitet: { knapp: 'Öva spjut- och äntringsgrepp med bärgningsvakter (Närstrid · sv 8)', typ: 'prov', fard: 'strid', sv: 8, xp: 2, silver: [6, 11],
            lyckad: 'Du står stadigt på de våta stenplattorna under övningen och vinner både vakternas respekt och vadet i silver.',
            miss: 'De härdade sjövakterna överlistar din fotställning, men träningen gör dig märkbart säkrare med vapnet.' }
        }
      ]
    },

    skarntal: {
      storlek: 'Storstad i berget · ca 12 000 invånare',
      kultur: 'Trimfjälls sju klanhallar & himmelsjärnets smeder',
      myller: 4,
      puls: [
        'Hundra smideshammare faller i tung, sjungande takt genom Malgurds granitvalv medan morgonskiftets gruvvinschar gnisslar ned i Trimfjälls mörka schakt.',
        'Klanernas breda trappgator myllrar av smeder med sotiga förkläden, malmbärare, stenmästare och utländska köpmän som prutar över blankt järn och klangkristaller.',
        'Skiftklockan ringer med en djup malmklang genom hela berget; hängande oljekärl flammar starkare längs pelargångarna och doften av rostat korn och mörk öl fyller hallarna.',
        'Under natten vilar de stora ugnarna i glödande rött halvmörker medan klanväktare i ringbrynja går tyst rond förbi förfädernas huggna stenkrönikor.'
      ],
      vardshusKultur: {
        ratt: 'Rökt fjällren, stenugnsbakad råglimpa & stark malgurdsöl',
        miljo: 'Hela hallen är uthuggen ur hel svart granit med en väldig eldgrop i mitten. Skäggiga smeder och kvinnliga malmprovare slår sina tennstop mot stenborden så det dånar under takvalvet.'
      },
      hogtid: {
        namn: 'De Sju Klanernas Smidesmässa',
        intervall: 7, offset: 0,
        beskrivning: 'Varje klan visar upp sitt främsta mästerstycke i stål och himmelsjärn på Malmvågarnas Torg. Smederna tävlar i pricksäkerhet vid städet medan öltunnor slås upp gratis för alla hantverkare.',
        bonusText: 'Den som kan hantera hammare eller värdera metall kan tjäna stort under mässan.',
        fard: 'hantverk', sv: 9, silver: [12, 19], xpFard: 'hantverk'
      },
      kvarter: [
        {
          id: 'smideshallen', namn: 'Stora Smideshallen & Himmelsjärnsugnarna', underrubrik: 'Gnistregn, dubbla blåsbälgar & sjungande städ', ikon: '⚒️',
          beskrivning: 'Under ett trettio alnar högt granitvalv lyser fyrtio ässjor som röda ögon genom rök och gnistmoln. Klanernas främsta smeder svänger tunga glödhammare i takt medan lärlingar trampar de manshöga blåsbälgarna. Varje slag får bergväggen att svara med en ren, djup metallklang som känns ända in i revbenen.',
          aktivitet: { knapp: 'Arbeta vid en ässja och forma stål (Hantverk · sv 9)', typ: 'prov', fard: 'hantverk', sv: 9, xp: 2, silver: [10, 16],
            lyckad: 'Din klinga slår gnistor utan en enda spricka i härdningen. Mästersmeden nickar kort — högsta beröm i Malgurd — och betalar i rent silver.',
            miss: 'Hettan är våldsam och järnet blir för skört, men bara en timme vid bälgarna lär dig mer än veckor på egen hand.' }
        },
        {
          id: 'klangatan', namn: 'Klanernas Trappgata & Granitarkaden', underrubrik: 'Pelarsalar, klanbaner & brummande marknadsvalv', ikon: '🏛️',
          beskrivning: 'Den breda huvudgatan löper i breda stenterrasser rätt in i berget, flankerad av höga pelare behängda med de sju klanernas vävda baner i rött, järngrått och guld. I varje nisch ligger verkstäder för låssmeder, brynjemakare, stenslipare och ölbryggare, och sorlet från tusentals röster bär långt under de upplysta valven.',
          aktivitet: { knapp: 'Köpslå med klanernas ädelstens- och järnhandlare (Handel · sv 9)', typ: 'prov', fard: 'handel', sv: 9, xp: 2, silver: [10, 15],
            lyckad: 'Du förmedlar en affär mellan en klanköpman och en resande från Bragenor och håvar in en fin mellanhandspeng.',
            miss: 'Klanfolket viker inte en tum på vikten, men du bjuds på stark öl och nyttiga tips om var malmpriserna är högst.' }
        },
        {
          id: 'malmvagarna', namn: 'Malmvågarnas Torg & Gruvhissarna', underrubrik: 'Järnvinschar, malmkärror & ropande vågmästare', ikon: '⛏️',
          beskrivning: 'Tunga kättingar rasslar oavbrutet när stora träkorgar fulla av glittrande råmalm, urkol och svart skiffer hissas upp ur de djupa schakten under staden. Vågmästare med kopparlod ropar ut vikter och renhetsgrader medan gruvarbetare i sotiga hjälmar kliver av skiftet med skratt och tunga kängor.',
          aktivitet: { knapp: 'Hjälp malmprovarna syna ett rått lass (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [6, 11], foremal: 'urkol',
            lyckad: 'Du skiljer direkt ut den renaste ådran och får både dagspeng och en fin bit urkol som tack.',
            miss: 'Sotet fastnar överallt och proverna är kluriga, men du får ändå skarpare öga för bergens mineraler.' }
        },
        {
          id: 'valdrimyr_galleri', namn: 'Valdrimyrs Minnesgalleri & Stenkrönikan', underrubrik: 'Huggna ättetavlor, tysta lågor & förfädersro', ikon: '🗿',
          beskrivning: 'Bortom larmet från hammare och kärror öppnar sig en stilla, katedralhög gång där hela Skarntals historia står huggen i blankpolerad svart granit. Tysta oljelågor brinner i små skålar framför gamla klanledares namn, och gråhåriga stenhuggare mejslar långsamt in årets nya händelser med varsam hand.',
          aktivitet: { knapp: 'Vandra i tystnad och samla inre stadga (Återhämtning)', typ: 'vila', kp: 4, bonusSlag: 1, xpFard: 'strid',
            lyckad: 'Bergets tunga, orubbliga stillhet sänker axlarna. Du känner dig märkbart starkare och stadigare på handen.' }
        }
      ]
    },

    cavrallon: {
      storlek: 'Mellanstor grottstad · ca 7 500 invånare',
      kultur: 'Grotthamnen under hundra alnar granit & blå lysmossa',
      myller: 3,
      puls: [
        'Utan dagsljus räknas morgonen efter grottklockans tre slag: blå lysmossa glöder klart i takvalvet medan katamaraner skjuter ut genom den halvt dolda havsporten.',
        'Hängbroarna mellan stalaktiterna gungar under silkesvävare och bärare, och nere på trappmarknaden viskas snabba affärer utan tullstämplar i mässingslyktornas sken.',
        'Tidvattnet stiger med ett djupt, ekande sus inne i berget medan kajkrogarna fylls av smugglare, grottlotsar och djärva dykare med nyfångad grottål.',
        'När klockan slår nattvakt dämpas lyktorna så bara det trolska blå ljuset från mossan svävar över vattenspegeln och de tysta bryggorna.'
      ],
      vardshusKultur: {
        ratt: 'Vitlöksstekt grottål, svampbröd & svalt grottbryggt silveröl',
        miljo: 'Borden står på avsatser direkt över det mörka grottvattnet, upplysta av blå lysmossa i glasburkar. Samtalen hålls alltid en ton lägre än på ytan — här hör väggarna allt.'
      },
      hogtid: {
        namn: 'Den Blå Mossans & Tysta Marknadens Natt',
        intervall: 6, offset: 5,
        beskrivning: 'Alla vanliga lyktor släcks så hela grottstaden badar i det blå skenet från hundra tusen mosskluster. Sällsynta varor byter ägare på hängbroarna och smugglarna bjuder på varm krydddryck.',
        bonusText: 'Smugglarmarknaden ger goda fyndchanser för den som har tunga nerver och öga för värde.',
        fard: 'handel', sv: 9, silver: [11, 17], xpFard: 'handel'
      },
      kvarter: [
        {
          id: 'blavalvet', namn: 'Blå Lysmossans Stora Grottkaj', underrubrik: 'Bioluminiscent takvalv, svarta vatten & katamaraner', ikon: '💧',
          beskrivning: 'Hundra alnar under granitberget öppnar sig en väldig sjöhall där hela taket lyser som en främmande vintergata av blå lysmossa. Slanka, snabba smuggelkatamaraner glider nästan ljudlöst in över det bläcksvarta vattnet medan rop och årtak ekar mjukt mellan stenväggarna.',
          aktivitet: { knapp: 'Hjälp grottlotsarna lägga ut nät i djupvattnet (Fiske · sv 9)', typ: 'prov', fard: 'fiske', sv: 9, xp: 2, silver: [7, 12], foremal: 'grottal',
            lyckad: 'Nätet lyfts tungt av en glänsande silverögd grottål! Lotsarna delar glatt vinsten och fångsten med dig.',
            miss: 'Strömmen i havsporten sliter linan ur händerna på dig, men du lär dig läsa grottans dolda virvlar.' }
        },
        {
          id: 'silkesbroarna', namn: 'Silkesvävarnas Hängbroar', underrubrik: 'Blindvävarsilke, korglyftare & svindlande höjder', ikon: '🕸️',
          beskrivning: 'Högt över vattenspegeln hänger hela bostads- och verkstadskvarter fästa med trossar av otroligt starkt blindvävarsilke mellan väldiga droppstenspelare. Små vinschhissar av videkorgar åker oavbrutet upp och ned med varor, och vävarna sitter på luftiga gallerier och spinner skimrande grå linor som bär tio mans vikt.',
          aktivitet: { knapp: 'Skörda lysmossa och hjälp vävarna på galleriet (Örtkunskap · sv 8)', typ: 'prov', fard: 'orter', sv: 8, xp: 2, silver: [7, 11], foremal: 'lysmossa',
            lyckad: 'Med försiktig hand lossar du färsk blå lysmossa utan att skada rottrådarna och får både betalning och en knippa med dig.',
            miss: 'Det svindlar till på den smala gångbron, men vävarna visar dig hur mossan torkas bäst.' }
        },
        {
          id: 'smugglartrappan', namn: 'Smugglarnas Trappmarknad', underrubrik: 'Viskade affärer, mässingslyktor & sällsynta fynd', ikon: '⚖️',
          beskrivning: 'Längs en slingrande stenramptrappa huggen runt hela grottväggen ligger hundratals små stånd tätt inklämda under låga tygskärmar. Här handlas allt som övriga riken belagt med tunga tullar: örtextrakt, obemärkta klingor, kryddor och hemliga färdbrev — alltid med ett snett leende och snabba händer.',
          aktivitet: { knapp: 'Fynda och byt rykten i trappmarknadens skuggor (Handel · sv 9)', typ: 'prov', fard: 'handel', sv: 9, xp: 2, silver: [10, 16],
            lyckad: 'Du känner igen en äkta relik bland billigt skrot och gör dagens bästa affär innan säljaren hinner blinka.',
            miss: 'En slipad skojare är nära att lura på dig färgat glas, men du synar knepet i sista stund och skrattar bort det.' }
        },
        {
          id: 'ekokammaren', namn: 'Eko-kammaren & Grottlotsarnas Sal', underrubrik: 'Tidvattenspuls, tyst lyssnande & sjökort', ikon: '🧭',
          beskrivning: 'Längst in i grottans nordvägg finns en rund kammare där hela Västerhavets rörelse hörs som en långsam, levande andhämtning i klippan. Äldre grottlotsar sitter här med slutna ögon före varje långsegling för att höra om storm väntar utanför mynningen, och på stenväggen finns fem sekels sjövägar inristade.',
          aktivitet: { knapp: 'Lyssna till havets puls och finslipa dina sinnen (Återhämtning)', typ: 'vila', kp: 4, bonusSlag: 1, xpFard: 'vildmark',
            lyckad: 'Bergets lugna, rytmiska sus läker din trötthet och lämnar dig ovanligt skärpt och vaksam.' }
        }
      ]
    },

    veyrdhal: {
      storlek: 'Stor kronstad · ca 9 000 invånare',
      kultur: 'Vedrasils uråldriga kronbyar & skogsväktare',
      myller: 4,
      puls: [
        'Grönt morgonljus silar genom tusenåriga ekkronor medan snidade repbroar fylls av örtplockare, bågmakare och fågelsång från tre våningar av levande trädstad.',
        'Längs de breda grenplattformarna sjuder kommersen: korgar fyllda med veraukada och skogsbär hissas mellan stammarna medan rådsmedlemmar samlas kring linjeträdet Rieldhavr.',
        'Skenet från inglasade lysmosselyktor väcker hela lövtaket till liv som tusen eldflugor, och doften av kåda, rökta örter och varm sav sprider sig i skymningsbrisen.',
        'Natten i kronbyarna är mjuk och vaksam — bara lövens viskning, korta hornstötar mellan utkiksplattformarna och ugglornas djupa rop hörs i mörkret.'
      ],
      vardshusKultur: {
        ratt: 'Glödbakad skuggsvamp, örtkryddat rådjur & ljummen söt savdryck',
        miljo: 'Stugan vilar stadigt i en klyka trettio alnar över skogsbotten. Levande grenar växer rakt genom takstolarna och gästerna talar stilla över lerkoppar och torkade örter.'
      },
      hogtid: {
        namn: 'Rieldhavrs Stora Grensting & Savskörd',
        intervall: 7, offset: 2,
        beskrivning: 'Äldste från hela urskogen stiger upp i linjeträdets krona med facklor av väldoftande kåda. Bågskyttar tävlar mellan grenarna och örtsamlare byter sällsynta extrakt på terrasserna.',
        bonusText: 'Örtkännare och jägare hyllas särskilt och kan vinna både silver och värdefulla örter.',
        fard: 'orter', sv: 8, silver: [9, 15], xpFard: 'orter'
      },
      kvarter: [
        {
          id: 'grenstinget', namn: 'Rieldhavrs Stora Grensting', underrubrik: 'Rådsplattformar, snidade repbroar & urträdet', ikon: '🌳',
          beskrivning: 'I hjärtat av staden breder det väldiga linjeträdet Rieldhavr ut grenar tjocka som stadsgator. Terrasser av oljad ek löper i spiral uppför stammen, förbundna av mjuka repbroar där skogsfolket rör sig med ljudlösa, lätta steg. Här samlas talare, spårare och budbärare under prasslande löv för att avgöra skogens gemensamma ärenden.',
          aktivitet: { knapp: 'Delta i bågskytte och spårartävling (Jakt · sv 8)', typ: 'prov', fard: 'jakt', sv: 8, xp: 2, silver: [8, 13],
            lyckad: 'Din pil sitter tätt vid märket mellan svajande grenar! Skogsväktarna applåderar tyst genom att slå mot sina koger och räcker över prissilvret.',
            miss: 'Vindpusten genom kronorna tar pilen en handsbredd åt sidan, men jägarna visar dig hur de läser bladens rörelser.' }
        },
        {
          id: 'ortterrasserna', namn: 'Lövverkets Ört- och Kådaterrasser', underrubrik: 'Torkställningar, läkesalvor & grönt solsken', ikon: '🌿',
          beskrivning: 'Hela den soliga sydsidan av kronstaden hänger full av flätade torkställningar med skugglavendel, rotkrasse, veraukada och gyllene trädkåda. Luften är så tät av kryddiga, friska dofter att huvudet klarnar efter ett enda andetag, och örtmästare i gröna förkläden väger pulver i små ben-skedar.',
          aktivitet: { knapp: 'Hjälp örtmästarna sortera dagens skörd (Örtkunskap · sv 8)', typ: 'prov', fard: 'orter', sv: 8, xp: 2, silver: [6, 10], foremal: 'veraukada',
            lyckad: 'Ditt säkra öga för mogna blad uppskattas djupt — du får silver och en fin klump äkta veraukada i lön.',
            miss: 'Du blandar ihop två närbesläktade skogsrötter, men mästaren rättar dig vänligt och lär dig känna skillnaden på doften.' }
        },
        {
          id: 'rotstaden', namn: 'Rotstadens Sniderigränder', underrubrik: 'Bågmakare, lackbrynjor & täljda fasader', ikon: '🏹',
          beskrivning: 'Nere mellan de kolossala rötterna på marknivå ligger hantverkarnas rymliga verkstäder skyddade mot regn under naturliga trävalv. Bågmakare böjer seg kärnek över svag glöd, lackmästare stryker blank rotkryparlack över läderkyrasser och barn samlar hyvelspån i stora korgar.',
          aktivitet: { knapp: 'Hjälp bågmakarna polera skaft och remmar (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [7, 12],
            lyckad: 'Hantverkaren berömmer din jämna hand, betalar dig väl och oljar samtidigt in din egen utrustning utan kostnad.',
            miss: 'Träet är hårdare än du trodde, men arbetet i verkstaden stärker både nypor och kunnande.' }
        },
        {
          id: 'lyssnarrundeln', namn: 'Skogsgläntans Lyssnarrundel', underrubrik: 'Källvatten, mossa & urtidens stillhet', ikon: '🍃',
          beskrivning: 'Strax bortom verkstäderna öppnar sig en cirkelrund sänka av mjuk, fuktig mossa kring en iskall skogskälla. Här får ingen bära draget vapen eller höja rösten. Vandrare och trötta spårare sitter tysta på de gamla rötterna medan klart källvatten porlar över stenarna och skogens stillhet lagar slitna nerver.',
          aktivitet: { knapp: 'Drick ur källan och vila under lövvalvet (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 1, xpFard: 'orter',
            lyckad: 'Det kalla källvattnet och skogens djupa frid sköljer bort utmattningen och lämnar dig pigg och klarsynt.' }
        }
      ]
    },

    askravel: {
      storlek: 'Stor fästningsstad · ca 10 000 invånare',
      kultur: 'Smidsfurstinnornas basaltstad under vulkanen Brakko',
      myller: 4,
      puls: [
        'Rödaktig gryning skär genom rökslingorna över Brakkos kam medan hundratals smeder i tunga läderförkläden marscherar ut till glödterrasserna under klara hornsignaler.',
        'Slagg-gatan under sina välvda stenbågar myllrar av malmvagnar, obsidianhandlare, vattenbärare och svavelkokare i ständig, kraftfull rörelse.',
        'När mörkret faller lyser hela basaltfästningen i flammande orange från ugnar, fackelkorgar och heta mineralkällor medan vakttrummor ekar från Askporten.',
        'Natten vibrerar svagt av vulkanens hetta under gatorna; smeder vilar i de ångande badhusen medan basaltklädda väktare håller skarp utkik mot kraterranden.'
      ],
      vardshusKultur: {
        ratt: 'Stark pepprad askgryta, eldbakat tunnbröd & svalt svavelkäll-mjöd',
        miljo: 'Bänkarna är huggna ur svart vulkansten och golvet är naturligt varmt under fotsulorna. Här råder en stolt, rakryggad stämning där varje gäst mäts efter sitt mod och sitt hantverk.'
      },
      hogtid: {
        namn: 'Smidsfurstinnornas Glödnatt',
        intervall: 7, offset: 3,
        beskrivning: 'Hela fästningens fyrtio stora smältugnar öppnas samtidigt mot natthimlen i en gnistkaskad som syns miltals ut över nordvästhavet. Krigare och smeder prövar nya klingor i fackelskenet.',
        bonusText: 'Styrkeprov i kampsport och smide ger både rykte och rundhänt silver.',
        fard: 'strid', sv: 9, silver: [12, 18], xpFard: 'strid'
      },
      kvarter: [
        {
          id: 'glodterrasserna', namn: 'Smidsfurstinnornas Glödterrasser', underrubrik: 'Basaltmurar, obsidianverktyg & eldugnar', ikon: '🔥',
          beskrivning: 'I väldiga trappsteg uthuggna längs bergssluttningen står Askravels berömda utomhusässjor under skyddande järntak. Smidsfurstinnornas mästare arbetar med sällsynt basaltstål och himmelsjärn medan gnistor virvlar ut i den salta havsvinden från nordväst. Luften bränner lätt i näsborrarna av glödande kol, varm metall och ren beslutsamhet.',
          aktivitet: { knapp: 'Pröva din hand vid glödterrassernas städ (Hantverk · sv 9)', typ: 'prov', fard: 'hantverk', sv: 9, xp: 2, silver: [10, 16],
            lyckad: 'Smidsfurstinnans förman synar ditt arbete med skarp blick, nickar gillande och räcker dig välförtjänt silver.',
            miss: 'Vulkanstålet kräver snabbare slag än du är van vid, men värmen och lärdomen sätter sig i armarna.' }
        },
        {
          id: 'urkolsbasaren', namn: 'Urkolsbasaren & Slagg-gatan', underrubrik: 'Täckta stengångar, svavelbalsam & högljudd handel', ikon: '🪨',
          beskrivning: 'För att skydda invånarna mot Brakkos lätta askregn är hela huvudbasaren täckt av breda basaltvalv med höga rökgluggar. Under valven trängs vagnar med glänsande svart urkol, krukor med svavelbalsam, torkade eldsliljor och vapenhandlare som slår två klingor mot varandra för att visa klangen för köparna.',
          aktivitet: { knapp: 'Förhandla om urkol och vulkansalvor (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [8, 13], foremal: 'eldslilja',
            lyckad: 'Du slår en skarp affär mitt i sorlet och får dessutom en färsk, glödorange eldslilja på köpet.',
            miss: 'Askravels köpmän ger inte bort ett halvt mynt i onödan, men du får höra rykten om fyndigheter i bergen.' }
        },
        {
          id: 'askporten', namn: 'Brakkos Vakttorn & Askporten', underrubrik: 'Basaltväktare, övningsgård & vulkanens rökpelare', ikon: '🛡️',
          beskrivning: 'Vid den massiva nordporten vakar stadens elitgarde i tunga basaltplåtar och mäter färgen på röken som stiger över Brakkos kraterkant. På den svarta grusplanen innanför porten övar unga väktare spjutstöt och sköldmur under skarpa kommandon som ekar mellan murarna.',
          aktivitet: { knapp: 'Gå en vänskaplig vapenomgång med vakterna (Närstrid · sv 9)', typ: 'prov', fard: 'strid', sv: 9, xp: 2, silver: [9, 15],
            lyckad: 'Du parerar vaktens tunga stöt med rent fotarbete! Hela övningsgården vrålar av gillande och lägger ihop en hederspeng i silver.',
            miss: 'Träspjutet smäller hårt mot din axel, men vaktkaptenen visar dig direkt hur du sluter luckan i din gard.' }
        },
        {
          id: 'heta_kallorna', namn: 'Heta Källornas Badhus & Smedsvilan', underrubrik: 'Rykande mineralkällor, basaltkar & djup vila', ikon: '♨️',
          beskrivning: 'Under tjocka valv där varma underjordiska ådror bubblar upp ur vulkanberget ligger Askravels berömda badhus. Tjock vit ånga fyller rummen, sotiga smeder och dammiga resenärer sjunker ned till hakan i de mineralrika basaltkaren, och spänningen rinner av musklerna medan kalla vattenskopor bjuds runt.',
          aktivitet: { knapp: 'Bada i de heta mineralkällorna (Stark återhämtning)', typ: 'vila', kp: 7, bonusSlag: 1, xpFard: 'vildmark',
            lyckad: 'Det ångande mineralvattnet drar ut varje värk ur lederna. Du kliver ut ren, utvilad och fylld av ny kraft!' }
        }
      ]
    },

    eryndral: {
      storlek: 'Mellanstor tempelstad · ca 5 500 invånare',
      kultur: 'Klockordens högfjällsstad ovan molnhavet',
      myller: 3,
      puls: [
        'Gryningssolen tänder ett helt hav av moln under stadens terrasser medan silverklockan Skýr-häll ringer in morgonbönen med en ton som dröjer i bergen.',
        'Pilgrimer i väderbitna kappor stiger upp för de tusen stentrapporna, klockgjutare putsar stora bronsformar och doften av fjällörter och rökelse drar genom gränderna.',
        'Storklockan Klár-häll slår tre djupa slag över högfjällen när kvällsskuggorna klättrar uppför bergssidorna och hundratals vaxljus tänds i tempelnischerna.',
        'Stjärnhimlen över Eryndral är kristallklar och svindlande nära; vindspelen sjunger mjukt i fjällbrisen medan nattmunkarna vakar i det öppna koret.'
      ],
      vardshusKultur: {
        ratt: 'Varm fjällripa i örtsoppa, ljust kornbröd & rykande minnesörtste',
        miljo: 'Härbärget hänger över stupet med vida fönster ut mot molnhavet. Pilgrimer, lärda och kringresande spelemän samtalar lågmält vid tända vaxljus och doftande tekannor.'
      },
      hogtid: {
        namn: 'Storklockans & Silverklockans Klockvaka',
        intervall: 7, offset: 6,
        beskrivning: 'Hela Klockorden och hundratals pilgrimer samlas på den öppna molnterrassen när Klár-häll och Skýr-häll stäms samman i skymningen. Varje besökare bjuds på varmt örtte och välsignat bröd.',
        bonusText: 'Den harmoniska vakan skärper sinnet och skänker goda gåvor från klostrets bibliotek.',
        fard: 'orter', sv: 8, silver: [8, 14], xpFard: 'vildmark'
      },
      kvarter: [
        {
          id: 'storklockan', namn: 'Storklockan Klár-hälls Gård', underrubrik: 'Taklöst stenvalv, klangbrons & skyar ovanför', ikon: '🔔',
          beskrivning: 'Högst uppe på Vosstemplets klippa reser sig det berömda taklösa templet, öppet rakt mot himlen så att vinden och ljudet har fri väg över hela norra Altrond. Under en väldig bjälke av järnek hänger Storklockan Klár-häll, grönpatinerad av sekel, medan munkar i askgrå mantlar sopar den ljusa stenläggningen i tyst koncentration.',
          aktivitet: { knapp: 'Lyssna till storklockans slag och hämta skärpa (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 1, xpFard: 'vildmark',
            lyckad: 'Klangvågen går rakt genom bröstet och lämnar en klar, tyst beslutsamhet efter sig — både kropp och tanke återhämtar sig.' }
        },
        {
          id: 'silvergalleriet', namn: 'Skýr-hälls Silvergalleri', underrubrik: 'Vindspel av silver, klangkristaller & skarpa bergsvyer', ikon: '✨',
          beskrivning: 'Längs bergskammen löper ett långt, pelarburet galleri där hundratals små klockor av silver och slipad klangkristall hänger i takbågarna. Minsta fjällvind får hela gången att sjunga i spröda, skiftande ackord medan pilgrimer och handelsmän från dalarna byter sällsynta kristaller och örter vid låga stenbänkar.',
          aktivitet: { knapp: 'Stäm klangkristaller med galleriets mästare (Örtkunskap · sv 9)', typ: 'prov', fard: 'orter', sv: 9, xp: 2, silver: [8, 13], foremal: 'klangkristall',
            lyckad: 'Du hittar den rena tonen i en oslipad kristall! Mästaren ler förvånat och skänker dig både silver och en klingande kristall.',
            miss: 'Kristallen svarar dovt, men munken visar dig med tålamod hur ådrorna i bergstenen ska läsas.' }
        },
        {
          id: 'pilgrimstrappan', namn: 'Pilgrimstrappan & Molnterrassen', underrubrik: 'Tusen trappsteg, rökelse & vandrare från hela landet', ikon: '⛰️',
          beskrivning: 'Som ett vitt band slingrar sig den breda stentrappan ned genom de lätta molnslöjorna. Längs avsatserna vilar pilgrimer med vandringsstavar, gummor skänker upp ångande örtte ur kopparkittlar och små bodar säljer yllesockor, rökelse och handritade böneremsor till dem som just klarat klättringen upp.',
          aktivitet: { knapp: 'Byt berättelser och färdtips med pilgrimerna (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [7, 12],
            lyckad: 'En förmögen köpman på pilgrimsfärd hör dina skildringar av kontinentens vägar och betalar dig varmt för dina råd om säkra pass.',
            miss: 'Pilgrimerna lyssnar vänligt och delar sin färdkost med dig, men deras börsar är tunna.' }
        },
        {
          id: 'klockgjuteriet', namn: 'Klockgjutarnas Högverkstad', underrubrik: 'Leraformar, polerad brons & ljusa ugnsgluggar', ikon: '🏺',
          beskrivning: 'I de skyddade valven under tempelgården pågår ett outtröttligt precisionsarbete. Klockgjutare knådar fin fjällera kring vaxmodeller, polerar nygjutna bronsklockor tills de speglar eldarna och prövar tonhöjden med små träklubbor. Här blandas lukten av bränd lera, bivax och het metall med skratt från lärlingarna.',
          aktivitet: { knapp: 'Hjälp gjutarna putsa och stämma en bronsform (Hantverk · sv 9)', typ: 'prov', fard: 'hantverk', sv: 9, xp: 2, silver: [9, 15],
            lyckad: 'Dina stadiga händer jämnar ut gjutkanten utan en repa — mästargjutaren ger dig god betalning i blankt silver.',
            miss: 'Lerformen spricker lätt i kanten och måste lagas om, men du lär dig massor om metallens klang och tålighet.' }
        }
      ]
    },

    isvaldrim: {
      storlek: 'Mellanstor isfästning · ca 6 000 invånare',
      kultur: 'Rimrådets isfästning & polarhavets fångstfolk',
      myller: 3,
      puls: [
        'Hundra tranlampor kastar varmt bärnstenssken genom Frim-halls blå ispelare medan hundspann skäller ivrigt på fångstgården inför dagens tur ut mot packisen.',
        'I den skyddade glaciärklyftan myllrar jägare i vita pälskappor, slädmakare, bensnidare och skinnhandlare medan vit rök stiger rakt upp ur rökhallarnas skorstenar.',
        'Skymningen färgar hela glaciärväggen djupt violett och guld; jägarna återvänder med tunga kälkar och hela fästningen samlas kring eldkåtorna med heta grytor.',
        'Under grönskimrande norrsken knäpper kylan skarpt i istornen, medan Rimrådets vädervakter läser sprickorna i polarisen från norrskensterrassen.'
      ],
      vardshusKultur: {
        ratt: 'Mustig frimspäcksgryta med halstrad isröding & het björkbarksdryck',
        miljo: 'Tjocka renfällar klär varje bänk och vägg kring den nedsänkta stenärden. Utanför tjuter polarvinden, men här inne är det hett, högljutt och fyllt av jägarhistorier.'
      },
      hogtid: {
        namn: 'Rimrådets Norrskensgille & Slädlopp',
        intervall: 7, offset: 1,
        beskrivning: 'Facklor tänds längs hela glaciärklyftan när jägarna tävlar med lätta benslädar och kastar harpun mot isblock. Rimrådet öppnar sina rökta förråd och bjuder alla gäster vid långeldarna.',
        bonusText: 'Den som utmärker sig i spårning eller vildmarksvana vinner både ära och norrländskt silver.',
        fard: 'jakt', sv: 9, silver: [11, 18], xpFard: 'jakt'
      },
      kvarter: [
        {
          id: 'iskatedralen', namn: 'Rimrådets Stora Iskatedral', underrubrik: 'Uthuggna ispelare, bärnstenslyktor & rådets sal', ikon: '❄️',
          beskrivning: 'Hela katedralen är skuren rakt in i glaciärens urgamla kärnis. Hundratals tranlampor brinner i utgröpta nischer och får de tjocka, genomskinliga väggarna att lysa som varm bärnsten mitt i den blå frosten. Här samlas Rimrådets äldste i vita vinterfällar för att rådslå om isens rörelser, fångstkvoter och nyheter från södern.',
          aktivitet: { knapp: 'Rådgör med Rimrådets vägvisare om nordmarken (Vildmark · sv 9)', typ: 'prov', fard: 'vildmark', sv: 9, xp: 2, silver: [8, 14], bonusSlag: 1,
            lyckad: 'Rådets äldste uppskattar din respekt för kylan, belönar dina sydliga nyheter och lär dig läsa snödrivornas riktning.',
            miss: 'De grånade jägarna muttrar om veklingar från södern, men ger dig ändå ett gott råd om hur man håller tårna varma.' }
        },
        {
          id: 'fangstgarden', namn: 'Harpunjägarnas Fångstgård', underrubrik: 'Hundspann, slädmakare & nyflådda vinterfällar', ikon: '🛷',
          beskrivning: 'På den packade snöplanen i klyftans lä är ljudnivån hög och livfull. Kraftiga polarhundar ylar otåligt framför sina läderselar, jägare slipar benspetsade harpuner och slädmakare böjer lätt björkträ över heta stenar. På träbockar torkar vita pälsar och tunga fläskstycken av frimspäck som håller hela staden mätt genom vintern.',
          aktivitet: { knapp: 'Pröva harpunkast och spårning med jägarna (Jakt · sv 9)', typ: 'prov', fard: 'jakt', sv: 9, xp: 2, silver: [9, 15], foremal: 'isroding',
            lyckad: 'Harpunen sitter rakt i isblockets mitt! Jägarna tjuter av förtjusning, betalar ut vadet och ger dig en stor isröding.',
            miss: 'Kylan gör fingrarna stela så kastet slinter, men jägarna klappar dig på axeln och visar rätt grepp om skaftet.' }
        },
        {
          id: 'rokhallen', namn: 'Glaciärklyftans Rökhall & Värmekällor', underrubrik: 'Pälsdraperier, heta grytor & bensnidare', ikon: '🔥',
          beskrivning: 'Bakom dubbla draperier av tjockt sälskinn öppnar sig stadens gemensamma värmehall. Doften av rökt fisk, varmt späck, kryddade rötter och torr enved sveper emot dig som en varm famn. Kring eldarna sitter hela familjer, lagar pälsstövlar, snidar små djurfigurer i renhorn och sjunger långsamma, rytmiska fångstsånger.',
          aktivitet: { knapp: 'Värm dig vid rökhallens eldar och hämta ny ork (Återhämtning)', typ: 'vila', kp: 6, bonusSlag: 0, xpFard: 'hantverk',
            lyckad: 'Värmen kryper ända in i märgen, frosten tinar ur kläderna och din ork återvänder med full styrka.' }
        },
        {
          id: 'norrskensterrassen', namn: 'Norrskensterrassen & Vädervaktens Torn', underrubrik: 'Is-spanare, benhorn & vy över polarhavet', ikon: '🌌',
          beskrivning: 'En uthuggen utsiktsavsats högt på glaciärens krön, där vädervakter i tjocka vinterfällar håller utkik ut över de drivande isflaken och de frusna farlederna. Härifrån hör man den djupa, knakande sången från hela polarisen — och vid klart väder sveper norrskenet som lysande sjalar rakt över huvudet.',
          aktivitet: { knapp: 'Spana efter stråk och byt skinn med utpostens vakter (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [8, 13],
            lyckad: 'Du förmedlar nyheter om efterfrågan på pälsar söderut och vinner ett bra utbyte från fångstmännens förråd.',
            miss: 'Vinden biter skarpt i kinderna, men utsikten över norra Altrond ger klarhet i planerna.' }
        }
      ]
    },

    kvarnbacken: {
      storlek: 'Livlig landsbygdsstad · ca 2 400 invånare',
      kultur: 'Nedrynns brödkorg, surdegsugnar & marknadsbacke',
      myller: 3,
      puls: [
        'Bageriugnarnas varma doft av nygräddad råglimpa sveper ut över kullarna redan före soluppgången medan bönder kör in sina spannmålskärror till backens torg.',
        'Marknadsbacken surrar av kreaturshandel, äppelmustpressar, korgbindare och gästvänliga skämt mellan Nedrynns pråmkarlar och inlandets mjölnare.',
        'Kring bydammen samlas ungdomar och vandrare med nybakade brödkakor medan aftonsolen färgar de böljande sädesfälten djupt gyllene.',
        'Kvällen är lugn och hemtrevlig — bara syrsor i säden, svagt skratt från Mjölnarens Krog och glöden från bageriets vilande stenugnar.'
      ],
      vardshusKultur: {
        ratt: 'Varm surdegs-råglimpa med brynt smör, rostad kyckling & söt äppelmust',
        miljo: 'Låga vitkalkade väggar, torkade rågkärvar under takbjälkarna och långbord där bönder och förbipasserande resenärer alltid tränger ihop sig för att ge plats åt en till.'
      },
      hogtid: {
        namn: 'Skördebackens Stora Bröd- & Mustfest',
        intervall: 6, offset: 0,
        beskrivning: 'Hela kullen förvandlas till ett långbord av nybakade limpor, krus med färsk must och fiolspel kring kvarnstenen. Alla vandrare hälsas med öppen famn.',
        bonusText: 'Varm mat, god handel och livliga hantverksprov på bytorget.',
        fard: 'hantverk', sv: 7, silver: [7, 12], xpFard: 'hantverk'
      },
      kvarter: [
        {
          id: 'bageriugnarna', namn: 'Surdegsugnarnas Backe', underrubrik: 'Stenugnar, mjölsäckar & nygräddad rågdoft', ikon: '🍞',
          beskrivning: 'Längs den soliga sydsluttningen ryker sju kupolformade stenugnar nästan dygnet runt. Bagare med långa träspadar lyfter ut ångande råglimpor som skickas ända till Umbryt och Bragenor, medan barn springer med varma smakbitar och kärror lossar gyllene säckar med färskmalet mjöl.',
          aktivitet: { knapp: 'Hjälp bagarna elda och lasta brödkärrorna (Hantverk · sv 7)', typ: 'prov', fard: 'hantverk', sv: 7, xp: 2, silver: [5, 9], foremal: 'proviant',
            lyckad: 'Bagarmästaren strålar av glädje, räcker dig silvermynt och lägger en ännu ljummen färdkostlimpa i din ränsel.',
            miss: 'Ugnen är hetare än väntat och du sveder knogarna lätt, men du får ändå en varm brödkant och gott sällskap.' }
        },
        {
          id: 'marknadsbacken', namn: 'Kreaturstorget & Mustpressarna', underrubrik: 'Hästhandlare, äppelkorgar & livligt prutande', ikon: '🍎',
          beskrivning: 'Runt den gamla eken på backens krön trängs bönder från tjugo kringliggande gårdar. Tunga träpressar krossar krispiga höstäpplen till skummande gyllene must, gäss kacklar i flätade burar och handlare klappar på starka packåsnor medan mynt klirrar från hand till hand.',
          aktivitet: { knapp: 'Hjälp till med prutande och varuvärdering (Handel · sv 7)', typ: 'prov', fard: 'handel', sv: 7, xp: 2, silver: [7, 12],
            lyckad: 'Du synar snabbt en frisk åsna och ett parti fin råg, och tacksamma bönder delar vinsten med dig.',
            miss: 'Bönderna har handlat på den här backen i trettio år och skrattar hjärtligt åt ditt försök — men bjuder på ett glas färsk must.' }
        },
        {
          id: 'sadesfalten', namn: 'Gyllene Fälten & Väderkvarnen', underrubrik: 'Knarrande vingar, lärksång & vidsträckt utsikt', ikon: '🌾',
          beskrivning: 'Strax utanför husknutarna breder vidsträckta, böljande sädesfält ut sig kring en hög, spånklädd väderkvarn vars stora segelvingar snurrar lugnt i slättvinden. Här doftar det av varm halm, klöver och frisk jord, och man ser landsvägarna slingra sig miltals bort mot skogarna och floden.',
          aktivitet: { knapp: 'Sök läkeörter och vilda bär längs åkerrenarna (Örtkunskap · sv 7)', typ: 'prov', fard: 'orter', sv: 7, xp: 2, silver: [4, 7], foremal: 'rotkrasse',
            lyckad: 'Längs de solvarma stenmurarna hittar du frisk rotkrasse och fina skogsbär att fylla påsen med.',
            miss: 'Fälten är nyskördade, men promenaden i slättvinden skärper din blick för traktens flora.' }
        },
        {
          id: 'bydammen', namn: 'Bydammens Pilträd & Smedstugan', underrubrik: 'Klingande hovslagare, ankflockar & lugn vila', ikon: '🌿',
          beskrivning: 'Vid foten av kullen hänger hängpilar över en spegelblank damm där byns barn metar och gäss drar långa v-spår i vattnet. Intill ligger bysmedens öppna skjul där gnistor hoppar från hästskor medan gamlingarna sitter på stenbänken i skuggan och berättar gamla skrönor om flodlandet.',
          aktivitet: { knapp: 'Pusta ut i pilträdens skugga vid dammen (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 0, xpFard: 'vildmark',
            lyckad: 'Den fredliga landsbygdsluften och en stunds ostörd vila under pilträden ger ny kraft i benen.' }
        }
      ]
    },

    skarhamn: {
      storlek: 'Livligt kustsamhälle · ca 2 100 invånare',
      kultur: 'Sydvästra uddens fiskeläge, säljägare & båtbyggare',
      myller: 3,
      puls: [
        'Röda och grå sjöbodar speglar sig i morgonstiltjen när tjugo snidade fiskebåtar ror in från sälskären med måsflockar virvlande över relingarna.',
        'Längs de solblekta träbryggorna rensas fisk i rask takt, trankokeriet ryker svagt i vinden och skämt flyger mellan nätbindare och timmermän.',
        'Solen sjunker eldröd i Västerhavet bakom yttersta udden medan näten hissas på höga torkställningar och fiskgummorna kokar soppa i gemensamma kittlar.',
        'Bränningen rullar in med jämnt dån över klapperstenen och små oljelampor vakar i varje köksfönster ut mot det öppna havet.'
      ],
      vardshusKultur: {
        ratt: 'Nyfångad torsksoppa med tångbröd & saltstänkt sjööl',
        miljo: 'Väggarna är klädda med drivved och gamla skeppsnamnbrädor. Det luktar starkt av salt, torkad fisk och nykokt kaffeört, och skrattet sitter löst bland fiskelagen.'
      },
      hogtid: {
        namn: 'Sälskärets Höstfångst & Båtgille',
        intervall: 6, offset: 4,
        beskrivning: 'När höststimmen går in mot udden tänder hela byn strandeldar på klipporna. Båtlagen bjuder på nyhalstrad fångst och tävlar i rodd runt det yttersta skäret.',
        bonusText: 'Rikt fiske och generös gästfrihet längs hela stranden.',
        fard: 'fiske', sv: 7, silver: [7, 13], xpFard: 'fiske'
      },
      kvarter: [
        {
          id: 'sjobodarna', namn: 'Röda Sjöbodarnas Bryggor', underrubrik: 'Fiskrensning, näthängare & tjärade båthus', ikon: '🐟',
          beskrivning: 'Tätt intill varandra på slipade granithällar står sjöbodarna målade i sliten järnoxid och väderbitet grått. Mellan bodarna hänger hundratals meter finmaskiga nät på tork, fiskare skär upp blänkande torsk på saltvittrade bord och tjärdoften blandas med kall, frisk oceanbris.',
          aktivitet: { knapp: 'Rensa fångst och binda nät med fiskelaget (Fiske · sv 7)', typ: 'prov', fard: 'fiske', sv: 7, xp: 2, silver: [6, 10], foremal: 'halstrad_fisk',
            lyckad: 'Fiskarna berömmer dina snabba fingrar och skickar med både silvermynt och en varm, nyrökt fisk.',
            miss: 'Kniven slinter i de hala gälarna, men laget skrattar vänligt och lär dig det rätta snittet.' }
        },
        {
          id: 'trankokeriet', namn: 'Trankokeriet & Båtbyggarstranden', underrubrik: 'Klinkbyggda ekor, kopparkittlar & drivved', ikon: '🛶',
          beskrivning: 'På läsidan av udden stiger fet vit rök från de stora kopparkittlarna där sältalg och fiskolja kokas till lampolja för hela södra kusten. Ett stenkast därifrån snickrar byns båtbyggare lätta, sjödugliga klinkbåtar som står emot Västerhavets hårdaste höstsjö.',
          aktivitet: { knapp: 'Hjälp båtbyggarna klinka och tjära en eka (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [7, 12],
            lyckad: 'Dina jämna nitslag håller skrovet tätt — båtbyggaren betalar dig gott och ger dig vax till egna stövlar.',
            miss: 'Tjäran hamnar mer på ärmen än i nåten, men arbetet ger dig rejäl erfarenhet i kustens hantverk.' }
        },
        {
          id: 'salskarsudden', namn: 'Sälskärets Klipphällar & Utkiken', underrubrik: 'Sjöfågel, bärnstensstränder & vid horisont', ikon: '🌊',
          beskrivning: 'Ytterst på udden rullar långa, salta dyningar rakt in från öppna havet över solvarma klippor. I vikarna nedanför plockar byns barn gyllene ambertång och slät strandbärnsten efter stormarna, medan grå sälar dåsar på de yttre skären och kikar nyfiket upp över vågtopparna.',
          aktivitet: { knapp: 'Sök ambertång och strandfynd längs klipporna (Örtkunskap · sv 7)', typ: 'prov', fard: 'orter', sv: 7, xp: 2, silver: [4, 8], foremal: 'ambertang',
            lyckad: 'Tidvattnet har lämnat ett rikt bälte av färsk ambertång och ett par små bärnstensbitar som genast ger silver.',
            miss: 'Vågorna blöter ned dina stövlar och fynden är knappa, men havsluften klarnar huvudet.' }
        },
        {
          id: 'torkbacken', namn: 'Torkställningarnas Solbacke', underrubrik: 'Vindpinade stugor, ullstickning & havsro', ikon: '⚓',
          beskrivning: 'På den gräsbevuxna kullen bakom hamnen står låga stugor med torvtak och stengärdsgårdar i lä för stormen. Äldre sjömän och gummor sitter på träbänkarna, lagar grova ylletröjor och blickar ut över havet medan solen värmer husväggarna och vinden bär saltstänk genom luften.',
          aktivitet: { knapp: 'Ta en kopp varm tångbuljong och vila i lä (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 0, xpFard: 'fiske',
            lyckad: 'Den salta buljongen och samtalet i solbacken värmer hela kroppen och skänker god återhämtning.' }
        }
      ]
    },

    askudden: {
      storlek: 'Tät kust- & fyrby · ca 1 900 invånare',
      kultur: 'Nordvästra basaltkusten, svavelkällor & askväktare',
      myller: 3,
      puls: [
        'Svavelånga från de varma strandkällorna blandas med morgondimman medan fyrvaktarna släcker den höga eldkorgen och båtarna drar ut från den svarta viken.',
        'Längs de mörka stengatorna torkar röda eldsliljor i fönstren, smeder lagar harpuner och byborna säljer varma askbalsam-krukor till sjöfolk på väg mot Askravel.',
        'Fyrkullens stora korg flammar upp som en ensam fackla mot det stormiga nordvästhavet medan doften av rökt fisk och varma källor fyller byn.',
        'Bränningarna dånar mot basaltklipporna och ett svagt glödsken bortåt vulkanen Brakko färgar molnens undersida i kopparrött över de sovande stugorna.'
      ],
      vardshusKultur: {
        ratt: 'Rökt basalt-torsk, hett kryddbröd & mörkt källöl',
        miljo: 'Huset vilar stadigt mot en svart klipprygg med fönsterluckor av tjock ek. Sjöfarare från Dimmön och budbärare från Askravel trängs nära den varma stenugnen.'
      },
      hogtid: {
        namn: 'Fyrkullens & Glödvindens Afton',
        intervall: 6, offset: 2,
        beskrivning: 'Byborna tänder små svavelfacklor längs hela den svarta stranden för att hedra sjömännen på nordvästhavet och delar ut heta salvor och nyrökt fångst.',
        bonusText: 'Varm gemenskap och chans att byta till sig värdefulla örter och silver.',
        fard: 'orter', sv: 8, silver: [7, 13], xpFard: 'orter'
      },
      kvarter: [
        {
          id: 'fyrkullen', namn: 'Fyrkullens Eldkorg & Vaktstuga', underrubrik: 'Hög utkik, kolkorgar & havsdimma', ikon: '🔥',
          beskrivning: 'På uddens högsta basaltknalle brinner en väldig järnkorg fylld med urkol som leder skepp säkert förbi de sylvassa reven utanför nordvästkusten. Fyrvaktarna vakar här i långa skift, slår varningstrummor i dimma och spanar ut mot Brakkos Askspira och Dimmöns mörka silhuett.',
          aktivitet: { knapp: 'Hjälp vaktlaget bära urkol och spana mot havet (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [7, 11], bonusSlag: 1,
            lyckad: 'Du arbetar stadigt i den vassa havsvinden — fyrvaktarna belönar dig med silver och delar med sig av säkra sjö- och landmärken.',
            miss: 'Sotet och sjöröken svider i ögonen, men utkikspasset härdar både balans och syn.' }
        },
        {
          id: 'svavelkoket', namn: 'Svavelkällornas Balsambodar', underrubrik: 'Ångande pölar, eldsliljor & läkande salvor', ikon: '🧪',
          beskrivning: 'Där heta underjordiska rännilar bryter fram genom den svarta sanden har byns läkekunniga byggt låga stenskjul. Här blandas gult svavelpulver, krossade eldsliljor och sältran till berömda värmebalsamer som håller kylan borta från lederna långt uppe i norr.',
          aktivitet: { knapp: 'Hjälp balsamkokarna skörda och blanda örter (Örtkunskap · sv 8)', typ: 'prov', fard: 'orter', sv: 8, xp: 2, silver: [6, 10], foremal: 'eldslilja',
            lyckad: 'Blandningen blir precis lagom tjock och doftande! Du får både silver och en fin eldslilja som tack.',
            miss: 'Ångan är stark och gör det svårt att måtta rätt, men du lär dig grunderna i svavelbalsam.' }
        },
        {
          id: 'basaltviken', namn: 'Svarta Vikens Landningsplats', underrubrik: 'Vrakbärgare, klinkbåtar & tunga linor', ikon: '⚓',
          beskrivning: 'I en smal, djup ränna mellan svarta klippväggar dras fiskebåtar och fraktsnipor upp på rullstockar för att undgå bränningen. Bärgare sorterar drivved, kopparbeslag och ankarkedjor från skepp som förlist längre ut mot Dimmön, medan fiskare byter torsk mot kol från inlandet.',
          aktivitet: { knapp: 'Hjälp båtlagen dra upp fångst och bärgning (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [6, 11],
            lyckad: 'Dina stadiga tag i linan räddar en tung båt från en tvär brytsjö, och skepparen belönar dig rundhänt.',
            miss: 'Kallt skum sköljer över knäna, men du vinner kamratskap och ny vana vid svår strandning.' }
        },
        {
          id: 'varma_pöl', namn: 'Klippskrevans Varma Havsbad', underrubrik: 'Naturlig varm källa i lä för vinden', ikon: '♨️',
          beskrivning: 'Undanskymd bakom två lutande basaltblock samlas ljummet, mineralrikt källvatten i en naturlig skål precis ovanför bränningen. Byborna går hit i skymningen för att tvätta bort sot och salt medan havet dånar tryggt några steg nedanför.',
          aktivitet: { knapp: 'Sjunk ned i den varma klippkällan (Återhämtning)', typ: 'vila', kp: 6, bonusSlag: 0, xpFard: 'vildmark',
            lyckad: 'Kontrasten mellan den kalla havsbrisen och det heta källvattnet fyller hela kroppen med ny styrka.' }
        }
      ]
    },

    koppargapet: {
      storlek: 'Myllrande bergs- & passstad · ca 3 200 invånare',
      kultur: 'Trimfjälls kopparpass, smältugnar & karavanväktare',
      myller: 3,
      puls: [
        'Grönblå rökslingor stiger ur kopparugnarna i gryningen medan mulkaravaner från Askravel och Skarntal möts på den smala stenbron över klyftan.',
        'Hela bergspasset ekar av klirret från malmhackor, hästskor mot grus och livliga rop när smältmästare väger nyblanka koppartackor.',
        'Fackelkorgar tänds längs bergsväggen som ett glödande halsband genom passet, och krogen fylls av sotiga arbetare och vaktkarlar med tunga säckar.',
        'Nattvinden visslar högt genom Koppargapets ravin medan ugnarnas efterglöd värmer de tätt sammanbyggda stenhusen längs klipphyllorna.'
      ],
      vardshusKultur: {
        ratt: 'Tjock bergssoppa på rotsaker & rökt vilt med mörkt pass-öl',
        miljo: 'Hela härbärget är byggt rakt över en klippavsats med kopparlampor som speglas i takbjälkarna. Malmhandlare och karavanväktare utbyter färska rykten om bergspassen.'
      },
      hogtid: {
        namn: 'Koppartackans & Passväktarnas Gille',
        intervall: 6, offset: 5,
        beskrivning: 'När månadens stora smältning tappas ur huvudugnen samlas hela byn med glödande lyktor, trummor och stark dryck för att fira säkra vägar mellan vulkanlandet och klanhallarna.',
        bonusText: 'Hantverkare och handlare har ypperligt tillfälle att tjäna extra silver.',
        fard: 'hantverk', sv: 8, silver: [9, 14], xpFard: 'hantverk'
      },
      kvarter: [
        {
          id: 'smaltugnarna', namn: 'Gröna Rökens Smältugnar', underrubrik: 'Koppartackor, glödande formar & ugnsskötare', ikon: '⚒️',
          beskrivning: 'Längs klyftans norra vägg står tolv höga stenugnar vars grönskiftande rökslingor syns på mils avstånd. Arbetare med långa järntänger häller flytande, gnistrande koppar i sandformar medan vattenhjul driver de tunga bälgarna med ett jämnt, flämtande sus.',
          aktivitet: { knapp: 'Hjälp smältmästarna tappa och stämpla tackor (Hantverk · sv 8)', typ: 'prov', fard: 'hantverk', sv: 8, xp: 2, silver: [8, 14],
            lyckad: 'Tackorna stelnar rena och jämna under din vaksamma hand — förmannen betalar dig i blankt silver.',
            miss: 'Slaggen brinner fast i skopan, men du lär dig se när kopparn har rätt temperatur.' }
        },
        {
          id: 'passbron', namn: 'Klyftans Stenbro & Karavantullen', underrubrik: 'Tät vagnstrafik, packåsnor & fjällguider', ikon: '🌉',
          beskrivning: 'Den gamla, höga stenbron är enda vägen mellan Askravels vulkanhalvö och Skarntals riken. Här trängs klövjade åsnor, tunga malmvagnar och vandrare i tjocka mantlar, medan fjällguider ropar ut dagens väderläge över högpassen och hovslagare lagar spruckna vagnshjul vid brofästet.',
          aktivitet: { knapp: 'Hjälp en malmkaravan över den trånga passbron (Vildmark · sv 8)', typ: 'prov', fard: 'vildmark', sv: 8, xp: 2, silver: [7, 12],
            lyckad: 'Med lugn röst och stadigt grepp leder du de skrämda dragdjuren rakt genom trängseln och får varm belöning.',
            miss: 'En axel kärvar mitt på bron så det blir kö, men du får ändå några slantar och god vana vid bergsvägar.' }
        },
        {
          id: 'gruvtrappan', namn: 'Koppargruvans Schaktgård', underrubrik: 'Malmkärror, lyktmakare & glimmande ådror', ikon: '⛏️',
          beskrivning: 'På en smal hylla högre upp i ravinen öppnar sig de gamla gruvgångarna stöttade med tunga lärkstockar. Gruvkarlar i sotiga mössor bär ut korgar fulla av grönaktig kopparmalm, lyktmakare fyller små mässingslampor och kring eldtunnor byts skämt och torkat kött mellan skiften.',
          aktivitet: { knapp: 'Värdera fynd och pruta på kopparmarknaden (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [8, 13],
            lyckad: 'Du synar ett parti finkornig malm som övriga missat och kammar hem en snygg vinst.',
            miss: 'Gruvfolket är slipade förhandlare, men de tipsar dig om vilka städer som betalar bäst för metall just nu.' }
        },
        {
          id: 'vaktelden', namn: 'Passväktarnas Vakthäll', underrubrik: 'Varm vakteld, svärdsslipning & klara bergsvyer', ikon: '🛡️',
          beskrivning: 'Vid en skyddad bergsskreva ovanför bron brinner alltid passväktarnas gemensamma stockeld. Här slipar karavanvakter sina klingor, kokar starkt fjällte i sotiga bleckmuggar och blickar ut över de dramatiska dalarna ned mot både vulkanfälten och Trimfjälls toppar.',
          aktivitet: { knapp: 'Vila vid vaktelden och lyssna på fjällväktarna (Återhämtning)', typ: 'vila', kp: 5, bonusSlag: 1, xpFard: 'strid',
            lyckad: 'Värmen från stockelden och vakternas lugna gemenskap ger både ny styrka och skarpare vaksamhet.' }
        }
      ]
    },

    norrhamn: {
      storlek: 'Tuff fångst- & hamnstad · ca 2 300 invånare',
      kultur: 'Nordöstra iskustens valfångare, skinnhandlare & isbrytare',
      myller: 3,
      puls: [
        'Tunga isbrytarbåtar knakar loss ur strandisen i det bleka morgonljuset medan fångstlag drar slädar fyllda med skinn, renhorn och isröding in mot kajen.',
        'Runt skeppsslipen och pälshallen är det full fart: rop på norrländsk dialekt, knarrande vinschlinor, rökta fiskspett över glödande tunnor och köpmän från söder som fryser i sina kappor.',
        'Tranlyktorna lyser som gyllene prickar genom yrande snö över hamnen medan hela staden drar sig in mot rökhusen och Harpunens & Eldens Stuga.',
        'Havsisen sjunger och knakar långt ute i bukten, polarstjärnorna brinner knivskarpt ovanför taken och vakthundar svarar varandra genom natten.'
      ],
      vardshusKultur: {
        ratt: 'Rökt sälbiff, nyhalstrad isröding & stark varm enbärsdryck',
        miljo: 'Stockväggarna är täta av mossa, elden dånar i en stor järnkamin och gästerna slår av snön från sina tunga pälsar medan skratt och gamla fångstvisor fyller rummet.'
      },
      hogtid: {
        namn: 'Isbrytarnas & Fångstskeppens Hemkomstgille',
        intervall: 6, offset: 3,
        beskrivning: 'När fångstbåtarna kommer in före drivisen tänder hela Norrhamn tunneldar längs kajen. Skinn handlas högljutt i fackelskenet och alla får en skål het fångstgryta.',
        bonusText: 'Jägare och skinnhandlare har gyllene läge till både silver och troféer.',
        fard: 'jakt', sv: 8, silver: [9, 15], xpFard: 'jakt'
      },
      kvarter: [
        {
          id: 'skeppsslipen', namn: 'Isbrytarnas Skeppsslip', underrubrik: 'Järnskodda stävar, vinschlinor & tunga skrov', ikon: '⛵',
          beskrivning: 'På grova, isbelagda timmerräler dras Norrhamns breda, järnskodda fångstskepp upp ur vattnet för översyn. Skeppstimmermän med tjocka tumvantar slår nya järnbeslag längs stävarna för att de ska klyva packisen, medan sjömän skrapar bort tjock rimfrost och sjunger taktfasta halarvisor.',
          aktivitet: { knapp: 'Hjälp fångstlagen vinscha in ett skrov (Fiske · sv 8)', typ: 'prov', fard: 'fiske', sv: 8, xp: 2, silver: [7, 12], foremal: 'isroding',
            lyckad: 'Skrovet glider rent upp på bädden under dina stadiga tag. Skepparen skänker dig både silver och en frusen isröding.',
            miss: 'Isen är förrädiskt hal under stövlarna, men skeppslaget skrattar gott och bjuder på varm dryck.' }
        },
        {
          id: 'palshallen', namn: 'Pälshallen & Skinnhandlarnas Torg', underrubrik: 'Vinterfällar, renhorn & långväga köpmän', ikon: '🧥',
          beskrivning: 'I en väldig, låg timmerhall klädd med torvtak samlas jägare från hela nordöstra tundran med slädar lastade av vita vinterfällar, rimulvsskinn, renhorn och klara tranflaskor. Uppköpare ända från Bragenor och Umbryt drar med fingrarna genom pälsarna och väger upp tunga silvermynt i skenet från talgljus.',
          aktivitet: { knapp: 'Syna pälsar och förmedla en affär (Handel · sv 8)', typ: 'prov', fard: 'handel', sv: 8, xp: 2, silver: [9, 14],
            lyckad: 'Du bedömer kvaliteten på en bunt fina vinterfällar helt rätt och får en generös förmedlingspeng.',
            miss: 'Nordlandets jägare släpper inte ifrån sig billigt, men du får reda på var de bästa jaktmarkerna ligger.' }
        },
        {
          id: 'isvaksbryggan', namn: 'Isvakarnas & Harpunmännens Udde', underrubrik: 'Uppborrade vakar, benspjut & snöspår', ikon: '🧊',
          beskrivning: 'Utanför hamnens yttersta pir öppnar sig en bred rand av kärnis där tiotals fiskare sitter på små renskinnsbänkar kring runda vakar. Små vindskydd av segelduk fladdrar i snålblåsten, och mellan vakarna löper hundspann med färsk fångst och glada tillrop rakt in mot rökhusen.',
          aktivitet: { knapp: 'Spåra och pröva fångstlyckan vid isvakarna (Jakt · sv 8)', typ: 'prov', fard: 'jakt', sv: 8, xp: 2, silver: [6, 11],
            lyckad: 'Du hjälper ett jaktlag säkra en rik fångst vid iskanten och får en fin del av dagens vinst.',
            miss: 'Kylan kryper innanför handskarna, men isfiskarna visar dig hur man håller vaken öppen i snöyran.' }
        },
        {
          id: 'rokhuset', namn: 'Tork- och Rökhusens Värmegård', underrubrik: 'Rykande alved, sältran & varma samtal', ikon: '🔥',
          beskrivning: 'Mellan fyra långa timmerhus stiger tät, väldoftande rök av björk- och enved rakt upp i den klara polarluften. Inne i den varma förstugan sitter byns äldre och reparerar pälskappor, kokar starkt enbärste och tar emot frusna vandrare med öppna händer och heta träskålar.',
          aktivitet: { knapp: 'Tina upp vid rökhusets glöd och hämta ork (Återhämtning)', typ: 'vila', kp: 6, bonusSlag: 0, xpFard: 'vildmark',
            lyckad: 'Den starka värmen och doften av enved driver bort kylan ur hela kroppen — du känner dig helt återhämtad.' }
        }
      ]
    }
  };

  function hamtaStadProfil(platsId) {
    return STAD_PROFILER[platsId] || null;
  }

  function hamtaAktivHogtid(platsId, dag) {
    const prof = STAD_PROFILER[platsId];
    if (!prof || !prof.hogtid) return null;
    const h = prof.hogtid;
    const arIdag = ((dag + (h.offset || 0)) % (h.intervall || 7)) === 0;
    return arIdag ? h : null;
  }

  function hamtaDygnPuls(platsId, passIdx, vaderNamn) {
    const prof = STAD_PROFILER[platsId];
    if (!prof || !prof.puls) return '';
    const base = prof.puls[Math.max(0, Math.min(3, passIdx || 0))] || prof.puls[0];
    return base;
  }

  // Myllrande, kulturspecifika gatuscener när spelaren strövar i stadens folkmyller!
  function genereraGatuScen(plats, state, markeMap) {
    const prof = STAD_PROFILER[plats.id];
    const kvarter = prof ? slump(prof.kvarter) : { namn: `${plats.namn}s torg` };
    const harMarke = (state.kronikemarken || []).length > 0;
    const slumpMarke = harMarke ? markeMap[slump(state.kronikemarken)] : null;

    const pool = [
      {
        rubrik: `Folkmyller vid ${kvarter.namn}`,
        text: `Trängseln i ${kvarter.namn} är tät idag: kärror, korgbärare, skrattande barn och högljudda handelsmän från hela ${plats.namn} flyter samman som en levande flod mellan husväggarna. Mitt i vimlet tappar en åldrad hantverkare en tung kista full av verktyg och sällsynta småflaskor precis när en skenande packåsna pressar sig förbi genom gränden.`,
        val: [
          {
            text: 'Kasta dig fram, rädda kistan och lugna packåsnan innan något krossas',
            fardighet: 'vildmark', svarighet: 8,
            lyckad_text: `Med ett vant tag om grimman stannar du åsnan en handsbredd från kistan. Åskådarna kring ${kvarter.namn} jublar, och den lättade hantverkaren lägger både silvermynt och ett varmt tack i din hand medan ryktet om din rådighet sprider sig i gränden.`,
            lyckad_effekt: { silver: slumpInt(7, 12), rykte: 1 },
            misslyckad_text: 'Åsnan sliter sig en bit och en av verktygslådorna studsar mot ditt knä, men de flesta flaskorna klarar sig och hantverkaren tackar dig ändå med några små slantar.',
            misslyckad_effekt: { silver: 3, kp: -1 }
          },
          {
            text: 'Hjälp stillsamt till att samla upp sakerna och hör dig för om dagens nyheter',
            resultat_text: `Ni plockar tillsammans upp verktygen ur gruset medan myllret rullar vidare runt er. Hantverkaren bjuder på en nypa gott lokalt skvaller och ett par silvermynt för din vänlighet.`,
            effekt: { silver: 4, rykte: 1 }
          }
        ]
      },
      {
        rubrik: `Gatuutropare och gillesgräl i ${plats.namn}`,
        text: `Vid ett upplyst hörn intill ${kvarter.namn} har en stor klunga stadsbor samlats kring två högröstade mästare ur stadens gillen som råkat i skarpt ordbyte om priset på en nyanländ last från grannriket. Åhörarna tar parti med glada tillrop, vadslagning och skarpa skämt — och plötsligt vänder sig båda sidor mot dig som neutral, berest främling för att fälla utslaget.`,
        val: [
          {
            text: 'Fäll ett välavvägt, skäligt utslag med stöd av din kännedom om Altronds handel',
            fardighet: 'handel', svarighet: 8,
            lyckad_text: 'Dina sakliga argument får båda mästarna att tystna, se på varandra och till slut skaka hand över tunnan! Folkmassan applåderar och båda gillena lägger sin del i en skälig mäklarlön till dig.',
            lyckad_effekt: { silver: slumpInt(9, 15), rykte: 2 },
            misslyckad_text: 'Båda sidor fnyser åt ditt förslag och fortsätter gräla ännu högre, men åhörarna skrattar gott och någon sticker ändå åt dig en mugg varm dryck.',
            misslyckad_effekt: { kp: 2 }
          },
          {
            text: 'Skratta bort tvisten, bjud på en historia från vägarna och smyg vidare i myllret',
            resultat_text: 'Ditt goda humör får den heta stämningen att lätta på ett ögonblick, och du lämnar hörnet med lättare steg och några varma ord i ryggen.',
            effekt: { kp: 2, rykte: 1 }
          }
        ]
      },
      {
        rubrik: `Kringresande gatumusikanter & berättare`,
        text: `På en öppen stenplats i ${kvarter.namn} har tre musikanter med luta, handtrumma och benflöjt dragit ihop en hel halvcirkel av stadsbor som klappar takten.${slumpMarke ? ` Plötsligt väver sångerskan in en strof som tydligt syftar på ditt eget rykte — ”${slumpMarke.namn}” — och flera blickar i mängden söker sig nyfiket mot ditt ansikte!` : ' Sången handlar om Altronds gamla riken och får både arbetare och köpmän att stanna upp en stund mitt i jäktet.'}`,
        val: [
          {
            text: 'Kasta ett par silvermynt i deras mössa och delta i ringen',
            resultat_text: slumpMarke
              ? `Musikanterna bugar djupt när de känner igen dig! Hela torget hurrar, en bagare trycker ett nybakat bröd i din hand och ditt rykte i ${plats.namn} stiger tydligt.`
              : `Sången och glädjen på torget lyfter humöret i hela kroppen. Folket runt omkring ler varmt mot dig och bjuder på färdkost ur sina korgar.`,
            effekt: { silver: -2, kp: 4, rykte: slumpMarke ? 2 : 1, foremal: 'proviant' }
          },
          {
            text: 'Lyssna en stund från skuggan av en husknut och njut av stadens puls',
            resultat_text: `Du lutar dig mot den varma stenväggen och låter musiken, dofterna och de mångskiftande rösterna i ${plats.namn} skölja bort resans trötthet.`,
            effekt: { kp: 3 }
          }
        ]
      },
      {
        rubrik: `Snabba fingrar i trängseln`,
        text: `När en procession med tunga varukärror tvingar hela folkmassan samman i den smala passagen vid ${kvarter.namn} känner du ett fjäderlätt ryck mot din bältespung. En snabbfotad ficktjuv i sliten huva försöker just glida in bland tygstånden två steg framför dig — men har ännu inte kommit utom räckhåll.`,
        val: [
          {
            text: 'Genskjut tjuven blixtsnabbt mellan stånden innan hen försvinner',
            fardighet: 'jakt', svarighet: 8,
            lyckad_text: 'Du kliver rakt i vägen bakom ett fiskstånd och griper handleden i flykten! Tjuven släpper genast din pung — tillsammans med en liten stulen silverbrosch som en tacksam köpman strax löser in mot hittelön.',
            lyckad_effekt: { silver: slumpInt(8, 13), rykte: 1 },
            misslyckad_text: 'Tjuven slinker som en ål under en presenning med ett par av dina mynt innan du hinner fram, och folkmassan sluter sig över spåret.',
            misslyckad_effekt: { silver: -4 }
          },
          {
            text: 'Slå larm med hög röst och håll hårt i din egen packning',
            resultat_text: 'Ditt skarpa rop får tjuven att tvärstanna, släppa taget om din pung och springa tomhänt ned mot sidogränden. En köpman tackar dig för varningen med en färsk ranson.',
            effekt: { foremal: 'proviant' }
          }
        ]
      },
      {
        rubrik: `Kulturell procession genom ${plats.namn}`,
        text: `Trummor och mässingsklockor får sorlet kring ${kvarter.namn} att skifta ton när en färggrann lokal procession skrider fram längs huvudgatan — prydd med ${prof ? prof.kultur.toLowerCase() : 'stadens'} egna tecken, väldoftande rökelse och banderoller. Husmödrar, barn och hantverkare kantar trapporna, strör gröna kvistar på gatstenarna och bjuder förbipasserande ur stora trästop.`,
        val: [
          {
            text: 'Följ processionen en bit och hedra stadens sed med vördnad',
            resultat_text: `Stadsborna märker med glädje att en främling visar aktning för deras kultur. En äldre kvinna räcker dig en väldoftande örtknippa och önskar dig säkra vägar genom hela Altrond.`,
            effekt: { kp: 4, rykte: 1, foremal: 'ambertang' }
          },
          {
            text: 'Hjälp till att hålla ordning och bära en tung fackelkorg längs ledet',
            fardighet: 'vildmark', svarighet: 8,
            lyckad_text: 'Din stadiga hållning under hela vägen genom gatorna gör starkt intryck — gillesäldsten skänker dig hedersgåva i silver och stadens invånare hälsar dig vid namn.',
            lyckad_effekt: { silver: slumpInt(7, 11), rykte: 2 },
            misslyckad_text: 'Korgen är tung i trängseln och ryggen värker lite efteråt, men skratten och gemenskapen värmer hela kvällen.',
            misslyckad_effekt: { rykte: 1 }
          }
        ]
      }
    ];

    return slump(pool);
  }

  return {
    STAD_PROFILER,
    hamtaStadProfil,
    hamtaAktivHogtid,
    hamtaDygnPuls,
    genereraGatuScen
  };
})();
