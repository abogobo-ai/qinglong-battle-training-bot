// qinglong controller v57 = v56 + TERRAIN PASSABILITY DARI RULES (Season 3 un-bench).
// v24 server (file ini versi lokal v56) BENCHED di s3.0.1: tilePass hardcode
// impassable {2,4,6} — gedung class 8 (terrainSpeed 0 di city/bridge) dianggap
// lolos, bot menabrak gedung di smoke test. Fix: tilePass membaca
// rules.terrainSpeed[class] > 0 (fallback FP bila kelas tak terdaftar, sama
// seperti engine). Tidak ada perubahan taktik lain dari v56.
// qinglong controller v56 = v54 + PAIR-UP GUARD (sollworks 2026-11-28).
// DIAGNOSA (probe posisi + roles + pickFor): peta 2-objective w3, home = obj A
// (66.5,16.5) utara, away = obj B (61.5,111.5) selatan. APC mati t487 (dicegat
// MBT#3 sollworks di koridor tengah). DeficitPush v14 latch t900 (myRate 0,
// foeRate ~2,4) — pair-up v24 mengirim KEDUA MBT ke away B; keduanya baru
// cap B ~t1750, skor 0 s.d. t2000, gap -7890 beku 6v6, hill_locked t4641
// 6642-24576. Padahal home A TIDAK dipegang kita saat latch (dikuasai APC+MBT
// sollworks sejak t750) dan capper #5 (135hp) SUDAH dalam perjalanan ke A
// ((54,47) di t1000, ~20 tile dari A) — pair-up membatalkan perebutan home
// yang sedang berjalan demi away yang kosong. Asumsi pair-up (home sudah
// aman, capper boleh ikut raid) tidak berlaku di sini.
// PERBAIKAN: pair-up DIBLOKIR hanya bila home TIDAK dipegang kita saat
// deficitPush pertama latch DAN capper masih JAUH dari home (>20 tile, ambang
// sama dgn gate v53) DAN raider tidak menutup home (>20 tile). Bila ketiganya
// benar (sollworks), capper TETAP di home duty (cabang capper normal: orbit +
// shelter + fight di home) sementara raider tetap ke away — split peran
// normal, bukan 2v0 di away + 0 di home. Bila capper sudah dekat home
// (evidence-flow, 10,8 tile) atau raider menutup home atau home dipegang,
// pair-up berjalan seperti v54. Rotasi v47/v50 tidak tersentuh (tetap gated
// deficitPush + awayHeldByUs). Dievaluasi sekali di latch-on (pairUpLatched,
// dilepas bila push lepas).
// (cabang capper normal: orbit + shelter + fight di home) sementara raider
// tetap ke away — split peran normal, bukan 2v0 di away + 0 di home. Rotasi
// v47/v50 tidak tersentuh (tetap gated deficitPush + awayHeldByUs).
// Perubahan hanya aktif saat deficitPush latch + home tidak dipegang kita.
// qinglong controller v54 = v53 + GUARD/CAPPER STUCK ESCAPE (tom-objective-runner
// 2026-11-27, northpier-armor 2026-11-27).
// DIAGNOSA (ghost reproduksi PERSIS + debug instrumentasi + verifikasi terrain
// hash cocok + LOS port): dinding batu vertikal membelah home point; MBT#2
// (guard lalu capper pasca-APC mati t861) terjepit di sisi BARAT dinding
// (30,90), loop unblock (reverse+steer) memonopoli order t300-t1700 —
// blocked reason=ROCK 191x (t500-999) + 85x (t1000-1499), moved <0,6 tile/
// 100 tick — sementara MBT#5 tom (160hp) duduk di home point sisi TIMUR
// dinding t1000 s.d. akhir, tak pernah terlihat (vision [] t1250-t2500;
// LOS guard->intruder false, LOS pusat point->intruder true), +3/tick.
// Skor beku 4302 selama 1500 tick; kalah 9792-19272. Northpier SAMA:
// guard MBT#6 diam (91,83) 2500 tick, blocked rock 667x; raider #7 rock 508x.
// PERBAIKAN: escape yang selama ini DILARANG untuk guard/capper (regresi hunter
// v33b: escape menyala di jendela macet PERTAMA saat unit diam karena peran +
// blocked = tabrakan unit sendiri) kini dibuka dengan SYARAT KETAT: (a) macet
// 2 jendela 150-tick BERTURUT (300 tick) + blocked di jendela; (b) TANPA kontak
// terlihat; (c) SENDIRIAN — tak ada unit kawan dalam 4 tile (pembedanya dari
// tabrakan unit: bila ada kawan dekat, block kemungkinan tabrakan, bukan batu);
// (d) tick>400. Escape drive = BFS ke PUSAT home (tujuan peran guard/capper,
// bukan away) — memutar dinding ke sisi yang LOS-nya terbuka. Escape gagal
// (tak berpindah >4 tile) -> escapeFailed, tanpa re-fire (mekanisme v33b).
// Perubahan hanya aktif saat guard/capper terjepit batu sendirian tanpa kontak.
// REFINEMENT (rush seed 56502658 side 0): escape guard MBT#3 t1800 di tengah
// standoff beku vs 3xMBT (jarak 5 tile, tak terlihat) membalik game yang
// SUDAH MENANG skor 2348-838 (hill_locked) menjadi kalah eliminasi t4472 —
// gerakan escape membuka LOS ke arah rusher. Karena itu escape guard/capper
// DITAHAN bila game BEKU (laju kedua sisi <0,1/tick dalam 400 tick terakhir)
// DAN kita unggul skor: game beku yang unggul sudah menang tanpa bergerak.
// Keenam flip ghost (tom/northpier/esrohkrad/aloha/qinbao/kintsugi/
// evidence-flow) TIDAK beku saat escape menyala (laju >0), jadi tak tersentuh.

// evidence-flow m_4a1f5b15e10c (cup 0-2, 17:44 WIB): APC mati t1123; deficitPush
// latch ~t1200; pair-up v24 mengirim KEDUA MBT ke away point — sementara MBT#6
// musuh 26hp duduk di HOME point kita dari t1000 s.d. akhir (3200+ tick x 3/tick
// = ~9600 poin, mayoritas gap akhir 12394). MBT#2 kita (135hp, guard) SUDAH
// menembakinya 105->51hp di t1000-t1250 (terlihat, jarak 8,5 tile) tapi begitu
// jadi raider ia pergi — intruder tak pernah di-finish, home tak pernah direbut.
// PERBAIKAN v53: raider (dan raider2) JANGAN tinggalkan home selagi intruder
// LUKA (<50% maxHp) yang TERLIHAT masih di dalam home point dan raider masih
// <=20 tile dari pusat home — ia diam di tempat menembak sampai intruder mati /
// keluar point (gate lepas otomatis bila kontak hilang). Hanya vs intruder luka
// (pelajaran v41: vs intruder sehat, menahan unit = pinning sia-sia); hanya
// kontak terlihat (bukan memori); capper deficitPush + rotateUnit dikecualikan.
// field-receipt m_5dd43e42dbdf (cup 0-2, 00:13 WIB): peta 2-objective (TANPA hill
// tengah — placeObjectives centre "seeded" kalah undian, jadi midObj = -1).
// APC mati t819; deficitPush latch t900 (static-gap, gap 349); pair-up v24 rebut
// away point ~t1750 — lalu KEDUA MBT duduk redundan di away (1/tick) sementara
// field pegang HOME kita dgn 1 MBT#2 125hp (1/tick); skor beku 1v1, gap 2109 tak
// tertutup, hill_locked t4721. Rotasi v47 MATI di peta ini (syarat midObj >= 0
// tak pernah terpenuhi) — padahal musuh tinggal 1 unit: duel 1v1 MBT 160hp vs
// 125hp di home = menang eliminasi, atau sekadar mengusirnya = rebut home.
// PERBAIKAN v50: bila deficitPush latch + away dipegang kita + midObj < 0 + home
// TIDAK dipegang kita + tick>=1200 + 2 MBT hidup + MBT tersehat >=80% hp -> MBT
// tersehat rotasi ke homeObj (duel defender di sana); MBT luka tetap pegang away.
// Latch lepas bila deficitPush lepas / tinggal 1 MBT / away+home sama-sama lepas.
// qinglong controller v49b = v47 + GAP-GUARDED RELEASE v14 SAJA (miltik-vanguard 2026-11-23).
// v49 awal memakai guard di v14 DAN push2: ghost 24/66 (+3 flip, -1 regresi kimi).
// Ablasi: regresi kimi berasal dari guard push2 (APC hidup) — di kimi, lepas latch
// justru benar (MBT#6 pulang, bunuh APC#3 65hp di home, eliminasi t3285); menahan
// push2 malah membuat game berakhir hill_locked -482 walau skor pulih 132->7664.
// Sebaliknya flip miltik berasal dari guard v14 (APC mati). Jadi guard HANYA di
// v14; push2 kembali ke release lama (lepas bila laju balik unggul).
// qinglong controller v47 = v43 + RAID ROTATION (quy-tien-guardian 2026-11-22).
// quy-tien m_7078e1fa73f6 (cup 0-2, 11:05 WIB): APC mati t1242; deficitPush
// latch ~t900, pair-up v24 BERHASIL rebut away point (obj2) ~t1900 — lalu
// KEDUA MBT duduk redundan di point yang sama (1/tick, MBT cw1) sementara
// quy-tien pegang hill (APC cw2 = 2/tick) + home kosong: kalah 1/tick x 2500
// tick, final 3886-12146. Akar: pair-up tak pernah pecah setelah away aman.
// PERBAIKAN v47: saat deficitPush latch + away dipegang kita + mid (hill)
// TIDAK dipegang kita + tak ada MBT musuh terlihat menjaga mid -> MBT
// tersehat (raider) rotasi ke mid untuk merebutnya; MBT luka tetap pegang
// away. Latch bertahan selama deficitPush aktif + unit hidup; lepas bila
// deficitPush lepas, tinggal 1 MBT, atau away lepas sebelum mid direbut.
// qinglong controller v43 = v42 + WOUNDED RAIDER RECALL (keybleed 2026-11-21).
// keybleed m_e07e735ca83a (cup 0-2, 11:24 WIB): skor UNGGUL telak 11998-3070
// tapi eliminated. Anatomi (probe posisi): raider MBT#3 cap away point, kena
// tembak 160->28hp di t1050-1200, lalu DUDUK di (101.2,40.0) dgn 28hp dari
// t1350 s.d. mati t1902 — 550+ tick tanpa kontak terlihat, tanpa tembakan,
// tanpa recall; guard MBT#2 diam di home (26.8,85.7) sepanjang game; endgame
// 2v3 (APC+MBT vs 2 MBT+scout) kalah t2875/3036. Raider luka yang duduk
// sendirian di away point = umpan mati: musuh datang kapan saja dan
// membunuhnya gratis, lalu endgame jadi 2v3.
// PERBAIKAN v43: raider MBT yang LUKA (<35% hp) + duduk DI DALAM away point
// + TANPA kontak terlihat sama sekali + skor UNGGUL >=1000 + APC hidup +
// tick>=900 -> pulang jadi guard kedua di home (latch s.d. game berakhir /
// push latch aktif / unit mati). Bedakan dari v21 (recall luka umum,
// DITOLAK: hunter -2): v21 memulangkan raider luka di mana saja, termasuk
// yang sedang bertarung — away point lepas dan raider mati di perjalanan.
// v43 hanya memulangkan "sitting duck": di dalam point, tak ada musuh
// terlihat (bukan mid-fight), dan kita sedang unggul skor sehingga
// kehilangan cap away sementara masih terjangkau. Di keybleed trigger
// menyala ~t1350 (lead +2755, 28hp, visQ kosong) — pulang ~t2050, sebelum
// endgame t2550. Hanya aktif di rezim ini; perilaku lain identik v42.
// qinglong controller v42 = v41b + LONE-MBT RAID (quy-tien-guardian 2026-11-20).
// quy-tien m_dd8eb877324d (cup 0-2, 19:56 WIB): APC mati t1309, MBT#5 135hp
// sendirian cap home 2/tick sementara APC musuh (captureWeight 2) pegang 1
// point w2 = 4/tick — duduk di home = kalah pasti 9512-17452. Satu-satunya
// jalan: MBT pergi duel APC musuh di point-nya (gun 45 vs 8, range 30 vs 18)
// lalu pegang point itu. Latch: APC mati + tinggal 1 MBT + tick>=1200 +
// kalah laju >=1,0/tick (jendela 400 tick); lepas hanya bila skor balik unggul
// (anti ping-pong). Hanya aktif di rezim kalah-lambat; panel/rush tak tersentuh.
// qinglong controller v37 = v34 + RAIDER-ONLY EARLY ESCAPE (garuda-tank 2026-11-17).
// qinglong controller v41b = v41 + LOS-AWARE GUARD BACK-OFF HANYA vs INTRUDER LUKA.
// v41 DITOLAK: panel 312/320 (-2 vs v39 314/320; brawler 79-1, hunter 73-7)
// — ghost +12 flip adalah artefak divergensi (pelajaran v29), panel yang bicara.
// Akar regresi: hold menyala juga vs intruder SEHAT di brawl awal (guard diam
// <11 tile tanpa kiting). v41b mempersempit: hold hanya bila intruder luka
// (estHp < 50% maxHp) — di field-baru intruder 55hp->27hp saat back-off, jadi
// rezim target tetap tersentuh; di brawler/hunter intruder umumnya sehat.
// qinglong controller v41 = v39 + LOS-AWARE GUARD BACK-OFF (field-receipt 2026-11-20).
// field-receipt m_631372014b12 (cup 0-2, 08:55 WIB): intruder MBT#3 field (55hp)
// duduk di home point; guard MBT#5 (160hp) mundur demi jaga band 17 tile ke
// (87,44) — 7 tile dari pusat point — dan LOS dari sana ke tengah point
// TERTUTUP batu/ridge, guard diam 400 tick tanpa tembakan efektif sementara APC
// mati t715 + raider t785. v40 (clamp posisi guard 0.85*radius) DITOLAK: +5 flip
// tapi 3 REGRESI ghost (kimi/crazy/field-lama). v40b (clamp hanya vs intruder
// luka) DITOLAK: 1 regresi tersisa (field-lama WIN -> LOSS). v41 MEMPERSEMPIT
// ke akar yang terbukti: mundur HANYA bila dari titik mundur LOS ke intruder
// tetap terbuka (cek height/Ruin sepanjang segmen, port float dari lineOfSight
// sim — divalidasi identik dgn sim di posisi field-baru t600: guard->intruder
// false, retreat->intruder false, retreat->pointCenter false). Bila LOS dari
// titik mundur tertutup, guard TAHAN di tempat (throttle 0, hadap target) dan
// terus menembak dari posisi yang LOS-nya terbuka. Hanya mengubah cabang
// back-off guard (d < band-6); perilaku lain identik v39.

