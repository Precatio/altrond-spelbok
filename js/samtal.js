/**
 * samtal.js
 * Interaktiv dialog-, vägfarar-, lärdoms- och berättarmotor för ALTROND · Fria stigar.
 * Möjliggör levande möten längs resvägar och i städer där spelaren kan:
 * - prata om aktuella rykten & verkliga handelstips
 * - dela med sig av egna upplevelser (besökta platser, landmärken, vidunder, krönikemärken)
 * - lära sig nya knep av dem man möter
 * - lära ut egna färdigheter (om nivån är tillräckligt hög) och få betalt i silver
 * - byta proviant, fångst och varor direkt vid vägkanten
 */

const SamtalsMotor = (() => {
  function slump(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function slumpInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  // Vad var och en av de 8 namngivna karaktärerna gärna vill lära sig (och betalar för!)
  const NPC_VILL_LARA = {
    halgir: { fardighet: 'strid', minNiva: 4, lon: 14, anledning: 'att värja pråmen och lasten när hamnbusar smyger längs Vatflodens vasskanter' },
    svala:  { fardighet: 'jakt', minNiva: 4, lon: 15, anledning: 'att skaffa eget vilt under långa kartläggningar långt bortom städernas värdshus' },
    orva:   { fardighet: 'handel', minNiva: 4, lon: 13, anledning: 'att inte bli lurad av slugt stadsfolk när hon säljer sina sällsynta rötter och brygder' },
    bram:   { fardighet: 'orter', minNiva: 4, lon: 15, anledning: 'att känna igen de läkande mossor och örter som lindrar gruvhosta i schakten' },
    tove:   { fardighet: 'vildmark', minNiva: 4, lon: 14, anledning: 'att klara sig till fots över karga kusthedar när stormarna stänger alla båtleder' },
    keld:   { fardighet: 'fiske', minNiva: 4, lon: 14, anledning: 'att skaffa färsk fisk längs basaltkusten utan att alltid behöva köpa dyr torkad mat' },
    yrsa:   { fardighet: 'hantverk', minNiva: 4, lon: 16, anledning: 'att laga sprickor i slädmedar, läderremmar och harpunskaft ute på packisen' },
    rurik:  { fardighet: 'strid', minNiva: 4, lon: 15, anledning: 'att hålla en resestav som försvar när skuggor följer honom över ensliga vägar' }
  };

  // 10 färgstarka vägfarare man kan stöta på under flerdagarsresor över Altrond!
  const VAGFARARE = [
    {
      id: 'vf_larling_kartritare',
      namn: 'Elin av sjätte piren',
      titel: 'Ung kartritarlärling på fältvandring',
      biomer: ['kust', 'flod', 'hogland', 'ruin'],
      utseende: 'Bläckfläckade fingrar, ett slitet mässingsrör över axeln och en skissbok full av kustlinjer.',
      intro: 'Vid en väderbiten milsten sitter en ung kvinna på huk med kolstift och pergament och försöker rita in krönet på horisonten innan ljuset skiftar. När hon hör dina steg lyfter hon blicken med ett trött men vaket leende och vinkar dig närmare lägerstenen.\n\n”Det är långt mellan folk på den här sträckan idag,” säger hon och blåser koldamm från kanten av arket. ”Har du vandrat långt, eller bär du kanske nyheter från de andra rikena? Jag betalar gärna en slant om du kan lära mig lite verklig stigfinnarkonst — tornets böcker säger märkvärdigt lite om hur man faktiskt hittar lä i regn.”',
      kan_lara_ut: { fardighet: 'handel', pris: 9, text: 'Elin slår upp sina noggranna tabeller över tullar, mått och köpmansskrå i Altronds hamnar. Under en stilla rast vid milstenen visar hon dig hur skeppare och torgfogdar värderar vikter, och vilka ord som får en motsträvig köpman att sänka priset utan gräl.' },
      vill_lara: { fardighet: 'vildmark', minNiva: 3, lon: 11 },
      koper_tagg: 'orter',
      saljer_id: 'proviant',
      saljer_pris: 4,
      rykten: [
        'Umbriatornets äldre mästare sägs leta efter vandrare som vågat sig ända ut till Sjöborgs sjunkna slott och Vindtemplets ruiner — tydligen ska nya ristningar ha blottats efter sista stormen.',
        'Många resande på landsvägarna talar om att gamla vaktkurer och bortglömda landmärken fortfarande gömmer sjökort och goda fiskevatten för den som tar sig tid att spana från höjderna.'
      ]
    },
    {
      id: 'vf_fiskare_alrik',
      namn: 'Gamle Alrik',
      titel: 'Vandringsfiskare med torkad torsk i korgen',
      biomer: ['kust', 'flod'],
      utseende: 'Lågväxt man i saltstyv oljerock, skarpa rynkor kring ögonen och en knippa askspön på ryggen.',
      intro: 'Längs vägkanten, i lä av en stenmur, sitter en väderbiten gubbe och täljer nya flöten ur torr bark medan en liten kittel puttrar svagt över en handfull drivved. Doften av saltvatten, varm fiskbuljong och sur rök driver mjukt ut mot stigen.\n\n”Sätt dig en stund, vägfarare,” grymtar han vänligt och nickar mot en platt sten mittemot. ”Benen blir stela om man bara knatar på utan ett ord till en medmänniska. Har du gott handlag med kniv eller lagning av redskap, eller vill du hellre lära dig var strömmens storfisk verkligen står?”',
      kan_lara_ut: { fardighet: 'fiske', pris: 8, text: 'Alrik kniper ihop ögonen och visar med sina knotiga fingrar hur man knyter en dubbel löpknut som aldrig glider i kallt vatten, och hur man läser mörka strömvirvlar bakom stenar innan man ens kastar ut linan.' },
      vill_lara: { fardighet: 'hantverk', minNiva: 3, lon: 10 },
      koper_tagg: 'fisk',
      saljer_id: 'halstrad_fisk',
      saljer_pris: 6,
      rykten: [
        'Fiskarna nere vid Skärhamn och Sundvar svär på att silvergäddan går ovanligt grunt i gryningsljuset den här månaden, medan inlandsstäderna som Bragenor och Skarntal betalar hederligt silver för varje halstrad fisk.',
        'En skeppare berättade häromkvällen att Dimmöns vrakbukt bär in färsk bärnsten efter varje västlig storm — men ingen ger sig gärna iland där utan god vana vid sjön.'
      ]
    },
    {
      id: 'vf_jagare_torun',
      namn: 'Torun Skogslöpare',
      titel: 'Skarpögd pälshandlare och spårare',
      biomer: ['skog', 'hogland', 'is', 'flod'],
      utseende: 'Smärt kvinna i vargskinnsväst, med kort båge över ryggen och ett knippe fjädrar vid bältet.',
      intro: 'En stilla gestalt kliver fram ur snåren några steg längre fram på leden, men håller bågen avslappnad med strängen vänd nedåt så du genast ser att hon kommer i fred. Hon granskar dina stövlar och din packning med van spårarblick innan hon nickar godkännande.\n\n”Du går tystare än de flesta som kommer den här vägen,” säger hon lågmält. ”Jag heter Torun och har följt ren- och vargspår i fyra dagar nu. Vi kan slå oss ned ett ögonblick om du vill byta nyheter om viltet — eller kanske har du ett öga för växter som jag själv aldrig lyckats lära mig ordentligt?”',
      kan_lara_ut: { fardighet: 'jakt', pris: 10, text: 'Torun böjer sig ned över fuktig mossa och visar hur färska klövavtryck skiljer sig från timmesgamla spår, och hur man rör sig i sidvind så att viltet aldrig anar din vittring förrän du står på skotthåll.' },
      vill_lara: { fardighet: 'orter', minNiva: 3, lon: 12 },
      koper_tagg: 'skinn',
      saljer_id: 'rokt_vilt',
      saljer_pris: 8,
      rykten: [
        'Uppe i skuggskogarna kring Dalviren och Tystlunden har jägare sett spår som är alldeles för stora för vanlig gråvarg — den som ger sig ut ensam gör klokt i att bära både gott stål och en läkesalva.',
        'Pälshandlarna i södra hamnarna betalar extra bra för vargskinn och renhorn just nu, ty kustvindarna biter hårdare i år än på länge.'
      ]
    },
    {
      id: 'vf_ortgumma_signe',
      namn: 'Signe av Gråmyren',
      titel: 'Vandringsörtkännare och bryggerska',
      biomer: ['skog', 'flod', 'kust', 'ruin'],
      utseende: 'Äldre kvinna med grå fläta under sjaletten, bärandes en vidjekorg full av torkade knippen och lerkrukor.',
      intro: 'Doften av krossad skugglavendel och söt mynta möter dig redan innan du rundar kröken. Där står en krokryggig men spänstig kvinna lutad över en fuktig slänt och klipper försiktigt små bleka blad med en böjd bronskniv. Hon hör dig direkt utan att ens vända sig om.\n\n”Trampa inte på tuvan till vänster om dig, barn — den tog sju år att slå rot,” säger hon muntert och reser sig med korgen i famnen. ”Sällan möter man någon som har tid att stanna mellan städerna. Behöver du lära dig skilja bot från gift, eller kan du själv visa mig hur man klarar sig när vilddjur kommer för nära?”',
      kan_lara_ut: { fardighet: 'orter', pris: 9, text: 'Signe lägger ut torkade blad, rötter och mossknippen på en linneduk och låter dig gnugga dem mellan tummen och pekfingret. Hon förklarar vilka växter som bara slår ut efter mörkrets inbrott och hur man skördar utan att skada roten.' },
      vill_lara: { fardighet: 'strid', minNiva: 3, lon: 12 },
      koper_tagg: 'orter',
      saljer_id: 'ambertangste',
      saljer_pris: 8,
      rykten: [
        'Nere i Gråmyrens dimmiga träsk och Sorgvassens vassmarker lyser blå lysmossa och sällsynt skuggsvamp som klarast under själva nattpasset — värt sin vikt i silver för den tålmodige.',
        'Det viskas att skogsfolket i Veyrdhal känner av en ny oro djupt bland urträdens rötter. Den som talar med Orva Örtkännare får höra hela saken.'
      ]
    },
    {
      id: 'vf_karavan_marten',
      namn: 'Mårten Saltförare',
      titel: 'Kringresande kittel- och saltkrämare',
      biomer: ['flod', 'kust', 'hogland', 'gruva', 'vulkan'],
      utseende: 'Rödkindad karl med två fullastade skinnväskor, blanka tennmuggar på bältet och ständig blick för affärer.',
      intro: 'Redan på långt håll hörs ett muntert klirrande av kopparkärl och mässingsringar längs vägen. Runt kröken kommer en kraftig krämare traskande med svetten pärlande i pannan, som genast lyfter på ylleluvan när han får syn på dig.\n\n”Goda dagar, medvandrare! Mårten heter jag, och mina axlar tar gärna en kvarts vila om du har lust att byta ord — eller silver!” skrattar han och sätter ned sin tunga packning mot en sten. ”Jag köper gärna överbliven fångst på stående fot, och om du har god hand med fiske eller jakt så betalar jag gärna för några verkliga knep jag kan ha nytta av mellan städerna.”',
      kan_lara_ut: { fardighet: 'handel', pris: 10, text: 'Mårten skrattar lågt och avslöjar krämarskråets bästa knep: hur man ser på en köpmans ögon när hans första bud bara är ett prövskott, och vilka hamnar som alltid har brist på inlandsvaror.' },
      vill_lara: { fardighet: 'fiske', minNiva: 3, lon: 11 },
      koper_tagg: 'kott',
      saljer_id: 'proviant',
      saljer_pris: 4,
      rykten: [
        'I Askravel och Koppargapet betalar smederna dyrt för mat och färsk fisk, medan man kan köpa urkol, malm och goda vapen billigare där än någon annanstans i södern.',
        'Vill du tjäna stora pengar utan att slåss med vidunder? Köp fisk vid kusten, halstra den över lägerelden och bär den upp till bergsstäderna — eller bär malm och kryddor åt andra hållet!'
      ]
    },
    {
      id: 'vf_smed_gorm',
      namn: 'Gorm Slaggbryn',
      titel: 'Vandringsklensmed på väg mellan hyttorna',
      biomer: ['gruva', 'vulkan', 'hogland', 'flod'],
      utseende: 'Sotiga underarmar, tungt läderförkläde ihoprullat på ryggen och en liten rätthammare i bältet.',
      intro: 'Vid en bäckkrök sitter en axelbred smed och bryner eggen på en kort huggkniv mot en finkornig våtsten, med långa, jämna drag som sjunger stilla mot stålet. Han mäter dig med lugna, mörka ögon och lutar sig tillbaka mot packningen.\n\n”Slitna remmar och slöa eggar fäller fler vandrare än vargar gör,” muttrar han med djup stämma. ”Gorm heter jag. Har du en stund över vid bäcken kan jag visa dig hur man vårdar verktyg och fältutrustning — eller om du är en van spårare, lär mig hur man läser djurens stigar i karga fjäll så betalar jag hederligt.”',
      kan_lara_ut: { fardighet: 'hantverk', pris: 11, text: 'Gorm tar din kniv och visar exakt vinkel mot brynet, hur man fäster en sprucken rem med råhud så den håller i åratal och hur man bygger en vindskyddad glödbädd som brinner rökfritt hela natten.' },
      vill_lara: { fardighet: 'jakt', minNiva: 4, lon: 14 },
      koper_tagg: 'malm',
      saljer_id: 'eldsliljasalva',
      saljer_pris: 11,
      rykten: [
        'Uppe vid Brakkos glödfält kan den djärve finna både urkol och himmelsjärn i sprickorna — men värmen och glödvaskarna förlåter inga misstag.',
        'I Koppargapet och Skarntal pratas det fortfarande om en försvunnen klangkristall som hör hemma i Eryndrals gjuteri. Bram Malmvägare vet mer om den saken.'
      ]
    },
    {
      id: 'vf_vakt_astrid',
      namn: 'Astrid Gränsvakt',
      titel: 'Före detta vägvakt med ärrad sköld',
      biomer: ['hogland', 'gruva', 'ruin', 'vulkan', 'is'],
      utseende: 'Högrest kvinna med kortklippt grått hår, ärr över kindbenet och en väloljad basaltklinga vid höften.',
      intro: 'Uppe på ett vindpinat krön står en ensam krigarkvinna och spejar ned över dalgången innan hon vänder sig lugnt mot dig när du närmar dig. Hennes hållning är vaken men avspänd; handen vilar bredvid snarare än på svärdsfästet.\n\n”Det är lugnare på vägarna sedan skälvningarna upphörde, men ödemarken glömmer inte sina tänder,” säger hon med klar, saklig röst. ”Astrid heter jag. Slå dig ned en stund om du vill höra vad som rör sig i passen — och om du själv kan konsten att köpslå eller hitta rätt i obanad mark, betalar jag gärna för goda råd inför min färd söderut.”',
      kan_lara_ut: { fardighet: 'strid', pris: 12, text: 'Astrid ställer upp sig på grusplanen med två torra enestavar och nöter fotarbete med dig tills svetten lackar. Du lär dig att stjäla fiendens räckvidd med ett enda kort sidosteg istället för att bara lita på rå kraft.' },
      vill_lara: { fardighet: 'handel', minNiva: 4, lon: 14 },
      koper_tagg: 'skinn',
      saljer_id: 'honungskaka',
      saljer_pris: 6,
      rykten: [
        'Bland ruinerna i Skuggvakten och Timravars stenring har vandrare hört låga ekon i skymningen. Den som går dit bör ha gott skydd och sinne för när det är dags att dra sig tillbaka.',
        'Fyra mäktiga urväsen sägs ännu dväljas i Altronds ytterkanter — i havet, urskogen, djupbergen och det nordliga höglandet. Fäller man ett av dem bär man sitt namn i varje värdshus från Umbryt till Isvaldrim.'
      ]
    },
    {
      id: 'vf_isvandrare_loke',
      namn: 'Håkan Rimskägg',
      titel: 'Pälsjägare och slädförare från norr',
      biomer: ['is', 'hogland', 'gruva'],
      utseende: 'Klädd i tjock sälskinnsmantel, rimfrost i skägget och en benkniv fäst tvärs över bröstet.',
      intro: 'Ur det kalla diset kliver en bredaxlad nordbo fram, ledande stegen stadigt med en järnskodd isstav. Han stannar ett par steg från dig, drar ned halsduken från munnen och andas ut ett vitt moln i den skarpa luften.\n\n”Sällan man möter folk här uppe som inte redan tappat färgen i kinderna,” säger han med ett lågt, skrovligt skratt. ”Håkan kallas jag. Låt oss hämta andan bakom klippblocket. Jag kan lära dig hur man överlever en natt i bister kyla utan att förfrysa fötterna — och kan du själv visa mig nya knep för fiske i vakar eller läkeörter mot frostskador, så har jag gott om silver från Norrhamn.”',
      kan_lara_ut: { fardighet: 'vildmark', pris: 11, text: 'Håkan visar dig hur man gräver en grund lägrop i lä av vinden, klär marken med torrt ris innan man lägger sig och läser skiftningarna i molnbanken timmar innan en snöyra slår till.' },
      vill_lara: { fardighet: 'fiske', minNiva: 4, lon: 15 },
      koper_tagg: 'fisk',
      saljer_id: 'rokt_vilt',
      saljer_pris: 8,
      rykten: [
        'Norrhamns utpost och Isvaldrim betalar alltid bra för sydliga örter och varm mat, medan sälspäck, isröding och vitpanterfällar ger rena förmögenheter nere i Umbryt och Bragenor.',
        'Uppe vid Vitglaciärens klyfta och Rimfästets isborg glänser blåisen som glas i klart väder — men ge dig aldrig dit utan extra proviant och stadiga vapen.'
      ]
    },
    {
      id: 'vf_skald_linnea',
      namn: 'Linnea Strängaspel',
      titel: 'Kringresande skald och krönikesamlare',
      biomer: ['flod', 'kust', 'skog', 'hogland', 'ruin'],
      utseende: 'Lång mörkgrön resekappa, en liten lutan lindad i oljad duk på ryggen och nyfikna, varma ögon.',
      intro: 'En mjuk, klar melodi från en knäppt sträng når dig genom vinden innan du får syn på en kvinna som sitter på en mossklädd gärdesgård och stämmer sin lilla rese-luta. Hon ler brett när du närmar dig och lägger instrumentet i knät.\n\n”En riktig vägfarare!” utropar hon glatt. ”Linnea heter jag, och jag samlar berättelser för värdshusen i Bragenor och Nedrynn. Om du har vandrat långt, sett märkliga platser eller varit med om något värt att minnas — dela det med mig! En god historia betalar jag alltid för i klingande silver.”',
      kan_lara_ut: { fardighet: 'handel', pris: 9, text: 'Linnea ler och visar dig tonfall, pauser och små artighetsfraser från Altronds olika folkslag — hur man öppnar ett samtal så att både tystlåtna bergsklaner och stolta sjökaptenen genast lyssnar välvilligt.' },
      vill_lara: { fardighet: 'vildmark', minNiva: 4, lon: 14 },
      koper_tagg: 'lyx',
      saljer_id: 'honungskaka',
      saljer_pris: 5,
      rykten: [
        'På värdshuset i Bragenor sägs det att både Svala av Umbriatornet och Rurik Vägfarare brukar stanna till mellan sina långfärder — goda vänner att ha om man vill höra världens hemligheter.',
        'Det finns minst sex stora sidokrönikor utspridda över Altrond just nu — från Taravoss slocknade fyrbåk till packisens försvunna harpunskepp. Varje vägval du gör där sätter spår i vad folk sjunger om dig.'
      ]
    },
    {
      id: 'vf_pilgrim_oskar',
      namn: 'Broder Oskar',
      titel: 'Vandrare på väg mot Altrums tystnad',
      biomer: ['ruin', 'hogland', 'vulkan', 'flod', 'skog'],
      utseende: 'Enkel grå yllekåpa, väderbiten askstav i handen och en liten kopparflaska vid midjan.',
      intro: 'Med lugna, avmätta steg möter du en gråklädd vandrare vars stav bär små inskurna märken för varje rike han korsat. Han stannar med en stilla bugning när era stigar möts och erbjuder dig en klunk svalt källvatten.\n\n”Frid över din vandring,” säger han mjukt. ”Jag går mot norr för att själv se Valvets båge i fredstid. Vägarna bär många slags lärdomar — har du själv något att berätta från länderna du sett, eller kan du kanske lära en gammal boklärd hur man bäst lagar mat och redskap i vildmarken?”',
      kan_lara_ut: { fardighet: 'vildmark', pris: 8, text: 'Broder Oskar vandrar ett stycke bredvid dig och delar med sig av sin stilla andningsteknik för långa uppförsbackar, samt hur man känner igen säkra viloplatser där vinden aldrig slår ned om natten.' },
      vill_lara: { fardighet: 'hantverk', minNiva: 4, lon: 13 },
      koper_tagg: 'orter',
      saljer_id: 'minnesortste',
      saljer_pris: 12,
      rykten: [
        'Bland ruinerna i Altrum och Timravars stenring sägs minnesört och valvmossa växa tätare än någon annanstans, men skuggorna från forntiden dröjer ännu kvar i klyftorna.',
        'Den som behandlar Altronds folk med heder får ofta oväntad hjälp — vänner du vinner i städerna kan till och med slå följe med dig över de farligaste lederna.'
      ]
    }
  ];

  // Litterära utlärningsscener när SPELAREN lär ut sin färdighet till någon och får betalt!
  const UTLARNING_SCENER = {
    fiske: (mottagare, lon) => `Du tar dig en god stund vid närmaste vattenkant tillsammans med ${mottagare} och visar dina säkraste grepp: hur man läser strömkantens skuggor, hur linan ska ligga spänd utan att skrämma fisken och vilken sekund man lyfter spöet. ${mottagare} följer varje rörelse med stigande iver och får till slut in det jämna knycket. Tacksamt räknar hen upp ${lon} silvermynt i din hand och lovar att pröva knepet redan i nästa gryning.`,
    jakt: (mottagare, lon) => `Du leder ${mottagare} några stenkast från allfarvägen och visar hur man läser ett färskt spår i mossa och grus, hur vindriktningen avgör hela ansmygningen och hur man väntar ut viltet utan att röja sin siluett. ${mottagare} nickar långsamt, märkbart imponerad av din tysta säkerhet, och överlämnar ${lon} silvermynt med ett varmt tack för lärdomen.`,
    orter: (mottagare, lon) => `Du böjer dig ned längs vägkanten och visar ${mottagare} skillnaden mellan värdefulla läkeörter och harmlösa dubbelgångare, hur man skär stjälken utan att skada roten och hur bladen bäst torkas i resepackningen. ${mottagare} antecknar ivrigt i sitt minne och lägger ${lon} klingande silvermynt i din näve som tack för en kunskap som kan rädda liv.`,
    hantverk: (mottagare, lon) => `Vid en kort rast tar du fram dina verktyg och visar ${mottagare} hur man förstärker en sprucken läderrem, bryner en egg med rätt lutning och reser ett stadigt vindskydd som håller även i hårt höstregn. När ni packar ihop igen ser utrustningen dubbelt så hållbar ut, och ${mottagare} betalar dig gladeligen ${lon} silvermynt för din mästerliga hand.`,
    handel: (mottagare, lon) => `Under en livlig pratstund går du igenom hur priserna skiftar mellan Altronds kusthamnar, skogskronor och bergsklaner, och visar ${mottagare} hur man förhandlar med lugn värdighet utan att avslöja sin egen gräns för tidigt. ${mottagare} skrattar till över hur mycket silver hen tidigare förlorat på marknaden och betalar dig genast ${lon} silvermynt för råden.`,
    strid: (mottagare, lon) => `På en öppen grusfläck bredvid leden tränar du ${mottagare} i balans, gard och hur man använder en enkel stav eller kniv för att hålla en övermäktig angripare på avstånd tills en öppning visar sig. Svetten glänser i pannan när ni slutar, men blicken hos ${mottagare} är fastare än nyss — och ${lon} silvermynt byter hand med djup respekt.`,
    vildmark: (mottagare, lon) => `Du pekar ut hur man läser väderskiften i molnens kanter, hittar drickbart vatten i torra dalar och väljer en torr, vindskyddad lägerplats innan mörkret slår till. ${mottagare} lyssnar under andlös tystnad och tackar dig innerligt med ${lon} silvermynt — nu känns de långa dagsmarscherna inte hälften så hotfulla längre.`
  };

  function slumpaVagfarare(biom) {
    const passande = VAGFARARE.filter(v => v.biomer.includes(biom));
    const pool = passande.length > 0 ? passande : VAGFARARE;
    return slump(pool);
  }

  // Skapar ett levande, verklighetsbaserat handelstips & rykte utifrån spelvärlden just nu!
  function skapaRykteOchTips(plats, state, varld, kronikaData) {
    const delar = [];
    // 1. Verkligt prisklipptips i en grannstad eller annan stad
    const stader = (varld.platser || []).filter(p => p.typ === 'stad' && p.id !== plats.id && p.pris_mod);
    const invIds = Object.keys(state.inv || {});
    let valtTips = null;

    // Kolla först om spelaren bär något som ger högt pris i en stad!
    for (const fid of invIds) {
      const def = varld.foremal[fid];
      if (!def || !def.tagg || def.kategori === 'fardmedel') continue;
      const hogStad = stader.find(s => (s.pris_mod[def.tagg] || 1) >= 1.25);
      if (hogStad) {
        valtTips = `”Om du bär på ${def.namn.toLowerCase()} i packningen,” viskar din samtalspartner, ”så lär köpmännen i ${hogStad.namn} betala betydligt över vanligt pris för just sådana varor just nu.”`;
        break;
      }
    }
    if (!valtTips && stader.length > 0) {
      const s = slump(stader);
      const bastTagg = Object.entries(s.pris_mod).sort((a, b) => b[1] - a[1])[0];
      const taggNamn = { fisk: 'färsk och halstrad fisk', kott: 'viltkött och proviant', skinn: 'skinn och pälsverk', orter: 'läkeörter och svamp', malm: 'malm och urkol', lyx: 'sällsynta råvaror' };
      if (bastTagg && bastTagg[1] >= 1.15) {
        valtTips = `”Köpmän från ${s.namn} klagade nyligen över brist på ${taggNamn[bastTagg[0]] || 'goda varor'} — den som för dit en korg lär få väl betalt på torget.”`;
      }
    }
    if (valtTips) delar.push(valtTips);

    // 2. Var en namngiven karaktär befinner sig just nu
    const npcs = (kronikaData && kronikaData.karaktarer) ? kronikaData.karaktarer : [];
    if (npcs.length > 0) {
      const n = slump(npcs);
      const idx = Math.floor(((state.dag || 1) - 1) / (n.bytes_intervall || 3)) % n.rutt.length;
      const nPlats = (varld.platser || []).find(p => p.id === n.rutt[idx]);
      if (nPlats && nPlats.id !== plats.id) {
        delar.push(`”Jag hörde förresten att ${n.namn} (${n.titel.toLowerCase()}) synts till i trakten av ${nPlats.namn} häromdagen, ifall era vägar skulle korsas.”`);
      }
    }

    return delar;
  }

  // Skapar en personlig berättelse baserad på spelarens RIKTIGA bedrifter & resor hittills!
  function skapaUpplevelseBerattelse(state, varld, markeMap) {
    const alternativ = [];

    // 1. Fällda legendariska vidunder (högst värde!)
    const legIds = ['raumas_boljeorm', 'vedrasils_skogsgrip', 'skardmasken', 'altrimils_urdrake'];
    for (const lid of legIds) {
      if ((state.besegrade || {})[lid] > 0 && varld.varelser[lid]) {
        alternativ.push({
          niv: 3,
          rubrik: `Striden mot ${varld.varelser[lid].namn}`,
          berattelse: `Du skildrar med lugn, skarp röst den skälvande stunden då du stod öga mot öga med ${varld.varelser[lid].namn} och gick segrande ur striden. Din lyssnare tystnar helt med uppspärrade ögon medan detaljerna målas fram.`
        });
      }
    }

    // 2. Krönikemärken
    for (const mid of (state.kronikemarken || [])) {
      const m = markeMap[mid];
      if (m) {
        alternativ.push({
          niv: 2,
          rubrik: `Hur du förtjänade namnet ”${m.namn}”`,
          berattelse: `Du berättar om vägvalet bakom krönikemärket ${m.namn} — ${m.beskrivning.charAt(0).toLowerCase() + m.beskrivning.slice(1)} Lyssnaren nickar långsamt i respekt när du avslutar.`
        });
      }
    }

    // 3. Upptäckta egna landmärken
    if ((state.landmarken || []).length > 0) {
      const lm = slump(state.landmarken);
      const p = (varld.platser || []).find(x => x.id === lm.platsId);
      alternativ.push({
        niv: 2,
        rubrik: `Upptäckten av ${lm.namn}`,
        berattelse: `Du drar upp din nötta fältkarta och berättar hur du fann ${lm.namn} bortom allfarvägen kring ${p ? p.namn : 'vildmarken'}. ${lm.beskrivning}`
      });
    }

    // 4. Besökta fjärran/farliga platser
    const farliga = (state.besokta || [])
      .map(id => (varld.platser || []).find(p => p.id === id))
      .filter(p => p && p.fara >= 3 && p.id !== state.platsId);
    if (farliga.length > 0) {
      const fp = slump(farliga);
      alternativ.push({
        niv: 1,
        rubrik: `Färden till ${fp.namn}`,
        berattelse: `Du berättar om din långa färd genom skiftande väder till ${fp.namn} — om landskapet, dofterna i luften och de långa timmarna ensam på vägen. Lyssnaren lutar sig framåt och suger i sig varje detalj från ett rike hen själv sällan besöker.`
      });
    }

    // 5. Fallback: tidig vandring
    if (alternativ.length === 0) {
      const nuP = (varld.platser || []).find(p => p.id === state.platsId);
      alternativ.push({
        niv: 1,
        rubrik: `Dina första dagar på fria stigar`,
        berattelse: `Du berättar om hur du lämnade ditt gamla liv som ${state.bakgrundNamn.toLowerCase()} för att pröva lyckan över Altronds vägar, och om dina intryck av trakten kring ${nuP ? nuP.namn : 'kusten'}.`
      });
    }

    // Sortera så mest imponerande historier har störst chans, men variera!
    alternativ.sort((a, b) => b.niv - a.niv);
    const topp = alternativ.slice(0, Math.min(3, alternativ.length));
    return slump(topp);
  }

  function skapaUtlarningsScen(fardighet, mottagareNamn, lon) {
    const fn = UTLARNING_SCENER[fardighet] || UTLARNING_SCENER.vildmark;
    return fn(mottagareNamn, lon);
  }

  // ============================================================
  // DYNAMISK STADSBEFOLKNINGSMOTOR (NYTT FOLK VARJE BESÖK & SKIFT!)
  // ============================================================
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function skapaSeededRng(seedStr) {
    let a = hashStr(seedStr) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  const FORNAMN = [
    'Alva', 'Arvid', 'Astrid', 'Bodil', 'Björn', 'Dagmar', 'Einar', 'Elina',
    'Erland', 'Freja', 'Gunnar', 'Gudrun', 'Halvor', 'Helga', 'Henrik', 'Hilda',
    'Ingrid', 'Ivar', 'Jorun', 'Kare', 'Karin', 'Knut', 'Linn', 'Leif',
    'Liv', 'Magnus', 'Märta', 'Nils', 'Nora', 'Olav', 'Ragnhild', 'Rikard',
    'Runa', 'Signe', 'Sigurd', 'Siri', 'Solveig', 'Sten', 'Stina', 'Sven',
    'Tora', 'Torgny', 'Torsten', 'Tuva', 'Ulf', 'Unni', 'Vidar', 'Viggo',
    'Vilma', 'Yngve', 'Åsa', 'Östen'
  ];

  const EFTERNAMN_BIOM = {
    kust:    ['Vågbrytare', 'Saltstänk', 'Skärkarl', 'Nätbindare', 'Kajman', 'Fyrvakt', 'Bärnstensson', 'Fjordfarare'],
    flod:    ['Kvarnsten', 'Pråmkarl', 'Vasskant', 'Brovakt', 'Åbryn', 'Flodlots', 'Sävmark', 'Slussman'],
    skog:    ['Kärnek', 'Mossrot', 'Barkskär', 'Kronvakt', 'Lövskugga', 'Bågsträng', 'Tallbryn', 'Örtplock'],
    gruva:   ['Malmknack', 'Klangsten', 'Schaktman', 'Järnbryn', 'Granitfot', 'Slaggsmed', 'Gruvvakt', 'Klyftgång'],
    vulkan:  ['Askhand', 'Basaltbryn', 'Glödhammare', 'Svavelvind', 'Obsidian', 'Härdvakt', 'Kolbrännare', 'Slaggfot'],
    hogland: ['Ljunghed', 'Stenvakt', 'Vindskär', 'Kammvandrare', 'Milsten', 'Högmarks', 'Fjällstig', 'Runläsare'],
    is:      ['Rimskägg', 'Isbrytare', 'Packis', 'Glaciärfot', 'Snöspår', 'Harpunman', 'Köldvakt', 'Norrsken'],
    ruin:    ['Valvsten', 'Skymningsfot', 'Minnesbär', 'Kartritare', 'Stjärnväkt', 'Klippskugga']
  };

  const YRKEN_POOL = [
    { titel: 'Nätbindare & sjöman', biomer: ['kust', 'flod'], kan: 'fiske', vill: ['hantverk', 'handel', 'vildmark'], koper: 'fisk', saljer: 'halstrad_fisk', pris: 6, arende: { text: 'Hjälp till att knyta om ett brustet drivnät innan nästa båt lägger ut', fard: 'fiske', sv: 8, lon: 9 } },
    { titel: 'Bärnstensslipare', biomer: ['kust'], kan: 'handel', vill: ['fiske', 'orter', 'vildmark'], koper: 'lyx', saljer: 'ambertangste', pris: 8, arende: { text: 'Värdera ett rått parti strandbärnsten och syna ut skräpstenarna', fard: 'handel', sv: 8, lon: 11 } },
    { titel: 'Hamnlots', biomer: ['kust', 'is'], kan: 'fiske', vill: ['strid', 'vildmark', 'handel'], koper: 'fisk', saljer: 'proviant', pris: 4, arende: { text: 'Läs strömmen i inloppet och märk ut en ny grynna på lotskartan', fard: 'fiske', sv: 9, lon: 11 } },
    { titel: 'Pråmskrivare', biomer: ['flod', 'kust'], kan: 'handel', vill: ['vildmark', 'strid', 'jakt'], koper: 'kott', saljer: 'salt', pris: 5, arende: { text: 'Medla i en högljudd tvist om lastvikten på en spannmålspråm', fard: 'handel', sv: 8, lon: 10 } },
    { titel: 'Kvarnmästare', biomer: ['flod'], kan: 'hantverk', vill: ['fiske', 'orter', 'handel'], koper: 'kott', saljer: 'honungskaka', pris: 5, arende: { text: 'Kila fast en glappande trätapp i det knarrande kvarnhjulet', fard: 'hantverk', sv: 8, lon: 10 } },
    { titel: 'Tunnbindare', biomer: ['flod', 'kust', 'skog'], kan: 'hantverk', vill: ['jakt', 'fiske', 'handel'], koper: 'skinn', saljer: 'proviant', pris: 4, arende: { text: 'Hjälp till att spänna nya järnband runt en läckande salttunna', fard: 'hantverk', sv: 8, lon: 9 } },
    { titel: 'Apotekarlärling', biomer: ['skog', 'flod', 'kust', 'ruin'], kan: 'orter', vill: ['vildmark', 'handel', 'jakt'], koper: 'orter', saljer: 'ambertangste', pris: 8, arende: { text: 'Skilj äkta läkeblad från giftiga dubbelgångare i en nylevererad korg', fard: 'orter', sv: 8, lon: 10 } },
    { titel: 'Skogsjägare', biomer: ['skog', 'flod', 'hogland'], kan: 'jakt', vill: ['orter', 'hantverk', 'handel'], koper: 'skinn', saljer: 'rokt_vilt', pris: 8, arende: { text: 'Följ ett färskt rovdjursspår runt utmarkens hagar och bekräfta arten', fard: 'jakt', sv: 9, lon: 11 } },
    { titel: 'Lackmästare', biomer: ['skog'], kan: 'hantverk', vill: ['orter', 'strid', 'handel'], koper: 'orter', saljer: 'skugglavendel', pris: 7, arende: { text: 'Blanda rätt mängd kåda och örtaska i en varm lackkittel', fard: 'orter', sv: 9, lon: 11 } },
    { titel: 'Malmprovare', biomer: ['gruva', 'vulkan'], kan: 'hantverk', vill: ['orter', 'vildmark', 'fiske'], koper: 'malm', saljer: 'urkol', pris: 13, arende: { text: 'Pröva klangen på tre råa malmstycken och avgör vilket som håller rent järn', fard: 'hantverk', sv: 9, lon: 12 } },
    { titel: 'Klensmed', biomer: ['gruva', 'vulkan', 'flod'], kan: 'strid', vill: ['orter', 'jakt', 'fiske'], koper: 'malm', saljer: 'eldsliljasalva', pris: 11, arende: { text: 'Hjälp till att rikta en skev spjutspets vid städet innan den svalnar', fard: 'hantverk', sv: 9, lon: 12 } },
    { titel: 'Schaktväktare', biomer: ['gruva', 'vulkan'], kan: 'strid', vill: ['vildmark', 'orter', 'handel'], koper: 'kott', saljer: 'proviant', pris: 4, arende: { text: 'Gå ett kort vaktvarv längs den mörka sidogången och säkra barrikaden', fard: 'strid', sv: 9, lon: 12 } },
    { titel: 'Höglandsguide', biomer: ['hogland', 'gruva', 'ruin'], kan: 'vildmark', vill: ['handel', 'strid', 'orter'], koper: 'kott', saljer: 'rokt_vilt', pris: 8, arende: { text: 'Märk ut det säkraste vinterpasset på en nyskriven färdkarta', fard: 'vildmark', sv: 9, lon: 11 } },
    { titel: 'Klockgjutarlärling', biomer: ['hogland', 'gruva'], kan: 'hantverk', vill: ['vildmark', 'jakt', 'handel'], koper: 'lyx', saljer: 'minnesortste', pris: 11, arende: { text: 'Rengör en fin spricka i en gjutform av eldfast lera', fard: 'hantverk', sv: 9, lon: 12 } },
    { titel: 'Isfiskare & säljägare', biomer: ['is'], kan: 'jakt', vill: ['hantverk', 'orter', 'handel'], koper: 'fisk', saljer: 'isroding', pris: 7, arende: { text: 'Hjälp till att dra upp en tung fångstsäck över den hala strandisen', fard: 'vildmark', sv: 9, lon: 11 } },
    { titel: 'Pälsuppköpare', biomer: ['is', 'hogland', 'skog'], kan: 'handel', vill: ['jakt', 'vildmark', 'strid'], koper: 'skinn', saljer: 'rokt_vilt', pris: 8, arende: { text: 'Syna en bunt norrländska skinn efter dolda skador före köpet', fard: 'jakt', sv: 8, lon: 11 } },
    { titel: 'Kringresande skald', biomer: ['kust', 'flod', 'skog', 'hogland', 'gruva', 'vulkan', 'is', 'ruin'], kan: 'handel', vill: ['vildmark', 'jakt', 'fiske'], koper: 'lyx', saljer: 'honungskaka', pris: 5, arende: { text: 'Bidra med en skarp miljöskildring från vildmarken till kvällens kväde', fard: 'vildmark', sv: 8, lon: 10 } },
    { titel: 'Karavanförare på genomresa', biomer: ['kust', 'flod', 'skog', 'hogland', 'gruva', 'vulkan', 'is'], kan: 'vildmark', vill: ['strid', 'hantverk', 'orter'], koper: 'kott', saljer: 'proviant', pris: 4, arende: { text: 'Spänn om lastremmarna och balansera klövjekorgarna inför morgondagens marsch', fard: 'hantverk', sv: 8, lon: 10 } }
  ];

  const UTSEENDEN = [
    'Väderbitet ansikte, skarpa grå ögon och en nött yllekappa med kopparspänne.',
    'Flätat mörkt hår, kraftiga arbetarhänder och en lugn, nyfiken blick.',
    'Kort gråsprängt skägg, ett gammalt ärr över knogen och en väl använd läderväska vid höften.',
    'Lång vaxad resekappa, fräknar över näsryggen och en liten benkniv stucken i bältet.',
    'Högrest hållning, djupa skrattgropar och en varm halsduk i grovt spunnet garn.',
    'Sotiga manschetter, glimmande mörka ögon och en tung nyckelknippa som klirrar tyst.',
    'Sliten sälskinnsväst, smala vakna ögon och en täljd träpipa mellan fingrarna.',
    'Blek hy med kalla blå ögon, prydligt knuten sjalett och bläckfläckar på tummen.'
  ];

  const AKTIVITETER_DAG = [
    'står lutad mot brunnskanten och pustar ut mitt i dagens stoj',
    'sitter på en uppochnedvänd trätunna vid torget och ser över sin packning',
    'byter några snabba ord med en förbipasserande innan blicken fastnar på dig',
    'slipar metodiskt ett litet verktyg i lä av husväggen',
    'bläddrar långsamt genom ett par skrynkliga anteckningsblad i dagsljuset'
  ];

  const AKTIVITETER_KVALL = [
    'sitter nära härden med en rykande tennmugg mellan händerna',
    'lutar sig mot värdshusets mörka ekbänk medan oljelyktorna fladdrar svagt',
    'värmer frusna fingrar vid elden och lyssnar halvt på sorlet vid grannborden',
    'drar sin kappa tätare om axlarna i kvällskylan utanför porten och nickar stilla åt dig'
  ];

  const SPRAK_HALSNING_BIOM = {
    kust:    { sprak: 'Raumish', fras: 'Rau-mir haum!', oversatt: 'Lugnt tidvatten i hamn!' },
    flod:    { sprak: 'Flod-Raumish', fras: 'Vath-haum mir!', oversatt: 'Klar ström vid bryggan!' },
    skog:    { sprak: 'Vedral', fras: 'Thael riel-val.', oversatt: 'Lyssna till rotens stam.' },
    gruva:   { sprak: 'Skarric', fras: 'Skarn gund-khal kar!', oversatt: 'Berget håller sina hallar!' },
    vulkan:  { sprak: 'Askric', fras: 'Krim-glod rav!', oversatt: 'Skärpa ur glöden!' },
    hogland: { sprak: 'Altargisk Norghim', fras: 'Gond-rund hrak.', oversatt: 'Stenens runa består.' },
    is:      { sprak: 'Frimvel', fras: 'Umbr vel-orun.', oversatt: 'Natten bär vandraren.' },
    ruin:    { sprak: 'Altrimal', fras: 'Altrim dros kar.', oversatt: 'Valvet håller tröskeln sluten.' }
  };

  const LOKALA_RYKTEN = [
    (p, ars) => `”Här i ${p.namn} talar alla om hur ${ars.namn.toLowerCase()}en sätter sin prägel på vägarna just nu — ${ars.underrubrik.toLowerCase()}.”`,
    (p) => `”Har du märkt hur livligare handeln blivit i ${p.namn} sedan skälvningarna stillnade? Ändå finns det gamla skulder och glömda platser bortom murarna som folk helst bara viskar om.”`,
    (p) => `”Om du har ett par dagars proviant i ränseln borde du ta en titt på vildmarken och äventyrsplatserna en bit från ${p.namn} — flera resande har återvänt med sällsynta fynd ur gamla valv och träsk.”`,
    (p) => `”Känner du till Altronds vandrande mästare? De byter stad var tredje eller fjärde dag — blir man vän med dem slår de ibland följe på de farligare lederna.”`,
    () => `”De äldste sjunger ännu om Valvkrigen år 455 före Valvet — natten då det sjunde stjärnhuset Timrakroken föll och Väktare Tedroskar förseglade Altrim i fyrtio år till priset av sina drömmar.”`,
    () => `”Uppe i Skarntal talar gruvfolket fortfarande vördsamt om Gondtal den Enande, som räddade trehundrafyrtio gruvarbetare ur ett rasat schakt och avslutade de hundraåriga Hallkrigen med Malgurd-pakten.”`,
    () => `”Sjömän från Taravoss dricker alltid en skål för prästinnan Tavrinaur, som bilade Fjordlordskrigen — Raumas Sorg — mitt under en tredagarsstorm. Men säg aldrig 'Jarnund' till någon från Cavrallon!”`,
    () => `”I Veyrdhal och Dalviren minns skogsfolket ännu Skuggbrotet år 471 före Valvet, när hela kronbyn tömdes ned i rottunnlarna och besegrade en fientlig här utan ett enda öppet slag.”`,
    () => `”Höglandsborna i Altarg svär på att runläsaren Ogdrun vandrade fem hela år över stäppen efter Den Stora Riden för att köpa tillbaka de sista brända stenbitarna av stenringen Runtaril.”`,
    () => `”Bland klockbröderna i Eryndral påminner man alltid lärlingarna om Himdar-schismet, då tre urklockor krossades i inbördesstrid innan den klara silverklockan Skyrhäll göts som fredstecken.”`
  ];

  const INLARNING_MALL = {
    fiske: (namn) => `${namn} tar dig ned till vattenbrynet och visar ett par enkla, knivskarpa knep för hur man väger draget mot strömmen och knyter en knut som håller även i isigt vatten.`,
    jakt: (namn) => `${namn} ritar snabba spårtecken i gruset med en kvist och lär dig hur man skiljer färska spår från morgongamla samt hur vinden avslöjar viltets flyktväg.`,
    orter: (namn) => `${namn} lägger ut torkade blad och rötter på bordet och lär dig känna igen doften, saftens färg och rätt dygnstid för att bärga de verksammaste växterna.`,
    hantverk: (namn) => `${namn} visar med säkra händer hur man lappar läder, skärper ett slött blad mot fin sten och bygger lägerutrustning som tål storm och väta.`,
    handel: (namn) => `${namn} lutar sig fram med ett lurigt leende och avslöjar hur skråna sätter sina priser — och hur du läser på en köpmans röst när det finns mer silver att hämta.`,
    strid: (namn) => `${namn} visar fotarbete, avstånd och hur man väntar ut en hetlevrad angripares tyngdpunkt innan man slår tillbaka med full kraft.`,
    vildmark: (namn) => `${namn} delar med sig av åratal av färdvana: hur man läser väderskiften i molnkanterna, hittar torrt bränsle i regn och lägger upp en långmarsch utan att bränna ut krafterna.`
  };

  function genereraStadsbesokare(plats, state, varld, arstid, antal = 2) {
    if (!plats) return [];
    const skift = (state.passIdx || 0) >= 2 ? 'kvall' : 'dag';
    const rundaOffset = (state.stadsStrov && state.stadsStrov[plats.id]) ? state.stadsStrov[plats.id] : 0;
    const seedBas = `${plats.id}|d${state.dag || 1}|${skift}|r${rundaOffset}`;
    const rng = skapaSeededRng(seedBas);

    const biom = typeof Varldsvavare !== 'undefined' ? Varldsvavare.hamtaBiom(plats.id) : 'flod';
    const yrkesPool = YRKEN_POOL.filter(y => y.biomer.includes(biom));
    const aktivPool = yrkesPool.length >= 3 ? yrkesPool : YRKEN_POOL;
    const efternamnPool = EFTERNAMN_BIOM[biom] || EFTERNAMN_BIOM.flod;
    const arKvall = skift === 'kvall';

    const resultat = [];
    const anvandaNamn = new Set();

    // ~25% chans att en tidigare bekant från en annan stad (eller samma stad) dyker upp igen och känner igen dig!
    const bekanta = Array.isArray(state.bekanta) ? state.bekanta : [];
    if (bekanta.length > 0 && rng() < 0.28) {
      const b = pick(rng, bekanta);
      if (b && b.namn) {
        anvandaNamn.add(b.namn);
        const arHemma = b.hemPlats === plats.id;
        const yrke = YRKEN_POOL.find(y => y.titel === b.titel) || pick(rng, aktivPool);
        const akt = pick(rng, arKvall ? AKTIVITETER_KVALL : AKTIVITETER_DAG);
        const halsa = arHemma
          ? `”Men se där — du är tillbaka i ${plats.namn}!” utropar ${b.namn} med ett varmt igenkännande leende. ”Hur har vägarna behandlat dig sedan vi talades vid sist?”`
          : `”Nej men — är det inte du från ${b.hemNamn}?” skrattar ${b.namn} förvånat och vinkar dig fram. ”Världen är mindre än man tror ibland! Ärenden förde mig ända hit till ${plats.namn}.”`;
        resultat.push({
          id: b.id,
          namn: b.namn,
          titel: b.titel,
          arAterseende: true,
          hemNamn: b.hemNamn,
          utseende: b.utseende,
          intro: `${b.namn} ${akt} i ${plats.namn}, och lyser genast upp när era blickar möts.\n\n${halsa}`,
          kan_lara_ut: { fardighet: yrke.kan, pris: 9 + Math.floor(rng() * 3), text: (INLARNING_MALL[yrke.kan] || INLARNING_MALL.vildmark)(b.namn) },
          vill_lara: { fardighet: b.villFardighet || pick(rng, yrke.vill), minNiva: 3, lon: 11 + Math.floor(rng() * 4) },
          koper_tagg: yrke.koper,
          saljer_id: yrke.saljer,
          saljer_pris: yrke.pris,
          arende: yrke.arende,
          rykte: pick(rng, LOKALA_RYKTEN)(plats, arstid)
        });
      }
    }

    // Fyll upp till `antal` (3–4 i storstäder, 2–3 i mindre städer) unika personer!
    const targetAntal = plats.typ === 'stad' ? Math.max(2, antal) : 1;
    let guard = 0;
    while (resultat.length < targetAntal && guard++ < 32) {
      const fn = pick(rng, FORNAMN);
      const arBesokare = rng() < 0.35;
      let en = pick(rng, efternamnPool);
      let ursprungNamn = plats.namn;
      if (arBesokare && varld && Array.isArray(varld.platser)) {
        const andraStader = varld.platser.filter(p => p.typ === 'stad' && p.id !== plats.id);
        if (andraStader.length > 0) {
          const annan = pick(rng, andraStader);
          ursprungNamn = annan.namn;
          en = `av ${annan.namn.split(' · ')[0]}`;
        }
      }
      const fullNamn = `${fn} ${en}`;
      if (anvandaNamn.has(fullNamn)) continue;
      anvandaNamn.add(fullNamn);

      const yrke = pick(rng, aktivPool);
      const villFard = pick(rng, yrke.vill);
      const utseende = pick(rng, UTSEENDEN);
      const akt = pick(rng, arKvall ? AKTIVITETER_KVALL : AKTIVITETER_DAG);
      const persId = `dyn_${hashStr(fullNamn + yrke.titel).toString(36)}`;
      const sprakH = SPRAK_HALSNING_BIOM[biom];
      const sprakInled = (sprakH && rng() < 0.55)
        ? `”${sprakH.fras}” hälsar ${fn} först på ${sprakH.sprak} (${sprakH.oversatt.toLowerCase()}), innan hen slår om till allmän tunga: `
        : '';
      const besokText = arBesokare
        ? `${sprakInled}”Själv kom jag hit från ${ursprungNamn} för ett par dagar sedan,” säger ${fn} och sträcker på axlarna. ”Har du färska nyheter från vägarna, eller kanske något att byta eller lära ut?”`
        : `${sprakInled}”Man ser genast på stövlarna när någon varit ute på riktiga vägar bortom ${plats.namn},” säger ${fn} med en lätt nick. ”Slå dig ned en stund om du har tid att byta ett ord eller två.”`;

      resultat.push({
        id: persId,
        namn: fullNamn,
        titel: arBesokare ? `${yrke.titel} (på besök från ${ursprungNamn})` : yrke.titel,
        arAterseende: false,
        hemPlats: plats.id,
        hemNamn: plats.namn,
        utseende,
        intro: `${fullNamn} — ${yrke.titel.toLowerCase()} — ${akt} i ${plats.namn}. När du passerar förbi lyfter hen blicken och hälsar öppet i ${arKvall ? 'kvällsljuset' : 'dagsljuset'}.\n\n${besokText}`,
        kan_lara_ut: { fardighet: yrke.kan, pris: 8 + Math.floor(rng() * 4), text: (INLARNING_MALL[yrke.kan] || INLARNING_MALL.vildmark)(fullNamn) },
        vill_lara: { fardighet: villFard, minNiva: 3 + (rng() < 0.35 ? 1 : 0), lon: 10 + Math.floor(rng() * 5) },
        koper_tagg: yrke.koper,
        saljer_id: yrke.saljer,
        saljer_pris: yrke.pris,
        arende: yrke.arende,
        rykte: pick(rng, LOKALA_RYKTEN)(plats, arstid)
      });
    }

    return resultat;
  }

  return {
    NPC_VILL_LARA,
    VAGFARARE,
    slumpaVagfarare,
    genereraStadsbesokare,
    skapaRykteOchTips,
    skapaUpplevelseBerattelse,
    skapaUtlarningsScen
  };
})();
