/**
 * Joylar haqida qisqa izoh: nima ekan va nega borishga arziydi.
 * Amaliy maslahatlar (chipta, navbat, kiyinish) joyning o'zidagi `tip` maydonida.
 */
export const PLACE_DESC: Record<string, string> = {
  // ───── Istanbul ─────
  'ist-ayasofya':
    "VI asrda Vizantiya imperatori Yustinian qurdirgan ulkan gumbazli bino: ming yil cherkov, 500 yil masjid bo'lgan. Ichidagi mozaikalar va 55 metrlik gumbaz hamon hayratlantiradi.",
  'ist-sultanahmet':
    '1616-yilda qurilgan olti minorali masjid. Ichki devorlarini qoplagan 20 mingdan ortiq ko\'k Iznik koshinlari tufayli "Ko\'k masjid" deb ataladi.',
  'ist-topkapi':
    'Usmonli sultonlari qariyb 400 yil yashagan saroy. Hovlilar, xazina, muqaddas omonatlar xonasi va Bosfor manzarali ayvonlari bor.',
  'ist-yerebatan':
    'VI asrda qurilgan yer osti suv ombori: 336 ta marmar ustun suv ustida turadi. Medusa boshi tasvirlangan ikki ustun asosi eng mashhur joyi.',
  'ist-kapalicarsi':
    "Dunyodagi eng qadimiy va katta yopiq bozorlardan biri: 60 dan ortiq ko'cha va 4 mingga yaqin do'kon. Gilam, zargarlik, chiroq va shirinliklar sotiladi.",
  'ist-misir':
    "1660-yildan beri ishlayotgan ziravorlar bozori. Ziravor, quritilgan meva, rohat-lukum va choy hidi bilan to'la rangli rastalar.",
  'ist-suleymaniye':
    "Me'mor Sinan qurgan va Istanbulning eng ulug'vor masjidlaridan biri. Hovlisidan Oltin Shox ko'rfazi va shaharning keng manzarasi ochiladi.",
  'ist-hamam':
    "An'anaviy turk hammomi: issiq marmar tosh ustida dam olish, kese bilan ishqalash va ko'pikli massaj. Usmonlilar davridan qolgan madaniyat.",
  'ist-galata':
    "XIV asrda genuyaliklar qurgan 67 metrlik tosh minora. Tepadagi aylana ayvondan Eski shahar, Bosfor va Oltin Shox ko'rinadi.",
  'ist-istiklal':
    "Taksim maydonidan Galatagacha cho'zilgan 1,4 km lik piyodalar ko'chasi. Qizil eski tramvay, do'konlar, kafelar va doimiy jonli muhit.",
  'ist-bosfor':
    "Yevropa va Osiyoni ajratgan bo'g'oz bo'ylab paromda sayr. Qirg'oqdagi saroylar, yog'och yalilar, qal'alar va ko'priklarni suvdan ko'rasiz.",
  'ist-dolmabahce':
    "XIX asrda Yevropa uslubida qurilgan Usmonli saroyi: billur qandillar, oltin bezaklar va Bosfor bo'yidagi bog'. Otaturk shu yerda vafot etgan.",
  'ist-ortakoy':
    "Bosfor qirg'og'idagi nafis barokko uslubidagi masjid, orqasida Bosfor ko'prigi. Atrofida kafelar va mashhur kumpir (to'ldirilgan kartoshka) rastalari.",
  'ist-kadikoy':
    "Osiyo qirg'og'idagi jonli mahalla: baliq, meva va ziravor bozori, kichik oshxonalar va mahalliy hayot. Turistlar kamroq, narxlar arzonroq.",
  'ist-camlica':
    "2019-yilda ochilgan Turkiyadagi eng katta masjid, Chamlija tepaligida. Hovlisidan Istanbulning ikki qit'asi birdan ko'rinadi.",
  'ist-adalar':
    "Marmara dengizidagi to'qqiz orol, ulardan eng kattasi Buyukada. Avtomobil yo'q: velosiped, elektr arava va yog'och villalar orasida tinch sayr.",

  // ───── Antaliya ─────
  'ant-kaleici':
    "Rim, Saljuqiy va Usmonli davrlari qatlamlari saqlangan eski shahar: tor tosh ko'chalar, yog'och uylar, butik mehmonxonalar va qadimiy port.",
  'ant-hadrian':
    "Milodiy 130-yilda imperator Adrian sharafiga qurilgan uch ravoqli marmar darvoza. Ostidagi toshlarda Rim aravalari qoldirgan izlar ko'rinadi.",
  'ant-yivli': "XIII asrda Saljuqiylar qurgan, qirrali (yivli) g'ishtli minora. Antaliyaning ramzi va eski shaharning eng baland nuqtasi.",
  'ant-port':
    "Qoyalar orasidagi kichik qadimiy port: yaxtalar, baliqchi qayiqlari va kafelar. Bu yerdan Düden sharsharasi va qirg'oq bo'ylab qayiq sayrlari boshlanadi.",
  'ant-muzey':
    'Turkiyadagi eng boy arxeologiya muzeylaridan biri. Pergedan topilgan marmar haykallar, sarkofaglar va tosh davridan Usmonlilargacha topilmalar.',
  'ant-konyaalti': "Shahar g'arbidagi 7 km lik toshloq plyaj. Toza moviy suv, orqada Toros tog'lari, bo'ylab sayr yo'lagi va bog'lar.",
  'ant-teleferik':
    "Kanat yo'li bilan 618 metr balandlikdagi Tünektepe tepaligiga chiqasiz. Tepadan butun Antaliya ko'rfazi va Konyaalti plyaji ko'rinadi.",
  'ant-lara': 'Shahar sharqidagi mayin qumli uzun plyaj. Suvga sekin kiriladi, shuning uchun bolali oilalar uchun qulay.',
  'ant-duden':
    "Düden daryosining ikki sharsharasi: biri shahar ichidagi bog'da, ikkinchisi to'g'ridan-to'g'ri dengizga qoyadan quyiladi. Pastki sharshara qayiqdan ayniqsa chiroyli.",
  'ant-aspendos':
    "Milodiy II asrda qurilgan va dunyodagi eng yaxshi saqlangan Rim teatri. 7 mingga yaqin o'rin, akustikasi hozir ham ajoyib: yozda opera va balet bo'ladi.",
  'ant-perge': "Pamfiliya mintaqasining qadimiy shahri xarobalari: ustunli ko'cha, stadion, hammomlar va ellinistik darvoza minoralari.",
  'ant-kursunlu':
    "Qarag'ayzor ichidagi tabiiy bog'dagi sharshara va yashil ko'llar. Salqin soya yo'laklari, issiq kunlarda shahardan chiqib dam olish uchun yaxshi.",

  // ───── Dubay ─────
  'dxb-burj':
    '828 metrlik dunyodagi eng baland bino. 124–125-qavatdagi "At the Top" kuzatuv maydonidan cho\'l, dengiz va butun shahar ko\'rinadi.',
  'dxb-mall':
    "Dunyodagi eng katta savdo markazlaridan biri: 1200 dan ortiq do'kon, ulkan akvarium, muz maydoni va Burj Xalifaga to'g'ridan-to'g'ri yo'l.",
  'dxb-fountain':
    "Burj Xalifa etagidagi ko'ldagi dunyodagi eng katta raqsga tushuvchi favvoralar. Kechqurun har 30 daqiqada musiqa va chiroqlar bilan bepul shou.",
  'dxb-future':
    'Arab yozuvi bilan bezatilgan halqasimon bino ichidagi kelajak texnologiyalari muzeyi: kosmos, tabiat va inson salomatligi haqidagi interaktiv zallar.',
  'dxb-fahidi':
    "XIX asr oxiridagi Dubay: shamol minorali (barjil) qumtosh uylar, tor yo'laklar, kichik muzeylar va qahva uyi. Shaharning zamonaviy qiyofasidan butunlay farq qiladi.",
  'dxb-abra':
    "An'anaviy yog'och qayiq — abra bilan Dubay Creek ko'rfazini kesib o'tish. Bir necha daqiqalik eng arzon va eng \"dubaycha\" sayr.",
  'dxb-souk':
    "Deyradagi eski bozorlar: yuzlab zargarlik do'konlari oltinga to'la vitrinalar bilan, yonida ziravor, za'faron va tutatqi bozori.",
  'dxb-frame':
    '150 metrlik ulkan oltin rangli "rom" shaklidagi bino. Tepadagi oyna tagli ko\'prikdan bir tomonda eski, ikkinchi tomonda yangi Dubay ko\'rinadi.',
  'dxb-jumeirah-mosque':
    "Fotimiy uslubidagi oq tosh masjid, Dubaydagi musulmon bo'lmaganlar ham kira oladigan kam masjidlardan biri. Islom va mahalliy madaniyat haqida suhbatli ekskursiyalar bor.",
  'dxb-beach':
    'Yelkan shaklidagi mashhur Burj al-Arab mehmonxonasi va uning yonidagi oq qumli jamoat plyaji. Kun botishda surat uchun eng yaxshi joy.',
  'dxb-palm':
    "Dengizda sun'iy yaratilgan palma shaklidagi orol. Monorelsda Atlantis mehmonxonasigacha borish va The View kuzatuv maydonidan orolni tepadan ko'rish mumkin.",
  'dxb-marina':
    "Osmono'par binolar orasidagi sun'iy kanal bo'yidagi sayr yo'lagi va yonidagi JBR plyaji. Kechqurun chiroqlar, restoranlar va yaxtalar.",
  'dxb-safari':
    'Qizil qum tepaliklarida jip bilan "dyun bashing", tuya mingish, qum chang\'isi va badaviylar lageridagi kechki ovqat, raqs shousi bilan.',

  // ───── Samarqand ─────
  'sam-registon':
    "Uchta ulug'vor madrasa — Ulug'bek, Sherdor va Tillakori o'ralgan maydon. Temuriylar me'morchiligining cho'qqisi, kechqurun chiroqlar bilan ayniqsa go'zal.",
  'sam-gur-amir':
    "Amir Temur, uning o'g'illari va nevarasi Ulug'bek dafn etilgan maqbara. Qovurg'ali moviy gumbazi va oltin bezakli ichki zali bilan mashhur.",
  'sam-bibixonim':
    "Amir Temur Hindiston yurishidan keyin qurdirgan, o'z davrida dunyodagi eng katta masjidlardan biri. Ulkan peshtoq va gumbazlar hayratlantiradi.",
  'sam-siyob':
    "Bibixonim yonidagi Samarqandning asosiy bozori: mashhur Samarqand noni, quruq mevalar, holva va ziravorlar. Mahalliy hayotni ko'rish uchun eng yaxshi joy.",
  'sam-shohizinda':
    "Afrosiyob yonbag'ridagi maqbaralar ko'chasi: XI–XIX asrlarga oid 20 dan ortiq maqbara. Moviy va firuza koshinlarning eng nafis namunalari shu yerda.",
  'sam-ulugbek':
    "XV asrda Mirzo Ulug'bek qurdirgan rasadxona qoldiqlari: yer ostiga tushgan ulkan sekstant yoyi va olimning kashfiyotlari haqidagi muzey.",
  'sam-afrosiyob':
    'Qadimiy Samarqand — Afrosiyob shahar xarobalari ustidagi muzey. VII asrga oid elchilar tasvirlangan noyob devoriy suratlar saqlanadi.',
  'sam-doniyor':
    "Siyob daryosi bo'yidagi tepalikda joylashgan, Doniyor payg'ambarga nisbat beriladigan 18 metrlik uzun qabr. Tinch, ziyoratgoh muhitli joy.",
  'sam-imom-buxoriy':
    'Hadis ilmining buyuk olimi Imom al-Buxoriy dafn etilgan majmua, Samarqanddan ~25 km. Masjid, maqbara va kutubxonadan iborat ziyoratgoh.',
  'sam-konigil':
    "Konigil qishlog'idagi ustaxona: tut daraxti po'stlog'idan qadimiy usulda Samarqand qog'ozi tayyorlanishini ko'rasiz. Suv tegirmoni va bog' bor.",

  // ───── Buxoro ─────
  'bux-labihovuz':
    '1620-yilda qazilgan hovuz atrofidagi madrasa va xonaqoh ansambli. Qari tut daraxtlari soyasidagi choyxonalar Buxoro hayotining markazi.',
  'bux-poikalon':
    'Buxoroning ramzi: 47 metrlik Minorai Kalon (1127-yil), Kalon masjidi va Mir Arab madrasasi. Chingizxon ham buzmagan minora.',
  'bux-toqi':
    'XVI asrdan qolgan gumbazli savdo rastalari: zargarlar, telpakfurushlar va sarroflar gumbazlari. Hozir ham suzani, gilam va mis buyumlar sotiladi.',
  'bux-chorminor':
    "To'rtta firuza gumbazli minorasi bo'lgan kichkina, ammo o'ziga xos bino (1807-yil). Eski shahar ichidagi tinch mahallada.",
  'bux-magoki':
    'Markaziy Osiyodagi eng qadimiy saqlangan masjidlardan biri (XII asr peshtoqi). Yer sathidan pastda joylashgan, ichida gilam muzeyi bor.',
  'bux-ark': "Buxoro amirlari ming yildan ortiq yashagan qal'a. Baland devorlar ichida taxt zali, masjid, muzeylar va shahar manzarasi.",
  'bux-bolohovuz': "Ark qarshisidagi amir masjidi (1712-yil). Ayvonidagi 20 ta baland naqshinkor yog'och ustun hovuzda aks etadi.",
  'bux-somoniylar':
    "X asrda qurilgan, Markaziy Osiyodagi eng qadimiy islomiy maqbaralardan biri. Pishiq g'ishtdan to'qilgandek naqshlar quyosh nurida o'zgarib turadi.",
  'bux-chashmai':
    "Rivoyatga ko'ra Ayub payg'ambar hassasini urgan joyda chiqqan buloq ustidagi maqbara. Ichida Buxoro suv ta'minoti tarixi muzeyi.",
  'bux-sitorai':
    "So'nggi Buxoro amirining shahar tashqarisidagi yozgi saroyi: Yevropa va mahalliy uslublar aralashmasi, oq zal, bog' va tovuslar.",
  'bux-bahouddin':
    "Naqshbandiya tariqati asoschisi Bahouddin Naqshband majmuasi, Buxorodan ~12 km. O'zbekistondagi eng muhim ziyoratgohlardan biri.",

  // ───── Xiva ─────
  'xiv-ichanqala':
    "Devor bilan o'ralgan va to'liq saqlangan eski shahar — ochiq osmon ostidagi muzey. 50 dan ortiq tarixiy obida, madrasalar, minoralar va saroylar.",
  'xiv-kaltaminor':
    "Muhammad Aminxon boshlagan, ammo tugatilmay qolgan yo'g'on minora (1855-yil). Butunlay moviy-yashil koshin bilan qoplangan, Xivaning ramzi.",
  'xiv-kohnaark': "Xiva xonlarining qal'a-qarorgohi: qabulxona, masjid, zarbxona va haramgoh. Oq Shixbobo burjidan Ichan qal'a ko'rinadi.",
  'xiv-aminxon':
    'Xivadagi eng katta madrasa (1852-yil), 125 ta hujrasi bor. Hozir uning bir qismi mehmonxona, hovlisi esa Kalta minor yonida.',
  'xiv-devor':
    "Ichan qal'ani o'rab olgan 2,2 km lik loy devor. Shimoliy darvoza tomonidan devor ustiga chiqib, shahar gumbazlari va minoralarini tepadan ko'rasiz.",
  'xiv-juma':
    "X asrdan buyon qayta qurilgan ustunli masjid: 213 ta o'ymakor yog'och ustun, ba'zilari ming yillik. Yorug'lik tushadigan tuynuklari sirli muhit yaratadi.",
  'xiv-pahlavon':
    'Shoir, polvon va pir Pahlavon Mahmud maqbarasi. Xivaning eng nafis koshinli ichki bezaklari va ziyoratchilar ichadigan quduq shu yerda.',
  'xiv-islomxoja':
    "Xivadagi eng baland, 57 metrlik minora (1910-yil). Ichidagi tor zinadan chiqsangiz, butun shahar va cho'l kafti ko'rinadi.",
  'xiv-toshhovli':
    "Olloqulixon qurdirgan saroy (1830–1838): 160 dan ortiq xona, haram hovlisi va koshinli ayvonlar. Xiva naqsh san'atining eng boy namunasi.",
  'xiv-nurullaboy':
    "Ichan qal'a tashqarisidagi so'nggi xonlar saroyi (XX asr boshi): Yevropa mebeli, rus pechlari va mahalliy naqshlar aralashmasi.",

  // ───── Parij ─────
  'par-eyfel':
    "1889-yilgi Butunjahon ko'rgazmasi uchun qurilgan 330 metrlik temir minora. Ikkinchi qavat va cho'qqidan butun Parij ko'rinadi, kechqurun har soatda yaltirab turadi.",
  'par-sena':
    "Sena daryosi bo'ylab 1 soatlik qayiq sayri: Notr-Dam, Luvr, Orse muzeyi va Eyfel minorasi oldidan suzib o'tasiz. Kun botishda ayniqsa chiroyli.",
  'par-luvr':
    'Dunyodagi eng katta san\'at muzeyi, sobiq qirollik saroyi. "Mona Liza", Milos Venerasi, Samofrakiya Nikasi va shisha piramida.',
  'par-notredam':
    "XII–XIV asrlarda qurilgan gotik sobor. 2019-yilgi yong'indan keyin tiklanib, 2024-yil dekabrda qayta ochildi: vitrajlar va gargoyllar bilan mashhur.",
  'par-sentshapel':
    "Lyudovik IX qurdirgan qirollik ibodatxonasi (1248-yil). Yuqori zalning 15 metrlik vitraj devorlari quyoshli kunda rang-barang nurga to'ladi.",
  'par-orse':
    "Sobiq temir yo'l vokzalidagi muzey: Mone, Renuar, Van Gog, Dega kabi impressionistlarning eng katta to'plami va ulkan vokzal soati.",
  'par-lyuksemburg':
    "Lyuksemburg saroyi atrofidagi Parijning eng sevimli bog'i: favvoralar, haykallar, yashil kursilar va bolalar qayiq suzdiradigan hovuz.",
  'par-marais': "Parijning eski aristokratlar mahallasi: tor ko'chalar, butiklar, galereyalar va 1612-yilgi kvadrat Vogez maydoni.",
  'par-yelisey':
    "Parijning eng mashhur prospekti va uning oxiridagi Napoleon qurdirgan Zafar darvozasi. Darvoza tepasidan 12 ta ko'cha yulduz kabi tarqalganini ko'rasiz.",
  'par-lafayette': "1912-yilgi rangli shisha gumbazli savdo uyi. Tomidagi bepul ochiq maydondan Opera teatri va Eyfel minorasi ko'rinadi.",
  'par-monmartr':
    "Rassomlar tepaligi: Sakre-Kyor bazilikasi, Tertr maydonidagi rassomlar va tor zinapoyali ko'chalar. Tepalikdan Parijning keng manzarasi ochiladi.",
  'par-versal':
    "Lyudovik XIV ning ulkan saroyi, Parijdan 20 km. Oynalar galereyasi, qirollik xonalari va favvorali bog'lar, Mariya Antuanetta qishlog'i.",

  // ───── Rim ─────
  'rim-kolizey':
    "Milodiy 80-yilda ochilgan va 50 mingga yaqin tomoshabin sig'adigan amfiteatr. Gladiatorlar jangi bo'lgan Qadimgi Rimning eng mashhur ramzi.",
  'rim-forum':
    "Qadimgi Rimning siyosiy va diniy markazi xarobalari: ibodatxonalar, zafar ravoqlari, senat binosi. Yonidagi Palatin tepaligida imperatorlar saroylari bo'lgan.",
  'rim-panteon':
    'Milodiy 125-yildagi ibodatxona, dunyodagi eng katta armaturasiz beton gumbaz. Gumbaz tepasidagi 9 metrlik tuynukdan quyosh nuri tushadi.',
  'rim-trevi': "Rimning eng katta barokko favvorasi (1762-yil). An'anaga ko'ra, orqa o'girib tanga tashlasangiz, Rimga yana qaytasiz.",
  'rim-navona':
    "Qadimiy stadion o'rnidagi cho'zinchoq maydon: Bernini'ning To'rt daryo favvorasi, cherkovlar, ko'cha rassomlari va kafelar.",
  'rim-ispan':
    "Ispaniya maydonidan Trinita dei Monti cherkovigacha ko'tariluvchi 135 pog'onali mashhur zinapoya. Atrofida dabdabali moda ko'chalari.",
  'rim-trastevere':
    "Tibr daryosining narigi tomonidagi eski mahalla: pechakli uylar, tosh ko'chalar, mahalliy trattoriyalar va jonli kechki hayot.",
  'rim-vatikan-muzey':
    "Rim papalari to'plagan ulkan san'at kolleksiyasi va yo'l oxirida Mikelanjelo shiftini bezagan Sikstin kapellasi (\"Odam Atoning yaratilishi\").",
  'rim-pyotr':
    'Dunyodagi eng katta cherkovlardan biri, Vatikan markazi. Mikelanjelo gumbazi, "Pyeta" haykali va gumbaz tepasidan Rim manzarasi.',
  'rim-anjelo':
    "Imperator Adrian maqbarasi sifatida qurilib, keyin papalar qal'asiga aylangan bino. Tepadagi ayvondan Avliyo Pyotr sobori va Tibr ko'rinadi.",
  'rim-borghese':
    "Villa Borghese bog'idagi kichik, ammo durdona muzey: Berninining marmar haykallari, Karavajjo va Rafael asarlari. Kirish faqat oldindan bron bilan.",

  // ───── London ─────
  'lon-bigben':
    "Vestminster saroyi (Britaniya parlamenti) va uning 96 metrlik soat minorasi. Temza bo'yidan va Vestminster ko'prigidan eng yaxshi ko'rinadi.",
  'lon-abbey':
    "Ming yillik gotik ibodatxona: Britaniya qirollari shu yerda toj kiyadi va nikohlanadi. Nyuton, Darvin va ko'plab qirollar dafn etilgan.",
  'lon-bukingem':
    'Britaniya monarxining London qarorgohi. Yozda soqchilar almashinuvi marosimi — qizil mundir va qora telpakli soqchilar, orkestr bilan.',
  'lon-britmuzey': 'Ikki million yillik insoniyat tarixi bitta binoda: Rozetta toshi, Misr mumiyolari, Parfenon haykallari. Kirish bepul.',
  'lon-covent':
    "Sobiq meva-sabzavot bozori o'rnidagi jonli maydon: ko'cha artistlari, do'konlar, yopiq bozor va yaqinidagi Soho teatrlari.",
  'lon-naturalhistory':
    "Sobor kabi bezakli binodagi tabiat muzeyi: ko'k kit skeleti, dinozavrlar, minerallar va zilzila zali. Kirish bepul, bolalar juda yaxshi ko'radi.",
  'lon-va': "Dunyodagi eng katta dizayn va amaliy san'at muzeyi: moda, haykal, mebel, islom va osiyo san'ati, zargarlik. Kirish bepul.",
  'lon-hydepark':
    "Markaziy Londonning eng katta bog'i (140 gektar): Serpentin ko'li, qayiqlar, Diana yodgorlik favvorasi va Spikers Korner.",
  'lon-eye':
    "Temza bo'yidagi 135 metrlik kuzatuv g'ildiragi. 30 daqiqalik aylanishda Parlament, Avliyo Pavel sobori va butun London ko'rinadi.",
  'lon-borough':
    "1000 yillik tarixga ega oziq-ovqat bozori: pishloq, non, ko'cha taomlari va dunyo oshxonalari. Tushlik uchun eng mazali joylardan biri.",
  'lon-tate':
    "Sobiq elektr stansiyasidagi zamonaviy san'at muzeyi: Pikasso, Dali, Uorxol. Ulkan Turbin zali va yuqori qavatdan Temza manzarasi, kirish bepul.",
  'lon-tower':
    "Ming yillik qal'a: qirollik saroyi, qamoqxona va xazina bo'lgan. Hozir bu yerda Britaniya qirollik tojlari va javohirlari saqlanadi.",
  'lon-towerbridge':
    "1894-yilda qurilgan, ko'tariladigan ikki minorali ko'prik. Yuqori yo'lakdagi shisha poldan pastdan o'tayotgan mashina va kemalarni ko'rasiz.",
  'lon-stpauls':
    'Kristofer Ren qurgan barokko sobor va uning mashhur gumbazi. "Shivirlash galereyasi" va gumbaz tepasidan London manzarasi.',
  'lon-grinvich':
    "Temza bo'yidagi dengizchilik shaharchasi: Qirollik rasadxonasi va Grinvich meridiani (0° uzunlik), Cutty Sark kemasi va keng bog'.",

  // ───── Xelsinki ─────
  'hel-senat':
    'Shaharning markaziy maydoni va zinapoya tepasidagi oppoq, yashil gumbazli lyuteran sobori. Xelsinkining eng taniqli manzarasi.',
  'hel-oodi':
    'Finlarning "yashash xonasi" deb ataluvchi zamonaviy markaziy kutubxona: yog\'och to\'lqinli bino, 3D-printerlar, studiyalar va tomdagi ayvon.',
  'hel-ateneum': "Finlandiyaning milliy san'at muzeyi: fin rassomlarining oltin davri, shuningdek Van Gog va Sezann asarlari.",
  'hel-esplanadi':
    "Shahar markazidagi uzun bog'-bulvar: yozda konsertlar, qishda chiroqlar. Atrofida fin dizayni do'konlari va mashhur kafelar.",
  'hel-kauppatori':
    "Port bo'yidagi ochiq bozor maydoni: baliq, rezavor mevalar, suvenirlar va chodirli oshxonalar. Suomenlinnaga paromlar shu yerdan ketadi.",
  'hel-kauppahalli':
    "1889-yildan beri ishlayotgan qizil g'ishtli yopiq bozor: losos sho'rvasi, dudlangan baliq, fin pishiriqlari va delikateslar.",
  'hel-uspenski':
    "Qizil g'ishtli va oltin gumbazli pravoslav sobori, G'arbiy Yevropadagi eng kattalaridan biri. Tepalikdan port va shahar ko'rinadi.",
  'hel-suomenlinna':
    "Oltita orolga qurilgan XVIII asr dengiz qal'asi, YUNESKO merosi. Devorlar, to'plar, suv osti kemasi va tinch sayr yo'laklari.",
  'hel-temppeli':
    "To'g'ridan-to'g'ri qoya ichiga o'yib qurilgan cherkov (1969-yil). Mis gumbaz va tosh devorlar ajoyib akustika beradi, tez-tez konsertlar bo'ladi.",
  'hel-sibelius':
    "Bastakor Yan Sibeliusga bag'ishlangan, 600 dan ortiq po'lat quvurdan yasalgan, organga o'xshash haykal. Dengiz bo'yidagi bog'da.",
  'hel-seurasaari':
    "Orol-muzey: Finlandiyaning turli burchaklaridan keltirilgan eski yog'och uylar, cherkov va xo'jaliklar. O'rmonda tinch sayr, sincaplar ko'p.",
  'hel-loyly':
    "Dengiz bo'yidagi zamonaviy yog'och bino: jamoat saunalari, sovuq dengizga sho'ng'ish va restoran. Fin sauna madaniyatini tatib ko'rish uchun.",

  // ───── Seul ─────
  'seu-gyeongbok':
    '1395-yilda qurilgan Joseon sulolasining bosh saroyi. Darvoza oldida soqchilar almashinuvi; hanbok kiyib kelganlarga kirish bepul.',
  'seu-bukchon':
    "Saroylar orasidagi tepalikda saqlangan 600 yillik an'anaviy hanok uylari mahallasi. Tor ko'chalardan Seul binolari ko'rinadi.",
  'seu-changdeok': "Tabiat bilan uyg'unlashgan saroy, YUNESKO merosi. Orqasidagi Huwon (Maxfiy bog') — hovuzlar va ayvonli o'rmon bog'i.",
  'seu-insadong':
    "An'anaviy koreys madaniyati ko'chasi: choy uylari, galereyalar, qog'oz, kulolchilik va suvenir do'konlari, Ssamziegil savdo markazi.",
  'seu-gwangjang':
    "1905-yildan beri ishlayotgan Seuldagi eng qadimiy bozor. Bindaetteok (mosh quymog'i), kimbap va boshqa ko'cha taomlari bilan mashhur.",
  'seu-myeongdong': "Seulning asosiy savdo ko'chasi: koreys kosmetikasi, kiyim do'konlari va kechqurun yuzlab ko'cha taomi rastalari.",
  'seu-namsan':
    "Namsan tog'i tepasidagi 236 metrlik minora. Kanat yo'li yoki piyoda chiqasiz, tepadan Seul, kechqurun esa chiroqlar dengizi ko'rinadi.",
  'seu-mosque':
    "1976-yilda ochilgan Koreyadagi birinchi masjid, Itaewon tepaligida. Atrofida halol restoranlar va musulmon do'konlari jamlangan.",
  'seu-museum':
    'Koreyaning eng katta muzeyi: qadimiy oltin tojlar, seladon kulolchiligi, Budda haykallari va 7 qavatli tosh pagoda. Kirish bepul.',
  'seu-hongdae': "Universitet yonidagi yoshlar mahallasi: ko'cha musiqachilari, raqs guruhlari, indie do'konlar, kafelar va kechki hayot.",
  'seu-banpo':
    'Xan daryosi ustidagi ko\'prik: kechqurun ikkala chetidan musiqa va rangli chiroqlar bilan "oy nuri kamalak" favvorasi otiladi.',
  'seu-coex': 'Ulkan yer osti savdo markazi va uning ichidagi 13 metrlik kitob javonlari bilan mashhur Starfield kutubxonasi.',
  'seu-lotte': '555 metrlik Koreyadagi eng baland bino. 117–123-qavatlardagi Seoul Sky kuzatuv maydonida shisha pol ustida yurasiz.',
  'seu-nami':
    'Shimoliy Xan daryosidagi yarim oy shaklidagi orol: qayin va metasekvoya xiyobonlari, sincaplar, tuyaqushlar. "Qishki sonata" seriali bilan mashhur.',
  'seu-dmz':
    "Ikki Koreyani ajratgan demilitarizatsiyalashgan zona: Imjingak bog'i, Ozodlik ko'prigi, yer osti tunnellari va kuzatuv maydonchalari.",

  // ───── Tbilisi ─────
  'tbs-narikala':
    "IV asrdan beri shahar ustida qad ko'targan qal'a. Devorlardan Eski Tbilisi, Kura daryosi va oltingugurtli hammomlarning gumbazlari ko'rinadi.",
  'tbs-baths':
    "Abanotubani mahallasidagi yer ostidan chiqadigan issiq oltingugurtli suv hammomlari. G'ishtli gumbazlar ostida alohida xonalar ijaraga olinadi.",
  'tbs-mosque': "Tbilisidagi yagona masjid, Narikala etagida (XIX asr). Bu yerda shia va sunniylar birga namoz o'qiydi.",
  'tbs-waterfall': "Shahar markazida, hammomlar ortidagi tor dara ichida yashiringan 22 metrlik sharshara. Yog'och yo'lakdan qisqa sayr.",
  'tbs-peace':
    "Kura daryosi ustidagi to'lqinsimon shisha va po'lat piyodalar ko'prigi (2010-yil). Kechqurun minglab LED chiroqlar yonadi; yonida Rike bog'i.",
  'tbs-shardeni': "Eski shaharning tosh ko'chalari: o'ymakor yog'och ayvonli uylar, kafe va vino barlari, kichik galereyalar.",
  'tbs-sameba':
    "2004-yilda qurilgan, Janubiy Kavkazdagi eng katta pravoslav sobori. Tepalikda joylashgan, oltin gumbazi butun shahardan ko'rinadi.",
  'tbs-metekhi':
    'Kura daryosi ustidagi qoyada turgan XIII asr cherkovi va qirol Vaxtang Gorgasali haykali. Eski shaharning eng chiroyli surat nuqtasi.',
  'tbs-rustaveli': 'Tbilisining bosh prospekti: Parlament binosi, opera va teatrlar, muzeylar va kafelar. Ozodlik maydonidan boshlanadi.',
  'tbs-museum': 'Gruziya milliy muzeyi: Kolxida oltin xazinasi, qadimiy odamlar (Dmanisi) topilmalari va gruzin tarixi.',
  'tbs-mtatsminda':
    "Shahar ustidagi tog' tepasidagi attraksionlar bog'i. Funikulyor bilan chiqasiz, tepadagi restorandan butun Tbilisi ko'rinadi.",
  'tbs-drybridge':
    'Ko\'prik va uning yonidagi bog\'dagi ochiq "burga bozori": sovet davri buyumlari, eski kameralar, kitoblar, rasm va zargarlik.',
  'tbs-turtle':
    "Vake bog'idan kanat yo'li bilan chiqiladigan tog' ko'li. Atrofida o'rmonli sayr yo'laklari va ochiq havodagi etnografik muzey.",
  'tbs-mtskheta':
    "Gruziyaning qadimiy poytaxti (Tbilisidan 20 km): Svetisxoveli sobori va ikki daryo qo'shilishi ustidagi tepalikdagi Jvari monastiri. YUNESKO merosi.",
  'tbs-kazbegi':
    "Kavkaz tog'lari orasidagi Stepantsminda qishlog'i va 2170 m balandlikdagi Gergeti cherkovi, orqasida qorli Qozbek cho'qqisi.",

  // ───── Boku ─────
  'bak-icheri': "Devor bilan o'ralgan qadimiy Boku: tor ko'chalar, karvonsaroylar, hammomlar va gilam do'konlari. YUNESKO merosi.",
  'bak-maiden':
    "Eski shahardagi 29 metrlik sirli tosh minora, kelib chiqishi haqida ko'plab afsonalar bor. Tepasidan Kaspiy dengizi va bulvar ko'rinadi.",
  'bak-shirvan':
    'XV asrda Shirvonshohlar sulolasi qurgan saroy majmuasi: saroy, maqbara, masjid, hammom va divonxona. Eski shaharning eng qimmatli yodgorligi.',
  'bak-bulvar': "Kaspiy dengizi bo'ylab 3 km dan ortiq cho'zilgan sayr bulvari: bog'lar, kafelar, Venetsiya kanallari va gilam muzeyi.",
  'bak-carpet': "O'ralgan gilam shaklidagi binodagi muzey: Ozarbayjon gilamchiligining XVII asrdan bugungacha bo'lgan eng boy to'plami.",
  'bak-highland':
    "Shahar ustidagi tepalikdagi bog': Shahidlar xiyoboni va Boku ko'rfazining eng yaxshi manzarasi. Funikulyor bilan chiqiladi.",
  'bak-flame': "Alangaga o'xshagan uchta osmono'par bino (2012-yil). Kechqurun ularning sirti ming LED bilan yonayotgan olovga aylanadi.",
  'bak-tazapir':
    '1914-yilda xayriyachi ayol Nabat xonim qurdirgan Bokuning asosiy jome masjidi. Ichidagi gumbaz naqshlari va zarhal bezaklari mashhur.',
  'bak-fountains': "Bokuning markaziy maydoni va undan chiqadigan Nizomiy piyodalar ko'chasi: do'konlar, kafelar va kechqurun jonli muhit.",
  'bak-aliyev':
    "Zaha Hadid loyihalashtirgan to'lqinsimon oppoq madaniyat markazi: bitta ham to'g'ri burchagi yo'q. Ichida muzey va ko'rgazmalar.",
  'bak-bibiheybat':
    "Kaspiy bo'yidagi qayta qurilgan masjid, rivoyatga ko'ra imom avlodidan Ukeyma xonim dafn etilgan joy. Muhim ziyoratgoh.",
  'bak-yanardag':
    "Tog' yonbag'ridan chiqayotgan tabiiy gaz ming yillardan beri o'chmay yonib turadi. Kechqurun, qorong'ida ayniqsa ta'sirli.",
  'bak-ateshgah':
    'Tabiiy gaz olovi ustiga qurilgan otashparastlar ibodatxonasi (XVII–XVIII asrlar). Hind savdogarlari va zardushtiylar ziyorat qilgan.',
  'bak-gobustan':
    "Bokudan 60 km janubdagi qoyalarga 40 ming yil davomida o'yilgan 6 mingdan ortiq tosh suratlar, YUNESKO merosi. Yaqinida loy vulqonlari qaynab turadi.",

  // ───── Kuala-Lumpur ─────
  'kul-petronas':
    "452 metrlik egizak minoralar, islomiy naqsh asosida loyihalashtirilgan. 41-qavatdagi osma ko'prik va 86-qavatdagi kuzatuv maydoni.",
  'kul-klccpark': "Petronas minoralari etagidagi yashil bog' va ko'l. Kechqurun minoralar fonida musiqali favvora shousi bo'ladi.",
  'kul-aquaria':
    "KLCC ostidagi okeanarium: 90 metrlik shisha tunnel ichidan akulalar, skatlar va dengiz toshbaqalari ustingizdan suzib o'tadi.",
  'kul-kltower':
    "421 metrlik teleminora, tepalikda joylashgani uchun shaharni Petronasdan ham balandroqdan ko'rasiz. Sky Box — shisha quti ichida turib suratga tushish.",
  'kul-bintang': "Kuala-Lumpurning asosiy savdo va ko'ngilochar hududi: Pavilion va boshqa savdo markazlari, kafelar va tungi hayot.",
  'kul-alor': "Kechqurun jonlanadigan ko'cha taomlari ko'chasi: satey, dengiz mahsulotlari, tropik mevalar va xitoy-malay oshxonasi.",
  'kul-central': "1888-yilgi art deko binodagi hunarmandchilik bozori: batik, kiyim, yog'och o'ymakorlik va malay suvenirlari.",
  'kul-petaling':
    "Chinatownning asosiy ko'chasi: tom bilan yopilgan bozor, arzon kiyim va aksessuarlar, xitoy ibodatxonalari va oshxonalar.",
  'kul-jamek':
    "Ikki daryo qo'shilgan joydagi 1909-yilgi masjid — shahar shu nuqtadan boshlangan. Hind-islomiy uslubdagi gumbaz va palmalar.",
  'kul-merdeka':
    "1957-yilda Malayziya mustaqilligi e'lon qilingan maydon. Atrofida mavr uslubidagi Sulton Abdul Samad binosi va 95 metrlik bayroq ustuni.",
  'kul-negara':
    "1965-yilgi Milliy masjid: 18 qirrali yulduz shaklidagi gumbaz-tom va 73 metrlik minora. Musulmon bo'lmaganlar namoz vaqtidan tashqari kira oladi.",
  'kul-islamic':
    "Janubi-Sharqiy Osiyodagi eng katta islom san'ati muzeyi: qo'lyozmalar, koshinlar, masjid maketlari va zarhal Usmonli xonasi.",
  'kul-birdpark': "Dunyodagi eng katta yopiq qushxonalardan biri: 3 mingga yaqin qush, ko'plari tropik bog'da erkin uchib yuradi.",
  'kul-batu':
    "Ohaktosh tog' ichidagi ulkan g'orlar va hind ibodatxonasi. 272 ta rangli zinapoya va kirish oldidagi 42 metrlik oltin Murugan haykali.",
  'kul-putrajaya': "Malayziyaning ma'muriy poytaxti: ko'l bo'yidagi pushti granitdan qurilgan Putra masjidi va hukumat binolari.",

  // ───── Bangkok ─────
  'bkk-palace':
    "1782-yildan Tailand qirollari qarorgohi bo'lgan saroy majmuasi. Ichidagi Wat Phra Kaew'da mamlakatning eng muqaddas Zumrad Budda haykali saqlanadi.",
  'bkk-watpho': "46 metrlik oltin yotgan Budda haykali bilan mashhur ibodatxona. Tailand an'anaviy massaj maktabi ham shu yerda.",
  'bkk-khaosan':
    "Butun dunyo sayyohlari yig'iladigan mashhur ko'cha: arzon mehmonxonalar, ko'cha taomlari, bozor va kechqurun shovqinli hayot.",
  'bkk-watarun':
    "Chao Phraya bo'yidagi Tong ibodatxonasi: chinni va rangli shisha bilan bezatilgan 70 metrlik pagoda. Kun botishda qarama-qarshi qirg'oqdan go'zal.",
  'bkk-boat':
    "Chao Phraya daryosi bo'ylab jamoat kemasi: tirbandliksiz va arzon yo'l bilan ibodatxonalar, saroy va bozorlar oldidan o'tasiz.",
  'bkk-iconsiam':
    "Daryo bo'yidagi ulkan savdo markazi: ichida suzuvchi bozor uslubidagi Sooksiam oziq-ovqat qavati va kechqurun daryo bo'yi favvora shousi.",
  'bkk-yaowarat': "Bangkok Chinatowni: kechqurun neon yozuvlar ostida ko'cha taomlari — dengiz mahsulotlari, lapsha va shirinliklar.",
  'bkk-traimit':
    '5,5 tonnalik sof oltindan quyilgan, dunyodagi eng katta oltin Budda haykali. Uzoq vaqt gips ostida yashiringan va tasodifan topilgan.',
  'bkk-siam':
    "Shahar markazidagi savdo markazlari hududi: hashamatli Siam Paragon va arzon narxli MBK, ko'ngilochar va ovqatlanish joylari.",
  'bkk-jimthompson':
    "Tailand ipagini dunyoga tanitgan amerikalik Jim Tompsonning an'anaviy tik daraxti uylaridan iborat uy-muzeyi va tropik bog'i.",
  'bkk-lumpini': "Bangkok markazidagi katta bog': ko'l, qayiqlar, ertalabki tay-chi va ko'lda suzib yuruvchi katta echkemarlar (varanlar).",
  'bkk-mahanakhon':
    '314 metrlik "piksel" ko\'rinishidagi bino. 78-qavatdagi tomda shisha pol ostida 300 metr chuqurlikdagi shahar ko\'rinadi.',
  'bkk-soiarab':
    'Nana atrofidagi arab va musulmon mahallasi: halol restoranlar, shirinliklar, kalyon kafelari va arab tilidagi peshlavhalar.',
  'bkk-terminal21':
    'Har qavati turli shahar (Tokio, London, Istanbul...) uslubida bezatilgan savdo markazi. Yuqori qavatdagi oziq-ovqat zali arzon va mazali.',
  'bkk-chatuchak':
    "Dam olish kunlari ishlaydigan 15 mingdan ortiq rastali dunyodagi eng katta bozorlardan biri: kiyim, uy-ro'zg'or, antika va ko'cha taomlari.",
  'bkk-damnoen': 'Bangkokdan ~100 km dagi suzuvchi bozor: qayiqlardan meva, lapsha va suvenirlar sotiladi. Ertalab erta borish kerak.',
  'bkk-ayutthaya':
    "1350–1767-yillarda Siam qirolligi poytaxti bo'lgan shahar xarobalari: g'ishtli pagodalar va daraxt ildizlari ichidagi Budda boshi. YUNESKO merosi.",

  // ───── Sharm al-Shayx ─────
  'ssh-ras':
    "Sinay yarim orolining janubiy uchidagi dengiz qo'riqxonasi: Qizil dengizning eng boy marjon riflari, akulalar va rang-barang baliqlar.",
  'ssh-oldmarket':
    "Sharmning eski shahar qismi: ziravorlar, suvenirlar, papirus va qo'l mehnati do'konlari, kechqurun jonlanadigan qahvaxonalar.",
  'ssh-sahaba': 'Eski bozor yonidagi Usmonli-Fotimiy uslubidagi ulkan oq masjid (2017-yil). Kechqurun yoritilganda ayniqsa chiroyli.',
  'ssh-cathedral':
    'Samoviy sobor — Sharmdagi kopt pravoslav cherkovi. Ichki shifti va devorlari Injil sahnalari tasvirlangan rang-barang suratlar bilan qoplangan.',
  'ssh-farsha':
    'Dengiz ustidagi qoyalarga qurilgan, gilam, fonar va yostiqlar bilan bezatilgan badaviy uslubidagi kafe. Kun botishni tomosha qilish uchun mashhur.',
  'ssh-naama': "Sharmning asosiy dam olish ko'rfazi: piyodalar bulvari, plyajlar, restoranlar, do'konlar va kechki hayot.",
  'ssh-snorkel':
    "Qirg'oqdan bir necha metrda boshlanadigan marjon riflari: niqob va trubka bilan baliqlar va marjonlarni o'zingiz ko'rasiz.",
  'ssh-tiran':
    "Tiran bo'g'ozidagi to'rtta rif va orol atrofiga qayiq sayri: dunyodagi eng yaxshi snorkeling va g'avvoslik joylaridan biri.",
  'ssh-soho': "Ko'ngilochar maydon: musiqali favvora, muz maydoni, boulling, restoranlar va kechki shoular.",
  'ssh-nabq': "Shimoldagi qo'riqxona: dengiz bo'yidagi mangro o'rmonlari, qum tepaliklari, badaviylar qishlog'i va riflar.",
  'ssh-desert': "Sinay cho'lida kvadrotsikl yoki tuyada sayr, badaviylar lagerida choy, kechki ovqat va yulduzlarni tomosha qilish.",
  'ssh-sinai':
    "Muso alayhissalomga vahiy kelgan deb hisoblanadigan 2285 m lik Tur (Sinay) tog'i va uning etagidagi VI asr monastiri. Odatda tunda chiqib, tongni tepada kutib olishadi.",
  'ssh-dahab': "Sharmdan 90 km shimoldagi bohem shaharcha va 100 metrdan chuqur mashhur Moviy tuynuk — rif ichidagi g'avvoslar afsonasi.",

  // ───── Makka va Madina ─────
  'mak-haram':
    "Islomning eng muqaddas masjidi, markazida Ka'ba. Musulmonlar namozda yuzlanadigan qibla, haj va umra shu yerda ado etiladi.",
  'mak-safa':
    "Ka'ba yonidagi ikki tepalik orasidagi 450 metrlik yo'l. Hojar onamiz suv izlab yugurgan bu yo'lda umra va hajda sa'y qilinadi; hozir Masjid al-Haram ichida.",
  'mak-mualla':
    "Makkadagi qadimiy qabriston: Payg'ambarimizning ayollari Xadicha onamiz, bobosi Abdulmuttalib va boshqa yaqinlari dafn etilgan.",
  'mak-clock':
    "Masjid al-Haram yonidagi Abraj al-Bait minorasidagi ulkan soat va uning ostidagi astronomiya va vaqt o'lchash tarixi muzeyi.",
  'mak-hira': "Nur tog'i tepasidagi Hiro g'ori — Payg'ambarimizga ilk vahiy kelgan joy. Tepaga ~1,5 soatlik tik yo'l bilan chiqiladi.",
  'mak-thawr': "Hijrat paytida Payg'ambarimiz va Abu Bakr (r.a.) uch kun yashiringan g'or joylashgan tog'. Chiqish qiyin, 2–3 soat oladi.",
  'mak-arafat':
    "Hajning asosiy rukni ado etiladigan Arafot vodiysi, Rahmat tog'i, Muzdalifa va chodirlar shahri Mino. Umra paytida ekskursiya bilan ko'riladi.",
  'mak-exhibition':
    "Ikki muqaddas masjid me'morchiligi ko'rgazmasi: Ka'baning eski eshigi, qadimiy ustunlar, Masjid al-Haram va Masjid an-Nabaviy maketlari.",
  'mak-nabawi':
    "Madinadagi Payg'ambar masjidi, uning ichida Payg'ambarimiz qabri va Ravza — jannat bog'laridan biri deb ataluvchi joy. Islomdagi ikkinchi muqaddas masjid.",
  'mak-baqi': "Masjid an-Nabaviy yonidagi qabriston: sahobalar, Payg'ambarimiz oila a'zolari va ko'plab ulamolar dafn etilgan.",
  'mak-quba':
    "Islomdagi birinchi masjid, Payg'ambarimiz Madinaga hijrat qilganda asos solgan. Hadisga ko'ra bu yerda ikki rakat namoz umra savobiga teng.",
  'mak-qiblatayn': '"Ikki qiblali masjid" — namoz paytida qibla Quddusdan Makkaga o\'zgarishi haqida vahiy kelgan joy.',
  'mak-uhud':
    "Uhud jangi bo'lgan tog' va jangda shahid bo'lgan Hamza (r.a.) va boshqa sahobalar qabristoni, yonida Rumot (kamonchilar) tepaligi.",
  'mak-ghamama':
    "Masjid an-Nabaviy yaqinidagi kichik qadimiy masjid. Rivoyatlarga ko'ra Payg'ambarimiz bu yerda hayit va yomg'ir so'rash namozlarini o'qigan.",
  'mak-sabaa': "Xandaq jangi (627-yil) bo'lgan joydagi bir guruh kichik masjidlar. Eng mashhuri — Fath masjidi, Sal' tog'i etagida.",
  'mak-miqat':
    "Zulhulayfa (Abyar Ali) — Madina tomondan keluvchilar uchun miqot. Umra niyatidagi ziyoratchilar bu yerda g'usl qilib, ehrom kiyib, ikki rakat namoz o'qib niyat qiladi.",
  'mak-taneem':
    "Haram chegarasidan tashqaridagi eng yaqin joy — Tan'im. Makkada turganlar yana Umra qilish uchun shu masjidda ehromga kiradi; Oysha onamiz (r.a.) shu yerdan Umraga kirgan.",
  'mak-dates': "Madinaning mashhur xurmo bozori: ajva, sukkari, safovi va o'nlab boshqa navlar, tatib ko'rib sotib olsa bo'ladi.",
  'mak-darmadina':
    "Madina tarixi muzeyi: Payg'ambar davridagi shahar maketlari, me'morchilik, qadimiy buyumlar va Masjid an-Nabaviy tarixi.",

  // ───── Moskva ─────
  'mos-redsquare':
    'Moskvaning bosh maydoni: Kreml devorlari, Lenin maqbarasi, GUM va rang-barang gumbazli Vasiliy Blajenniy sobori (1561-yil).',
  'mos-kremlin':
    "Rus podsholari qal'asi: soborlar maydoni, Qurol-yarog' palatasi xazinasi, Podsho to'pi va Podsho qo'ng'irog'i. Hozir prezident qarorgohi.",
  'mos-gum': "Qizil maydondagi 1893-yilgi shisha tomli savdo uyi: dabdabali do'konlar, favvora, sovet uslubidagi muzqaymoq va oshxona.",
  'mos-zaryadye':
    "Kreml yonidagi zamonaviy bog': Rossiyaning turli tabiat zonalari, Moskva daryosi ustiga chiqib turgan \"suzuvchi\" ko'prik va muz g'ori.",
  'mos-metro':
    '"Yer osti saroylari": marmar, mozaika, qandil va haykallar bilan bezatilgan Komsomolskaya, Mayakovskaya, Ploshchad Revolyutsii kabi bekatlar.',
  'mos-bolshoi':
    "1825-yildan beri ishlayotgan dunyoga mashhur opera va balet teatri. Spektakl ko'rmasangiz ham, binoning o'zi Teatr maydonining bezagi.",
  'mos-tretyakov': 'Rus san\'atining eng katta to\'plami: qadimiy ikonalar (Rublyov "Uchlik"), Repin, Shishkin, Vasnetsov kartinalari.',
  'mos-gorky':
    "Moskva daryosi bo'yidagi markaziy bog': velosiped yo'laklari, sun'iy plyajlar, qishda katta muz maydoni va yonidagi haykallar bog'i Muzeon.",
  'mos-christ':
    "Rossiyadagi eng baland pravoslav ibodatxonasi (103 m). 1931-yilda portlatilib, 2000-yilda qayta qurilgan; oltin gumbazi uzoqdan ko'rinadi.",
  'mos-arbat':
    "Eski Moskvaning mashhur piyodalar ko'chasi: rassomlar, ko'cha musiqachilari, suvenir do'konlari, kafelar va shoir Pushkin uyi.",
  'mos-city':
    "Osmono'par binolar majmuasi — Moskvaning biznes markazi. 89-qavatdagi Panorama 360 kuzatuv maydoni Yevropadagi eng balandlaridan.",
  'mos-mosque': "2015-yilda qayta qurilgan Moskvaning bosh jome masjidi, 10 ming kishi sig'adi. Oltin gumbazlar va ichki bezaklar.",
  'mos-vdnx':
    'Sovet davrining ulkan ko\'rgazma parki: "Xalqlar do\'stligi" oltin favvorasi, respublikalar pavilonlari, Kosmos pavilonida raketalar.',
  'mos-cosmos':
    "107 metrlik titan raketa yodgorligi ostidagi muzey: birinchi sun'iy yo'ldosh, Gagarin skafandri, kosmik kemalar va Belka-Strelka.",
  'mos-kolomenskoye':
    "Moskva daryosi bo'yidagi qadimiy podsholar qishlog'i: 1532-yilgi oq Vozneseniya cherkovi (YUNESKO), yog'och saroy va olmazorlar.",
  'mos-sergiev':
    "Moskvadan ~70 km dagi Avliyo Sergiy Uchlik lavrasi: rus pravoslavligining asosiy monastiri, ko'k-oltin gumbazli soborlar. YUNESKO merosi.",

  // ───── Olmaota ─────
  'ala-zenkov':
    "Panfilovchilar bog'idagi 1907-yilgi Vozneseniya sobori — mixsiz qurilgan va zilzilalarga bardosh bergan dunyodagi eng baland yog'och binolardan biri.",
  'ala-bazaar': 'Olmaotaning eng mashhur bozori: qozoq qazi va qurt, qimiz, quruq mevalar, ziravorlar va Olmaota olmalari.',
  'ala-mosque': '1999-yilda qurilgan Olmaotaning bosh masjidi: oq marmar devorlar, moviy gumbaz va 47 metrlik minoralar.',
  'ala-arbat': "Jibek joli piyodalar ko'chasi — \"Olmaota Arbati\": ko'cha rassomlari, musiqachilar, do'konlar va kafelar.",
  'ala-museum':
    "Qozog'iston tarixi muzeyi: Oltin odam (sak jangchisining oltin libosi) nusxasi, ko'chmanchilar o'tovi, qozoq zargarlik va kiyimlari.",
  'ala-presidentpark':
    "Tog'lar fonidagi katta zamonaviy bog': favvoralar, keng xiyobonlar va kechqurun musiqali favvora. Sayr uchun juda qulay.",
  'ala-koktobe':
    "Shahar ustidagi tepalik: kanat yo'li bilan chiqasiz, tepada teleminora, kuzatuv maydoni, kichik hayvonot bog'i va Bitlz haykali.",
  'ala-medeu': "1691 m balandlikdagi dunyodagi eng baland tog'dagi muz maydonlaridan biri. Qishda konkida uchish, yozda tog' manzaralari.",
  'ala-shymbulak':
    "Medeudan kanat yo'li bilan chiqiladigan chang'i kurorti, 3200 m gacha. Qishda chang'i, yozda tog'da sayr va bulutlar ustidagi manzara.",
  'ala-bao': "2511 m balandlikdagi firuza rangli tog' ko'li, atrofida Ile Olatovining qorli cho'qqilari. Olmaotadan ~1,5 soat yo'l.",
  'ala-charyn':
    '"Qasrlar vodiysi" — Amerika Katta kanyonining kichik ukasi: 80 metrlik qizil qoya devorlari orasidagi yo\'lak va pastdagi Sharin daryosi.',
  'ala-kolsay':
    "Kolsay ko'llari va zilzila natijasida paydo bo'lgan Qayindi ko'li — suv ostidan qorag'ay daraxtlarining tanasi chiqib turadi. Butun kunlik safar.",

  // ───── Barselona ─────
  'bcn-sagrada':
    "Antoni Gaudi 1882-yilda boshlagan va hanuz qurilayotgan bazilika. Daraxt shaklidagi ustunlar va vitrajlardan tushgan rangli nur ichkarini o'rmonga aylantiradi.",
  'bcn-batllo':
    "Gaudi qayta qurgan uy: suyakka o'xshash ayvonlar, ajdar tangachasi kabi tom va to'lqinsimon devorlar. Kechqurun ichida yorug'lik shousi bo'ladi.",
  'bcn-pedrera':
    "Gaudining to'lqinsimon tosh fasadli turar-joy binosi (\"Tosh kon\"). Tomidagi jangchilarga o'xshash mo'rilar va chordoqdagi muzey mashhur.",
  'bcn-guell':
    "Gaudi loyihasidagi tepalikdagi bog': mozaikali kaltakesak, ilonsimon o'rindiq, ertak uylari va shahar hamda dengiz manzarasi.",
  'bcn-gracia':
    "Mahalliy hayot qaynagan sobiq alohida shaharcha: kichik maydonlar, mustaqil do'konlar, barlar va Gaudining ilk ishi Kasa Visens.",
  'bcn-gothic':
    "Rim va o'rta asrlar davridan qolgan eski shahar: tor ko'chalar, yashirin maydonlar va o'q gotik uslubidagi Barselona sobori.",
  'bcn-boqueria':
    'La Rambla xiyoboni va undagi 1840-yilgi Bokeriya bozori: rangli mevalar, sharbatlar, jamon, dengiz mahsulotlari va tapas peshtaxtalari.',
  'bcn-picasso': 'Gotik saroylardagi muzey: Pikassoning yoshlik davri asarlari va "Las Meninas" seriyasi — 4 mingdan ortiq ish.',
  'bcn-palau':
    "1908-yilgi modernizm durdonasi bo'lgan konsert zali: rangli shisha shift-gumbaz, mozaikalar va haykallar. Ekskursiya yoki konsert bilan ko'riladi.",
  'bcn-beach': "Shahar markaziga eng yaqin qumli plyaj: dengiz bo'yi yo'lagi, paella restoranlari va kechqurun jonli muhit.",
  'bcn-portvell': 'Eski port: yaxtalar, Maremagnum savdo markazi, akvarium va La Rambla oxiridagi 60 metrlik Kolumb ustuni.',
  'bcn-montjuic': "Monjuik tepaligidagi XVII asr qal'asi: kanat yo'li bilan chiqasiz, devorlardan port, dengiz va shahar ko'rinadi.",
  'bcn-fountain': "1929-yilgi Butunjahon ko'rgazmasi uchun qurilgan ulkan favvora. Kechqurun musiqa, suv va chiroqlar bilan bepul shou.",
  'bcn-mnac':
    "Monjuikdagi saroyda joylashgan Katalan san'ati muzeyi: dunyodagi eng yaxshi romanik freskalar to'plami. Zinapoyasidan shahar manzarasi.",
  'bcn-campnou':
    '"Barselona" futbol klubining afsonaviy stadioni va muzeyi: kuboklar, Messi zali, kiyinish xonasi va maydon yonidan o\'tish.',
  'bcn-montserrat':
    "Barselonadan 50 km dagi arrasimon tog' cho'qqilari orasidagi benedikt monastiri. Qora Madonna haykali, bolalar xori va tog' yo'laklari.",
  'tas-hazratiimom':
    "Eski shaharning diniy markazi: Hazrati Imom jome masjidi, Baroqxon madrasasi va Qaffol Shoshiy maqbarasi. Muyi Muborak kutubxonasida dunyodagi eng qadimiy Qur'onlardan biri — Usmon Mus'hafi saqlanadi.",
  'tas-chorsu': "Ko'k gumbaz ostidagi qadimiy savdo maydoni: ziravor, quruq meva, non va qatiq qatorlari. Toshkentning eng jonli joyi.",
  'tas-kukaldosh': 'XVI asrda qurilgan katta madrasa — Toshkentning eng qadimiy saqlangan binolaridan biri. Chorsu bozori yonida.',
  'tas-amirtemur': "Shahar markazidagi xiyobon va Amir Temur haykali; yonidagi ko'k gumbazli muzeyda Temuriylar davri tarixi.",
  'tas-mustaqillik': 'Mamlakatning bosh maydoni: Ezgulik arkasi, favvoralar va soyali xiyobonlar.',
  'tas-metro':
    "1977-yilda ochilgan metro: har bir bekat o'ziga xos — marmar, ganch va qandillar. Kosmonavtlar va Alisher Navoiy bekatlari ayniqsa chiroyli.",
  'tas-tarix': "O'zbekiston hududining qadimdan bugungacha bo'lgan tarixi: arxeologik topilmalar, Budda haykallari va qo'lyozmalar.",
  'tas-sanat':
    "XX asr boshidagi savdogar uyi: o'ymakor ganch, naqshli shiftlar va milliy hunarmandchilik — kulolchilik, so'zana, zargarlik.",
  'tas-teatr': "1947-yilda qurilgan opera va balet teatri; har bir zali O'zbekistonning bir viloyati uslubida bezatilgan.",
  'tas-tashkentcity': "Yangi biznes markaz atrofidagi katta bog': ko'l, favvoralar va kechki chiroqlar.",
  'tas-magiccity': "Ertak uslubidagi ko'chalar, do'konlar, kafelar va kechki favvora shousi bilan ko'ngilochar bog'.",
  'tas-minor': "2014-yilda Anhor kanali bo'yida qurilgan oq marmar masjid; kechqurun chiroqlarda ayniqsa chiroyli.",
  'tas-teleminora':
    "375 metrli teleminora — Markaziy Osiyodagi eng baland inshoot. 100 metr balandlikdagi kuzatuv maydonidan butun shahar ko'rinadi.",
  'tas-shahidlar': "Sovet davri qatag'onlari qurbonlari xotirasiga bag'ishlangan muzey va yodgorlik bog'i.",
  'tas-chimgon':
    "Toshkentdan ~80 km: Chimyon tog'lari, Amirsoy kanatli yo'li va zumrad rangli Chorvoq suv ombori. Yozda salqin, qishda chang'i.",
  'kap-shar': "Tong otganda yuzlab havo sharlari vodiylar ustidan ko'tariladi — Kapadokiyaning eng mashhur manzarasi. Parvoz ~1 soat.",
  'kap-goreme': "Qoyalarga o'yilgan Vizantiya davri cherkov va monastirlari, X–XII asr freskalari bilan. YuNESKO merosi.",
  'kap-rose': 'Pushti va qizil tusdagi qoyalar orasidagi vodiylar; quyosh botganda ranglar yonadi.',
  'kap-love': "Baland, ustunga o'xshash peri mo'rilari bilan mashhur vodiy.",
  'kap-atv': "Vodiylar bo'ylab ATV yoki otda sayr — peri mo'rilari orasidan quyosh botishigacha.",
  'kap-uchisar': "Butun bir qoya ichiga o'yilgan qal'a — hududning eng baland nuqtasi. Tepadan Göreme va vodiylar ko'rinadi.",
  'kap-ortahisar': "Qishloq ustida turgan qoya-qal'a; kam gavjum, manzarasi keng.",
  'kap-urgup': "Ürgüp shaharchasi va «Uch go'zal» — qalpoqli uchta tosh, Kapadokiyaning ramzlaridan biri.",
  'kap-pasabag': "Rohiblar vodiysi: bir nechta qalpoqli peri mo'rilari, ba'zilarida qadimiy rohib hujralari.",
  'kap-devrent': "Tuya, delfin va boshqa hayvonlarga o'xshash g'aroyib toshlar vodiysi.",
  'kap-avanos': "Qizil Irmoq bo'yidagi shaharcha: Xett davridan beri davom etayotgan kulolchilik an'anasi.",
  'kap-derinkuyu': "85 metr chuqurlikka tushadigan ko'p qavatli yer osti shahri; minglab odam xavf paytida shu yerda yashagan.",
  'kap-kaymakli': "Derinkuyu bilan tunnel orqali bog'langan yana bir yer osti shahri — omborlar, oshxonalar va cherkov.",
  'kap-ihlara': "Melendiz daryosi kesib o'tgan 14 km kanyon; qoyalardagi cherkovlar va daryo bo'yidagi piyoda yo'lak.",
  'tzx-sumela': "IV asrda asos solingan, 1200 metr balandlikdagi tik qoya bag'riga qurilgan monastir; ichidagi freskalar saqlangan.",
  'tzx-uzungol': "Tog'lar orasidagi ko'l bo'yidagi qishloq: masjid, yog'och uylar va yashil yonbag'irlar.",
  'tzx-boztepe': 'Shahar ustidagi tepalik: Trabzon, port va Qora dengiz manzarasi, choyxonalar.',
  'tzx-ayasofya': 'XIII asrda Trapezund imperiyasi davrida qurilgan cherkov-masjid; Vizantiya freskalari bilan mashhur.',
  'tzx-meydan': "Shaharning markaziy maydoni va undan boshlanadigan Uzun ko'cha — savdo va sayr markazi.",
  'tzx-bazaar': 'Eski shahar bozori: findiq, choy, asal, mato va mis buyumlar.',
  'tzx-gulbahar': 'XVI asrda Yavuz Sulton Salim onasi sharafiga qurilgan masjid va maqbara.',
  'tzx-ataturk': "XX asr boshidagi oq villa: Atatürk Trabzonga kelganda shu yerda to'xtagan; bog' va muzey.",
  'tzx-ayder': "Rize tog'laridagi 1350 metr balandlikdagi yaylov: yog'och uylar, sharsharalar va issiq buloq.",
  'auh-zayed':
    "Dunyodagi eng katta masjidlardan biri: 82 gumbaz, oq marmar, ulkan gilam va qandillar. Kechqurun yoritilganda ayniqsa go'zal.",
  'auh-louvre': "Jan Nuvel loyihalagan gumbaz ostidagi muzey: qadimiy davrdan hozirgacha bo'lgan dunyo san'ati.",
  'auh-qasr': "Ishlab turgan prezident saroyi: ulkan zallar, kutubxona va naqshlar; kechqurun yorug'lik shousi.",
  'auh-hosn': "XVIII asrdagi qo'riqchi minoradan boshlangan oq qal'a — Abu-Dabining eng qadimiy binosi.",
  'auh-corniche': "Shahar bo'ylab cho'zilgan sohil yo'lagi: plyajlar, bog'lar va osmono'par binolar manzarasi.",
  'auh-heritage': 'Neft davridan oldingi badaviylar hayoti: chodirlar, hunarmandlar va kichik muzey.',
  'auh-mangrove': "Shahar yonidagi mangrov o'rmonlari: kayakda suzish va qushlarni kuzatish.",
  'auh-ferrari': 'Yas orolidagi yopiq tematik park: dunyodagi eng tez rollerkosterlardan biri — Formula Rossa.',
  'auh-warner': "Warner Bros. qahramonlari dunyosiga bag'ishlangan yopiq tematik park.",
  'auh-saadiyat-beach': "Saadiyat orolidagi oq qumli tabiiy plyaj; dengiz toshbaqalari tuxum qo'yadigan joy.",
  'auh-souk': 'Zamonaviy arxitekturadagi arab bozori: ziravor, gilam va suvenirlar.',
  'auh-desert': 'Shahar tashqarisidagi qumtepalar: jipda sayr, tuyada yurish va lagerdagi kechki ovqat.',
  'doh-mia':
    "I. M. Pei loyihalagan, dengiz ichidagi sun'iy orolchadagi muzey: uch qit'adagi 1400 yillik islom san'ati — qo'lyozmalar, sopol, gilam va metall buyumlar.",
  'doh-souq': "Qayta tiklangan eski bozor: loy devorli tor ko'chalar, ziravor, atir, lochin bozori va choyxonalar.",
  'doh-nmq': "Qatar tarixi va badaviylar hayoti haqidagi muzey; binosi cho'l atirguli kristaliga o'xshatib qurilgan.",
  'doh-corniche': "Doha ko'rfazi bo'ylab cho'zilgan sohil yo'lagi: bir tomonda eski shahar, bir tomonda West Bay osmono'parlari.",
  'doh-dhow': "An'anaviy yog'och dhow qayig'ida ko'rfaz bo'ylab sayr — ayniqsa quyosh botganda.",
  'doh-msheireb': "Qayta tiklangan tarixiy mahalladagi to'rtta uy-muzey: Qatar tarixi, qullik tarixi va neft davri.",
  'doh-imam': "Qatarning davlat masjidi: 90 ta gumbazli, 30 000 kishiga mo'ljallangan oq masjid.",
  'doh-westbay': "Doha biznes markazi: ko'zgu va yorug'lik bilan bezalgan osmono'par binolar.",
  'doh-katara': "Madaniyat qishlog'i: amfiteatr, galereyalar, kaptarxonalar, oltin va ko'k masjidlar, plyaj.",
  'doh-pearl': "Sun'iy orol: yaxta bandargohlari, Venetsiyani eslatuvchi rangli Qanat Quartier ko'chalari.",
  'doh-desert': "Janubdagi qumtepalar va Khor Al Adaid — cho'l dengizga tutashgan noyob joy; jipda sayr.",
  'cai-pyramids': "Qadimgi dunyoning yetti mo'jizasidan saqlanib qolgan yagonasi: Xeops, Xefren va Mikerin ehromlari hamda Buyuk Sfinks.",
  'cai-gem': 'Dunyodagi eng katta arxeologiya muzeyi: Tutanxamonning butun xazinasi va Ramses II ning ulkan haykali.',
  'cai-egyptian': '1902-yilda ochilgan klassik muzey: minglab qadimgi Misr buyumlari va qirollik mumiyolari.',
  'cai-khalili': 'XIV asrdan beri ishlab kelayotgan ulkan bozor: mis, chiroq, ziravor, atir va zargarlik.',
  'cai-azhar': '970-yilda qurilgan masjid va dunyodagi eng qadimiy ishlayotgan universitetlardan biri.',
  'cai-muizz': "Islomiy Qohiraning bosh ko'chasi: o'rta asr masjidlari, madrasalari va saroylarining eng zich to'plami.",
  'cai-citadel': "Salohiddin qurdirgan o'rta asr qal'asi; ichidagi Muhammad Ali alebastr masjidi Qohiraning ramzi.",
  'cai-sultanhasan': "XIV asr Mamluklar me'morchiligi durdonasi va uning yonidagi Ar-Rifoiy masjidi.",
  'cai-azharpark': "Eski chiqindi tepaligida barpo etilgan bog': Islomiy Qohira minoralari va qal'a manzarasi.",
  'cai-coptic': 'Qadimgi nasroniylar mahallasi: Osilgan cherkov, Qibtiy muzeyi va Amr ibn al-As masjidi (641-yil).',
  'cai-felucca': "Nil daryosida an'anaviy yelkanli felukka qayig'ida sayr.",
  'cai-tower': "Zamalek orolidagi 187 metrli minora; kuzatuv maydonidan shahar va havo ochiq kunlarda ehromlar ko'rinadi.",
  'cai-saqqara': 'Joser zinali ehromi — eng qadimiy tosh ehrom; Dahshurdagi Siniq va Qizil ehromlar.',
  'hrg-giftun': "Hurg'ada qarshisidagi qo'riqxona oroli: oppoq plyaj va rang-barang marjon riflari ustida snorkeling.",
  'hrg-orange': "Giftun orolidagi turkuaz suvli ko'rfaz — mashhur qayiq sayri manzili.",
  'hrg-beach': 'Qizil dengiz sohili: iliq suv va mehmonxona plyajlari yonidagi marjon riflari.',
  'hrg-marina': "Zamonaviy yaxta bandargohi: kafelar, do'konlar va kechki sayr joyi.",
  'hrg-mosque': "Dengiz bo'yidagi ikki minorali katta masjid — Hurg'adaning ramzi.",
  'hrg-dahar': 'Shaharning eski qismi: mahalliy bozor, ziravorlar va arzon oshxonalar.',
  'hrg-submarine': 'Shisha derazali suv osti kemasida 20 metr chuqurlikdagi rifga tushish.',
  'hrg-diving': "Instruktor bilan birinchi sho'ng'in — sertifikatsiz ham mumkin.",
  'hrg-aquarium': 'Qizil dengiz hayvonlari, akulalar va tropik baliqlar akvariumi.',
  'hrg-desert': "Sharqiy cho'lda kvadrotsikl, tuyada sayr va badaviylar lagerida kechki ovqat.",
  'hrg-elgouna': 'Shimoldagi kanallar va lagunalar ustiga qurilgan kurort shaharcha: marina va kafelar.',
  'hrg-luxor': "Qadimgi Fiva: Karnak va Luksor ibodatxonalari, Shohlar vodiysidagi fir'avnlar qabrlari.",
  'kzn-kremlin': "Oq toshli Qozon Kremli — YuNESKO merosi: Qo'lsharif masjidi, Blagoveshchensk sobori va Suyumbika minorasi.",
  'kzn-qolsharif':
    "2005-yilda qayta qurilgan, 1552-yilda vayron qilingan masjid nomi bilan atalgan ko'k gumbazli masjid — Qozonning ramzi.",
  'kzn-museum': "Tatariston tarixi: Volga bulg'orlari, Qozon xonligi va tatar madaniyati.",
  'kzn-bauman': "Qozonning asosiy piyoda ko'chasi: tarixiy binolar, kafelar va do'konlar.",
  'kzn-petropavl': 'XVIII asr boshidagi rang-barang bezakli barokko sobori.',
  'kzn-sloboda': "XVIII–XIX asr tatar savdogarlari mahallasi: rangli yog'och uylar va qadimiy masjidlar.",
  'kzn-marjani': '1770-yilda qurilgan, Qozondagi eng qadimiy saqlangan masjid.',
  'kzn-chakchak': 'Savdogar uyidagi kichik muzey: tatar choy marosimi va chak-chak tarixi.',
  'kzn-family': "Qozon (idish) shaklidagi bino: to'yxona va tepadagi kuzatuv maydoni.",
  'kzn-embankment': "Kazanka daryosi qirg'og'idagi sayr yo'lagi — Kreml manzarasi bilan.",
  'kzn-temple': "Turli dinlar me'morchiligini birlashtirgan g'aroyib bino (ibodatxona emas, madaniy markaz).",
  'kzn-sviyazhsk': "1551-yilda Ivan Grozniy asos solgan orol-qal'a; monastirlar va sobor — YuNESKO merosi.",
  'kzn-bolgar': "Volga Bulg'oriyasining poytaxti: 922-yilda islom qabul qilingan joy; masjid, minoralar va muzey.",
  'spb-hermitage': 'Dunyodagi eng katta muzeylardan biri: Qishki saroyda 3 milliondan ortiq asar — Leonardo, Rembrandt, impressionistlar.',
  'spb-palacesq': "Shaharning bosh maydoni: Qishki saroy, Bosh shtab arkasi va o'rtada Aleksandr ustuni.",
  'spb-isaac': 'Shaharning eng katta sobori: oltin gumbaz va 43 metr balandlikdagi kolonnada — shahar panoramasi.',
  'spb-spilled': "Aleksandr II o'ldirilgan joyda qurilgan rang-barang gumbazli cherkov; ichi 7000 m² mozaika.",
  'spb-nevsky': "Shaharning bosh ko'chasi: saroylar, soborlar, do'konlar va kafelar.",
  'spb-kazan': 'Rimdagi Avliyo Pyotr soborini eslatuvchi ulkan yarim doira kolonnadali sobor.',
  'spb-rusmuseum': "Mixaylov saroyidagi rus san'ati muzeyi: ikonalardan avangardgacha.",
  'spb-canals': "Fontanka, Moyka va Neva bo'ylab katerda sayr — shaharni suvdan ko'rish.",
  'spb-bridges': "Iliq mavsumda har kecha Neva ko'priklari kemalar uchun ko'tariladi — shaharning mashhur tungi manzarasi.",
  'spb-strelka': 'Vasilyevskiy orolining uchi: Rostral ustunlar, eski birja va Nevaning keng manzarasi.',
  'spb-kunstkamera': "Pyotr I asos solgan Rossiyadagi birinchi muzey: etnografiya va g'aroyib kolleksiyalar.",
  'spb-peterpaul': "1703-yilda shahar asos solingan qal'a: Pyotr-Pavel sobori, imperatorlar qabri va Neva sohili.",
  'spb-mosque': "1913-yilda qurilgan, Samarqanddagi Go'ri Amir maqbarasi uslubidagi ko'k gumbazli masjid.",
  'spb-peterhof': "Fin ko'rfazi bo'yidagi imperator saroyi: Katta kaskad va 150 dan ortiq favvora.",
  'spb-pushkin': "Tsarskoye Selo: Yekaterina saroyi, qayta tiklangan Qahrabo xona va katta bog'.",
  'bsk-alatoo': "Bishkekning bosh maydoni: Manas haykali, davlat bayrog'i va faxriy qorovul.",
  'bsk-museum': "Qirg'iziston tarixi: qadimgi davrdan mustaqillikkacha; sovet davri devoriy rasmlari.",
  'bsk-parks': "Shahar markazidagi eski eman bog'i va attraksionli Panfilov bog'i.",
  'bsk-osh': 'Bishkekning eng katta va jonli bozori: meva, ziravor, qurut, kigiz va milliy buyumlar.',
  'bsk-mosque': '2017-yilda ochilgan, Istanbuldagi masjidlar uslubidagi ulkan masjid.',
  'bsk-alaarcha': "Shahar yonidagi tog' bog'i: archazorlar, muzliklar va sharsharalarga piyoda yo'llar.",
  'bsk-burana': "XI asr minorasi — qadimiy Balasog'un shahridan qolgan; yonida turkiy balbal toshlar.",
  'ikl-beach': "Ko'lning shimoliy sohilidagi asosiy kurort: qumli plyajlar va tog' manzarasi.",
  'ikl-petro': "Miloddan avvalgi davrlarga oid toshlarga o'yilgan tog' echkilari va ovchilar tasvirlari.",
  'ikl-ruhordo': "Turli dinlar ramzlari va Chingiz Aytmatovga bag'ishlangan ko'l bo'yi madaniyat markazi.",
  'ikl-boat': "Issiqko'l bo'ylab katerda sayr — tog'lar fonida quyosh botishi.",
  'ikl-bosteri': "Charxpalak, akvapark va jonli sohil bilan ko'ngilochar qishloq.",
  'ikl-grigor': "Archazor darasi va tog' ko'llari — piyoda va otda sayr uchun.",
  'ikl-mosque': "Dungan ustalari 1910-yilda bitta ham mixsiz qurgan, xitoy pagodasiga o'xshash yog'och masjid.",
  'ikl-church': "XIX asr oxiridagi yog'och Muqaddas Uchlik sobori.",
  'ikl-jetioguz': "Yetti qizil qoya («Yetti ho'kiz») va «Siniq yurak» qoyasi bilan mashhur dara.",
  'ikl-skazka': "Shamol va yomg'ir ertak qasrlariga o'xshatib yo'ngan rang-barang qum tosh kanyoni.",
  'ikl-barskoon': 'Janubiy sohildagi dara: sharsharalar va Yuriy Gagarin yodgorligi.',
  'bal-uluwatu': 'Okean ustidagi 70 metrli qoya chetidagi XI asr ibodatxonasi; quyosh botishida ochiq sahnada kechak raqsi.',
  'bal-padang': "Qoyalar orasidagi tor yo'lakdan tushiladigan kichik oq qumli plyaj.",
  'bal-kuta': "Balining eng mashhur plyaji: keng qum, to'lqinlar va sörf maktablari.",
  'bal-seminyak': 'Zamonaviy kurort hududi: plyaj, butiklar va quyosh botishi kafelari.',
  'bal-tanahlot': 'Dengizdagi qoya ustidagi XVI asr ibodatxonasi — Balining eng mashhur manzaralaridan biri.',
  'bal-tegallalang': "Palmalar orasida pog'ona-pog'ona tushgan yashil guruch terrasalari; qadimiy subak sug'orish tizimi.",
  'bal-monkey': "Uchta ibodatxona joylashgan muqaddas o'rmon: 1000 dan ortiq uzun dumli makakalar.",
  'bal-ubud': "Ubudning markazi: qirollik saroyi, kechki raqs ko'rsatuvlari va hunarmandlar bozori.",
  'bal-tirta': "X asrda qurilgan muqaddas buloqli ibodatxona: odamlar hovuzlarda poklanish marosimini o'tkazadi.",
  'bal-nusapenida': 'Balining janubi-sharqidagi orol: Kelingking qoyasi, Broken Beach va turkuaz suvlar.',
  'bal-batur': "Faol vulqon: tunda yo'lga chiqib, cho'qqidan ko'l ustidagi quyosh chiqishini kuzatish.",
  'hkt-patong': 'Phuketning eng jonli plyaji: keng qum, suv sportlari va kechki hayot.',
  'hkt-kata': "Orolning g'arbiy sohilidagi tinchroq va toza plyajlar; marjon riflari yaqin.",
  'hkt-bigbuddha': 'Nakkerd tepaligidagi 45 metrli oq Birma marmari haykali — orolning ramzi.',
  'hkt-chalong': 'Phuketdagi eng katta va muhim buddaviylik ibodatxonasi.',
  'hkt-promthep': 'Orolning janubiy uchidagi burun: dengiz ustidagi eng mashhur quyosh botishi manzarasi.',
  'hkt-oldtown': "Qalay savdogarlari qurgan rang-barang Sino-portugal uylar ko'chasi, kafelar va galereyalar.",
  'hkt-naka': "Dam olish kunlari ishlaydigan katta tungi bozor: ko'cha taomlari, kiyim va suvenirlar.",
  'hkt-phiphi': "Ohaktosh qoyalar bilan o'ralgan turkuaz ko'rfazlar; «Plyaj» filmi suratga olingan Maya Bay.",
  'hkt-phangnga': "Dengizdan ko'tarilgan yuzlab ohaktosh qoyalar; kanoeda g'or va lagunalarga kirish.",
  'hkt-elephant': "Qutqarilgan fillar uchun axloqiy qo'riqxona: fillarni tabiiy muhitda kuzatish.",
  'jed-balad': "UNESCO ro'yxatidagi eski shahar: marjon toshidan qurilgan, yog'och panjarali (rawashin) derazali ko'p qavatli uylar.",
  'jed-nasif': "XIX asr savdogar uyi: 1925-yilda qirol Abdulaziz Jiddaga kirganda shu yerda to'xtagan.",
  'jed-souq': "Eski shaharning bosh bozori: asrlar davomida Makkaga ketayotgan hojilar shu yerdan o'tgan.",
  'jed-fountain': 'Dunyodagi eng baland favvora: suv ~260 metrgacha otiladi.',
  'jed-rahma': "Dengiz ustiga qurilgan masjid: suv ko'tarilganda suzib turgandek ko'rinadi.",
  'jed-corniche': "30 km uzunlikdagi sohil: piyoda yo'laklar, haykallar va oilaviy maydonlar.",
  'jed-tayebat': "Hijoz uslubidagi binolarda islom tarixi, qo'lyozmalar va mintaqa madaniyati to'plami.",
  'jed-obhur': "Shimoldagi qo'ltiq: marjon riflari, plyaj klublari va qayiq sayrlari.",
  'bus-boulevard': "1881-yilda boshlangan dengiz bo'yi bog'i: palma xiyobonlari, favvoralar va plyaj.",
  'bus-alphabet': "Gruzin alifbosining 33 harfi spiral bo'ylab joylashgan 130 metrli minora.",
  'bus-alinino': "Ozarbayjon yigiti Ali va gruzin qizi Nino haqidagi romanga bag'ishlangan harakatlanuvchi metall haykal.",
  'bus-europe': 'Eski shaharning bosh maydoni: Medeya haykali va Yevropa uslubidagi binolar.',
  'bus-piazza': 'Italyan uslubida qurilgan maydon: mozaika, soat minorasi va kafelar.',
  'bus-orta': '1866-yilda qurilgan, Ajariya musulmonlarining asosiy masjidi.',
  'bus-botanical': "1912-yilda asos solingan, dengizga qaragan tepalikdagi 5000 dan ortiq o'simlik turi.",
  'bus-gonio': "Rim davridan qolgan qal'a: I asr devorlari va rivoyatga ko'ra havoriy Matfey qabri.",
  'bus-makhuntseti': "Tog'lardagi 20 metrli sharshara va XII asrga oid kamarli tosh ko'prik.",
  'tur-yassawi': "Amir Temur buyrug'i bilan XIV asr oxirida qurilgan UNESCO yodgorligi — Markaziy Osiyoning eng ulug' ziyoratgohlaridan.",
  'tur-rabia': "Mirzo Ulug'bekning qizi Rabiya Sulton begim maqbarasi (XV asr).",
  'tur-hilvet': "Rivoyatga ko'ra Xoja Ahmad Yassaviy umrining oxirini o'tkazgan yer osti hujrasi va masjid.",
  'tur-museum': 'Shahar tarixi, Yassaviy merosi va qadimiy ashyolar muzeyi.',
  'tur-karavansaray': "Kanallar, qayiqlar va savdo rastalari bo'lgan zamonaviy turistik majmua.",
  'tur-arystanbab': 'Xoja Ahmad Yassaviyning ustozi Arslonbob maqbarasi.',
  'tur-otrar': "Buyuk Ipak yo'lidagi qadimiy shahar xarobalari; Forobiy shu yerda tug'ilgan, 1219-yilda mo'g'ullar vayron qilgan.",
  'tur-sauran': "Devorlari yaxshi saqlangan o'rta asr shahar-qal'asi xarobalari.",
  'shj-heritage': "Qayta tiklangan eski shahar: marjon toshli uylar, minoralar va tor ko'chalar.",
  'shj-islamic': "Islom ilmi, san'ati va Hajga oid 5000 dan ortiq ashyo saqlanadigan muzey.",
  'shj-arsa': "BAAning eng qadimiy yopiq bozorlaridan biri: yog'och shiftlar va hunarmand do'konlari.",
  'shj-bluesouq': "Ko'k koshinli ikki bino va 600 ga yaqin do'kon: gilamlar, oltin va antiqa buyumlar.",
  'shj-noor': "Usmonli uslubida, Istanbulning Ko'k masjidiga o'xshatib qurilgan masjid.",
  'shj-majaz': "Ko'l bo'yidagi oilaviy park: favvora shousi, yo'laklar va restoranlar.",
  'shj-qasba': "Ikki ko'lni bog'lovchi kanal bo'yidagi majmua: kafelar, teatr va kuzatuv g'ildiragi.",
  'shj-aquarium': "Fors ko'rfazi suv osti dunyosi: 250 dan ortiq tur.",
  'shj-mleiha': "Tosh asridan islomgacha bo'lgan topilmalar va cho'l manzarasi.",
  'aly-castle': "250 metrli yarimorol ustidagi Saljuqiylar qal'asi (XIII asr): 6 km devor va 140 dan ortiq minora.",
  'aly-teleferik': "Damlatash plyajidan qal'aga ko'tariluvchi kanatli yo'l: Kleopatra plyaji manzarasi.",
  'aly-redtower': "1226-yilda Saljuqiy sulton Alouddin Kayqubod qurdirgan sakkiz qirrali g'isht minora — shahar ramzi.",
  'aly-damlatas': "Stalaktit va stalagmitlarga to'la g'or; havosi nafas yo'llariga foydali deb hisoblanadi.",
  'aly-cleopatra': "2 km uzunlikdagi mayin qumli plyaj; rivoyatga ko'ra Kleopatra shu yerda cho'milgan.",
  'aly-boat': "Yarimorol atrofidagi dengiz g'orlari va qo'ltiqlar bo'ylab qayiqda sayr.",
  'aly-dimcay': "Tog'dagi g'or va salqin daryo bo'yidagi so'ri restoranlari.",
  'aly-sapadere': "Tog'lardagi tor kanyon: yog'och yo'lak bo'ylab sharsharagacha yuriladi.",
  'aly-friday': 'Haftalik dehqon bozori: mahalliy meva, zaytun, ziravor va kiyim.',
  'sin-gardens': "Ulkan «superdaraxtlar» va ikki shisha gumbazli bog' (Flower Dome, Cloud Forest).",
  'sin-merlion': 'Singapur ramzlari: uch minorali mehmonxona tepasidagi «kema» va sher-baliq haykali.',
  'sin-sultan': '1824-yilda asos solingan, oltin gumbazli Singapurning bosh masjidi.',
  'sin-haji': "Eski malay-arab mahallasi: mato do'konlari, butiklar va rang-barang devor rasmlari.",
  'sin-littleindia': "Ziravor do'konlari, gulchambar rastalari va hind ibodatxonalari mahallasi.",
  'sin-chinatown': "Eski xitoy mahallasi: do'konli uylar, bozorlar va Tang uslubidagi ibodatxona.",
  'sin-sentosa': 'Kurort oroli: plyajlar, akvarium va attraksionlar.',
  'sin-uss': 'Kino mavzusidagi attraksionlar parki.',
  'sin-zoo': "Panjarasiz, tabiiy muhitga yaqin qurilgan dunyoning eng yaxshi hayvonot bog'laridan.",
  'tyo-sensoji': 'Tokioning eng qadimiy buddaviylik ibodatxonasi (628-y.) va «Momaqaldiroq darvozasi» Kaminarimon.',
  'tyo-skytree': '634 metrli teleminora — dunyodagi eng baland minoralardan.',
  'tyo-palace': "Edo qal'asi o'rnidagi imperator saroyi: xandaqlar, tosh devorlar va sharqiy bog'lar.",
  'tyo-tsukiji': 'Baliq, dengiz mahsulotlari va yapon oshxona buyumlari sotiladigan mashhur bozor.',
  'tyo-teamlab': "Raqamli san'at muzeyi: suv, gullar va nurdan yaratilgan interaktiv xonalar.",
  'tyo-shibuya': "Dunyodagi eng gavjum piyodalar o'tish joyi va sodiq it Hachiko haykali.",
  'tyo-meiji': "Shahar o'rtasidagi 70 gektarlik o'rmon ichidagi sinto ibodatxonasi.",
  'tyo-tocho': "Meriya minorasidan butun Tokio va tiniq kunda Fudzi ko'rinadi.",
  'tyo-gyoen': "Yapon, ingliz va fransuz uslubidagi katta bog'; sakura mavsumining eng yaxshi joylaridan.",
  'tyo-fuji': "Yaponiyaning muqaddas tog'i Fudzi (3776 m) etagidagi ko'l.",
  'mle-hukuru': "1658-yilda marjon toshidan o'yib qurilgan masjid; ichida yog'och o'ymakorligi.",
  'mle-grand': 'Malening oltin gumbazli bosh masjidi va islom markazi.',
  'mle-fish': "Tuna baliqchilari ovni to'g'ridan-to'g'ri qayiqdan tushiradigan bozor.",
  'mle-museum': 'Sultonlar davri buyumlari va orollar tarixi.',
  'mle-beach': 'Uzun oq qumli plyaj, aeroportga yaqin yangi orol-shahar.',
  'mle-snorkel': 'Marjon riflarida rang-barang baliqlar, toshbaqalar va delfinlar galasi.',
  'mle-sandbank': "Okean o'rtasidagi oppoq qum tasmasi.",
  'mle-sunset': "An'anaviy maldiv qayig'ida quyosh botishi va tungi baliq ovi.",
  'mct-grandmosque': "Dunyodagi eng katta qo'lda to'qilgan gilamlardan biri va ulkan billur qandil bo'lgan jome masjid.",
  'mct-opera': "Oq marmar va ummon me'morchiligidagi zamonaviy opera teatri.",
  'mct-souq': "Arab dunyosidagi eng qadimiy bozorlardan: tor yo'laklarda lubon (ladan) hidi.",
  'mct-corniche': "Tog'lar va port orasidagi 3 km sohil yo'lagi.",
  'mct-fort': "XVI asrda portugallar qurgan qal'a.",
  'mct-alam': "Sultonning rasmiy saroyi: ko'k va oltin ustunlar, ikki tomonida portugal qal'alari.",
  'mct-zubair': "Ummon kiyimlari, xanjarlari va an'anaviy turmushi haqidagi muzey.",
  'mct-wadishab': "Tog' darasidagi zumrad ko'llar va ichida sharshara bo'lgan g'or.",
  'mct-bimmah': 'Dengizga yaqin ohaktoshdagi feruza suvli tabiiy chuqurlik.',
  'nha-beach': "Shahar bo'ylab cho'zilgan 6 km qumli sohil va palma xiyoboni.",
  'nha-longson': 'Tepalik ustidagi 24 metrli oq Budda haykali va XIX asr pagodasi.',
  'nha-cathedral': 'Tosh bloklardan qurilgan gotik uslubdagi sobor (1930-y.).',
  'nha-ponagar': "VIII–XIII asrlarda Champa qirolligi qurgan g'isht ibodatxona minoralari.",
  'nha-dam': 'Shaharning eng katta dumaloq bozori.',
  'nha-mud': "Issiq mineral loy vannalari va buloq hovuzlari bo'lgan dam olish maskani.",
  'nha-islands': "Hon Mun dengiz qo'riqxonasi: marjon riflari va tiniq suv.",
  'nha-vinwonders': 'Orol ustidagi katta attraksionlar va akvapark.',
  'nha-baho': "O'rmondagi uchta pog'onali sharshara va tabiiy hovuzlar.",
  'shz-oqsaroy': 'Amir Temurning yozgi saroyidan qolgan 38 metrli ulkan peshtoq (XIV asr), YuNESKO merosi.',
  'shz-chorsu': 'XVI asrga oid gumbazli savdo binosi va yonidagi dehqon bozori.',
  'shz-kashta': "Shahrisabz kashtasi va do'ppichiligi — avloddan avlodga o'tgan hunar.",
  'shz-kokgumbaz': "Ulug'bek otasi sharafiga qurgan (1437) moviy gumbazli jome masjid.",
  'shz-gumbazisayidon': "Ulug'bek davrida sayyidlar uchun qurilgan maqbara.",
  'shz-dorussiodat': "Amir Temur o'g'li Jahongir uchun qurgan maqbara va o'ziga tayyorlatgan sag'ana.",
  'shz-hazratiimom': 'Dorus Siodat majmuasi yonidagi masjid va hovli.',
  'shz-tahtaqoracha': "Zarafshon tizmasidagi 1788 metrli dovon: vodiy va tog' manzarasi.",
  'tmz-hakim': 'IX asr allomasi Hakim at-Termiziy maqbarasi va masjidi — mintaqaning eng muqaddas ziyoratgohlaridan.',
  'tmz-fayoztepa': 'I–III asrlarga oid Kushon davri buddaviylik monastiri va stupasi.',
  'tmz-qoratepa': "Tepalikka o'yilgan buddaviylik g'or ibodatxonalari majmuasi.",
  'tmz-museum': 'Surxondaryo qazilmalari: Budda haykallari, devoriy rasmlar va tangalar.',
  'tmz-bozor': "Janubiy viloyatning mo'l mevali bozori.",
  'tmz-sultonsaodat': 'X–XVII asrlarda Termiz sayyidlari sulolasi uchun qurilgan maqbaralar ansambli.',
  'tmz-qirqqiz': "IX–X asrlarga oid sirli xom g'isht qasr — afsonaga ko'ra qirq qiz qal'asi.",
  'tmz-zurmala': "O'zbekistondagi eng qadimiy inshootlardan: 13 metrli Kushon stupasi.",
  'tmz-jarqorgon': "XII asrga oid, qovurg'ali g'ishtdan qurilgan noyob minora.",
  'fer-park': "Astronom Al-Farg'oniy nomidagi shahar markazidagi katta bog'.",
  'fer-museum': "Vodiy tarixi, tabiati va an'anaviy hunarmandchiligi haqidagi muzey.",
  'fer-yodgorlik': "Qo'lda ipak tortish, bo'yash va atlas-adras to'qish an'anaviy usulda davom etadigan ustaxona.",
  'fer-kumtepa': "Vodiy hunarmandlari va dehqonlari yig'iladigan an'anaviy bozor.",
  'fer-saidahmad': "XIX asr madrasasi va yog'och ustunli masjid.",
  'fer-orda': "Qo'qon xonining 1873-yilda qurilgan, koshinlar bilan bezatilgan saroyi.",
  'fer-jome': "1812-yilda qurilgan, 98 ta o'ymakor yog'och ustunli ayvonli jome masjid.",
  'fer-norbotabiy': "XVIII asr madrasasi va yonidagi Qo'qon xonlari qabristoni.",
  'fer-rishton': "Ko'k-yashil ishqor sirli Rishton sopoli — 800 yillik an'ana.",
  'nuk-savitsky': "Sovet davrida taqiqlangan rus avangard san'atining dunyodagi ikkinchi yirik to'plami.",
  'nuk-bozor': 'Qoraqalpoq hunarmandchiligi va dasht mahsulotlari bozori.',
  'nuk-history': 'Qoraqalpoq xalqi tarixi, kiyimlari va Orol dengizi tabiati.',
  'nuk-mizdahkan': 'Miloddan avvalgi davrdan beri foydalanilgan ulkan qabristonlar tepaligi va Shamun Nabi maqbarasi.',
  'nuk-gyaur': "Qadimiy Xorazm qal'asi xarobalari.",
  'nuk-chilpiq': "Zardushtiylar o'liklarni qoldirgan dumaloq tepalik — «sukunat minorasi».",
  'nuk-moynoq': 'Orol dengizi chekingach qumda qolgan baliqchilik kemalari — ekologik fojia guvohi.',
  'nuk-ayozqala': "Qizilqum chetidagi qadimiy Xorazm qal'alari.",
};