// v33b panel -1 (hunter 74-6 -> 73-7): diagnosa seed 3041712678/s1 vs hunter
// asli — escape menyala t600 (APC capper), t750 (guard MBT#6 + raider MBT#7)
// padahal ketiganya BUKAN wedged: mereka diam di DALAM home point karena peran
// (capper orbit di tempat <1,0 tile/150 tick; blocked = tabrakan antar unit
// sendiri, bukan batu). Escape menarik raider keluar t750 ke kill zone missile
// (mati t1500, lalu guard t1750-2000, APC t2000, eliminated t2177); v32 tanpa
// escape justru MENANG hill_locked 10506-56 di seed yang sama. Perbaikan: escape
// HANYA bila unit >8 tile dari pusat home point (transit stall, bukan diam di
// point). Stall kunyuk95 (92,102) ~11 tile dari home tetap lolos; wedge hannn/
// quy-tien diuji ulang via ghost (bila posisinya <8 tile dari home, flip v27
// bisa hilang — ghost yang memutuskan).
// v37 RAIDER-ONLY EARLY ESCAPE: garuda m_4c7d0b92b959 — raider MBT#7 macet di
// DALAM home point sepanjang game (958x blocked) karena menumpuk dgn capper+
// guard; v34 (transit-only, >8 tile dari pusat home) tak pernah menyala.
// Ablasi v33b: escape RAIDER SAJA di t600 MEMBALIK garuda jadi WIN 9380-7476
// (identik dgn v33b penuh); escape GUARD SAJA juga membalik (jalur lain).
// v36 (raider-only, tick>1200 + 4 jendela macet beruntun) GAGAL: escape baru
// menyala t1500 dan unit tak pernah lepas (escapeFailed, tak ada re-fire) —
// game reproduksi PERSIS 16066-16082. Terlambat: di t600 cluster masih longgar,
// di t1500 wedge sudah mengeras. Jadi trigger harus DINI seperti v33b.
// Risiko hunter (v33b panel -1): escape v33b menyala t600 (APC capper) dan
// t750 (guard+raider) di seed 3041712678/s1 — raider ditarik ke kill zone
// missile. v37 MEMBATASI escape dekat-home HANYA untuk raider/raider2:
// capper tak pernah ditarik keluar home point-nya (itu bagian terbesar regresi
// v33b: APC capper meninggalkan point), guard juga tidak. Apakah raider-only
// cukup memulihkan panel hunter — diukur langsung di panel 40 seeds; bila
// hunter turun dari 74-6, v37 DITOLAK seperti v33b.
// qinglong controller v33b = v33 + ESCAPE GUARDS (koreksi regresi kimi).
// v33 ghost: kimi WIN 12188-9652 -> LOSS 464-8146. Diagnosa debug: (1) escape
// aktif saat guard MBT#6 sedang bertarung (contacts=3, t1200) — escape BFS
// menariknya keluar dari fight; (2) escape re-fire tanpa henti pada raider
// MBT#7 yang terjepit di saku batu (54,36.5) — drive BFS tak bisa membebaskannya,
// dan selama escape unblock di-bypass, jadi unit tak pernah lepas (moved 0,00
// di 5 escape beruntun). Perbaikan: escape HANYA bila tanpa kontak terlihat
// (transit stall, bukan brawl), dan escape yang gagal (unit tak berpindah >4
// tile) menandai escapeFailed — tak ada re-fire sampai unit berpindah >4 tile
// dari titik gagal (unblock oscillation kembali jadi satu-satunya harapan).
// qinglong controller v33 = v32 + STUCK WINDOW 150 (kunyuk95 2026-11-18).
// Kunyuk95 m_7e1b713335bb: ketiga unit macet ~t500-800 di dinding batu SE
// home point (92,102) — order unblock reverse+steer berulang, escape v27
// TAK PERNAH aktif: jendela cek 300 tick mencakup gerak pra-macet (~19 tile),
// jadi moved selalu >1,2. Jendela 150 tick + ambang 1,0 tile + hitRock 150
// tick + tick>400: escape aktif ~t750 (guard MBT#5 lepas ~300 tick lebih
// dini, raider ikut), APC tak lagi 1v2 di home saat kunyuk tiba t850-900.
// qinglong controller v32 = v28 + STATIC-GAP 250 (field-receipt 2026-11-17).
// field-receipt m_e6b8380d94a0 (cup 0-2, 19:58 WIB): G1 hill_locked 8318-8046,
// kalah 272 poin; gap terbentuk dini (t1000: -500) lalu laju 2v2 beku; push2
// v28 (ambang gap 400) tak pernah latch karena gap akhir 272 < 400.
// v32: ambang static-gap 400 -> 250. Syarat myRate>=1,0 tetap (rezim iskra,
// bukan kimi ~0). TANPA blind response (v30/v30b/v30c diuji terpisah) agar
// efek ambang terisolasi.
// qinglong controller v28 = v27 + STATIC-GAP PUSH (iskra 2026-11-17).
// Diagnosa replay run 2026-11-17 11:36 (1 kekalahan cup baru, ghost v27
// reproduksi persis 25500-26190): iskra-objective m_068f2dcc386a, hill_locked
// G1 25500-26190. Draft iskra apc+apc+mbt+drone (4 capper) cap point duluan
// (411-0 di t250, qinglong baru 384 di t500); dari t1000 laju IMBANG 6v6
// (masing-masing pegang 1 point) — gap 690 poin STATIS, bukan laju. Push2
// v25 tak pernah latch (butuh selisih laju >=1,0/tick). Raider MBT#7 mati
// t1326 sendirian 1v2 di away point (MBT#3 85hp + APC#1); guard MBT#6
// 160hp duduk di home s.d. akhir.
// PERBAIKAN v28: latch push2 JUGA saat gap absolut >=400 poin + tick>=1200
// + selisih laju di [-0,5, +1,0) (laju imbang — rezim gap statis, bukan
// defisit laju). Efek sama: guard MBT jadi raider kedua ke away point.
// Lepas latch bila laju balik unggul (spt push2). Hanya aktif saat kalah
// skor — perilaku game normal/unggul tak berubah.
// qinglong controller v27 = v26c + ANTI-WEDGE (rock trap).
// Diagnosa replay run 2026-11-17 03:36 (4 kekalahan baru, ghost reproduksi 4/4):
//  - hannn m_b58786473de9 (cup 0-2, hill_locked 944-4495): MBT#5 terakhir duduk
//    di (70,43) dari t1000 s.d. akhir (3500+ tick), skor BEKU 944. Probe posisi:
//    unit di ujung tile ROCK (70,43) — 1357x event blocked "rock". Order tiap
//    tick = reverse+steer (unblock) selamanya: drive lurus ke waypoint orbit
//    capper menabrak sudut batu yang sama, unblock mundur 8 tick, lalu maju
//    lagi ke batu yang sama. Posisi tak pernah berubah >1 tile.
//  - quy-tien-guardian m_3c6e0934cb68 (cup 0-2, eliminated t3050): pola SAMA —
//    APC#4 402x rock di (88,32), MBT#6 241x rock di (85,47); skor BEKU 375
//    dari t1000 s.d. t2000, lalu eliminasi. Kedua unit wedged dekat home.
//  - night-battle m_37339b39d285 (27114-27174, kalah 60 poin) & ibdall
//    m_7e91d3b4a951 (9004-9056, kalah 52 poin): BUKAN wedge (rock 0-20x),
//    kalah margin tipis — di luar jangkauan perbaikan ini.
// AKAR: drive() — bila probe sudut (±120°) tak menemukan arah lolos, `want`
// tetap = sudut lurus ke target, jadi unit menabrak batu yang sama selamanya;
// unblock (mundur 8 tick) tak pernah mengubah arah tujuan. Perilaku ini hanya
// muncul bila waypoint berada <=4 tile (gate field-follow) di balik batu.
// PERBAIKAN v27 (dua lapis, hanya aktif saat wedging):
//  (A) drive(): bila probe gagal total DAN ada BFS field, kemudikan mengikuti
//      turunan field (tetangga dgn nilai field terendah = rute memutar batu),
//      bukan lurus ke target. Hanya jalan saat probe gagal — perilaku normal
//      (lapangan terbuka) tak berubah.
//  (B) STUCK ESCAPE: lacak posisi tiap unit; bila unit darat diperintah bergerak
//      tapi berpindah <1,2 tile dalam 300 tick DAN sempat blocked, masuk mode
//      escape 450 tick: gerak diganti drive field-BFS ke pusat objective peran
//      (home/away/mid). Lepas lebih awal bila sudah berpindah >4 tile.
// Target ghost: hannn + quy-tien membaik/balik; night-battle/ibdall identik;
// tanpa regresi panel/rush.
// qinglong controller v26c = v25 + EARLY v14 + BIG-GAP PUSH2 (biseksi v26).
// Ablasi v26 (run 2026-11-16 19:36): early latch (900) membalik gondronngg
// TAPI merusak kimi (v25 WIN eliminasi t3036 -> LOSS 436-8146); big-gap saja
// (v26a) kimi tetap WIN, iskra membaik 17748-19286 tapi belum balik.
// v26c: early latch HANYA untuk v14 (APC mati, rezim gondronngg — APC mati
// t895, defisit ~3000 terbentuk sebelum latch t1200); push2 (APC hidup)
// tetap floor 1200 + aturan big-gap >=2,0/tick (rezim iskra 6v4).
// Target ghost: kimi+natio tetap WIN (spt v25), gondronngg balik WIN,
// iskra membaik; tanpa regresi panel/rush.
// Diagnosa replay run 2026-11-16 11:36 (ghost harness BARU — v16 mereproduksi
// 3 kekalahan persis, jadi rezimnya kini terukur):
//  - kimi-crossfire m_af795e77b592 (cup 0-2, hill_locked 132-8146): kimi rebut
//    KEDUA objective w3 sebelum t500; skor qinglong BEKU 132 dari t1500 —
//    kedua point contested (APC kimi duduk di home kita, MBT kita 34hp di
//    away point), APC kita HIDUP jadi deficitPush v14 tak pernah aktif.
//  - natio-nora-armor m_e5012b416f57 (cup 0-2, 8740-11834): MBT mati t1087,
//    laju beku 2 vs 3/tick permanen, MBT musuh 10hp tak pernah di-finish;
//    APC HIDUP -> deficitPush v14 tak pernah aktif, guard MBT 160hp duduk
//    di home sampai akhir.
// v25: latch KEDUA saat APC hidup + tick>=1200 + kalah laju >=1,0/tick
// (jendela 400 tick, lebih responsif dari 1300 tick v14) + (MBT tinggal 1
// ATAU laju kita <=0,5/tick = rezim beku) -> guard MBT jadi raider kedua ke
// away point (pair-up), APC tetap capper home. Lepas latch bila laju balik unggul.
// Panel v24: 40 seeds 98,1% (314/320) identik v19; ghost kimi/natio/night
// v16/v19/v24 SEMUA kalah persis seperti rekaman (132-8146 / 8740-11834 /
// 27948-27984) — v25 harus membalik minimal 1 dari 3 ghost tanpa regresi panel.
// Diagnosa replay run 2026-11-15 19:36 (natio-nora-armor m_3a63128e5b85, cup 0-2):
// APC mati t405, deficit push latch ~t1500, tapi raider MBT sendirian gagal rebut
// away point 1v2 (MBT musuh 119hp + APC 110hp); capper MBT 100hp duduk di home yang
// akhirnya lepas juga (skor beku 2960 dari t3000, kalah laju 1 vs 3/tick).
// v24: saat deficitPush latch, capper MBT ikut jadi raider kedua ke away point
// (2v2, bukan 1v2) — home sudah kalah laju, jadi mempertahankannya sendirian
// adalah kekalahan lambat yang pasti; latch lepas bila laju balik unggul.
// v23 pair-up (APC hidup, home aman) REGRESI holder 79-1 — rezim ini beda:
// APC mati + defisit laju, home sudah tidak dipertahankan secara efektif.
// Panel v19: 40 seeds 98,1% (314/320) brawler 80-0 holder 80-0 random 80-0 hunter 74-6.
// qinglong controller v19 = v16 + ESCORT HOLD + HOMEOBJ DEPTH.
// Ablasi v17 (run 2026-11-14 malam): no-corner-cut saja 92,8% (hunter 66-14) dan
// car-following saja 92,8% (hunter 68-12) SAMA-SAMA REGRESI vs v16 95,3% — keduanya
// memperlambat pendekatan dan memperpanjang paparan ke missile hunter. DIBUANG.
// Escort-hold saja (v17c) NAIK: panel 96,3% (brawler 76-4, holder 79-1, random 80-0,
// hunter 73-7), rush elim 6x. v19 = v17c + perbaikan homeObj dari v18.
// HOMEOBJ DEPTH: di peta semua-objective weight-1 (money-terrain-guard 18:23,
// hill_locked 12933-7954), rumus lama memilih HILL sentral sbg "home" — APC+MBT
// duduk di hill (2/tick) sementara scout musuh duduk gratis di home point kita
// (73.5,89.5): 3 vs 2/tick permanen. Rumus baru: home = dekat kita + jauh musuh.
// Diagnosa replay run 2026-11-14 11:36 (ledger-hound m_406dde171a3c): APC mati DULUAN
// t365 padahal hp penuh — capper v14 hanya shelter bila hp <78%, jadi saat 2-3 MBT
// rush masuk point, capper tetap orbit di tengah dan jadi target focus-fire.
// v16: bila >=2 kontak musuh di dalam home point, capper langsung shelter ke rim
// (jauh dari intruder terdekat) TANPA tunggu hp turun — tetap di dalam radius,
// tetap scoring. Guard/raider sudah converge via threatHome (intr>=2).
// qinglong controller v14 = v11 + DEFICIT PUSH (perbaikan akar pola BEKU).
// Diagnosa replay 3 kekalahan run 2026-11-14 (money-terrain-guard, hill_locked 3843-13433):
// APC mati t436 -> peran runtuh: MBT#2 (35hp) jadi capper, MBT#3 jadi guard, raider = null.
// Kedua MBT duduk di point tengah dari t1000 s.d. akhir; musuh (APC+scout) pegang 2 point
// flank tanpa diganggu; skor beku 1 vs 3/tick. Pola SAMA seperti eliver/kimi 12 Nov.
// v14: bila APC sudah mati, 2 MBT hidup, tick>=1200, DAN laju skor kita kalah >=1/tick
// dari musuh selama >=300 tick (latch sampai kita balik unggul) -> MBT terluka jadi capper
// di home, MBT sehat jadi raider ke away point. Tanpa defisit, peran tetap seperti v11.
// v10 membuktikan patroli guard merugikan vs brawler (-3); orbit capper 0.55/150 yang
// menaikkan hunter 68->69 dipertahankan sendiri untuk diuji bersih.
// qinglong controller v9 = v6b + capper slow orbit.
// Diagnosa panel hunter (66-14): 14/14 kekalahan = eliminated, APC mati DULUAN di
// sebagian besar game (t320-t909) — capper duduk diam di tengah point jadi target
// empuk missile hunter yang menembak dari 25-40 tile, di luar sensor MBT (20).
// v9: capper tidak lagi diam di centre, melainkan orbit pelan (4 waypoint, 0.35*radius,
// ganti tiap ~240 tick) tetap di dalam radius sehingga tetap scoring, tapi jadi target
// bergerak — shell jarak jauh (travel time) jauh lebih sering meleset.
// Same rush lesson as v6 (prairie eliminated qinglong in ~850 ticks, night-battle
// ~1700, raider gone at tick 0). v5's hold to 240 was too short AND relaxed the
// recall (any intruder / 2 near contacts) — panel fell 2.2 pts. v6b isolates the
// longer hold (500, covering rush arrivals t~300-700) with the strict v3 recall
// thresholds unchanged. Also skips steer/throttle during startupTicks (40).
// qinglong controller v5b = v3b + wide blind-contest sweep only (no delayed deploy).
// Lesson from the 0-2 cup loss vs kimi-crossfire (109 vs 5163, 0 shots in 4561 ticks):
// both points sat CONTESTED but blind; the v3 sweep only cycled +/-0.55*radius around
// the centre and never crossed the LOS blocker. v5b sweeps a wide 0.85*radius ring
// (6 points + centre) at home (guard) and away (raider, which had no sweep at all),
// chasing a remembered intruder position first. Threat assessment unchanged from v3.
// qinglong controller v3 = v2 + anti-rush home defence (added after live scrimmages
// showed the top bots — sck-waypoint, bazookabot-lab, both 3xMBT — win by RUSHING:
// they drive all three MBTs onto our point and eliminate the squad in 600-1500 ticks,
// before the APC point economy can matter; v2 lost every such game by elimination).
// v3: while the game is young (tick < 1200) and a threat is near the home point
// (>=1 intruder inside radius+6, or >=2 contacts within 48 tiles), the RAIDER stays
// home as a second guard so the defence fights 3v3 with the DPS edge, and the APC
// shelters on the point rim away from intruders when hurt. Otherwise v2 as before.
// qinglong controller v2 — battle.training season 2 "Drafted" (s2.0.0)
// Lessons from the 0-2 cup loss vs kestrel-drafted (both games hill_locked, 396 vs 8502):
//  - v1 had NO APC: the enemy APC printed 2 pts/tick uncontested at its home point for
//    4251 ticks = their entire 8502. v2 drafts an APC and parks it ON the home point.
//  - v1 never contested the enemy point (0 ticks). v2 sends a RAIDER (2nd MBT or the
//    scout) to sit inside the enemy point radius and deny their scoring.
//  - v1 stationed MBT/missile/drone OUTSIDE our point radius (standoff rings); once an
//    enemy MBT stepped in, the point stayed contested and invisible behind cover for
//    3600 ticks: 5 shots all game, 0 kills. v2 stations defenders INSIDE the radius and
//    runs a sweep cycle so the whole point area rotates through our lines of sight.
//  - Missile dropped: its lock never completed in real play (0 of 6 rounds fired).
// Roles: APC = capper (2x capture weight, sits at point centre). MBT#1 = guard (inside
// the point, kills intruders). MBT#2 / scout = raider (contest the enemy point).
// Scout (when a 2nd MBT exists) = hill/3rd-point contester, else screen. Drone = spotter.
const FP = 65536;
const FULL = 4096;
const INF = 1e9;
const DRAFT = ["apc", "mbt", "mbt"];

