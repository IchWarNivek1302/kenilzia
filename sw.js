// Offline-Speicher für die installierte App: erst Netz, bei Funkloch aus dem Speicher.
// Bei neuen Dateien VERSION erhöhen, dann wird der alte Speicher gelöscht.
// Bilder: Ordner mit Namen, siehe img/
const PIC={"ui":"paper soot tavern gold wine green leather oak seal crown skull success porto raider inn peril ledger charter royal chart oakkey greenkey redkey bonekey bindkey cogline night drops",
"g147":"build c1 c2 c3 c4 c5 c6 c7 g g7 persons s1 s2 schmuck sea snow sonder stufe125 stufe150 stufe175 stufe200 top town wrecks",
"schiffe/fremd":"sturmschwalbe eisenkrone sonnenfalke walruecken seegurke nachtrochen",
 "kapitaene":"p0 p1 p10 p11 p12 p13 p14 p15 p16 p17 p18 p19 p2 p20 p21 p22 p23 p24 p25 p26 p27 p28 p29 p3 p30 p31 p4 p5 p6 p7 p8 p9 x0 x1 x10 x11 x12 x13 x14 x15 x16 x17 x18 x19 x2 x20 x21 x22 x23 x24 x25 x26 x27 x28 x29 x3 x30 x31 x32 x33 x34 x35 x36 x37 x38 x39 x4 x40 x41 x42 x43 x44 x45 x46 x47 x5 x6 x7 x8 x9",
 "stadt/lauf":"bauer_0_0 bauer_0_1 bauer_0_2 bauer_0_3 bauer_1_0 bauer_1_1 bauer_1_2 bauer_1_3 bauer_2_0 bauer_2_1 bauer_2_2 bauer_2_3 bauer_3_0 bauer_3_1 bauer_3_2 bauer_3_3 dame_0_0 dame_0_1 dame_0_2 dame_0_3 dame_1_0 dame_1_1 dame_1_2 dame_1_3 dame_2_0 dame_2_1 dame_2_2 dame_2_3 dame_3_0 dame_3_1 dame_3_2 dame_3_3 fischer_0_0 fischer_0_1 fischer_0_2 fischer_0_3 fischer_1_0 fischer_1_1 fischer_1_2 fischer_1_3 fischer_2_0 fischer_2_1 fischer_2_2 fischer_2_3 fischer_3_0 fischer_3_1 fischer_3_2 fischer_3_3 haendler_0_0 haendler_0_1 haendler_0_2 haendler_0_3 haendler_1_0 haendler_1_1 haendler_1_2 haendler_1_3 haendler_2_0 haendler_2_1 haendler_2_2 haendler_2_3 haendler_3_0 haendler_3_1 haendler_3_2 haendler_3_3 junge_0_0 junge_0_1 junge_0_2 junge_0_3 junge_1_0 junge_1_1 junge_1_2 junge_1_3 junge_2_0 junge_2_1 junge_2_2 junge_2_3 junge_3_0 junge_3_1 junge_3_2 junge_3_3 magd_0_0 magd_0_1 magd_0_2 magd_0_3 magd_1_0 magd_1_1 magd_1_2 magd_1_3 magd_2_0 magd_2_1 magd_2_2 magd_2_3 magd_3_0 magd_3_1 magd_3_2 magd_3_3 marktfrau_0_0 marktfrau_0_1 marktfrau_0_2 marktfrau_0_3 marktfrau_1_0 marktfrau_1_1 marktfrau_1_2 marktfrau_1_3 marktfrau_2_0 marktfrau_2_1 marktfrau_2_2 marktfrau_2_3 marktfrau_3_0 marktfrau_3_1 marktfrau_3_2 marktfrau_3_3 matrose_0_0 matrose_0_1 matrose_0_2 matrose_0_3 matrose_1_0 matrose_1_1 matrose_1_2 matrose_1_3 matrose_2_0 matrose_2_1 matrose_2_2 matrose_2_3 matrose_3_0 matrose_3_1 matrose_3_2 matrose_3_3 zimmermann_0_0 zimmermann_0_1 zimmermann_0_2 zimmermann_0_3 zimmermann_1_0 zimmermann_1_1 zimmermann_1_2 zimmermann_1_3 zimmermann_2_0 zimmermann_2_1 zimmermann_2_2 zimmermann_2_3 zimmermann_3_0 zimmermann_3_1 zimmermann_3_2 zimmermann_3_3",
 "stadt/arbeit":"fisch kiste laute netz prediger stand wache",
 "stadt/voegel":"ente m1 m3 moewe pfahl schwan",
 "stadt/w/haus":"brauerei eck fischer haus_back haus_blau haus_creme haus_ocker haus_rot kate muehle patrizier raeucherei saege schmiede weberei werkstatt ziegelei",
 "stadt/w/land":"gemuese hanf hof kuehe kuehe_leer obst schafe schafe_leer wein weizen",
 "stadt/w/werk":"bernstein boettcher flachs gerber glas gold hering imker kaese kerzen kuerschner lehm leinen met metzger mine pech salz schneider seiler",
 "stadt/w/geb":"bad brunnen kirche kontor kran lager leuchtturm markt pfand rathaus schenke schule tor werft zunft",
 "karte/orte":"dorf hafen mauerstadt grossstadt flussstadt schneestadt heimat nest festung",
 "karte/schiffe/r":"ewer_0 ewer_1 ewer_2 ewer_3 ewer_4 holk_0 holk_1 holk_2 holk_3 holk_4 kaperjolle_0 kaperjolle_1 kaperjolle_2 kaperjolle_3 kaperjolle_4 karacke_0 karacke_1 karacke_2 karacke_3 karacke_4 kogge_0 kogge_1 kogge_2 kogge_3 kogge_4 kraweel_0 kraweel_1 kraweel_2 kraweel_3 kraweel_4 kriegsholk_0 kriegsholk_1 kriegsholk_2 kriegsholk_3 kriegsholk_4 orlog_0 orlog_1 orlog_2 orlog_3 orlog_4 pirat_0 pirat_1 pirat_2 pirat_3 pirat_4 schnigge_0 schnigge_1 schnigge_2 schnigge_3 schnigge_4 windlaeufer_0 windlaeufer_1 windlaeufer_2 windlaeufer_3 windlaeufer_4",
 "karte/schiffe":"schnigge kogge holk kraweel karacke ewer kaperjolle hulk orlog windlaeufer kriegsholk pirat",
 "karte/meer":"fass kiste truhe pelz bernstein eisberg1 eisberg2 eisberg3 schollen vogelfels ruderboot",
 "schiffe/deck":"k0 k1 k2 k3 k4 k5 k6 k7 k8 k9 k10 w0 w1 w2 w3 w4 w5 w6 w7 leer",
 "karte/boden":"see wiese grasland",
 "schiffe/seite":"schnigge kogge holk kraweel karacke ewer kaperjolle hulk orlog windlaeufer kriegsholk pirat",
 "schiffe/drei":"ewer holk hulk kaperjolle karacke kogge kraweel kriegsholk orlog pirat schnigge windlaeufer",
 "schiffe/dreh":"kogge kogge_s schnigge schnigge_s holk holk_s kraweel kraweel_s karacke karacke_s ewer ewer_s hulk hulk_s kaperjolle kaperjolle_s windlaeufer windlaeufer_s orlog orlog_s kriegsholk kriegsholk_s pirat",
 "gefecht":"berg1 berg1_u berg1_w berg2 berg2_u berg2_w berg3 berg3_u berg3_w warte warte_u warte_w eis1 eis1_u eis2 eis2_u eis3 eis3_u eis4 eis4_u",
 "schiffe/kampf":"k0 k1 k2 k3 pirat kriegsholk sinkt feuer spritzer explosion kugel kette brandtopf",
 "stadt/bau":"bau1 bau2 bau3 bauplatz faesser karren",
 "stadt/gasse":"anker netze poller ruderboot saecke st_fisch st_gemuese st_tuch",
 "stadt/geb":"bad brunnen kirche kontor kontor_gold kran lager leuchtturm markt pfand rathaus schenke schule tor werft zunft",
 "stadt/haus":"brauerei eck fischer haus_back haus_blau haus_creme haus_fach haus_ocker haus_rot kate muehle patrizier raeucherei saege schmiede weberei werkstatt ziegelei",
 "stadt/land":"fels_w birken fels gemuese hanf hof holz kuehe kuehe_leer obst schafe schafe_leer wein weizen",
 "stadt/werk":"glas kerzen flachs leinen bernstein boettcher gerber gold hering imker kaese kuerschner lehm met metzger mine pech salz schneider seiler",
 "stadt/schnee":"bau_bau1 bau_bau2 bau_bau3 bau_bauplatz bau_faesser bau_karren",
 "stadt/leute":"moench",
 "stadt/stein":"e0 r0 p_t0 p_t2 p_o0 p_torn p_h0 p_s0 p_b0 p_r0 w_e0 w_r0 w_p_t0 w_p_t2 w_p_o0 w_p_torn w_p_h0 w_p_s0 w_p_b0 w_p_r0 n0 n1 n2 n3 w0 w1 w2 w3 o0 o1 o2 o3 s0 s1 s2 s3 torn torw toro tors t0 t1 t2 t3 w_n0 w_n1 w_n2 w_n3 w_w0 w_w1 w_w2 w_w3 w_o0 w_o1 w_o2 w_o3 w_s0 w_s1 w_s2 w_s3 w_torn w_torw w_toro w_tors w_t0 w_t1 w_t2 w_t3",
 "stadt/baum":"apfel birke buche busch h_busch w_busch eiche fichte h_apfel h_birke h_buche h_eiche h_fichte h_kiefer h_kirsche h_linde h_tanne_k h_weide kiefer kirsche linde palme palme2 tanne_k w_apfel w_birke w_buche w_eiche w_fichte w_kiefer w_kirsche w_linde w_tanne_k w_weide weide",
 "quests":"q-vorstoss q-haus q-hansetag q-sund q-messe q-werft q-runde q-raub q-geleit q-armada q-informant q-wette q-monopol q-spekulant q-schiffbruch q-blockade q-erbe q-hunger q-verrat q-pest q-koenig",
 "karriere":"f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12 f13 f14 f15 f16 f17 f18 f19 f20 f21 f22 f23 f24 haus0 haus1 haus2 haus3 haus4 haus5",
 "geschichte":"g01 g02 g03 g04 g05 g06 g07 g08 g09 g10 g11 g12 g13 g14 g15 g16 g17 g18 g19 g20",
 "stadt/winter2":"creme",
 "siegel":"schiff muenzen anker klingen fisch fass krone turm kompass totenkopf schnee glocke",
 "dinge":"rolle urkunde kette ring truhe pelz fernrohr kompass glocke schluessel perlen banner kranz feder briefe stempel kriegsbrief kriegsflagge hochzeit wiege krieg_szene hochzeit_szene rumpf speicher",
 "waren":"00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36",
 "fauna":"00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103",
 "stadt/boden":"eis gras pflaster pflaster_w planken schnee wasser",
 "karte/meerestiere":"buckelwal seehund kegelrobbe riesenhai",
 "anleitung":"ansehen auftrag ausbauen aushang bad bedarf begegnung betrieb betriebe bitten brief brunnen buch dunkel eis entern fern fernkontor flagge fliehen flotte gefahr gefecht gewitter glocke guete hanse haus informant kapitaen karte klage kontor konvoi konvoiaus kredit kurs lager lagerhandel lehre liefern markt matrosen meisterbrief messe messer miete neubau pfand preisbuch prise rang reparieren route schmiede see sichern sicht sofort stadt sund tempo treibgut tresen ueberfall umbau umladen verdienste verkaufen verwalter waffen wagnis wahl werftpause wind",
 "stadt/gaeste":"katze_schwarz katze_gefleckt hund gans eichhoernchen igel hausratte dohle"};