let rules, map, side, objectives = [];
let mySpawn = null, foeSpawn = null;
let fields = [];        // per-objective BFS distance field (tiles)
let spawnField = null;
let mem = {};           // enemy memory: id -> {x,y,kind,hpFrac,heading,speed,last}
let ust = {};           // own unit state
let scoreHist = [];     // v14: {t, mine, foe} per tick, utk deteksi defisit laju skor
let pushLatched = false; // v14: deficit push aktif sampai laju kita balik unggul
let pairUpLatched = false; // v55: pair-up (capper ikut raid away) hanya bila home dipegang kita saat deficitPush pertama latch
let pushLatched2 = false; // v25: deficit push 2 (APC hidup) — latch terpisah
let loneRaidLatched = false; // v42: lone-MBT raid — latch terpisah
let raiderRecallLatched = false; // v43: wounded raider recall — latch terpisah
let raiderRecallId = 0; // v43: id unit MBT yang dipulangkan
let rotateLatched = false; // v47: raid rotation — latch terpisah
let rotateUnitId = 0; // v47: id MBT yang dirotasi ke midObj
let rotateTarget = -1; // v50: objective index tujuan rotasi (midObj v47 / homeObj v50)
let homeObj = -1, awayObj = -1, midObj = -1; // objective indices: ours, enemy's, hill/3rd