const VERSION="kz-177",FILES=["./","index.html","style.css","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","img/map.webp",
 ...Object.entries(PIC).flatMap(([d,n])=>n.split(" ").map(x=>`img/${d}/${x}.webp`)),
 ...["wasser","world","welt","namen","logic","glocke","rechner","linien","eigen","fahrt","korsar","career","lern","duell","preis","zwei","geleit","rennen","wehr","spur","schauplatz","befehle","stadtplan","state","icons","art","wetter","mapview","texts","controls","city","hafen","regung","tiere","leute","deckprof","panels","schiff3d","battle","kueste","schauplatzui","carui","lernui","duellui","preisui","zweiui","geleitui","rennenui","wehrui","spurui","korsarui","glockui","net","konto","main","layout"].map(n=>`js/${n}.js`)];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("kz-")&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
 // Eigene Dateien immer beim Server nachfragen (GitHub Pages hält sie sonst 10 Minuten im Browser-Cache)
 // Unveränderliche Stadtmotive kommen aus dem versionierten Offline-Speicher.
 const url=new URL(r.url);
 if(url.origin===location.origin&&/\/img\/(stadt|fauna|waren)\//.test(url.pathname)&&url.pathname.endsWith(".webp")){
  e.respondWith(caches.open(VERSION).then(cache=>cache.match(r)).then(hit=>hit||fetch(r)));
  return
 }
 e.respondWith(fetch(r,new URL(r.url).origin===location.origin?{cache:"no-cache"}:{}).then(res=>{if(res.status===200&&(new URL(r.url).origin===location.origin||/fonts\.(googleapis|gstatic)\.com/.test(r.url))){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))))});