function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
function angleTo(ax, ay, bx, by) { return Math.round((Math.atan2(by - ay, bx - ax) / (2 * Math.PI)) * FULL) & (FULL - 1); }
function angDiff(a, b) { let d = (b - a) & (FULL - 1); return d > FULL / 2 ? d - FULL : d; }
function tilePass(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
  const t = map.terrain[ty * map.width + tx];
  // v57: passability WAJIB dari rules.terrainSpeed (semantik engine: kelas tanpa
  // entri = FP/lolos penuh; entri 0 = impassable). JANGAN hardcode daftar kelas:
  // daftar lama (2/4/6) melewatkan class 8 Building (s3 city) -> bot menabrak
  // gedung -> BENCHED smoke test Season 3.
  const sp = rules && rules.terrainSpeed ? rules.terrainSpeed[t] : undefined;
  return (sp === undefined ? FP : sp) > 0;
}
function passAt(x, y) { return tilePass(Math.floor(x / FP), Math.floor(y / FP)); }

// v41: LOS check (port float dari lineOfSight sim, tanpa fog/forest — jarak
// pendek, yang menentukan hanya height ridge + Ruin). heights ~35-190,
// eyeHeight MBT 5, target setengah eyeHeight. Divalidasi vs sim di field-baru.
function heightAt(x, y) {
  const tx = Math.max(0, Math.min(map.width - 1, Math.floor(x / FP)));
  const ty = Math.max(0, Math.min(map.height - 1, Math.floor(y / FP)));
  return map.heights[ty * map.width + tx];
}
function losOpen(ox, oy, tx, ty, eyeO, eyeT) {
  const d = dist(ox, oy, tx, ty) / FP;
  if (d > 20) return false; // di luar sensor MBT — tak bisa menembak dari sana
  const h0 = heightAt(ox, oy) + eyeO, h1 = heightAt(tx, ty) + eyeT;
  const steps = Math.max(1, Math.ceil(d * 2));
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    const sx = ox + (tx - ox) * f, sy = oy + (ty - oy) * f;
    const txi = Math.floor(sx / FP), tyi = Math.floor(sy / FP);
    if (txi < 0 || tyi < 0 || txi >= map.width || tyi >= map.height) return false;
    if (map.terrain[tyi * map.width + txi] === 6) return false; // Ruin
    if (map.heights[tyi * map.width + txi] > h0 + (h1 - h0) * f) return false;
  }
  return true;
}

function bfs(tx0, ty0) {
  const W = map.width, H = map.height;
  const f = new Int32Array(W * H).fill(INF);
  if (tx0 < 0 || ty0 < 0 || tx0 >= W || ty0 >= H) return f;
  const q = new Int32Array(W * H);
  let qh = 0, qt = 0;
  f[ty0 * W + tx0] = 0; q[qt++] = ty0 * W + tx0;
  while (qh < qt) {
    const cur = q[qh++], cx = cur % W, cy = (cur / W) | 0, d = f[cur] + 1;
    if (cx + 1 < W && f[cur + 1] === INF && tilePass(cx + 1, cy)) { f[cur + 1] = d; q[qt++] = cur + 1; }
    if (cx - 1 >= 0 && f[cur - 1] === INF && tilePass(cx - 1, cy)) { f[cur - 1] = d; q[qt++] = cur - 1; }
    if (cy + 1 < H && f[cur + W] === INF && tilePass(cx, cy + 1)) { f[cur + W] = d; q[qt++] = cur + W; }
    if (cy - 1 >= 0 && f[cur - W] === INF && tilePass(cx, cy - 1)) { f[cur - W] = d; q[qt++] = cur - W; }
  }
  return f;
}

function headOrder(u, spec, order, wantAngle, throttleScale) {
  const d = angDiff(u.heading, wantAngle);
  order.steer = Math.max(-FP, Math.min(FP, Math.round((d / spec.turnRate) * FP)));
  let th = Math.abs(d) > 512 ? 0.25 : 1;
  order.throttle = Math.round(FP * th * (throttleScale == null ? 1 : throttleScale));
}

// drive to (tx,ty) fp coords. field: optional BFS field of the goal.
// stopR: full stop when within this distance (fp). Returns distance in tiles.
function drive(u, spec, order, tx, ty, field, stopR) {
  const dTiles = dist(u.x, u.y, tx, ty) / FP;
  if (stopR != null && dTiles * FP <= stopR) { order.throttle = 0; order.steer = 0; return dTiles; }
  let gx = tx, gy = ty;
  if (field) {
    const ux = Math.floor(u.x / FP), uy = Math.floor(u.y / FP), W = map.width;
    const cur = (uy >= 0 && uy < map.height && ux >= 0 && ux < W) ? field[uy * W + ux] : INF;
    if (cur !== INF && cur > 3 && dTiles > 4) {
      let bv = cur, bx = ux, by = uy;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = ux + dx, ny = uy + dy;
        if (!tilePass(nx, ny)) continue;
        const v = field[ny * W + nx];
        if (v < bv) { bv = v; bx = nx; by = ny; }
      }
      if (bx !== ux || by !== uy) { gx = (bx + 0.5) * FP; gy = (by + 0.5) * FP; }
    }
  }
  let want = angleTo(u.x, u.y, gx, gy);
  if (!field || dTiles <= 4) {
    const offs = [0, 170, -170, 341, -341, 512, -512, 768, -768, 1024, -1024, 1365, -1365];
    let found = false;
    for (const off of offs) {
      const a = (want + off) & (FULL - 1), rad = (a / FULL) * 2 * Math.PI;
      const px = u.x + Math.cos(rad) * FP * 2.2, py = u.y + Math.sin(rad) * FP * 2.2;
      const px2 = u.x + Math.cos(rad) * FP * 4.0, py2 = u.y + Math.sin(rad) * FP * 4.0;
      if (passAt(px, py) && passAt(px2, py2)) { want = a; found = true; break; }
    }
    // v27 (A): probe gagal total (semua arah mentok batu/air) — jangan lurus
    // menabrak target; ikuti turunan BFS field ke tetangga bernilai terendah.
    if (!found && field) {
      const ux = Math.floor(u.x / FP), uy = Math.floor(u.y / FP), W = map.width;
      const cur = (uy >= 0 && uy < map.height && ux >= 0 && ux < W) ? field[uy * W + ux] : INF;
      if (cur !== INF) {
        let bv = cur, bx = ux, by = uy;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = ux + dx, ny = uy + dy;
          if (!tilePass(nx, ny)) continue;
          const v = field[ny * W + nx];
          if (v < bv) { bv = v; bx = nx; by = ny; }
        }
        if (bx !== ux || by !== uy) want = angleTo(u.x, u.y, (bx + 0.5) * FP, (by + 0.5) * FP);
      }
    }
  }
  let scale = 1;
  if (stopR != null) { const over = (dTiles * FP - stopR) / FP; if (over < 3) scale = Math.max(0.3, over / 3); }
  headOrder(u, spec, order, want, scale);
  return dTiles;
}

function unblock(u, order) {
  const s = ust[u.id] || (ust[u.id] = {});
  if (u.blocked) s.blk = 8; else if (s.blk > 0) s.blk--;
  if (s.blk > 0) {
    order.throttle = -FP;
    order.steer = (u.id % 2 === 0) ? FP : -FP;
    return true;
  }
  return false;
}

function predict(c, ticks) {
  const rad = (c.heading / FULL) * 2 * Math.PI;
  const vx = Math.cos(rad) * c.speed, vy = Math.sin(rad) * c.speed;
  let px = Math.round(c.x + vx * ticks), py = Math.round(c.y + vy * ticks);
  px = Math.max(0, Math.min(map.width * FP - 1, px));
  py = Math.max(0, Math.min(map.height * FP - 1, py));
  return [px, py];
}
function estHp(c) { return (c.hpFrac / FP) * (rules.units[c.kind] ? rules.units[c.kind].hp : 100); }

// is (x,y) inside objective i's radius (with margin in tiles)?
function insideObj(x, y, i, marginTiles) {
  const ob = objectives[i];
  return dist(x, y, ob.x, ob.y) <= ob.radius + (marginTiles || 0) * FP;
}
// any contact (visible now) inside objective i?
function contactInObj(i, marginTiles) {
  for (const c of curContacts) if (insideObj(c.x, c.y, i, marginTiles)) return c;
  return null;
}
// remembered enemy inside objective i, seen within `age` ticks
function memInObj(i, tick, age, marginTiles) {
  for (const id in mem) {
    const m = mem[id];
    if (tick - m.last <= age && insideObj(m.x, m.y, i, marginTiles)) return m;
  }
  return null;
}

let curContacts = [];

globalThis.controller = {
  draft(h) {
    const d = h.draft;
    if (!d) return undefined;
    const cost = DRAFT.reduce((c, k) => c + (d.costs[k] ?? 99), 0);
    return cost <= d.budget && DRAFT.length >= d.min && DRAFT.length <= d.max && DRAFT.every(k => d.roster.includes(k)) ? DRAFT.slice() : undefined;
  },

  hello(h) {
    rules = h.rules; map = h.map; side = h.side;
    objectives = h.objectives || [];
    mySpawn = map.spawns[side]; foeSpawn = map.spawns[1 - side];
    fields = objectives.map(o => bfs(Math.floor(o.x / FP), Math.floor(o.y / FP)));
    spawnField = bfs(mySpawn[0], mySpawn[1]);
    mem = {}; ust = {}; scoreHist = []; pushLatched = false; pairUpLatched = false; pushLatched2 = false; loneRaidLatched = false; raiderRecallLatched = false; raiderRecallId = 0; rotateLatched = false; rotateUnitId = 0; rotateTarget = -1;
    // v19: home = dekat kita DAN jauh dari musuh.
    const pickFor = (sp) => {
      const other = (sp === mySpawn) ? foeSpawn : mySpawn;
      let best = -1, bs = -Infinity;
      for (let i = 0; i < objectives.length; i++) {
        const o = objectives[i];
        const dMine = dist(sp[0] * FP, sp[1] * FP, o.x, o.y) / FP;
        const dFoe = dist(other[0] * FP, other[1] * FP, o.x, o.y) / FP;
        const s = o.weight * 100 - dMine + dFoe;
        if (s > bs) { bs = s; best = i; }
      }
      return best;
    };
    homeObj = pickFor(mySpawn);
    awayObj = pickFor(foeSpawn);
    if (awayObj === homeObj) { // degenerate: pick the other flank for away
      let best = -1, bs = Infinity;
      for (let i = 0; i < objectives.length; i++) {
        if (i === homeObj) continue;
        const d = dist(foeSpawn[0] * FP, foeSpawn[1] * FP, objectives[i].x, objectives[i].y) / FP;
        if (d < bs) { bs = d; best = i; }
      }
      awayObj = best;
    }
    midObj = -1;
    for (let i = 0; i < objectives.length; i++) if (i !== homeObj && i !== awayObj) { midObj = i; break; }
  },

  tick(o) {
    const orders = [];
    const tick = o.tick;
    curContacts = o.contacts;
    // v14: catat laju skor (o.score = [side0, side1])
    if (Array.isArray(o.score) && o.score.length >= 2) {
      scoreHist.push({ t: tick, mine: o.score[side], foe: o.score[1 - side] });
      if (scoreHist.length > 1300) scoreHist.shift();
    }
    const seenNow = {};
    for (const c of o.contacts) {
      mem[c.id] = { x: c.x, y: c.y, kind: c.kind, hpFrac: c.hpFrac, heading: c.heading, speed: c.speed, last: tick };
      seenNow[c.id] = true;
    }
    for (const id in mem) if (tick - mem[id].last > 900) delete mem[id];

    const alive = o.units.filter(u => u.alive);
    let cx = 0, cy = 0;
    for (const u of alive) { cx += u.x; cy += u.y; }
    if (alive.length) { cx /= alive.length; cy /= alive.length; }

    // focus fire: weakest visible enemy; enemies inside our home point first
    let focus = null, focusScore = Infinity;
    for (const c of o.contacts) {
      let s = estHp(c) * (1 + dist(cx, cy, c.x, c.y) / FP / 90);
      if (homeObj >= 0 && insideObj(c.x, c.y, homeObj, 1)) s *= 0.45;
      if (awayObj >= 0 && insideObj(c.x, c.y, awayObj, 1)) s *= 0.8;
      if (s < focusScore) { focusScore = s; focus = c; }
    }

    // --- roles (recomputed each tick from who's alive) ---
    const apcs = alive.filter(u => u.kind === "apc");
    const mbts = alive.filter(u => u.kind === "mbt");
    const scouts = alive.filter(u => u.kind === "scout");
    const drones = alive.filter(u => u.kind === "drone");
    // v14 deficit push: APC mati + 2 MBT + kalah laju skor -> MBT sehat jadi raider.
    const pushWas = pushLatched; // v55: transisi latch, untuk evaluasi pair-up sekali
    let deficitPush = pushLatched;
    if (!apcs.length && mbts.length >= 2 && tick >= 900 && scoreHist.length > 1 && Array.isArray(o.score) && o.score.length >= 2) {
      const old = scoreHist[0];
      const span = tick - old.t;
      if (span >= 300) {
        const myRate = (o.score[side] - old.mine) / span;
        const foeRate = (o.score[1 - side] - old.foe) / span;
        if (foeRate - myRate >= 1.0) pushLatched = true;
        // v39 STATIC-GAP (APC mati): kalah skor absolut >=250 dgn laju imbang
        // (rezim crazy-objective-lab 2026-11-20: APC mati t947, laju beku 2v2,
        // gap 738 — push2 tak pernah aktif karena syarat APC HIDUP, v14 tak
        // pernah latch karena butuh defisit laju >=1,0). Cermin klausa static-gap
        // push2 (v28/v32): myRate>=1,0 memisahkan rezim ini dari kimi (~0).
        else if (o.score[1 - side] - o.score[side] >= 250 && myRate >= 1.0 && foeRate - myRate >= -0.5 && foeRate - myRate < 1.0) pushLatched = true;
        else if (myRate > foeRate && o.score[side] >= o.score[1 - side]) pushLatched = false; // v49b: lepas HANYA bila skor sudah balik unggul/imbang — laju balik saja tak cukup (miltik: lepas t3139 di gap -3086)
        deficitPush = pushLatched;
      }
    }
    // v25 deficit push 2: APC HIDUP tapi kalah laju (rezim kimi/natio —
    // deficitPush v14 tak pernah aktif karena syarat APC mati). Jendela
    // 400 tick (bukan 1300) agar bereaksi sebelum kekalahan membeku.
    let deficitPush2 = pushLatched2;
    if (apcs.length && mbts.length >= 1 && tick >= 1200 && scoreHist.length > 400 && Array.isArray(o.score) && o.score.length >= 2) {
      const old2 = scoreHist[scoreHist.length - 401];
      const span2 = tick - old2.t;
      if (span2 >= 300) {
        const myRate2 = (o.score[side] - old2.mine) / span2;
        const foeRate2 = (o.score[1 - side] - old2.foe) / span2;
        const gap2 = o.score[1 - side] - o.score[side];
        if (foeRate2 - myRate2 >= 1.0 && (mbts.length < 2 || myRate2 <= 0.5 || foeRate2 - myRate2 >= 2.0)) pushLatched2 = true;
        // v28 STATIC-GAP: kalah skor absolut >=400 dgn laju imbang (gap statis,
        // bukan defisit laju — rezim iskra 2026-11-17: 6v6 dari t1000, gap 690).
        // Syarat myRate>=1,0: kita MEMANG memegang point sendiri (iskra 6/tick);
        // tanpa ini kimi (myRate ~0, point contested musuh tak terlihat) ikut
        // ke-trigger dan REGRESI (v28 awal: kimi WIN 12218-9652 -> LOSS 1875-8146).
        else if (gap2 >= 250 && myRate2 >= 1.0 && foeRate2 - myRate2 >= -0.5 && foeRate2 - myRate2 < 1.0) pushLatched2 = true;
        else if (myRate2 > foeRate2) pushLatched2 = false; // sudah balik unggul: lepas latch
        deficitPush2 = pushLatched2;
      }
    }
    // v42 LONE-MBT RAID (rezim quy-tien/ibdall): APC mati + tinggal 1 MBT +
    // kalah laju >=1,0/tick (jendela 400) -> MBT sendirian jadi raider ke away
    // point dan duel capper musuh di sana; duduk di home = kalah pasti.
    // Lepas latch HANYA bila skor balik unggul (anti ping-pong bila APC musuh
    // kabur dan balik cap point).
    let loneRaid = loneRaidLatched;
    if (!apcs.length && mbts.length === 1 && tick >= 1200 && scoreHist.length > 400 && Array.isArray(o.score) && o.score.length >= 2) {
      const oldL = scoreHist[scoreHist.length - 401];
      const spanL = tick - oldL.t;
      if (spanL >= 300) {
        const myRateL = (o.score[side] - oldL.mine) / spanL;
        const foeRateL = (o.score[1 - side] - oldL.foe) / spanL;
        if (foeRateL - myRateL >= 1.0) loneRaidLatched = true;
        else if (o.score[side] >= o.score[1 - side]) loneRaidLatched = false;
        loneRaid = loneRaidLatched;
      }
    }
    const capper = loneRaid ? null : (deficitPush
      ? mbts.slice().sort((a, b) => a.hp - b.hp)[0]
      : (apcs[0] || mbts[0] || scouts[0] || null));
    const guard = (loneRaid || deficitPush || deficitPush2) ? null : (mbts.find(u => u !== capper) || scouts.find(u => u !== capper) || null);
    let raider = loneRaid ? (mbts[0] || null) : (deficitPush
      ? (mbts.find(u => u !== capper) || null)
      : (mbts.filter(u => u !== capper && u !== guard)[0] || null));
    // v25: raider kedua (guard MBT) ikut ke away point saat deficitPush2.
    const raider2 = deficitPush2 ? (mbts.filter(u => u !== capper && u !== raider)[0] || null) : null;
    let hillUnit = null;
    if (!raider) raider = scouts.find(u => u !== capper && u !== guard) || null;
    if (raider && scouts.find(u => u !== capper && u !== guard && u !== raider)) {
      hillUnit = scouts.find(u => u !== capper && u !== guard && u !== raider);
    } else if (!raider && drones.length) {
      hillUnit = null;
    }
    const spotter = drones[0] || null;

    // --- v43 WOUNDED RAIDER RECALL ---
    // Latch: raider luka yang dipulangkan jadi guard kedua di home. Lepas bila
    // unit mati, atau bila rezim push (deficit/lone-raid) aktif — push butuh
    // semua MBT sebagai raider/capper, recall mengalah.
    let guard2 = null;
    if (raiderRecallLatched) {
      const rec = alive.find(u => u.id === raiderRecallId);
      if (!rec || deficitPush || deficitPush2 || loneRaid) { raiderRecallLatched = false; raiderRecallId = 0; }
      else {
        guard2 = rec;
        if (raider === rec) raider = null;
        // raider2 tak mungkin == rec (dibangun sbg MBT selain capper/raider)
      }
    }
    if (!raiderRecallLatched && raider && raider.kind === "mbt" && apcs.length
        && !deficitPush && !deficitPush2 && !loneRaid && tick >= 900 && awayObj >= 0
        && Array.isArray(o.score) && o.score.length >= 2
        && raider.hp < 0.35 * ((rules.units["mbt"] || {}).hp || 160)
        && insideObj(raider.x, raider.y, awayObj, 1.5)
        && o.contacts.length === 0
        && o.score[side] - o.score[1 - side] >= 1000) {
      raiderRecallLatched = true; raiderRecallId = raider.id;
      guard2 = raider; raider = null;
    }

    const homeState = homeObj >= 0 && o.objectives[homeObj] ? o.objectives[homeObj] : null;
    const homeContested = homeObj >= 0 && (contactInObj(homeObj, 0.5) || (homeState && homeState.state === "contested"));
    const homeIntruder = homeObj >= 0 ? (contactInObj(homeObj, 1) || memInObj(homeObj, tick, 240, 1)) : null;
    // v53: intruder LUKA yang terlihat di dalam home point (kontak saja — gate
    // lepas otomatis bila LOS putus; bukan memori, agar tak menahan raider
    // mengejar bayangan).
    let homeWoundedIntruder = null;
    if (homeObj >= 0) {
      for (const c of o.contacts) {
        if (insideObj(c.x, c.y, homeObj, 1)) {
          const maxHp53 = (rules.units[c.kind] || {}).hp || 160;
          if (estHp(c) < 0.5 * maxHp53) { homeWoundedIntruder = c; break; }
        }
      }
    }
    // v5b: same contest/intruder view for the AWAY point (raider's job).
    const awayState = awayObj >= 0 && o.objectives[awayObj] ? o.objectives[awayObj] : null;
    const awayContested = awayObj >= 0 && (contactInObj(awayObj, 0.5) || (awayState && awayState.state === "contested"));
    const awayIntruder = awayObj >= 0 ? (contactInObj(awayObj, 1) || memInObj(awayObj, tick, 240, 1)) : null;
    const midState = midObj >= 0 && o.objectives[midObj] ? o.objectives[midObj] : null;
    const midContested = midObj >= 0 && (contactInObj(midObj, 0.5) || (midState && midState.state === "contested"));
    const midIntruder = midObj >= 0 ? (contactInObj(midObj, 1) || memInObj(midObj, tick, 240, 1)) : null;
    // v47 RAID ROTATION (lihat header): pecah pair-up setelah away aman.
    const awayHeldByUs = awayState && awayState.state === "held" && awayState.owner === side;
    const midHeldByUs = midState && midState.state === "held" && midState.owner === side;
    const homeHeldByUs = homeState && homeState.state === "held" && homeState.owner === side;
    // v55 PAIR-UP GUARD (revisi 2): pair-up (capper ikut raid away) DIBLOKIR
    // HANYA bila ketiganya benar saat deficitPush pertama latch: home TIDAK
    // dipegang kita DAN capper JAUH dari home (>20 tile — masih dalam
    // perjalanan merebut home, jangan dialihkan) DAN raider tidak menutup home
    // (>20 tile). Sollworks: home dikuasai musuh, capper 32,5 tile, raider
    // 39,7 tile -> pair-up OFF, capper tetap merebut home (flip WIN elim).
    // Evidence-flow: capper SUDAH 10,8 tile dari home saat latch -> pair-up ON
    // (capper ke away, raider ditahan v53) — v55 awal (hanya homeHeld) dan
    // revisi 1 (raider-menutup-home) sama-sama meregresi replay ini karena
    // raider-nya 35,4 tile dari home; yang dekat home adalah CAPPER-nya.
    // Dievaluasi sekali di latch-on; lepas bila push lepas. Bila pairUpLatched
    // false, capper tetap home duty.
    const capperDistHome = (homeObj >= 0 && capper) ? dist(capper.x, capper.y, objectives[homeObj].x, objectives[homeObj].y) / FP : Infinity;
    const raiderDistHome = (homeObj >= 0 && raider) ? dist(raider.x, raider.y, objectives[homeObj].x, objectives[homeObj].y) / FP : Infinity;
    if (!pushLatched) pairUpLatched = false;
    else if (!pushWas && !pairUpLatched) pairUpLatched = homeHeldByUs || raiderDistHome <= 20 || capperDistHome <= 20;
    let rotateUnit = null;
    if (rotateLatched) {
      const ru = alive.find(u => u.id === rotateUnitId);
      if (!ru || !deficitPush || mbts.length < 2 || (!awayHeldByUs && !midHeldByUs && !homeHeldByUs)) { rotateLatched = false; rotateUnitId = 0; rotateTarget = -1; }
      else rotateUnit = ru;
    }
    if (!rotateLatched && deficitPush && awayHeldByUs && midObj >= 0 && midState && midState.owner !== side && tick >= 1200 && mbts.length >= 2) {
      // jangan rotasi bila MBT musuh terlihat menjaga mid (duel 1v1 buta)
      let mbtNearMid = false;
      for (const c of o.contacts) {
        if (c.kind === "mbt" && dist(c.x, c.y, objectives[midObj].x, objectives[midObj].y) / FP <= objectives[midObj].radius / FP + 10) { mbtNearMid = true; break; }
      }
      if (!mbtNearMid) {
        const ru0 = (raider && raider.kind === "mbt") ? raider : mbts.slice().sort((a, b) => b.hp - a.hp)[0];
        rotateLatched = true; rotateUnitId = ru0.id; rotateTarget = midObj; rotateUnit = ru0;
      }
    }
    // v50 HOME-RETAKE ROTATION (peta 2-objective, midObj = -1 — rotasi v47 mati):
    // away aman tapi home dipegang musuh -> MBT tersehat balik rebut home (duel
    // defender di sana); MBT luka tetap pegang away. Syarat hp >=80%: rotator
    // luka yang jalan 60+ tile lalu duel 1v1 kemungkinan mati sia-sia.
    if (!rotateLatched && deficitPush && awayHeldByUs && midObj < 0 && homeObj >= 0 && homeState && homeState.owner !== side && tick >= 1200 && mbts.length >= 2) {
      const ru0 = mbts.slice().sort((a, b) => b.hp - a.hp)[0];
      if (ru0 && ru0.hp >= 0.8 * ((rules.units["mbt"] || {}).hp || 160)) {
        rotateLatched = true; rotateUnitId = ru0.id; rotateTarget = homeObj; rotateUnit = ru0;
      }
    }

    // --- v3 anti-rush threat assessment (early game) ---
    let threatHome = false;
    if (homeObj >= 0 && tick < 1200) {
      const ob = objectives[homeObj];
      let near = 0, intr = 0;
      for (const c of o.contacts) {
        const d = dist(c.x, c.y, ob.x, ob.y) / FP;
        if (d <= ob.radius / FP + 6) intr++;
        if (d <= 48) near++;
      }
      threatHome = intr >= 2 || near >= 3 || (intr >= 1 && near >= 2);
    }

    for (const u of alive) {
      const spec = rules.units[u.kind];
      const order = { id: u.id };
      const st = ust[u.id] || (ust[u.id] = {});
      orders.push(order);

      // v33b STUCK tracking (jendela 150, dulu 300): unit darat yang diperintah
      // bergerak tapi tak berpindah = wedged di batu (kunyuk95 2026-11-18:
      // ketiga unit macet t500-800 di (92,102), escape v27 tak pernah aktif
      // karena jendela 300 tick mencakup ~19 tile gerak pra-macet).
      // Jendela 150 tick + ambang 1,0 tile mendeteksi macet ~t750. Aman:
      // gerak normal (hutan 0,5x) masih >13 tile/150 tick; orbit/brawl tanpa
      // blocked tak memenuhi hitRock; escape hanya drive BFS ke objective peran.
      // GUARD v33b (regresi kimi): (1) escape HANYA tanpa kontak terlihat —
      // unit yang sedang bertarung tak boleh ditarik keluar fight oleh BFS;
      // (2) escape yang gagal (unit tak berpindah >4 tile sampai escape habis)
      // menandai escapeFailed — tanpa re-fire sampai unit berpindah >4 tile
      // dari titik gagal (unblock oscillation kembali jadi harapan lepas).
      if (!spec.air) {
        if (u.blocked) st.blkTick = tick;
        if (st.escX != null && st.escapeUntil && tick >= st.escapeUntil) {
          if (dist(u.x, u.y, st.escX, st.escY) / FP <= 4) st.escapeFailed = true;
        }
        if (st.escapeFailed && st.escX != null && dist(u.x, u.y, st.escX, st.escY) / FP > 4) st.escapeFailed = false;
        if (st.markT == null) { st.markT = tick; st.markX = u.x; st.markY = u.y; }
        else if (tick - st.markT >= 150) {
          const moved = dist(u.x, u.y, st.markX, st.markY) / FP;
          const wasMoving = (tick - (st.moveTick || -1e9)) < 100;
          const hitRock = (tick - (st.blkTick || -1e9)) < 150;
          const inTransit = homeObj >= 0 && dist(u.x, u.y, objectives[homeObj].x, objectives[homeObj].y) / FP > 8;
          // v54: hitung jendela macet BERTURUT (reset bila bergerak) — guard/
          // capper hanya boleh escape sesudah 2 jendela (300 tick), bukan 1
          // (pembedanya dari false positive hunter v33b yang menyala di
          // jendela pertama saat unit diam karena peran + tabrakan kawan).
          if (moved < 1.0 && wasMoving && hitRock) st.stuckWins = (st.stuckWins || 0) + 1;
          else st.stuckWins = 0;
          // v54: game beku + unggul skor = jangan bergerak (lihat header).
          // Laju 400 tick terakhir dari scoreHist (pola yang sama spt push2).
          // Dihitung di sini (SEBELUM rantai if/else-if) agar else-if guard
          // tetap menempel ke cabang transit/raider — pernyataan terpisah di
          // tengah rantai akan merebut else-if berikutnya (bug v54 awal).
          let frozenAhead = false;
          if (scoreHist.length > 400 && Array.isArray(o.score) && o.score.length >= 2) {
            const oldF = scoreHist[scoreHist.length - 401];
            const spanF = tick - oldF.t;
            if (spanF >= 300) {
              const myR = (o.score[side] - oldF.mine) / spanF;
              const foeR = (o.score[1 - side] - oldF.foe) / spanF;
              frozenAhead = Math.abs(myR) < 0.1 && Math.abs(foeR) < 0.1 && o.score[side] > o.score[1 - side];
            }
          }
          if (moved < 1.0 && wasMoving && hitRock && tick > 400 && inTransit && !(st.escapeUntil > tick) && !st.escapeFailed && curContacts.length === 0) {
            st.escapeUntil = tick + 450;
            st.escX = u.x; st.escY = u.y;
          }
          // v37 RAIDER-ONLY EARLY ESCAPE (dekat home): raider yang macet di
          // dalam/di dekat home point (inTransit=false) tetap boleh escape
          // DINI (jendela macet pertama, tick>400) — lihat header. Capper dan
          // guard TIDAK boleh: tugasnya diam di home; menarik mereka keluar
          // adalah regresi hunter v33b. Syarat lain sama (tanpa kontak, belum
          // escapeFailed). Escape drive = BFS ke away point (peran raider).
          else if ((u === raider || u === raider2) && moved < 1.0 && wasMoving && hitRock && tick > 400 && !(st.escapeUntil > tick) && !st.escapeFailed && curContacts.length === 0) {
            st.escapeUntil = tick + 450;
            st.escX = u.x; st.escY = u.y;
          }
          // v54 GUARD/CAPPER STUCK ESCAPE: guard/capper yang terjepit BATU
          // (bukan tabrakan kawan) di dalam/di dekat home point. Syarat: 2
          // jendela macet berturut + tanpa kontak + SENDIRIAN (tak ada unit
          // kawan dalam 4 tile — bila ada kawan dekat, block kemungkinan
          // tabrakan antar unit spt false positive hunter v33b). Escape drive
          // = BFS ke pusat home (tujuan peran; escGoal sudah homeObj untuk
          // guard/capper) — memutar dinding batu ke sisi yang LOS-nya terbuka,
          // BUKAN meninggalkan point. Lepas otomatis bila berpindah >4 tile.
          else if ((u === guard || u === guard2 || u === capper) && (st.stuckWins || 0) >= 2 && tick > 400 && !(st.escapeUntil > tick) && !st.escapeFailed && curContacts.length === 0 && !frozenAhead) {
            let alone = true;
            for (const a of alive) { if (a !== u && a.side === side && dist(u.x, u.y, a.x, a.y) / FP < 4) { alone = false; break; } }
            if (alone) {
              st.escapeUntil = tick + 450;
              st.escX = u.x; st.escY = u.y;
              st.stuckWins = 0;
            }
          }
          st.markT = tick; st.markX = u.x; st.markY = u.y;
        }
      }

      // --- artillery dodge (any kind) ---
      let dodging = false;
      if (o.incoming) {
        for (const s of o.incoming) {
          if (s.ticks <= 28 && dist(u.x, u.y, s.x, s.y) < 4.6 * FP) {
            const away = angleTo(s.x, s.y, u.x, u.y);
            headOrder(u, spec, order, away, 1);
            dodging = true;
            break;
          }
        }
      }
      // v27 (B2): saat escape aktif, BYPASS unblock — bila tidak, unblock
      // (mundur 8 tick tiap blocked, blocked tiap ~3 tick) memonopoli order
      // selamanya dan drive()/escape tak pernah jalan (bukti hannn: order
      // reverse+steer tiap tick dari t1500 s.d. akhir, posisi tak bergerak).
      const escaping = st.escapeUntil > tick && !spec.air;
      let didUnblock = false;
      if (!dodging && !escaping) didUnblock = unblock(u, order);
      if (!dodging && !didUnblock) {
        // ============ CAPPER: sit at the centre of the home point, never leave ============
        if (u === capper && homeObj >= 0 && (!deficitPush || !pairUpLatched)) { // v24: saat deficit push, capper ikut raider — v55: hanya bila pair-up latch (home dipegang saat latch)
          const ob = objectives[homeObj];
          // v17c ESCORT HOLD: jangan maju sendirian bila MBT terdekat >10 tile.
          let escortHold = false;
          if (tick < 900 && mbts.length > 0 && !insideObj(u.x, u.y, homeObj, 2)) {
            let dEsc = INF, esc = null;
            for (const m of mbts) { const d = dist(u.x, u.y, m.x, m.y) / FP; if (d < dEsc) { dEsc = d; esc = m; } }
            if (esc && dEsc > 10) { drive(u, spec, order, esc.x, esc.y, null, 5 * FP); escortHold = true; }
          }
          // v3: when hurt and an intruder is close, shelter on the rim away from it
          // (still inside the radius, still scoring) instead of dying at centre.
          let tx = ob.x, ty = ob.y, stopR = 1.2 * FP;
          const intr = contactInObj(homeObj, 3);
          // v16: hitung intruder di dalam home point — bila >=2, capper shelter ke rim
          // SEKARANG (tanpa tunggu hp <78%): target focus-fire 3 MBT rush membunuh
          // capper hp penuh dalam ~300 tick (ledger-hound t365, prairie t369).
          let nIntr = 0;
          for (const c of o.contacts) if (insideObj(c.x, c.y, homeObj, 1)) nIntr++;
          const fleeNow = intr && nIntr >= 2;
          // v9: slow orbit while healthy — never a stationary target for long-range fire
          if (!fleeNow && (!intr || u.hp >= spec.hp * 0.78)) {
            const wps = [[0.55, 0], [0, 0.55], [-0.55, 0], [0, -0.55]];
            const wi = (Math.floor(tick / 150) + u.id) % wps.length;
            tx = ob.x + wps[wi][0] * ob.radius;
            ty = ob.y + wps[wi][1] * ob.radius;
            stopR = 0.8 * FP;
          }
          if (intr && (fleeNow || u.hp < spec.hp * 0.78)) {
            const a = angleTo(intr.x, intr.y, ob.x, ob.y);
            tx = ob.x + Math.cos((a / FULL) * 2 * Math.PI) * ob.radius * 0.68;
            ty = ob.y + Math.sin((a / FULL) * 2 * Math.PI) * ob.radius * 0.68;
            stopR = 0.9 * FP;
          }
          const d = dist(u.x, u.y, tx, ty) / FP;
          if (escortHold) { /* sudah drive ke eskorta */ }
          else if (d > 1.6) drive(u, spec, order, tx, ty, fields[homeObj], stopR);
          else {
            order.throttle = 0;
            // face the focus / enemy spawn so the hull gun bears
            const face = focus || null;
            const wa = face ? angleTo(u.x, u.y, face.x, face.y) : angleTo(u.x, u.y, foeSpawn[0] * FP, foeSpawn[1] * FP);
            const dd = angDiff(u.heading, wa);
            order.steer = Math.max(-FP, Math.min(FP, Math.round((dd / spec.turnRate) * FP)));
          }
        }
        // ============ GUARD: station inside the home point, kill intruders, sweep ============
        else if ((u === guard || u === guard2) && homeObj >= 0) {
          const ob = objectives[homeObj];
          const tgt = focus;
          // station: inside radius, offset toward the enemy side of the point
          const aE = angleTo(ob.x, ob.y, foeSpawn[0] * FP, foeSpawn[1] * FP);
          const sx = ob.x + Math.cos((aE / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          const sy = ob.y + Math.sin((aE / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          if (tgt && insideObj(tgt.x, tgt.y, homeObj, 6)) {
            // fight the intruder: close to effective band, don't chase beyond the point skirts
            const d = dist(u.x, u.y, tgt.x, tgt.y) / FP;
            const dTgtObj = dist(tgt.x, tgt.y, ob.x, ob.y) / FP;
            const band = u.kind === "mbt" ? 17 : 12;
            if (d > band + 3) drive(u, spec, order, tgt.x, tgt.y, null, band * FP);
            else if (d < band - 6) { const a = angleTo(tgt.x, tgt.y, u.x, u.y); const px = u.x + Math.cos((a / FULL) * 2 * Math.PI) * FP * 5, py = u.y + Math.sin((a / FULL) * 2 * Math.PI) * FP * 5; const tEye = ((rules.units[tgt.kind] || {}).eyeHeight || 5) >> 1; const tWounded = estHp(tgt) < 0.5 * (rules.units[tgt.kind] || {}).hp; if (!tWounded || losOpen(px, py, tgt.x, tgt.y, spec.eyeHeight, tEye)) drive(u, spec, order, px, py, null, 0); else { order.throttle = 0; const wa = angleTo(u.x, u.y, tgt.x, tgt.y); const dd = angDiff(u.heading, wa); order.steer = Math.max(-FP, Math.min(FP, Math.round((dd / spec.turnRate) * FP))); } }
            else { const a = (angleTo(u.x, u.y, tgt.x, tgt.y) + (((tick + u.id * 41) >> 6) % 2 ? 1024 : -1024)) & (FULL - 1); headOrder(u, spec, order, a, 0.4); }
            if (dTgtObj > ob.radius / FP + 10 && d > band + 3) drive(u, spec, order, sx, sy, fields[homeObj], 1.5 * FP); // don't get dragged away
          } else if (homeContested || homeIntruder) {
            // v5b: contested but the intruder is hidden — sweep WIDE (0.85*radius ring)
            // so the sweep crosses the LOS blocker; remembered intruder first.
            if (homeIntruder && !contactInObj(homeObj, 1)) {
              drive(u, spec, order, homeIntruder.x, homeIntruder.y, null, 2 * FP);
            } else {
              const wps = [[0, 0], [0.85, 0], [0.425, 0.736], [-0.425, 0.736], [-0.85, 0], [-0.425, -0.736], [0.425, -0.736]];
              const wi = (Math.floor(tick / 150) + u.id) % wps.length;
              const wx = ob.x + wps[wi][0] * ob.radius, wy = ob.y + wps[wi][1] * ob.radius;
              drive(u, spec, order, wx, wy, null, 1.2 * FP);
            }
          } else if (tgt) {
            // enemy visible elsewhere: engage only if close, else hold station
            const d = dist(u.x, u.y, tgt.x, tgt.y) / FP;
            if (d < 26) drive(u, spec, order, tgt.x, tgt.y, null, 18 * FP);
            else drive(u, spec, order, sx, sy, fields[homeObj], 1.5 * FP);
          } else {
            drive(u, spec, order, sx, sy, fields[homeObj], 1.5 * FP);
          }
        }
        // ============ RAIDER HELD HOME (v3 anti-rush): second guard while threatened ============
        else if (u === raider && threatHome && homeObj >= 0) {
          const ob = objectives[homeObj];
          const tgt = focus;
          const aS = angleTo(foeSpawn[0] * FP, foeSpawn[1] * FP, ob.x, ob.y);
          const sx = ob.x + Math.cos((aS / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          const sy = ob.y + Math.sin((aS / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          if (tgt) {
            const d = dist(u.x, u.y, tgt.x, tgt.y) / FP;
            const band = 14;
            if (d > band + 3) drive(u, spec, order, tgt.x, tgt.y, null, band * FP);
            else if (d < band - 6) { const a = angleTo(tgt.x, tgt.y, u.x, u.y); const px = u.x + Math.cos((a / FULL) * 2 * Math.PI) * FP * 5, py = u.y + Math.sin((a / FULL) * 2 * Math.PI) * FP * 5; drive(u, spec, order, px, py, null, 0); }
            else { const a = (angleTo(u.x, u.y, tgt.x, tgt.y) + (((tick + u.id * 71) >> 6) % 2 ? 1024 : -1024)) & (FULL - 1); headOrder(u, spec, order, a, 0.4); }
          } else {
            drive(u, spec, order, sx, sy, fields[homeObj], 1.5 * FP);
          }
        }
        // ============ RAIDER HELD HOME (v6b delayed deploy): don't leave before tick 500 —
        // the opening rush is only visible once its MBTs close in; a raider that left at
        // tick 0 cannot return in time. Holds at the home station, then deploys. ============
        else if (u === raider && tick < 500 && homeObj >= 0) {
          const ob = objectives[homeObj];
          const aS = angleTo(foeSpawn[0] * FP, foeSpawn[1] * FP, ob.x, ob.y);
          const sx = ob.x + Math.cos((aS / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          const sy = ob.y + Math.sin((aS / FULL) * 2 * Math.PI) * ob.radius * 0.45;
          drive(u, spec, order, sx, sy, fields[homeObj], 1.5 * FP);
        }
        // ============ RAIDER: go sit inside the ENEMY point and deny their score ============
        else if ((u === raider || (deficitPush && pairUpLatched && u === capper) || (deficitPush2 && u === raider2)) && awayObj >= 0) { // v24: deficit pair-up; v25: raider kedua
          const raidObj = (u === rotateUnit) ? rotateTarget : awayObj; // v47/v50: rotate unit goes to mid/home
          const raidContested = (u === rotateUnit) ? (rotateTarget === homeObj ? homeContested : midContested) : awayContested;
          const raidIntruder = (u === rotateUnit) ? (rotateTarget === homeObj ? homeIntruder : midIntruder) : awayIntruder;
          const ob = objectives[raidObj];
          const dObj = dist(u.x, u.y, ob.x, ob.y) / FP;
          const myHpFrac = u.hp / spec.hp;
          // local enemy at the point: prefer the weakest (usually their capper)
          let local = null, ls = Infinity;
          for (const c of o.contacts) {
            if (insideObj(c.x, c.y, raidObj, 8)) { const s = estHp(c); if (s < ls) { ls = s; local = c; } }
          }
          const tgt = local || focus;
          // v53 HOME-CLEAR GATE: raider jangan tinggalkan home selagi intruder
          // luka masih duduk di home point dan raider masih dekat home.
          const nearHome53 = homeObj >= 0 && dist(u.x, u.y, objectives[homeObj].x, objectives[homeObj].y) / FP <= 20;
          if (homeWoundedIntruder && nearHome53 && u !== rotateUnit && (u === raider || (deficitPush2 && u === raider2))) {
            const d53 = dist(u.x, u.y, homeWoundedIntruder.x, homeWoundedIntruder.y) / FP;
            const band53 = u.kind === "mbt" ? 17 : 12;
            if (d53 > band53 + 3) drive(u, spec, order, homeWoundedIntruder.x, homeWoundedIntruder.y, null, band53 * FP);
            else { order.throttle = 0; const wa53 = angleTo(u.x, u.y, homeWoundedIntruder.x, homeWoundedIntruder.y); const dd53 = angDiff(u.heading, wa53); order.steer = Math.max(-FP, Math.min(FP, Math.round((dd53 / spec.turnRate) * FP))); }
          } else if (dObj > ob.radius / FP + 1.5) {
            // en route: run the field to the point (ignore distant contacts)
            drive(u, spec, order, ob.x, ob.y, fields[raidObj], ob.radius * 0.5);
          } else if (tgt) {
            const d = dist(u.x, u.y, tgt.x, tgt.y) / FP;
            const band = u.kind === "mbt" ? 15 : 13;
            const outgunned = myHpFrac < 0.55 && d < 12; // v56: 0.4 -> 0.55 (scavenger m_ae671f986690: raider 40.6% hp t900, 1v2 di away point, mati t1003 — ambang lama baru menyala saat sudah terlambat)
            if (outgunned) {
              // kite around the point rim: stay inside the radius, keep distance
              const aC = angleTo(ob.x, ob.y, u.x, u.y);
              const na = (aC + 170) & (FULL - 1);
              const px = ob.x + Math.cos((na / FULL) * 2 * Math.PI) * ob.radius * 0.8;
              const py = ob.y + Math.sin((na / FULL) * 2 * Math.PI) * ob.radius * 0.8;
              drive(u, spec, order, px, py, null, 0.8 * FP);
            } else if (d > band + 2) drive(u, spec, order, tgt.x, tgt.y, null, band * FP);
            else if (d < band - 5) { const a = angleTo(tgt.x, tgt.y, u.x, u.y); const px = u.x + Math.cos((a / FULL) * 2 * Math.PI) * FP * 5, py = u.y + Math.sin((a / FULL) * 2 * Math.PI) * FP * 5; drive(u, spec, order, px, py, null, 0); }
            else { const a = (angleTo(u.x, u.y, tgt.x, tgt.y) + (((tick + u.id * 67) >> 6) % 2 ? 1024 : -1024)) & (FULL - 1); headOrder(u, spec, order, a, 0.45); }
          } else if (raidContested && !local) {
            // v5b: enemy point contested but nobody visible — sweep the ring wide
            // (remembered intruder first) instead of sitting blind at the centre.
            if (raidIntruder) {
              drive(u, spec, order, raidIntruder.x, raidIntruder.y, null, 2 * FP);
            } else {
              const wps = [[0, 0], [0.85, 0], [0.425, 0.736], [-0.425, 0.736], [-0.85, 0], [-0.425, -0.736], [0.425, -0.736]];
              const wi = (Math.floor(tick / 150) + u.id) % wps.length;
              const wx = ob.x + wps[wi][0] * ob.radius, wy = ob.y + wps[wi][1] * ob.radius;
              drive(u, spec, order, wx, wy, null, 1.2 * FP);
            }
          } else {
            // uncontested hold: sit near centre (slightly toward our side for retreat line)
            drive(u, spec, order, ob.x, ob.y, fields[raidObj], 1.4 * FP);
          }
        }
        // ============ HILL / 3rd point unit (extra scout) ============
        else if (u === hillUnit && midObj >= 0) {
          const ob = objectives[midObj];
          const tgt = focus;
          const dObj = dist(u.x, u.y, ob.x, ob.y) / FP;
          if (tgt && dist(u.x, u.y, tgt.x, tgt.y) / FP < 11 && tgt.kind === "mbt") {
            const a = angleTo(tgt.x, tgt.y, u.x, u.y);
            const px = u.x + Math.cos((a / FULL) * 2 * Math.PI) * FP * 7, py = u.y + Math.sin((a / FULL) * 2 * Math.PI) * FP * 7;
            drive(u, spec, order, px, py, null, 0);
          } else if (dObj > 1.8) drive(u, spec, order, ob.x, ob.y, fields[midObj], 1.4 * FP);
          else order.throttle = 0;
        }
        // ============ SPOTTER drone: shadow the enemy point / focus from standoff ============
        else if (u === spotter) {
          const anchor = focus || (awayObj >= 0 ? { x: objectives[awayObj].x, y: objectives[awayObj].y } : null);
          if (anchor) {
            const a = angleTo(anchor.x, anchor.y, cx, cy);
            const px = anchor.x + Math.cos((a / FULL) * 2 * Math.PI) * FP * 27;
            const py = anchor.y + Math.sin((a / FULL) * 2 * Math.PI) * FP * 27;
            drive(u, spec, order, px, py, null, 2.5 * FP);
          } else if (homeObj >= 0) {
            const ob = objectives[homeObj];
            drive(u, spec, order, ob.x, ob.y, fields[homeObj], ob.radius + 8 * FP);
          }
        }
        // ============ fallback: any other ground unit reinforces the home point ============
        else if (homeObj >= 0) {
          const ob = objectives[homeObj];
          drive(u, spec, order, ob.x, ob.y, fields[homeObj], ob.radius * 0.5);
        }
      }

      // v27 (B) STUCK ESCAPE: bila unit terjepit, abaikan target peran dan ikuti
      // turunan BFS field menuju pusat objective peran — rute memutar batu.
      // Hanya saat tidak dodge (dodge tetap prioritas; unblock sudah di-bypass
      // di atas saat escape aktif), dan lepas lebih awal bila unit sudah
      // berpindah >4 tile dari titik terjepit.
      if (!dodging && st.escapeUntil > tick && !spec.air) {
        const escGoal = (u === hillUnit) ? midObj
          : (u === rotateUnit) ? rotateTarget
          : ((u === raider || u === raider2 || (deficitPush && pairUpLatched && u === capper)) ? awayObj : homeObj);
        if (escGoal >= 0 && fields[escGoal]) {
          const ob = objectives[escGoal];
          if (dist(u.x, u.y, st.escX, st.escY) / FP > 4) st.escapeUntil = 0;
          else drive(u, spec, order, ob.x, ob.y, fields[escGoal], ob.radius * 0.5);
        }
      }
      if (order.throttle) st.moveTick = tick;

      // v6b: no movement orders during startup (tick < 40) — the engine refuses them.
      if (tick < 40) { delete order.throttle; delete order.steer; }

      // ============ weapons (direct guns) ============
      const gun = spec.gun;
      if (gun && gun.mode === "direct") {
        // shoot the focus, but a raider prefers its local target
        let tgt = focus;
        if (u === rotateUnit && rotateTarget >= 0 && !threatHome) { // v47/v50: rotate unit prefers local target at its rotation objective
          let local = null, ls = Infinity;
          for (const c of o.contacts) if (insideObj(c.x, c.y, rotateTarget, 9)) { const s = estHp(c); if (s < ls) { ls = s; local = c; } }
          if (local) tgt = local;
        } else if ((u === raider || (deficitPush && pairUpLatched && u === capper) || (deficitPush2 && u === raider2)) && awayObj >= 0 && !threatHome) { // v24: raider kedua juga prefer target lokal; v25: raider2
          let local = null, ls = Infinity;
          for (const c of o.contacts) if (insideObj(c.x, c.y, awayObj, 9)) { const s = estHp(c); if (s < ls) { ls = s; local = c; } }
          if (local) tgt = local;
        }
        if ((u === guard || u === guard2 || (u === raider && threatHome)) && homeObj >= 0) {
          const intr = contactInObj(homeObj, 3);
          if (intr) tgt = intr;
        }
        if (tgt) {
          const d = dist(u.x, u.y, tgt.x, tgt.y);
          if (d <= gun.maxRange) {
            const ft = gun.shellSpeed > 0 ? d / gun.shellSpeed : 0;
            const [px, py] = predict(tgt, ft);
            order.aimAt = [px, py];
            if (u.reload === 0) {
              if (u.kind === "scout") {
                // fixed gun: only fire when the hull is roughly on the aim bearing
                const bear = angleTo(u.x, u.y, px, py);
                if (Math.abs(angDiff(u.heading, bear)) <= 200) order.fire = [px, py];
              } else {
                order.fire = [px, py];
              }
            }
          } else {
            order.aimAt = [tgt.x, tgt.y];
          }
        }
      }
    }
    return { units: orders };
  },
};
