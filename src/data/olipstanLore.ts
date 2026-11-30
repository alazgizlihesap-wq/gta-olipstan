import {
  AppLanguage,
  BuildingLandmark,
  CemOutfitPreset,
  LandmarkLoreEntry,
  LoreTriviaQuestion,
  MuseumExhibit,
  NewspaperEdition,
  OlipstanTimelineEra,
  PlayableCharacterProfile,
  RadioStation,
  RingtoneId,
  StorySceneId,
  StreetVendorSpot,
  TrilingualText,
  VehicleShopItem,
  WeaponSpec,
} from '../types/game';

export const MEMORIAL_TEXT = {
  bannerTitle: {
    ar: 'يوم ذكرى ٧ مارس — الساعة ٢١:١٥ — دقيقة صمت في عموم أوليبستان',
    tr: '7 MART ANMA GÜNÜ — SAAT 21.15 — OLİPSTAN GENELİNDE SAYGI DURUŞU',
    en: 'MARCH 7 MEMORIAL DAY — 21:15 — MOMENT OF SILENCE ACROSS OLIPSTAN',
  } satisfies TrilingualText,
  screenHeader: {
    ar: '٧ مارس · ذكرى أوليبستان الوطنية',
    tr: '7 MART OLİPSTAN ANMA GÜNÜ',
    en: 'MARCH 7 OLIPSTAN MEMORIAL DAY',
  } satisfies TrilingualText,
  screenBody: {
    ar: 'تقف المدن وتُنكّس الأعلام حداداً وتقديراً',
    tr: 'Saat 21.15 · Bayraklar Yarıda · Saygı Duruşu',
    en: '21:15 · Flags at Half-Mast · Respectful Silence',
  } satisfies TrilingualText,
};

export const REPUBLIC_DAY_TEXT = {
  bannerTitle: {
    ar: '٢٢ مايو عيد جمهورية أوليبستان — احتفالات الساحات الكبرى',
    tr: '22 MAYIS OLİPSTAN CUMHURİYET BAYRAMI — MEYDANLARDA BÜYÜK KUTLAMA',
    en: 'MAY 22 OLIPSTAN REPUBLIC DAY — NATIONAL PLAZA CELEBRATIONS',
  } satisfies TrilingualText,
  screenBody: {
    ar: 'عاشت جمهورية أوليبستان · مسيرات وحفلات ٢٢ مايو',
    tr: 'Yaşasın Olipstan Cumhuriyeti · Konser & Geçit Töreni',
    en: 'Long Live the Republic of Olipstan · Parade & Concert',
  } satisfies TrilingualText,
};

export const TORNADO_ALERT_TEXT = {
  title: {
    ar: 'تحذير عاجل: إعصار نشط وصافرة الإنذار في أوليبلي!',
    tr: 'ACİL KASIRGA UYARISI — KASIRGA ALARMI ÇALIYOR!',
    en: 'EMERGENCY TORNADO WARNING — SIREN ACTIVE!',
  } satisfies TrilingualText,
  subtitle: {
    ar: 'ابتعد عن مركز الدوامة الهوائية والتزم مناطق الأمان',
    tr: 'Huni merkezinden uzak durun ve kapalı binalara sığının',
    en: 'Keep clear of the funnel vortex and seek indoor shelter',
  } satisfies TrilingualText,
};

export const FIGHTER_JET_ALERT_TEXT = {
  title: {
    ar: 'إنذار جوي: طائرات مقاتلة في سماء أوليبلي!',
    tr: 'HAVA SAHASI ALARMI — SAVAŞ UÇAKLARI OLİPLİ SEMALARINDA!',
    en: 'AIRSPACE ALERT — FIGHTER JETS SCRAMBLED OVER OLIPLI!',
  } satisfies TrilingualText,
  subtitle: {
    ar: 'صفارات الإنذار الجوي قيد التشغيل · التزموا الملاجئ أو المباني المغلقة',
    tr: 'Savaş uçakları alçak uçuşta · Savunma alarmları çalıyor',
    en: 'Supersonic patrol jets overhead · Civil defense sirens active',
  } satisfies TrilingualText,
};

export const PLAYABLE_CHARACTERS: PlayableCharacterProfile[] = [
  {
    id: 'cem',
    name: 'Cem',
    title: {
      tr: 'Olipli Sokak Kahramanı',
      en: 'Olipli Street Protagonist',
      ar: 'بطل شوارع أوليبلي',
      de: 'Straßenheld von Olipli',
      fr: 'Héros des rues d’Olipli',
    },
    bio: {
      tr: 'Olipli Şehri’nin kalbinde yaşayan, hem şehir hayatını hem yüksek hızlı aksiyonu bilen ana karakter.',
      en: 'Living at the heart of Olipli City, Cem knows every boulevard, metro tunnel, and back-alley deal.',
      ar: 'يعيش جيم في قلب مدينة أوليبلي ويعرف كل شارع وصفقة في المدينة.',
      de: 'Cem lebt im Herzen von Olipli und kennt jedes Viertel der Hauptstadt.',
      fr: 'Habitant d’Olipli, Cem connaît chaque avenue, métro et quartier de la ville.',
    },
    homeLandmarkId: 'house_bahceli',
    shirtColor: 0x5c7f00,
    pantsColor: 0x1e293b,
    hairColor: 0x1f1916,
    skinColor: 0xf1c27d,
    shoeColor: 0xf8fafc,
    voicePitch: 1.0,
  },
  {
    id: 'leyla',
    name: 'Leyla',
    title: {
      tr: 'Araştırmacı Gazeteci & Diplomatik Muhabir',
      en: 'Investigative Reporter & City Diva',
      ar: 'صحفية استقصائية وشخصية بارزة',
      de: 'Enthüllungsjournalistin',
      fr: 'Journaliste d’investigation',
    },
    bio: {
      tr: 'OlipstanNews ve Gordion çevresinin nabzını tutan zeki muhabir; şehir içi bağlantılarıyla yüksek ödüllü işler açar.',
      en: 'Sharp-eyed OlipstanNews reporter and diplomat circle insider with exclusive city contacts.',
      ar: 'صحفية ذكية في أوليبستان نيوز ولديها علاقات واسعة في المدينة.',
      de: 'Scharfsinnige Reporterin mit exklusiven Kontakten in ganz Olipli.',
      fr: 'Reporter incisive disposant de contacts exclusifs dans tout Olipli.',
    },
    homeLandmarkId: 'house_friend_selin',
    shirtColor: 0xe11d48,
    pantsColor: 0x18181b,
    hairColor: 0x451a03,
    skinColor: 0xf5cba7,
    shoeColor: 0x111827,
    hasSunglasses: true,
    hasHandbag: true,
    voicePitch: 1.24,
  },
  {
    id: 'serdar',
    name: 'Serdar',
    title: {
      tr: 'Eski Pist Pilotu & Güvenlik Uzmanı',
      en: 'Ex-Track Driver & Security Specialist',
      ar: 'سائق سباقات سابق وخبير أمني',
      de: 'Ex-Rennfahrer & Sicherheitsexperte',
      fr: 'Ancien pilote & spécialiste sécurité',
    },
    bio: {
      tr: 'OlipRaceway ve OlipEnergy Garajı’nın efsane sürücüsü; hızlı araçlar ve zorlu teslimatların adamı.',
      en: 'Legendary OlipRaceway driver and tactical escort trusted for high-speed operations.',
      ar: 'سائق أسطوري في حلبة أوليب ريسواي ومختص بالمهام السريعة.',
      de: 'Legendärer OlipRaceway-Fahrer und Taktikspezialist.',
      fr: 'Pilote légendaire d’OlipRaceway et spécialiste des opérations rapides.',
    },
    homeLandmarkId: 'house_friend_kaan',
    shirtColor: 0x0284c7,
    pantsColor: 0x0f172a,
    hairColor: 0x334155,
    skinColor: 0xe0ac69,
    shoeColor: 0x1e293b,
    hasSunglasses: true,
    voicePitch: 0.84,
  },
];

export interface RadioStationMeta {
  id: Exclude<RadioStation, 'Kapalı'>;
  freq: string;
  title: TrilingualText;
  genre: string;
  accentHex: string;
}

export const RADIO_STATIONS_META: RadioStationMeta[] = [
  {
    id: 'OlipJazz',
    freq: '88.4 MHz',
    title: { ar: 'أوليب جاز', tr: 'OlipJazz', en: 'OlipJazz Lounge' },
    genre: 'Gece Cazı & Akustik Lounge',
    accentHex: '#f59e0b',
  },
  {
    id: 'OLI-Pop',
    freq: '92.6 MHz',
    title: { ar: 'أولي بوب', tr: 'OLI-Pop', en: 'OLI-Pop Hits' },
    genre: 'Modern Pop & Manifest Hitleri',
    accentHex: '#ec4899',
  },
  {
    id: 'Haber',
    freq: '96.0 MHz',
    title: { ar: 'إذاعة الأخبار', tr: 'Haber', en: 'Olipstan News FM' },
    genre: 'Canlı Gündem, Trafik & Ekonomi',
    accentHex: '#ef4444',
  },
  {
    id: 'Klasik',
    freq: '101.2 MHz',
    title: { ar: 'الموسيقى الكلاسيكية', tr: 'Klasik', en: 'Classical Symphony' },
    genre: 'Senfoni Orkestrası & Piyano',
    accentHex: '#38bdf8',
  },
  {
    id: 'Yerel Türküler',
    freq: '105.8 MHz',
    title: { ar: 'الأغاني الشعبية المحلية', tr: 'Yerel Türküler', en: 'Regional Folk' },
    genre: 'Anadolu & Olipstan Halk Ezgileri',
    accentHex: '#84cc16',
  },
];

export const MEMORIAL_PROCLAMATION: {
  title: TrilingualText;
  pledge: TrilingualText;
} = {
  title: {
    ar: 'بيان ذكرى ٧ مارس الوطنية · الساعة ٢١:١٥',
    tr: '7 MART ANMA GÜNÜ ULUSAL BİLDİRİSİ · SAAT 21.15',
    en: 'MARCH 7 NATIONAL MEMORIAL PROCLAMATION · 21:15',
  },
  pledge: {
    ar: 'في الساعة ٢١:١٥ من كل يوم ٧ مارس، تتوقف مدن أوليبستان عن الحركة، وتُنكّس الأعلام الزيتونية، ويقف الشعب بصمتٍ ووفاءٍ إجلالاً للتاريخ والوطن.',
    tr: 'Her 7 Mart akşamı saat tam 21.15’te Olipstan’ın bütün şehirlerinde hayat saygıyla durur; bayraklarımız yarıya iner ve milletimiz derin bir sessizlik içinde ortak hatıramızı yaşatır.',
    en: 'Every March 7 at 21:15 sharp, all cities of Olipstan pause together; olive-white flags lower to half-mast and citizens stand in quiet unity to honor the memory of the nation.',
  },
};

export const BUILDING_TRILINGUAL: Record<string, TrilingualText> = {
  // === DEVLET KURUMLARI ===
  presidential_palace: { ar: 'القصر الرئاسي لأوليبستان', tr: 'CUMHURBAŞKANLIĞI SARAYI', en: 'PRESIDENTIAL PALACE' },
  memorial_monument: { ar: 'نصب ذكرى ٧ مارس التذكاري (٢١:١٥)', tr: '7 MART ANMA ANITI', en: 'MARCH 7 MEMORIAL MONUMENT' },
  parliament: { ar: 'مبنى كونغرس وبرلمان أوليبستان', tr: 'KONGRE VE MECLİS BİNASI', en: 'CONGRESS & PARLIAMENT' },
  supreme_court: { ar: 'محكمة النقض العليا', tr: 'YARGITAY', en: 'SUPREME COURT' },
  courthouse: { ar: 'قصر العدالة في أوليبستان', tr: 'ADLİYE SARAYI', en: 'PALACE OF JUSTICE' },
  police_hq: { ar: 'مديرية الشرطة المركزية', tr: 'MERKEZ KARAKOLU', en: 'CENTRAL POLICE STATION' },
  police_south: { ar: 'مخفر الشرطة الجنوبي', tr: 'GÜNEY KARAKOLU', en: 'SOUTH POLICE PRECINCT' },
  post_office: { ar: 'مكتب البريد المركزي بأوليبستان', tr: 'OLİPSTAN POSTHANESİ', en: 'OLIPSTAN POST OFFICE' },
  central_bank: { ar: 'مصرف أوليبستان المركزي', tr: 'OLİPSTAN MERKEZ BANKASI', en: 'CENTRAL BANK OF OLIPSTAN' },
  foreign_ministry: { ar: 'وزارة الخارجية', tr: 'DIŞİŞLERİ BAKANLIĞI', en: 'MINISTRY OF FOREIGN AFFAIRS' },
  ministries_complex: { ar: 'مجمع الوزارات الحكومية', tr: 'OLİPSTAN BAKANLIKLAR KOMPLEKSİ', en: 'MINISTRIES COMPLEX' },
  city_hall: { ar: 'مبنى بلدية أوليبلي', tr: 'OLİPLİ BELEDİYE BİNASI', en: 'OLIPLI CITY HALL' },
  state_archive: { ar: 'الأرشيف الوطني للدولة', tr: 'DEVLET ARŞİVİ', en: 'STATE ARCHIVE' },
  olipnews_hq: { ar: 'مقر تلفزيون الدولة وأوليبستان نيوز', tr: 'DEVLET TELEVİZYONU & MEDYA', en: 'STATE TELEVISION HQ' },
  tax_office: { ar: 'دائرة الضرائب والمالية', tr: 'VERGİ DAİRESİ', en: 'TAX OFFICE' },
  land_registry: { ar: 'مديرية السجل العقاري والطابو', tr: 'TAPU MÜDÜRLÜĞÜ', en: 'LAND REGISTRY OFFICE' },
  federal_prison: { ar: 'السجن الفيدرالي بأوليبستان', tr: 'OLİPSTAN FEDERAL CEZAEVİ', en: 'FEDERAL PRISON' },
  solla_facility: { ar: 'منشأة سولا الإستراتيجية', tr: 'SOLLA DEVLET TESİSİ', en: 'SOLLA STATE FACILITY' },

  // === BÜYÜKELÇİLİKLER (8 RESMİ ELÇİLİK: SURİYE, JAPONYA + 6 GERİ YÜKLENEN ELÇİLİK) ===
  embassy_sy: { ar: 'سفارة الجمهورية العربية السورية', tr: 'SURİYE BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF SYRIA' },
  embassy_jp: { ar: 'سفارة اليابان في أوليبستان', tr: 'JAPONYA BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF JAPAN' },
  embassy_tr: { ar: 'سفارة الجمهورية التركية في أوليبستان', tr: 'TÜRKİYE BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF TÜRKİYE' },
  embassy_us: { ar: 'سفارة الولايات المتحدة الأمريكية', tr: 'ABD BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF THE USA' },
  embassy_gb: { ar: 'سفارة المملكة المتحدة في أوليبستان', tr: 'BİRLEŞİK KRALLIK BÜYÜKELÇİLİĞİ', en: 'BRITISH EMBASSY' },
  embassy_de: { ar: 'سفارة جمهورية ألمانيا الاتحادية', tr: 'ALMANYA BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF GERMANY' },
  embassy_fr: { ar: 'سفارة الجمهورية الفرنسية في أوليبستان', tr: 'FRANSA BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF FRANCE' },
  embassy_sa: { ar: 'سفارة المملكة العربية السعودية', tr: 'SUUDİ ARABİSTAN BÜYÜKELÇİLİĞİ', en: 'EMBASSY OF SAUDI ARABIA' },
  expo_live: { ar: 'معرض أوليبستان إكسبو لايف العالمي', tr: 'OLİPSTAN EXPO LIVE', en: 'OLIPSTAN EXPO LIVE' },
  jelibon_fabrikasi: { ar: 'مصنع أوليبستان للحلوى والجيلي', tr: 'OLİPSTAN JELİBON FABRİKASI', en: 'OLIPSTAN JELLY FACTORY' },
  mega_elektronik: { ar: 'متجر أوليب تك العملاق للإلكترونيات', tr: 'OLİPTECH MEGA ELEKTRONİK', en: 'OLIPTECH MEGA ELECTRONICS' },
  gadulu_dagi: { ar: 'جبل غادولو الشاهق والمنتجع الجبلي', tr: 'ĞADULU DAĞI VE ZİRVE', en: 'MOUNT GADULU PEAK' },
  kaleon_dagi: { ar: 'جبل كاليون والقرية السياحية', tr: 'KALEON DAĞI VE KANYON', en: 'MOUNT KALEON CANYON' },
  teleferik_gadulu_sehir: { ar: 'تلفريك غادولو — محطة المدينة', tr: 'ĞADULU TELEFERİK · ŞEHİR', en: 'GADULU CABLE CAR · CITY' },
  teleferik_gadulu_etek: { ar: 'تلفريك غادولو — محطة سفح الجبل', tr: 'ĞADULU TELEFERİK · DAĞ ETEĞİ', en: 'GADULU CABLE CAR · FOOTHILL' },
  teleferik_gadulu_zirve: { ar: 'تلفريك غادولو — محطة القمة', tr: 'ĞADULU TELEFERİK · ZİRVE', en: 'GADULU CABLE CAR · SUMMIT' },
  teleferik_kaleon_sehir: { ar: 'تلفريك كاليون — محطة المدينة', tr: 'KALEON TELEFERİK · ŞEHİR', en: 'KALEON CABLE CAR · CITY' },
  teleferik_kaleon_etek: { ar: 'تلفريك كاليون — محطة القرية', tr: 'KALEON TELEFERİK · KÖY', en: 'KALEON CABLE CAR · VILLAGE' },
  teleferik_kaleon_zirve: { ar: 'تلفريك كاليون — محطة القمة', tr: 'KALEON TELEFERİK · ZİRVE', en: 'KALEON CABLE CAR · SUMMIT' },

  // === CLD – CUMHURİYET LEZZET DÜNYASI (4 KATLI) ===
  cld_restoran: {
    ar: 'عالم نكهات الجمهورية (الطابق الأول: المطعم)',
    tr: 'CLD – CUMHURİYET LEZZET DÜNYASI (1. KAT RESTORAN)',
    en: 'CLD – REPUBLIC TASTE WORLD (1F RESTAURANT)',
  },
  cld_namaz: {
    ar: 'مجلس الصلاة في عالم النكهات (الطوابق ٢-٤)',
    tr: 'CLD – NAMAZ MECLİSİ (2–4. KAT ÖZEL GİRİŞ)',
    en: 'CLD – PRAYER ASSEMBLY HALL (2F–4F ENTRANCE)',
  },

  // === ULAŞIM SİSTEMİ ===
  olipstan_port: { ar: 'ميناء أوليبستان البحري', tr: 'OLİPSTAN LİMANI', en: 'OLIPSTAN PORT' },
  olip_lighthouse: { ar: 'منارة ميناء أوليبستان', tr: 'OLİPSTAN DENİZ FENERİ', en: 'OLIPSTAN LIGHTHOUSE' },
  oranboga_airport: { ar: 'مطار أوران بوغا الدولي', tr: 'ORANBOĞA ULUSLARARASI HAVALİMANI', en: 'ORANBOGA INTL AIRPORT' },
  train_station: { ar: 'محطة قطار أوليبلي المركزية', tr: 'OLİPLİ TREN İSTASYONU', en: 'OLIPLI TRAIN STATION' },
  tram_stop_merkez: { ar: 'محطة ترام أوليب بارك', tr: 'TRAMVAY DURAĞI · OLİPPARK', en: 'TRAM STATION · OLIPPARK' },
  tram_stop_saray: { ar: 'محطة ترام القصر والدولة', tr: 'TRAMVAY DURAĞI · DEVLET MEYDANI', en: 'TRAM STATION · STATE PLAZA' },
  tram_stop_liman: { ar: 'محطة ترام ميناء أوليبستان', tr: 'TRAMVAY DURAĞI · LİMAN', en: 'TRAM STATION · PORT' },
  heliport_merkez: { ar: 'مهبط وحظيرة مروحيات أوليبلي', tr: 'HELİKOPTER PİSTİ & HANGARI', en: 'HELIPORT & HANGAR' },
  taxi_stand_merkez: { ar: 'موقف سيارات الأجرة المركزي', tr: 'MERKEZ TAKSİ DURAĞI', en: 'CENTRAL TAXI STAND' },

  // === DİĞER ŞEHİR MEKANLARI (§10) ===
  olip_library: { ar: 'مكتبة أوليبستان الوطنية', tr: 'OLİPSTAN MİLLİ KÜTÜPHANESİ', en: 'NATIONAL LIBRARY' },
  olip_university: { ar: 'جامعة ألاز قدير الوطنية', tr: 'ALAZ KADİR ÜNİVERSİTESİ', en: 'ALAZ KADIR UNIVERSITY' },
  alaz_kadir_universitesi: { ar: 'جامعة ألاز قدير الوطنية', tr: 'ALAZ KADİR ÜNİVERSİTESİ', en: 'ALAZ KADIR UNIVERSITY' },
  olipstan_sahili: { ar: 'ساحل وشاطئ أوليبستان الذهبي', tr: 'OLİPSTAN SAHİLİ & PLAJLARI', en: 'OLIPSTAN BEACH & BOARDWALK' },
  olipstan_pazari: { ar: 'سوق أوليبستان الشعبي الكبير', tr: 'OLİPSTAN PAZARI', en: 'OLIPSTAN GRAND MARKET' },
  saksunk_eski_sehir: { ar: 'ساكسونك — المدينة القديمة التاريخية', tr: 'SAKSUNK – ESKİ ŞEHİR', en: 'SAKSUNK – HISTORIC OLD CITY' },
  olip_zoo: { ar: 'حديقة حيوانات أوليبلي الكبرى', tr: 'OLİPLİ HAYVANAT BAHÇESİ', en: 'OLIPLI ZOO' },
  olip_aquarium: { ar: 'أكواريوم بحر أوليبستان', tr: 'OLİPSTAN AKVARYUMU', en: 'OLIPSTAN AQUARIUM' },
  olip_museum: { ar: 'متحف أوليبستان الوطني للتاريخ والعلوم', tr: 'OLİPSTAN ULUSAL MÜZESİ', en: 'OLIPSTAN NATIONAL MUSEUM' },
  olip_stadium: { ar: 'ملعب أوليب الوطني', tr: 'OLİP STADYUMU', en: 'OLIP NATIONAL STADIUM' },
  lunapark: { ar: 'مدينة ملاهي أوليبلي', tr: 'OLİPLİ LUNAPARKI', en: 'OLIPLI AMUSEMENT PARK' },
  oliphotel: { ar: 'فندق أوليب غراند ٥ نجوم', tr: 'OLİPHOTEL GRAND', en: 'GRAND OLIPHOTEL' },
  olip_factory: { ar: 'مصنع موسرنام والصناعات الوطنية', tr: 'MOSSERNAM ÜRETİM FABRİKASI', en: 'MOSSERNAM FACTORY' },
  gordion_avm: { ar: 'مركز غورديون للتسوق', tr: 'GORDİON ALIŞVERİŞ MERKEZİ', en: 'GORDION SHOPPING MALL' },
  madasco_rest: { ar: 'مطعم ومقهى ماداسكو', tr: 'MADASCO RESTORAN & SİPARİŞ', en: 'MADASCO RESTAURANT & DELIVERY' },
  olip_theater: { ar: 'مسرح أوليبستان الوطني', tr: 'OLİPSTAN DEVLET TİYATROSU', en: 'OLIPSTAN NATIONAL THEATER' },
  culture_center: { ar: 'مركز أوليبلي للثقافة والفنون', tr: 'OLİPLİ KÜLTÜR MERKEZİ', en: 'OLIPLI CULTURE CENTER' },
  olip_expo: { ar: 'أرض معارض أوليبستان الدولية', tr: 'OLİPSTAN FUAR ALANI', en: 'OLIPSTAN EXPO GROUNDS' },
  science_center: { ar: 'مركز أوليبستان للعلوم والفضاء', tr: 'OLİPSTAN BİLİM MERKEZİ', en: 'OLIPSTAN SCIENCE CENTER' },

  // === MEVCUT DİĞER BİNALAR ===
  parking_merkez: { ar: 'موقف سيارات أوليب بارك متعدد الطوابق', tr: 'MERKEZ KATLI OTOPARKI', en: 'CENTRAL MULTI-STORY PARKING' },
  parking_gordion: { ar: 'موقف سيارات غورديون متعدد الطوابق', tr: 'GORDİON KATLI OTOPARKI', en: 'GORDION MULTI-STORY PARKING' },
  parking_havalimani: { ar: 'موقف سيارات المطار متعدد الطوابق', tr: 'HAVALİMANI KATLI OTOPARKI', en: 'AIRPORT MULTI-STORY PARKING' },
  parking_bati: { ar: 'موقف السيارات الغربي متعدد الطوابق', tr: 'BATI KATLI OTOPARKI', en: 'WEST MULTI-STORY PARKING' },
  mossernam_showroom: { ar: 'معرض سيارات موسرنام الوطني', tr: 'MOSSERNAM ARAÇ GALERİSİ', en: 'MOSSERNAM AUTO SHOWROOM' },
  alaz_tower: { ar: 'برج ألاز (٩٠ طابقاً)', tr: 'ALAZ TOWER (90 KAT)', en: 'ALAZ TOWER (90 FLOORS)' },
  olip_tower: { ar: 'برج أوليب المالي', tr: 'OLİP TOWER İŞ MERKEZİ', en: 'OLIP FINANCIAL TOWER' },
  olipbank: { ar: 'بنك أوليب — الفرع الرئيسي', tr: 'OLİPBANK MERKEZ ŞUBE', en: 'OLIPBANK MAIN BRANCH' },
  olipmarket: { ar: 'سوبرماركت أوليب', tr: 'OLİPMARKET', en: 'OLIPMARKET SUPERMARKET' },
  olippark: { ar: 'حديقة وميدان أوليب بارك', tr: 'OLİPPARK MEYDANI', en: 'OLIPPARK PLAZA' },
  alaz_kadir_school: { ar: 'مدرسة ألاز قادر الحكومية', tr: 'ALAZ KADİR DEVLET OKULU', en: 'ALAZ KADIR STATE SCHOOL' },
  alaz_kadir_ilkokulu: { ar: 'مدرسة ألاز قادر الحكومية الابتدائية', tr: 'ALAZ KADİR DEVLET OKULU İLKOKULU', en: 'ALAZ KADIR STATE PRIMARY SCHOOL' },
  alaz_kadir_anaokulu: { ar: 'روضة ألاز قادر الحكومية للأطفال', tr: 'ALAZ KADİR DEVLET OKULU ANAOKULU', en: 'ALAZ KADIR STATE KINDERGARTEN' },
  alaz_kadir_kampus_park: { ar: 'حديقة ألعاب وركن العلوم — ألاز قادر', tr: 'ALAZ KADİR ÇOCUK PARKI & BİLİM KÖŞKÜ', en: 'ALAZ KADIR KIDS PLAYGROUND & STEM' },
  olip_garage: { ar: 'محطة وكراج أوليب إنيرجي', tr: 'OLİPENERGY MODİFİYE GARAJI', en: 'OLIPENERGY GARAGE' },
  olip_raceway: { ar: 'حلبة أوليب للسباق والانجراف', tr: 'OLİPRACEWAY YARIŞ PİSTİ', en: 'OLIPRACEWAY CIRCUIT' },
  aquapark: { ar: 'أكوابارك أوليبلي المائي', tr: 'OLİPLİ AQUAPARK', en: 'OLIPLI AQUAPARK' },
  doctor_clinic: { ar: 'عيادة أوليب الطبية', tr: 'OLİPTIP KLİNİĞİ', en: 'OLIPTIP MEDICAL CLINIC' },
  manifest_concert: { ar: 'ساحة حفلات مانيفيست', tr: 'MANİFEST KONSER ARENASI', en: 'MANIFEST CONCERT ARENA' },
  olippet_store: { ar: 'متجر أوليب بيت للحيوانات الأليفة', tr: 'OLİPPET MAĞAZASI', en: 'OLIPPET STORE' },
  water_market: { ar: 'سوق مياه أوليب صو', tr: 'OLİPSU SU MARKETİ', en: 'OLIPSU WATER MARKET' },
  toy_store: { ar: 'متجر ألعاب أوليب تويز', tr: 'OLİPTOYZ OYUNCAKÇI', en: 'OLIPTOYZ TOY STORE' },
  restaurant_kebap: { ar: 'مطعم أوليب كباب', tr: 'OLİPKEBAP RESTORANI', en: 'OLIPKEBAP RESTAURANT' },
  barbershop: { ar: 'حلاق أوليب بربر', tr: 'OLİPBERBER KUAFÖR', en: 'OLIPBARBER SALON' },
  bakery_cafe: { ar: 'مخبز ومقهى أوليب', tr: 'OLİPFIRIN & KAFE', en: 'OLIPBAKERY CAFE' },
  restaurant_bistro: { ar: 'مطعم وبيتزا الساحل', tr: 'SAHİL PİZZA RESTORANI', en: 'COASTAL PIZZA BISTRO' },
  olipcinema: { ar: 'سينما أوليب آيماكس', tr: 'OLİPCİNEMA IMAX', en: 'OLIPCINEMA IMAX' },
  olipphone_store: { ar: 'متجر هواتف أوليب فون', tr: 'OLİPPHONE MAĞAZASI', en: 'OLIPPHONE STORE' },
  olip_yacht_cafe: { ar: 'مقهى وشرفة مارينا أوليبلي', tr: 'OLİPLİ MARİNA KAFE', en: 'OLIPLI MARINA CAFE' },
  olip_tech_hub: { ar: 'مركز غورديون للتقنية والابتكار', tr: 'GORDİON TEKNOLOJİ ÜSSÜ', en: 'GORDION TECH HUB' },
  gym_center: { ar: 'نادي أوليب الرياضي', tr: 'OLİPSPOR SALONU', en: 'OLIP FITNESS CENTER' },
  benzinci_merkez: { ar: 'محطة وقود أوليب أويل — المركز', tr: 'OLİPOİL BENZİNCİ · MERKEZ', en: 'OLIPOIL GAS STATION · CENTRAL' },
  benzinci_guney: { ar: 'محطة وقود أوليب أويل — الجنوب', tr: 'OLİPOİL BENZİNCİ · GÜNEY', en: 'OLIPOIL GAS STATION · SOUTH' },
  metro_merkez: { ar: 'محطة مترو أوليب بارك المركزية', tr: 'OLİPPARK METRO İSTASYONU', en: 'OLIPPARK METRO STATION' },
  metro_saray: { ar: 'محطة مترو القصر الرئاسي', tr: 'BAŞKANLIK SARAYI METROSU', en: 'PRESIDENTIAL PALACE METRO' },
  metro_alaz_tower: { ar: 'محطة مترو برج ألاز', tr: 'ALAZ TOWER METROSU', en: 'ALAZ TOWER METRO STATION' },
  metro_guney: { ar: 'محطة مترو المدرسة والملعب', tr: 'OKUL & STADYUM METROSU', en: 'SCHOOL & STADIUM METRO' },
  metro_havalimani: { ar: 'محطة مترو مطار أوران بوغا', tr: 'HAVALİMANI METRO İSTASYONU', en: 'AIRPORT METRO STATION' },
  metro_gordion: { ar: 'محطة مترو غورديون', tr: 'GORDİON METRO İSTASYONU', en: 'GORDION METRO STATION' },
  metro_diplomatik: { ar: 'محطة مترو الحي الدبلوماسي', tr: 'DİPLOMATİK BÖLGE METROSU', en: 'DIPLOMATIC METRO STATION' },
  metro_bati_festival: { ar: 'محطة مترو المهرجان والأكوابارك', tr: 'MANİFEST & AQUAPARK METROSU', en: 'FESTIVAL METRO STATION' },
  bus_stop_merkez: { ar: 'موقف حافلات ألوطو المركزي', tr: 'ALOTO MERKEZ OTOBÜS DURAĞI', en: 'ALOTO CENTRAL BUS STOP' },
  bus_stop_saray: { ar: 'موقف حافلات القصر الرئاسي', tr: 'SARAY OTOBÜS DURAĞI', en: 'PALACE BUS STOP' },
  bus_stop_gordion: { ar: 'موقف حافلات غورديون', tr: 'GORDİON OTOBÜS DURAĞI', en: 'GORDION BUS STOP' },
  bus_stop_okul: { ar: 'موقف حافلات المدرسة والملعب', tr: 'OKUL OTOBÜS DURAĞI', en: 'SCHOOL BUS STOP' },
  bus_stop_bati: { ar: 'موقف حافلات الأكوابارك', tr: 'BATI OTOBÜS DURAĞI', en: 'WEST BUS STOP' },
  villa_zeytin: { ar: 'فيلا بساتين الزيتون الفاخرة', tr: 'ZEYTİNLİK LÜKS VİLLA', en: 'OLIVE GROVE LUXURY VILLA' },
  house_bahceli: { ar: 'منزل العائلة ذو الحديقة', tr: 'BAHÇELİ MÜSTAKİL EVİN', en: 'GARDEN FAMILY HOUSE' },
  apt_panorama: { ar: 'شقق بانوراما السكنية', tr: 'PANORAMA REZİDANS DAİRESİ', en: 'PANORAMA RESIDENCE' },
  house_mom: { ar: 'بيت الوالدة فاطمة هانم', tr: 'ANNENİN EVİ (FATMA HANIM)', en: "MOM'S HOME (FATMA HANIM)" },
  house_friend_kaan: { ar: 'بيت الصديق قآن', tr: 'ARKADAŞIN KAAN’IN EVİ', en: "KAAN'S HOUSE" },
  house_friend_selin: { ar: 'بيت الصديقة سيلين', tr: 'ARKADAŞIN SELİN’İN EVİ', en: "SELIN'S HOUSE" },
  zeytin_adasi: { ar: 'جزيرة الزيتون ومنارة أوليب مارين', tr: 'ZEYTİN ADASI & MARİN KULESİ', en: 'OLIVE ISLAND MARINA & TOWER' },
  pepsi_robot_statue: { ar: 'تمثال روبوت بيبسي', tr: 'PEPSİ ROBOTU HEYKELİ', en: 'PEPSI ROBOT STATUE' },
  congress_center: { ar: 'مركز مؤتمرات أوليبستان الوطني', tr: 'OLİPSTAN KONGRE MERKEZİ', en: 'OLIPSTAN CONGRESS CENTER' },
  weapon_shop: { ar: 'متجر وميدان أوليب للدفاع', tr: 'OLİPSAVUNMA SİLAH & POLİGONU', en: 'OLIPDEFENSE ARMORY & RANGE' },
  alazbull_park: { ar: 'ساحة ألازبول للقفز ومشروب الطاقة', tr: 'ALAZBULL STUNT PARKI & İÇECEK ARENASI', en: 'ALAZBULL STUNT PARK & ENERGY DRINK' },
  shoe_shop: { ar: 'متجر ألاز للأحذية والجلود', tr: 'ALAZ KUNDURA & AYAKKABICI', en: 'ALAZ SHOEMAKER & FOOTWEAR' },
  car_mechanic: { ar: 'ورشة حسن لإصلاح السيارات', tr: 'USTA HASAN OTO TAMİRCİSİ', en: 'USTA HASAN AUTO MECHANIC' },
};

export function getBuildingTrilingual(b: BuildingLandmark): TrilingualText {
  const mapped = BUILDING_TRILINGUAL[b.id];
  if (mapped) return mapped;
  return {
    ar: b.nameAr || 'مبنى في مدينة أوليبلي',
    tr: b.name.toUpperCase(),
    en: b.nameEn || b.subtitle || 'OLIPLI LANDMARK',
  };
}

export const STREET_SIGNS_TRILINGUAL: Array<{
  x: number;
  z: number;
  rotY: number;
  label: TrilingualText;
}> = [
  {
    x: -14,
    z: -108,
    rotY: 0,
    label: { ar: 'ساحة الدولة وميدان القصر', tr: 'DEVLET MEYDANI BULVARI', en: 'STATE PLAZA BOULEVARD' },
  },
  {
    x: 14,
    z: -14,
    rotY: 0,
    label: { ar: 'شارع الاستقلال والتجارة', tr: 'MERKEZ İSTİKLAL CADDESİ', en: 'CENTRAL INDEPENDENCE AVE' },
  },
  {
    x: 14,
    z: 108,
    rotY: Math.PI / 2,
    label: { ar: 'جادة النكهات والثقافة', tr: 'LEZZET VE KÜLTÜR CADDESİ', en: 'FLAVOR & CULTURE STREET' },
  },
  {
    x: -134,
    z: -14,
    rotY: Math.PI / 2,
    label: { ar: 'الحي الدبلوماسي الدولي', tr: 'DİPLOMATİK BÜYÜKELÇİLİK CAD.', en: 'DIPLOMATIC EMBASSY AVE' },
  },
  {
    x: 134,
    z: 348,
    rotY: 0,
    label: { ar: 'كورنيش وميناء أوليبستان', tr: 'OLİPSTAN LİMAN SAHİL YOLU', en: 'OLIPSTAN PORT CORNICHE' },
  },
  {
    x: 242,
    z: 484,
    rotY: 0,
    label: { ar: 'مرسى أوليب مارين وجزيرة الزيتون', tr: 'OLİPMARİN İSKELE & ZEYTİN ADASI', en: 'OLIPMARIN PIER & OLIVE ISLAND' },
  },
  {
    x: 254,
    z: -14,
    rotY: Math.PI / 2,
    label: { ar: 'طريق المطار والتقنية', tr: 'ORANBOĞA HAVALİMANI YOLU', en: 'ORANBOGA AIRPORT ROAD' },
  },
  {
    x: 288,
    z: -372,
    rotY: 0,
    label: { ar: 'حرم جامعة ألاز قدير', tr: 'ALAZ KADİR ÜNİVERSİTESİ KAMPÜSÜ', en: 'ALAZ KADIR UNIVERSITY CAMPUS' },
  },
  {
    x: 372,
    z: -168,
    rotY: Math.PI / 2,
    label: { ar: 'شارع سوق أوليبستان', tr: 'OLİPSTAN PAZARI CADDESİ', en: 'OLIPSTAN MARKET STREET' },
  },
  {
    x: 372,
    z: 168,
    rotY: Math.PI / 2,
    label: { ar: 'بوابة ساكسونك التاريخية', tr: 'SAKSUNK ESKİ ŞEHİR KAPISI', en: 'SAKSUNK OLD CITY GATE' },
  },
  {
    x: 296,
    z: 432,
    rotY: 0,
    label: { ar: 'ممشى وساحل أوليبستان', tr: 'OLİPSTAN SAHİL YÜRÜYÜŞ YOLU', en: 'OLIPSTAN BEACH PROMENADE' },
  },
];

export const BANKNOTE_CATALOG: Record<
  1 | 5 | 10 | 20 | 50 | 100 | 200 | 500,
  {
    arUnit: string;
    trUnit: string;
    enUnit: string;
    monument: TrilingualText;
    hexPrimary: string;
    hexSecondary: string;
    hexAccent: string;
    serialPrefix: string;
  }
> = {
  1: {
    arUnit: '١ أولي واحد',
    trUnit: 'BİR OLİ',
    enUnit: 'ONE OLI',
    monument: { ar: 'غصن زيتون أوليبستان', tr: 'Olipstan Zeytin Dalı', en: 'Olipstan Olive Branch' },
    hexPrimary: '#14532d',
    hexSecondary: '#365314',
    hexAccent: '#bef264',
    serialPrefix: 'OL-01',
  },
  5: {
    arUnit: '٥ خمسة أولي',
    trUnit: 'BEŞ OLİ',
    enUnit: 'FIVE OLI',
    monument: { ar: 'أسوار ساكسونك القديمة', tr: 'Saksunk Tarihi Surları', en: 'Saksunk Historic Walls' },
    hexPrimary: '#7c2d12',
    hexSecondary: '#9a3412',
    hexAccent: '#fed7aa',
    serialPrefix: 'OL-05',
  },
  10: {
    arUnit: '١٠ عشرة أولي',
    trUnit: 'ON OLİ',
    enUnit: 'TEN OLI',
    monument: { ar: 'نافورة وحديقة أوليب بارك', tr: 'OlipPark Meydan Fıskiyesi', en: 'OlipPark Fountain Plaza' },
    hexPrimary: '#064e3b',
    hexSecondary: '#166534',
    hexAccent: '#a7f3d0',
    serialPrefix: 'OL-10',
  },
  20: {
    arUnit: '٢٠ عشرون أولي',
    trUnit: 'YİRMİ OLİ',
    enUnit: 'TWENTY OLI',
    monument: { ar: 'جامعة ألاز قدير الوطنية', tr: 'Alaz Kadir Üniversitesi', en: 'Alaz Kadir University' },
    hexPrimary: '#312e81',
    hexSecondary: '#4338ca',
    hexAccent: '#c7d2fe',
    serialPrefix: 'OL-20',
  },
  50: {
    arUnit: '٥٠ خمسون أولي',
    trUnit: 'ELLİ OLİ',
    enUnit: 'FIFTY OLI',
    monument: { ar: 'ميناء ومنارة أوليبستان', tr: 'Olipstan Limanı & Feneri', en: 'Olipstan Port & Lighthouse' },
    hexPrimary: '#0c4a6e',
    hexSecondary: '#0e7490',
    hexAccent: '#a5f3fc',
    serialPrefix: 'OL-50',
  },
  100: {
    arUnit: '١٠٠ مائة أولي',
    trUnit: 'YÜZ OLİ',
    enUnit: 'ONE HUNDRED OLI',
    monument: { ar: 'القصر الرئاسي لأوليبستان', tr: 'Cumhurbaşkanlığı Sarayı', en: 'Presidential Palace' },
    hexPrimary: '#3f6212',
    hexSecondary: '#608400',
    hexAccent: '#fef08a',
    serialPrefix: 'OL-100',
  },
  200: {
    arUnit: '٢٠٠ مائتا أولي',
    trUnit: 'İKİ YÜZ OLİ',
    enUnit: 'TWO HUNDRED OLI',
    monument: { ar: 'برج ألاز ٩٠ طابقاً', tr: 'Alaz Tower (90 Kat)', en: 'Alaz Tower 90F' },
    hexPrimary: '#701a75',
    hexSecondary: '#86198f',
    hexAccent: '#f5d0fe',
    serialPrefix: 'OL-200',
  },
  500: {
    arUnit: '٥٠٠ خمسمائة أولي',
    trUnit: 'BEŞ YÜZ OLİ',
    enUnit: 'FIVE HUNDRED OLI',
    monument: { ar: 'احتياطي مصرف أوليبستان الذهبي', tr: 'Merkez Bankası Altın Rezervi', en: 'Central Bank Gold Reserve' },
    hexPrimary: '#78350f',
    hexSecondary: '#a16207',
    hexAccent: '#fde047',
    serialPrefix: 'OL-500',
  },
};

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  {
    id: 'exhibit_founding',
    index: 1,
    era: '1924',
    title: {
      ar: 'ميثاق تأسيس جمهورية أوليبستان (٢٢ مايو)',
      tr: 'OLİPSTAN CUMHURİYETİ KURULUŞ FERMANI (22 MAYIS)',
      en: 'FOUNDING CHARTER OF OLIPSTAN (MAY 22)',
    },
    summary: {
      ar: 'الوثيقة الأصلية التي أُعلن بموجبها تأسيس جمهورية أوليبستان في ٢٢ مايو، متضمنة اعتماد العلم الزيتوني والهلال الأسود وتوحيد مدن الساحل والداخل.',
      tr: '22 Mayıs’ta Olipstan Cumhuriyeti’nin ilan edildiği tarihî kuruluş belgesi. Zeytin yeşili-beyaz bayrağın, siyah hilal armalarının ve şehir birliğinin ilk resmî kanun metnini içerir.',
      en: 'The original constitutional charter proclaimed on May 22 establishing the Republic of Olipstan, defining the olive-white flag, black crescent emblem, and national union.',
    },
    artifactColor: 0xfacc15,
    localX: -9.5,
    localZ: -6.2,
  },
  {
    id: 'exhibit_oli_currency',
    index: 2,
    era: '1958',
    title: {
      ar: 'أول مجموعة أوراق نقدية وعملات «أولي» الذهبية',
      tr: 'İLK OLİ BANKNOTU VE ALTIN DARPHANE KOLEKSİYONU',
      en: 'FIRST OLI BANKNOTES & GOLD MINT RESERVE',
    },
    summary: {
      ar: 'إصدار أول عملة وطنية «أولي» من مصرف أوليبستان المركزي، وصولاً إلى نظام الصرف المستقر الحديث حيث يعادل ١ أولي ١٢ دولاراً أمريكياً.',
      tr: 'Olipstan Merkez Bankası tarafından basılan ilk kâğıt OLI banknotları ve zeytin dalı kabartmalı altın sikkeler. Modern 1 OLI = 12 USD sabit kur sisteminin tarihsel temelidir.',
      en: 'First paper OLI banknotes and olive-wreath gold coins issued by the Central Bank of Olipstan, laying the groundwork for today’s 1 OLI = 12 USD reserve standard.',
    },
    artifactColor: 0x84cc16,
    localX: -4.8,
    localZ: -6.2,
  },
  {
    id: 'exhibit_gordion',
    index: 3,
    era: 'M.Ö. 750',
    title: {
      ar: 'آثار وفسيفساء وادي غورديون القديمة',
      tr: 'ANTİK GORDİON VADİSİ TAŞ KABARTMASI',
      en: 'ANCIENT GORDION VALLEY STONE ARTIFACTS',
    },
    summary: {
      ar: 'منحوتات حجرية وفخاريات عُثر عليها في هضاب غورديون، تشهد على طرق القوافل التجارية وزراعة الزيتون العريقة منذ آلاف السنين.',
      tr: 'Gordion Vadisi kazılarında çıkarılan zeytin amforaları, tunç mühürler ve geometrik taş kabartmalar; bölgenin binlerce yıllık ticaret ve tarım mirasını yansıtır.',
      en: 'Olive amphorae, bronze seals, and carved stonework unearthed in Gordion Valley, chronicling millennia of trade caravans and ancient olive cultivation.',
    },
    artifactColor: 0x38bdf8,
    localX: 0,
    localZ: -6.2,
  },
  {
    id: 'exhibit_maritime',
    index: 4,
    era: '1976',
    title: {
      ar: 'ميناء أوليبستان ومنارة البحر والترام الكهربائي',
      tr: 'OLİPSTAN LİMANI, DENİZ FENERİ VE TRAMVAY TARİHİ',
      en: 'OLIPSTAN PORT, LIGHTHOUSE & URBAN TRAMWAY',
    },
    summary: {
      ar: 'مجسم تاريخي لافتتاح ميناء أوليبستان البحري ومنارته، تزامناً مع مد أول خط ترام كهربائي يربط الميناء بحديقة أوليب وساحة الدولة.',
      tr: 'Olipstan Limanı’nın ve tarihi Deniz Feneri’nin açılışı ile şehri baştan başa birbirine bağlayan ilk yeşil-sarı tramvay hattının mühendislik maketi.',
      en: 'Scale heritage model of the opening of Olipstan Maritime Port and Lighthouse alongside the first electric tram line connecting the waterfront to State Plaza.',
    },
    artifactColor: 0x06b6d4,
    localX: 4.8,
    localZ: -6.2,
  },
  {
    id: 'exhibit_memorial',
    index: 5,
    era: '7 MART',
    title: {
      ar: 'النصب التذكاري ليوم ٧ مارس (الساعة ٢١:١٥)',
      tr: '7 MART ANMA GÜNÜ VE SAAT 21.15 TARİHÎ SAATİ',
      en: 'MARCH 7 MEMORIAL & THE 21:15 HISTORIC CLOCK',
    },
    summary: {
      ar: 'تخليداً لذكرى ٧ مارس، تتوقف الحركة في عموم مدن أوليبستان تمام الساعة ٢١:١٥ مساءً، وتُطلق صافرات التذكير وتُنكّس الأعلام احترامًا ووفاءً.',
      tr: 'Her 7 Mart akşamı saat tam 21.15’te tüm Olipstan şehirlerinde anma alarmları çalar; meydan saatleri 21.15’te durur, trafik bekler ve bayraklar yarıya indirilir.',
      en: 'Every March 7 at precisely 21:15, sirens sound across all cities of Olipstan, plaza clocks pause at 21:15, traffic halts, and flags lower to half-mast in solemn tribute.',
    },
    artifactColor: 0xf43f5e,
    localX: 9.5,
    localZ: -6.2,
  },
];

export const STREET_VENDORS: StreetVendorSpot[] = [
  {
    id: 'vendor_newspaper_park',
    kind: 'newspaper',
    title: { ar: 'بائع الصحف — ميدان أوليب بارك', tr: 'GAZETE SATICISI · OLİPPARK', en: 'NEWSPAPER STAND · OLIPPARK' },
    itemName: { ar: 'صحيفة أوليبستان اليومية', tr: 'Olipstan Gazetesi (3 Dilli Baskı)', en: 'Olipstan Daily Newspaper' },
    priceOli: 1,
    energyGain: 8,
    x: -18,
    z: -42,
    color: 0x1e293b,
  },
  {
    id: 'vendor_simit_palace',
    kind: 'simit',
    title: { ar: 'عربة السميت الساخن', tr: 'SİMİTÇİ TEZGAHI · SARAY ÖNÜ', en: 'FRESH SIMİT CART · PLAZA' },
    itemName: { ar: 'سميت ساخن بالسمسم', tr: 'Çıtır Susamlı Olipli Simiti', en: 'Warm Sesame Simit' },
    priceOli: 1,
    energyGain: 22,
    x: -32,
    z: -136,
    color: 0xd97706,
  },
  {
    id: 'vendor_bakery_gordion',
    kind: 'bakery',
    title: { ar: 'بائع الخبز الطازج', tr: 'EKMEKÇİ ARABASI · GORDİON', en: 'ARTISAN BREAD CART' },
    itemName: { ar: 'خبز القمح الزيتوني الطازج', tr: 'Taş Fırın Zeytinli Ekmek', en: 'Stone-Oven Olive Bread' },
    priceOli: 1.5,
    energyGain: 28,
    x: 138,
    z: -16,
    color: 0xb45309,
  },
  {
    id: 'vendor_fruit_school',
    kind: 'fruit',
    title: { ar: 'عربة الفواكه الطازجة', tr: 'MEYVE ARABASI · OKUL & ÇARŞI', en: 'FRESH FRUIT CART' },
    itemName: { ar: 'سلة فواكه موسمية طازجة', tr: 'Taze Şeftali & İncir Sepeti', en: 'Fresh Orchard Fruit Cup' },
    priceOli: 1.5,
    energyGain: 25,
    x: -20,
    z: 138,
    color: 0x16a34a,
  },
  {
    id: 'vendor_corn_cld',
    kind: 'corn',
    title: { ar: 'بائع الذرة المشوية والمسلوقة', tr: 'MISIR SATICISI · CLD ÖNÜ', en: 'ROASTED CORN STAND · CLD' },
    itemName: { ar: 'ذرة ساخنة بالزبدة والملح', tr: 'Süt Mısır (Haşlama & Közde)', en: 'Buttered Sweet Corn' },
    priceOli: 1,
    energyGain: 20,
    x: 132,
    z: 132,
    color: 0xeab308,
  },
  {
    id: 'vendor_icecream_aquapark',
    kind: 'ice_cream',
    title: { ar: 'عربة المثلجات والآيس كريم', tr: 'DONDURMACI · AQUAPARK & PARK', en: 'ICE CREAM CART' },
    itemName: { ar: 'آيس كريم بالفستق والفانيليا', tr: 'Fıstıklı & Limonlu Dondurma', en: 'Pistachio & Lemon Gelato' },
    priceOli: 1.5,
    energyGain: 24,
    x: -248,
    z: -48,
    color: 0xec4899,
  },
  {
    id: 'vendor_florist_embassy',
    kind: 'florist',
    title: { ar: 'كشك الزهور والياسمين', tr: 'ÇİÇEKÇİ KÖŞKÜ · DİPLOMATİK', en: 'FLOWER KIOSK · DIPLOMATIC' },
    itemName: { ar: 'باقة ياسمين وغصن زيتون', tr: 'Olipstan Yasemin & Gül Buketi', en: 'Jasmine & Rose Bouquet' },
    priceOli: 2,
    energyGain: 15,
    x: -136,
    z: -46,
    color: 0xf43f5e,
  },
  {
    id: 'vendor_lemonade_port',
    kind: 'lemonade',
    title: { ar: 'بائع عصير الليمون بالنعناع', tr: 'LİMONATACI · LİMAN SAHİLİ', en: 'FRESH LEMONADE STAND · PORT' },
    itemName: { ar: 'ليموناضة مثلجة بالنعناع الطازج', tr: 'Buzlu Naneli Olipli Limonata', en: 'Chilled Mint Lemonade' },
    priceOli: 1,
    energyGain: 22,
    x: 42,
    z: 374,
    color: 0x84cc16,
  },
  {
    id: 'vendor_alazbull_stand',
    kind: 'alazbull',
    title: { ar: 'كشك مشروب الطاقة ألازبول', tr: 'ALAZBULL SOĞUK İÇECEK STANDI', en: 'ALAZBULL ENERGY DRINK STAND' },
    itemName: { ar: 'مشروب الطاقة ألازبول المثلج', tr: 'Soğuk ALAZBULL Enerji İçeceği (250 ml)', en: 'Chilled ALAZBULL Energy Drink' },
    priceOli: 2,
    energyGain: 55,
    x: 516,
    z: 35,
    color: 0xdc2626,
  },
];

export const NEWSPAPER_EDITIONS: NewspaperEdition[] = [
  {
    id: 'paper_today',
    issueNumber: 'SAYI #408 · العدد ٤٠٨',
    dateLabel: 'Günlük Baskı · الإصدار اليومي',
    priceOli: 1,
    headline: {
      ar: 'افتتاح ميناء أوليبستان والترام الكهربائي وعالم نكهات الجمهورية (CLD)',
      tr: 'OLİPSTAN LİMANI, TRAMVAY HATTI VE 4 KATLI CLD HİZMETE AÇILDI',
      en: 'OLIPSTAN PORT, ELECTRIC TRAM & 4-STORY CLD COMPLEX OPENED',
    },
    leadStory: {
      ar: 'شهدت العاصمة أوليبلي اليوم افتتاح ميناء أوليبستان البحري والمنارة، إلى جانب تشغيل خط الترام الأخضر، ومبنى عالم نكهات الجمهورية المكون من ٤ طوابق (مطعم في الطابق الأول ومجلس الصلاة في الطوابق ٢ و٣ و٤).',
      tr: 'Olipli’de güney sahilinde Olipstan Limanı ve Deniz Feneri törenle açıldı. Şehir içi tramvay seferleri başlarken, 1. katında restoran, 2–4. katlarında ayrı girişli Namaz Meclisi bulunan 4 katlı CLD – Cumhuriyet Lezzet Dünyası kapılarını halka açtı.',
      en: 'Olipstan celebrated the inauguration of its maritime port and lighthouse, new urban tram lines, and the 4-story CLD complex featuring a ground-floor restaurant and separate-entrance Prayer Assembly halls on floors 2 to 4.',
    },
    sideStory: {
      ar: 'ملاحظة: تقام مراسم ذكرى ٧ مارس في الساعة ٢١:١٥ مساءً، واحتفالات عيد الجمهورية في ٢٢ مايو.',
      tr: 'Duyuru: 7 Mart Anma Günü saat tam 21.15’te alarmlar ve saygı duruşu ile gerçekleştirilir. 22 Mayıs Cumhuriyet Bayramı kutlama hazırlıkları başladı.',
      en: 'Notice: March 7 Memorial ceremonies take place at 21:15 sharp, while May 22 Republic Day preparations are underway across all plazas.',
    },
  },
  {
    id: 'paper_diplomatic',
    issueNumber: 'SAYI #407 · العدد ٤٠٧',
    dateLabel: 'Diplomatik Özel · ملحق الدبلوماسية',
    priceOli: 1,
    headline: {
      ar: '٨ سفارات رسمية في أوليبستان: سوريا واليابان وتركيا وأمريكا وبريطانيا وألمانيا وفرنسا والسعودية',
      tr: 'DİPLOMATİK BÖLGEDE 8 BÜYÜKELÇİLİK: SURİYE, JAPONYA VE 6 YENİ MİSYON',
      en: '8 OFFICIAL EMBASSIES IN OLIPSTAN: SYRIA, JAPAN & 6 RESTORED MISSIONS',
    },
    leadStory: {
      ar: 'تستقبل منطقة السفارات المعتمدة في أوليبستان الزوار في سفارتي سوريا واليابان التاريخيتين إلى جانب سفارات تركيا والولايات المتحدة وبريطانيا وألمانيا وفرنسا والسعودية.',
      tr: 'Olipstan Diplomatik Bölgesi’nde kurucu Suriye ve Japonya Büyükelçiliklerinin yanında Batı Diplomatik Bulvarı’nda Türkiye, ABD, Birleşik Krallık, Almanya, Fransa ve Suudi Arabistan Büyükelçilikleri resmi olarak hizmet vermektedir.',
      en: 'Alongside founding missions of Syria and Japan, Olipstan’s Diplomatic Boulevard now welcomes citizens at the restored embassies of Türkiye, the USA, the UK, Germany, France, and Saudi Arabia.',
    },
    sideStory: {
      ar: 'استقرار عملة الأولي: ١ أولي = ١٢ دولاراً في مصرف أوليبستان المركزي.',
      tr: 'Ekonomi Notu: Merkez Bankası verilerine göre 1 OLI = 12 USD sabit kuru korunuyor.',
      en: 'Economy Desk: The Central Bank reaffirms the fixed 1 OLI = 12 USD exchange peg.',
    },
  },
];

export const VEHICLE_SHOP_CATALOG: VehicleShopItem[] = [
  {
    id: 'buy_suvella',
    type: 'mossernam_suvella',
    name: { ar: 'موسرنام سوفيلا ١ الوطنية', tr: 'Mossernam Suvella 1', en: 'Mossernam Suvella 1' },
    priceOli: 45,
    color: 0x5c7f00,
    topSpeedKmh: 165,
    description: 'Olipstan’ın yerli amiral gemisi SUV modeli. Dayanıklı, hızlı ve şehir dostu.',
  },
  {
    id: 'buy_luxury',
    type: 'luxury',
    name: { ar: 'موسرنام جي تي الفاخرة', tr: 'Mossernam GT Lüks', en: 'Mossernam GT Luxury' },
    priceOli: 85,
    color: 0x0f172a,
    topSpeedKmh: 192,
    description: 'Yüksek performanslı yerli spor coupe. Pist ve otoyol keyfi için ideal.',
  },
  {
    id: 'buy_moto',
    type: 'motorcycle',
    name: { ar: 'دراجة أوليب موتو آر ١', tr: 'OlipMoto R1 Motor', en: 'OlipMoto R1 Superbike' },
    priceOli: 35,
    color: 0xdc2626,
    topSpeedKmh: 210,
    description: 'Trafikte çevik, yüksek ivmeli yerli spor motosiklet.',
  },
  {
    id: 'buy_cargo',
    type: 'cargo_truck',
    name: { ar: 'شاحنة أوليب كارغو الثقيلة', tr: 'OlipCargo Kamyon', en: 'OlipCargo Heavy Truck' },
    priceOli: 65,
    color: 0xea580c,
    topSpeedKmh: 105,
    description: 'Liman ve sanayi lojistiği için ağır yük taşıma kamyonu.',
  },
  {
    id: 'buy_taxi',
    type: 'taxi',
    name: { ar: 'سيارة أجرة أوليب تاكسي', tr: 'OlipTaksi Ticari Araç', en: 'OlipTaxi Licensed Cab' },
    priceOli: 40,
    color: 0xfacc15,
    topSpeedKmh: 145,
    description: 'Ruhsatlı sarı taksi. [J] tuşuyla yolcu taşıyıp OLI kazanın.',
  },
  {
    id: 'buy_helicopter',
    type: 'helicopter',
    name: { ar: 'مروحية أوليب هيلي الوطنية', tr: 'OlipHeli H145 Helikopter', en: 'OlipHeli H145 Helicopter' },
    priceOli: 220,
    color: 0x608400,
    topSpeedKmh: 220,
    description: 'Space ile yükselin, C ile alçalın! Tüm Olipli göklerinde ve helipadlerde uçun.',
  },
  {
    id: 'buy_airplane',
    type: 'airplane',
    name: { ar: 'طائرة أوليب إير سكاي رانر', tr: 'OlipAir SkyRunner Uçağı', en: 'OlipAir SkyRunner Plane' },
    priceOli: 310,
    color: 0xf8fafc,
    topSpeedKmh: 335,
    description: 'Oranboğa Havalimanı pistinden kalkış yapın! W/S gaz, A/D yatış, Space tırmanış, C dalış.',
  },
  {
    id: 'buy_speedboat',
    type: 'olip_speedboat',
    name: { ar: 'قارب أوليب مارين السريع', tr: 'OlipMarin Sürat Teknesi', en: 'OlipMarin Sport Speedboat' },
    priceOli: 55,
    color: 0x0284c7,
    topSpeedKmh: 145,
    description: 'Olipstan Sahili 2. İskele’ye teslim edilir. [R] ile VIP Deniz Seferi başlatıp OLI kazanın!',
  },
  {
    id: 'buy_yacht',
    type: 'olip_yacht',
    name: { ar: 'يخت أوليب مارين الفاخر', tr: 'OlipMarin Lüks Yat', en: 'OlipMarin Luxury Cruiser' },
    priceOli: 140,
    color: 0xf8fafc,
    topSpeedKmh: 120,
    description: 'Çift güverteli lüks yat; Sahil 2. İskele’de teslim edilir, Zeytin Adası seferleri için ideal.',
  },
  {
    id: 'buy_olip_rover',
    type: 'olip_rover',
    name: { ar: 'مركبة إيفرتون الفضائية', tr: 'EVERTON Ay Keşif Aracı', en: 'EVERTON Space Rover' },
    priceOli: 95,
    color: 0xf59e0b,
    topSpeedKmh: 175,
    description: '6 tekerlekli altın folyolu uzay keşif aracı! EVERTON Uzay Alanı ve sahillerde yüksek çekişli sürüş.',
  },
  {
    id: 'buy_space_rocket',
    type: 'space_rocket',
    name: { ar: 'صاروخ أوليبستان سبيس', tr: 'Olipstan Space Roketi', en: 'Olipstan Space Rocket' },
    priceOli: 420,
    color: 0xf8fafc,
    topSpeedKmh: 460,
    description: 'EVERTON rampasında teslim edilir! [Space] ile uzaya fırlanın, [W/A/S/D] ile uçun, [C] ile dikey inin.',
  },
  {
    id: 'buy_docman_sarjor',
    type: 'docman_sarjor_missile',
    name: { ar: 'دوتشمان شارجور V8 صاروخ', tr: 'Doçman Şarjör V8 Füze', en: 'Docman Sarjor V8 Missile Sedan' },
    priceOli: 68,
    color: 0xb91c1c,
    topSpeedKmh: 217,
    description: 'Telif haksız yerli V8 kaslı sedan! Çift tavan füze lançeri (12 füze) ile [X] veya Sol Tık üzerinden güdümlü füze fırlatın.',
  },
  {
    id: 'buy_docman_meydan',
    type: 'docman_meydan_missile',
    name: { ar: 'دوتشمان ميدان 707 صاروخ', tr: 'Doçman Meydan 707 Füze', en: 'Docman Meydan 707 Missile Coupe' },
    priceOli: 78,
    color: 0x7e22ce,
    topSpeedKmh: 226,
    description: 'Geniş çamurluklu 2 kapılı V8 süperşarj canavarı! Yan podlardan [X] veya Sol Tık ile seri füze salvosu ateşler.',
  },
  {
    id: 'buy_docman_trx',
    type: 'docman_trx_missile',
    name: { ar: 'دوتشمان كوجابوغا 4x4 صاروخ', tr: 'Doçman KocaBoğa 4x4 Füze', en: 'Docman Heavy 4x4 Missile Truck' },
    priceOli: 85,
    color: 0x1e293b,
    topSpeedKmh: 198,
    description: 'Yükseltilmiş zırhlı 4x4 V8 arazi kamyoneti! Kasa içi 6 tüplü çoklu füze bataryasıyla tüm engelleri [X] ile patlatın.',
  },
];

export const CEM_OUTFITS: CemOutfitPreset[] = [
  {
    id: 'olive_street',
    name: {
      tr: 'Cem Olipli Klasik',
      en: 'Cem Olipli Classic',
      ar: 'جيم أوليبلي الكلاسيكي',
      de: 'Cem Olipli Klassik',
      fr: 'Cem Olipli Classique',
    },
    description: {
      tr: 'Zeytin yeşili sokak ceketi, koyu kot pantolon ve günlük sneakerlar.',
      en: 'Olive street jacket, dark denim jeans, and everyday city sneakers.',
      ar: 'سترة شارع زيتونية وبنطال جينز داكن وحذاء رياضي يومي.',
      de: 'Olivgrüne Straßenjacke, dunkle Jeans und Alltagssneaker.',
      fr: 'Veste de rue olive, jean sombre et baskets urbaines.',
    },
    priceOli: 0,
    shirtColor: 0x5c7f00,
    pantsColor: 0x1e293b,
    shoeColor: 0x18181b,
    hairColor: 0x1f1916,
    skinColor: 0xf1c27d,
    hasChain: false,
    hasSunglasses: false,
  },
  {
    id: 'formal_suit',
    name: {
      tr: 'OlipTower Takım Elbise',
      en: 'OlipTower Executive Suit',
      ar: 'بدلة برج أوليب الرسمية',
      de: 'OlipTower Business-Anzug',
      fr: 'Costume OlipTower',
    },
    description: {
      tr: 'Başkanlık Sarayı ve OlipBank toplantıları için keskin siyah ceket ve siyah güneş gözlüğü.',
      en: 'Tailored charcoal blazer and dark shades for Presidential Palace & OlipBank business.',
      ar: 'بدلة رسمية أنيقة ونظارة شمسية داكنة لاجتماعات القصر وأوليب بنك.',
      de: 'Maßgeschneiderter Blazer mit Sonnenbrille für den Präsidentenpalast.',
      fr: 'Costume anthracite cintré et lunettes noires pour les rendez-vous officiels.',
    },
    priceOli: 18,
    shirtColor: 0x111827,
    pantsColor: 0x09090b,
    shoeColor: 0x1c1917,
    hairColor: 0x1f1916,
    skinColor: 0xf1c27d,
    hasSunglasses: true,
  },
  {
    id: 'keko_tracksuit',
    name: {
      tr: 'Sokak Eşofman & Zincir',
      en: 'Street Tracksuit & Chain',
      ar: 'بدلة رياضية مع سلسلة ذهبية',
      de: 'Straßen-Trainingsanzug & Kette',
      fr: 'Survêtement de Rue & Chaîne',
    },
    description: {
      tr: 'Çift çizgili retro eşofman takımı, beyzbol şapkası ve parlak altın zincir.',
      en: 'Two-stripe retro tracksuit, baseball cap, and gold street neck chain.',
      ar: 'بدلة رياضية بخطوط جانبية مع قبعة وسلسلة ذهبية لامعة.',
      de: 'Retro-Trainingsanzug mit Streifen, Baseballcap und Goldkette.',
      fr: 'Survêtement rétro à bandes, casquette et chaîne dorée.',
    },
    priceOli: 14,
    shirtColor: 0x991b1b,
    pantsColor: 0x0f172a,
    shoeColor: 0xf8fafc,
    hairColor: 0x1f1916,
    skinColor: 0xf1c27d,
    capColor: 0x18181b,
    hasChain: true,
    stripeColor: 0xf8fafc,
  },
  {
    id: 'beach_casual',
    name: {
      tr: 'Zeytin Sahil Kombini',
      en: 'Olive Coast Casual',
      ar: 'إطلالة ساحل الزيتون',
      de: 'Olivenküste Lässig',
      fr: 'Tenue Côte des Oliviers',
    },
    description: {
      tr: 'Olipstan Sahili ve Zeytin Adası için ferah turkuaz gömlek, krem pantolon ve gözlük.',
      en: 'Breezy sky-blue shirt, sand trousers, and shades made for Olipstan Beach & Olive Island.',
      ar: 'قميص فيروزي خفيف وبنطال رملي مناسب لشاطئ أوليبستان وجزيرة الزيتون.',
      de: 'Luftiges türkises Hemd mit heller Hose für den Strand von Olipstan.',
      fr: 'Chemise turquoise et pantalon sable parfaits pour la plage d’Olipstan.',
    },
    priceOli: 12,
    shirtColor: 0x0284c7,
    pantsColor: 0xd6d3d1,
    shoeColor: 0xf8fafc,
    hairColor: 0x292524,
    skinColor: 0xf1c27d,
    hasSunglasses: true,
  },
  {
    id: 'tactical_night',
    name: {
      tr: 'Gece Operasyon Montu',
      en: 'Midnight Drive Jacket',
      ar: 'سترة القيادة الليلية',
      de: 'Mitternachts-Lederjacke',
      fr: 'Blouson Conduite de Nuit',
    },
    description: {
      tr: 'Turuncu şeritli koyu deri mont ve karbon pantolon — Midnight City Drive ruhu.',
      en: 'Dark leather jacket with burnt-orange trim and carbon jeans — pure Midnight City Drive.',
      ar: 'سترة جلدية داكنة بخطوط برتقالية دافئة وبنطال كربوني.',
      de: 'Dunkle Lederjacke mit orangefarbenem Akzent und dunkler Hose.',
      fr: 'Blouson en cuir sombre avec détails orange brûlé et jean carbone.',
    },
    priceOli: 25,
    shirtColor: 0x27272a,
    pantsColor: 0x18181b,
    shoeColor: 0x09090b,
    hairColor: 0x1f1916,
    skinColor: 0xf1c27d,
    hasChain: true,
    hasSunglasses: true,
    stripeColor: 0xea580c,
  },
];

export const WEAPON_CATALOG: WeaponSpec[] = [
  {
    id: 'fists',
    category: 'melee',
    name: {
      tr: 'Serbest Yumruk',
      en: 'Bare Fists',
      ar: 'القبضتان',
      de: 'Fäuste',
      fr: 'Poings nus',
    },
    description: {
      tr: 'Yakın mesafede hızlı savunma ve silahsız dolaşım.',
      en: 'Fast close-range defense and unarmed free roam.',
      ar: 'دفاع سريع في المسافات القريبة وتجوال حر.',
      de: 'Schnelle Nahkampfverteidigung ohne Ausrüstung.',
      fr: 'Défense rapide au corps à corps sans arme.',
    },
    priceOli: 0,
    ammoPackSize: 0,
    ammoPackPriceOli: 0,
    maxAmmo: 0,
    fireRateSec: 0.4,
    range: 2.5,
    damage: 15,
    pellets: 1,
    accentHex: '#a3a3a3',
  },
  {
    id: 'olip_baton',
    category: 'melee',
    name: {
      tr: 'OlipSavunma Karbon Cop',
      en: 'OlipCarbon Baton',
      ar: 'هراوة كربونية',
      de: 'Karbon-Schlagstock',
      fr: 'Matraque Carbone',
    },
    description: {
      tr: 'Hafif ve dengeli yakın dövüş ekipmanı.',
      en: 'Balanced lightweight melee baton for close encounters.',
      ar: 'معدة قتال قريب متوازنة وخفيفة الوزن.',
      de: 'Leichter, ausgewogener Schlagstock für den Nahkampf.',
      fr: 'Matraque légère et équilibrée pour le corps à corps.',
    },
    priceOli: 15,
    ammoPackSize: 0,
    ammoPackPriceOli: 0,
    maxAmmo: 0,
    fireRateSec: 0.45,
    range: 3.2,
    damage: 32,
    pellets: 1,
    accentHex: '#38bdf8',
  },
  {
    id: 'olip_p9',
    category: 'pistol',
    name: {
      tr: 'Olipli P9 Tabanca',
      en: 'Olipli P9 Pistol',
      ar: 'مسدس أوليبلي P9',
      de: 'Olipli P9 Pistole',
      fr: 'Pistolet Olipli P9',
    },
    description: {
      tr: 'Klasik yarı otomatik şehir tabancası, yüksek isabet.',
      en: 'Classic semi-automatic sidearm with crisp accuracy.',
      ar: 'مسدس نصف آلي كلاسيكي بدقة عالية.',
      de: 'Klassische halbautomatische Pistole mit hoher Präzision.',
      fr: 'Pistolet semi-automatique classique très précis.',
    },
    priceOli: 35,
    ammoPackSize: 24,
    ammoPackPriceOli: 6,
    maxAmmo: 120,
    fireRateSec: 0.28,
    range: 46,
    damage: 34,
    pellets: 1,
    accentHex: '#facc15',
  },
  {
    id: 'olip_smg',
    category: 'smg',
    name: {
      tr: 'Mossernam MP-44 SMG',
      en: 'Mossernam MP-44 SMG',
      ar: 'رشاش موسرنام MP-44',
      de: 'Mossernam MP-44 MP',
      fr: 'Mitraillette MP-44',
    },
    description: {
      tr: 'Seri atışlı kompakt hafif makineli.',
      en: 'Compact rapid-fire submachine blaster.',
      ar: 'رشاش خفيف مدمج وسريع الإطلاق.',
      de: 'Kompakte Schnellfeuer-Maschinenpistole.',
      fr: 'Mitraillette compacte à cadence rapide.',
    },
    priceOli: 65,
    ammoPackSize: 45,
    ammoPackPriceOli: 10,
    maxAmmo: 225,
    fireRateSec: 0.11,
    range: 42,
    damage: 20,
    pellets: 1,
    accentHex: '#f97316',
  },
  {
    id: 'olip_shotgun',
    category: 'shotgun',
    name: {
      tr: 'OlipArm S-12 Pompalı',
      en: 'OlipArm S-12 Shotgun',
      ar: 'بندقية أوليب S-12',
      de: 'OlipArm S-12 Schrotflinte',
      fr: 'Fusil à pompe S-12',
    },
    description: {
      tr: 'Yakın-orta menzilde geniş saçmalı güçlü darbe.',
      en: 'Heavy close-quarters scatter blaster with 5 tracers.',
      ar: 'بندقية صيد قوية للمدى القريب بانتشار واسع.',
      de: 'Starke Schrotflinte für den Nahbereich.',
      fr: 'Fusil à pompe puissant à courte portée.',
    },
    priceOli: 90,
    ammoPackSize: 16,
    ammoPackPriceOli: 10,
    maxAmmo: 80,
    fireRateSec: 0.68,
    range: 30,
    damage: 65,
    pellets: 5,
    accentHex: '#ef4444',
  },
  {
    id: 'olip_rifle',
    category: 'rifle',
    name: {
      tr: 'Kadir-AR7 Taarruz Tüfeği',
      en: 'Kadir-AR7 Carbine',
      ar: 'بندقية هجومية Kadir-AR7',
      de: 'Kadir-AR7 Sturmgewehr',
      fr: 'Fusil d’assaut Kadir-AR7',
    },
    description: {
      tr: 'Uzun menzilli dengeli karabina — yüksek durdurucu güç.',
      en: 'Long-range balanced carbine with bright tracer rounds.',
      ar: 'بندقية كاربين متوازنة بعيدة المدى.',
      de: 'Ausgewogenes Langstrecken-Sturmgewehr.',
      fr: 'Carabine d’assaut précise à longue portée.',
    },
    priceOli: 120,
    ammoPackSize: 40,
    ammoPackPriceOli: 14,
    maxAmmo: 240,
    fireRateSec: 0.14,
    range: 75,
    damage: 42,
    pellets: 1,
    accentHex: '#84cc16',
  },
];

export const RINGTONE_OPTIONS: Array<{
  id: RingtoneId;
  name: string;
  subtitle: string;
}> = [
  { id: 'classic_olip', name: 'Klasik OlipTel', subtitle: 'Zarif 4 notalı şehir zil sesi' },
  { id: 'midnight_chime', name: 'Midnight City Chime', subtitle: 'Gece sürüşü armonisi' },
  { id: 'retro_gta', name: 'Retro Liberty 8-Bit', subtitle: 'Klasik açık dünya dijital tonu' },
  { id: 'urgent_911', name: 'Acil Hat 155 / 911', subtitle: 'Yüksek öncelikli polis & acil uyarısı' },
  { id: 'turkish_melody', name: 'Anadolu Hicaz Çalğısı', subtitle: 'Sıcak yerel makamsal melodi' },
];

export interface AlazKadirSpeech {
  id: string;
  title: string;
  occasion: string;
  durationLabel: string;
  text: string;
}

export const ALAZ_KADIR_SPEECHES: AlazKadirSpeech[] = [
  {
    id: 'vision_address',
    title: 'Olipli Ulusa Sesleniş & Cumhuriyet Vizyonu',
    occasion: 'Başkanlık Sarayı Balkon Konuşması',
    durationLabel: '0:42',
    text: 'Sevgili Olipstanlılar ve değerli Olipli sakinleri! Bugün 90 katlı Alaz Tower, Olipstan Limanı, Alaz Kadir Üniversitesi ve özgür caddelerimizle geleceği hep birlikte inşa ediyoruz. Birlikte daha güçlü, daha güvenli ve daha aydınlık bir Olipstan için durmadan çalışacağız!',
  },
  {
    id: 'everton_space_speech',
    title: 'EVERTON Olipstan Space Uzay Programı Hitabı',
    occasion: 'EVERTON Fırlatma Üssü Açılışı',
    durationLabel: '0:38',
    text: 'Tarihî bir ana tanıklık ediyoruz! EVERTON Uzay Alanı’ndan yükselecek olan Olipstan Space Roketi, ülkemizin bilimde, teknolojide ve gökyüzünde attığı en büyük adımdır. Gençlerimiz artık yıldızlara kendi roketimizle bakıyor. Hayırlı olsun Olipstan!',
  },
  {
    id: 'peace_memorial_speech',
    title: '7 Mart Anma & 22 Mayıs Dayanışma Mesajı',
    occasion: 'Ulusal Birlik ve Asayiş Konuşması',
    durationLabel: '0:35',
    text: 'Vatandaşlarımızın huzuru her şeyin üzerindedir. 7 Mart saat yirmi bir on beşte saygı duruşunda buluşan, 22 Mayıs’ta ise Cumhuriyet coşkusunu paylaşan bu büyük milletin her bir ferdine teşekkür ediyorum. OlipPolice ve acil ekiplerimiz her an görevinin başındadır!',
  },
];

export interface StorySceneBeat {
  speakerId: 'cem' | 'leyla' | 'serdar' | 'president' | 'komiser';
  speakerName: string;
  role: string;
  mood: 'determined' | 'happy' | 'alert' | 'proud' | 'serious';
  line: string;
}

export interface StorySceneDef {
  id: StorySceneId;
  title: string;
  location: string;
  accentHex: string;
  backdropGradient: string;
  summary: string;
  beats: StorySceneBeat[];
}

export const STORY_SCENES: StorySceneDef[] = [
  {
    id: 'welcome_olipli',
    title: 'Sahne 1 · Olipli Şafak Operasyonu',
    location: 'OlipPark Meydanı & Alaz Tower',
    accentHex: '#f97316',
    backdropGradient: 'from-orange-950 via-stone-900 to-zinc-950',
    summary: 'Cem, Leyla ve Serdar; Olipli merkezinde büyük şehir planını başlatır.',
    beats: [
      {
        speakerId: 'cem',
        speakerName: 'Cem',
        role: 'Olipli Sakini',
        mood: 'determined',
        line: 'Bu şehir her sokağında yeni bir fırsat saklıyor. OlipTower’dan Fiji Adaları’na kadar bugün her kapıyı aralayacağız.',
      },
      {
        speakerId: 'leyla',
        speakerName: 'Leyla',
        role: 'Gazeteci',
        mood: 'happy',
        line: 'Harika! Gordion AVM çevresinde büyük haberler var. İstediğin an bana geçiş yapıp şehri benim gözümden de keşfedebilirsin!',
      },
      {
        speakerId: 'serdar',
        speakerName: 'Serdar',
        role: 'Pist Pilotu',
        mood: 'proud',
        line: 'Ben de OlipRaceway ve şehir sınırındaki otoyollarda motoru ısıttım. Arabayla Zeytinkent ve Alazkent sınırından geçmeye hazırız!',
      },
    ],
  },
  {
    id: 'everton_launch',
    title: 'Sahne 2 · EVERTON Olipstan Space Fırlatışı',
    location: 'EVERTON Uzay Alanı · Doğu Yakası',
    accentHex: '#38bdf8',
    backdropGradient: 'from-sky-950 via-slate-900 to-zinc-950',
    summary: 'Cumhurbaşkanı Alaz Kadir Öztürk ve ekip, dev Olipstan Space roketinin ateşlemesini izler.',
    beats: [
      {
        speakerId: 'president',
        speakerName: 'Alaz Kadir Öztürk',
        role: 'Olipstan Cumhurbaşkanı',
        mood: 'proud',
        line: 'Geri sayım başladı! EVERTON Uzay Alanı’ndaki bu roket, Olipstan mühendislerinin gökyüzündeki imzasıdır.',
      },
      {
        speakerId: 'cem',
        speakerName: 'Cem',
        role: 'Baş Tanık',
        mood: 'happy',
        line: 'Motorların gürültüsü Oranboğa Pisti’nden bile duyuluyor! İnanılmaz bir an!',
      },
    ],
  },
  {
    id: 'fiji_escape',
    title: 'Sahne 3 · Fiji Adaları Tropikal Buluşması',
    location: 'Fiji Adaları · Güneydoğu Olipstan Denizi',
    accentHex: '#10b981',
    backdropGradient: 'from-emerald-950 via-teal-900 to-zinc-950',
    summary: 'Şehirdeki kovalamacadan uzaklaşan ekip, Fiji Adaları’nın turkuaz lagününe demir atar.',
    beats: [
      {
        speakerId: 'leyla',
        speakerName: 'Leyla',
        role: 'Gazeteci',
        mood: 'happy',
        line: 'Buraya bakar mısın Cem? Palmiyeler, mercan lagünü ve sıfır trafik stresi. Fiji Adaları gerçek bir nefes alma noktası!',
      },
      {
        speakerId: 'serdar',
        speakerName: 'Serdar',
        role: 'Kaptan',
        mood: 'determined',
        line: 'Sürat teknesi iskelede hazır. Şehirde sirenler çalmaya başlarsa buradan tekneyle ya da sahilden geri dönebiliriz.',
      },
    ],
  },
  {
    id: 'prison_hearing',
    title: 'Sahne 4 · Olipstan Federal Cezaevi Duruşması',
    location: 'Federal Cezaevi · Güneybatı',
    accentHex: '#ef4444',
    backdropGradient: 'from-red-950 via-zinc-900 to-black',
    summary: 'Polis takibinde yakalandığında Komiser Demir seni Federal Cezaevi avlusuna teslim eder.',
    beats: [
      {
        speakerId: 'komiser',
        speakerName: 'Komiser Demir',
        role: 'OlipPolice Başkomiseri',
        mood: 'serious',
        line: 'Şehir kurallarını zorladın Cem. Cezan bitene kadar Federal Cezaevi avlusunda bekleyecek ya da kefaletini ödeyeceksin.',
      },
      {
        speakerId: 'cem',
        speakerName: 'Cem',
        role: 'Tutuklu',
        mood: 'alert',
        line: 'Avludaki spor alanını kullanıp süreyi kısaltabilir, kefalet ödeyebilir ya da... gizli bir çıkış yolu arayabilirim.',
      },
    ],
  },
  {
    id: 'trio_reunion',
    title: 'Sahne 5 · Şehir Sınırı & Büyük Konvoy',
    location: 'Olipli Şehir Sınırı Otoyolu',
    accentHex: '#facc15',
    backdropGradient: 'from-amber-950 via-stone-900 to-zinc-950',
    summary: 'Üçlü şehir sınır tabelalarını geçerek Olipli dışındaki şehirlere doğru yola çıkar.',
    beats: [
      {
        speakerId: 'serdar',
        speakerName: 'Serdar',
        role: 'Sürücü',
        mood: 'determined',
        line: 'Karşımızda Alazkent ve Zeytinkent otoyol tabelaları! Aracı sınır kapısından geçirir geçirmez diğer şehre varıyoruz.',
      },
      {
        speakerId: 'cem',
        speakerName: 'Cem',
        role: 'Lider',
        mood: 'proud',
        line: 'OlipFM Radyo açık, depolar tam dolu. Hadi Olipli sınırını geçelim!',
      },
    ],
  },
];

export const LANDMARK_LORE_ENTRIES: Record<string, Omit<LandmarkLoreEntry, 'landmarkId' | 'accessionCode'>> = {
  presidential_palace: {
    foundedYear: '1926',
    eraLabel: 'Erken Cumhuriyet Dönemi',
    architectOrFounder: 'Başmimar Selim Tarık & Cumhuriyet Meclisi',
    historicalFact:
      '22 Mayıs 1924’te ilan edilen Olipstan Cumhuriyeti’nin ardından Devlet Meydanı’na inşa edilen görkemli yürütme sarayıdır. Beyaz zeytin mermeriyle kaplı ön sütunları Olipstan’ın bağımsızlık fermanındaki 12 ili simgeler.',
    trivia:
      'Ön avlusundaki dev Olipstan bayrağı her 7 Mart akşamı saat tam 21.15’te otomatik törenle yarıya indirilir; balkonundan 22 Mayıs Cumhuriyet Bayramı hitapları okunur.',
    localLegend: 'Saray bodrumundan Olipstan Devlet Arşivi’ne uzanan gizli bir acil durum geçidi olduğu konuşulur.',
  },
  memorial_monument: {
    foundedYear: '1938',
    eraLabel: 'Ulusal Hatıra Dönemi',
    architectOrFounder: 'Heykeltıraş Nadir Şahin',
    historicalFact:
      'Devlet Meydanı’nın tam kalbinde yükselen bu anıt, 7 Mart gecesi saat 21.15’te yaşanan tarihi dayanışma ve hatıra gecesinin simgesi olarak dikilmiştir.',
    trivia:
      'Anıtın tepe mekanik saati her akşam 21.15’te özel bir zeytin çanı sesi verir. Çelenk bırakan vatandaşlara üç dilli anma bildirisi takdim edilir.',
  },
  parliament: {
    foundedYear: '1925',
    eraLabel: 'Kuruluş Dönemi',
    architectOrFounder: 'Olipstan Kurucu Meclisi',
    historicalFact:
      '1 OLI = 12 USD sabit kur yasasından OlipMetro M1-M2 yatırım bütçesine kadar ülkenin tüm temel kararları bu kubbeli genel kurul salonunda kabul edilmiştir.',
    trivia:
      'Meclis kürsüsünün arkasında Olipstanca, Türkçe ve İngilizce yazılmış tarihteki ilk üç dilli anayasa tableti yer alır.',
  },
  foreign_ministry: {
    foundedYear: '1932',
    eraLabel: 'Diplomatik Açılım',
    architectOrFounder: 'Olipstan Dışişleri Divanı',
    historicalFact:
      'Olipstan Cumhuriyeti’nin dış temsilcilik protokollerini ve uluslararası pasaport anlaşmalarını yöneten bakanlık binasıdır.',
    trivia:
      'Bakanlık sadece Olipli’deki iki resmi büyükelçilik olan Suriye ve Japonya elçilikleriyle doğrudan kırmızı telefon hattı bulundurur.',
  },
  central_bank: {
    foundedYear: '1958',
    eraLabel: 'Para Reformu Dönemi',
    architectOrFounder: 'Ekonomist Prof. Haluk Barış',
    historicalFact:
      'İlk kağıt OLI banknotları ve zeytin kabartmalı altın rezerv sikkeleri 1958’de bu binada basılmıştır. Altın kasaları yerin 4 kat altındadır.',
    trivia:
      '1, 5, 10, 20, 50, 100, 200 ve 500 OLI banknotlarının her birinin üzerinde Olipli’nin farklı bir tarihî yapısının gravürü yer alır.',
  },
  federal_prison: {
    foundedYear: '1964',
    eraLabel: 'Yüksek Güvenlik Çağı',
    architectOrFounder: 'Adalet ve İçişleri Komisyonu',
    historicalFact:
      'Güneybatı güvenlik bölgesindeki yüksek duvarlı ceza infaz kurumu, OlipPolice takip seviyesini aşan şüphelilerin tutulduğu tesistir.',
    trivia:
      'Avludaki spor alanında antrenman yapan mahkumların ceza süresi daha hızlı düşer; eski mahkumlar batı duvarının ötesinde eski bir servis tünelinden söz eder.',
  },
  solla_facility: {
    foundedYear: '1979 (Gizli)',
    eraLabel: 'Stratejik Savunma Dönemi',
    architectOrFounder: 'Özel Bilim ve Savunma Kurumu',
    historicalFact:
      'Haritalarda uzun yıllar "Meteoroloji İstasyonu" olarak gizlenen SOLLA, radar çanakları ve yeraltı kubbesiyle Olipstan hava sahasını ve uzay telemetrisini korur.',
    trivia:
      'Kuzeybatı kapısına izinsiz yaklaşan sivil araçlar anında 4 yıldızlı OlipPolice ve hava savunma alarmını tetikler.',
  },
  oranboga_airport: {
    foundedYear: '1969',
    eraLabel: 'Havacılık Atılımı',
    architectOrFounder: 'Olipstan Air Mühendislik',
    historicalFact:
      'Adını doğu boğazının antik adı Oranboğa’dan alan uluslararası havalimanı, 400 metrelik ana pistiyle Zeytinkent, Alazkent ve dış hat uçuşlarına ev sahipliği yapar.',
    trivia:
      'Yolcu terminali önündeki Pepsi Robotu Heykeli havalimanının gayriresmî maskotudur; pistin doğu uzantısı doğrudan EVERTON Uzay Alanı’na komşudur.',
  },
  pepsi_robot_statue: {
    foundedYear: '1999',
    eraLabel: 'Pop Kültür & Sanat',
    architectOrFounder: 'Olipli Kinetik Sanat Atölyesi',
    historicalFact:
      'Oranboğa Havalimanı meydanında yolcuları karşılamak üzere geri dönüştürülmüş metal ve pirinç parçalardan üretilen efsanevi kent heykelidir.',
    trivia:
      'Çarklı hasır şapkası, mavi gözlüklü kutu gövdesi, mor-sarı ceketi ve 4 pirinç örümcek bacağının altında "PEPSI AD" kimlik plakası bulunur. Önünde fotoğraf çekenler +15 enerji tazeler.',
  },
  gordion_avm: {
    foundedYear: '2008',
    eraLabel: 'Modern Ticaret Patlaması',
    architectOrFounder: 'Gordion Perakende Grubu',
    historicalFact:
      'Adını tarih öncesi Gordion Vadisi ticaret yollarından alan dev alışveriş merkezi, OlipMarket, OlipCinema ve OlipPhone amiral mağazalarını tek çatıya toplar.',
    trivia:
      'Gordion’un temel kazısı sırasında bulunan M.Ö. 750 yılına ait zeytin amforaları bugün Olipstan Ulusal Tarih Müzesi’nde sergilenmektedir.',
  },
  alaz_kadir_school: {
    foundedYear: '1952',
    eraLabel: 'Eğitim Seferberliği',
    architectOrFounder: 'Millî Eğitim Vakfı',
    historicalFact:
      'Güney Eğitim Mahallesi’nde nesiller boyunca binlerce Olipli öğrencinin mezun olduğu köklü devlet okuludur.',
    trivia:
      'Okul bahçesindeki sarı okul servisleri her sabah saat tam 08.00’de tüm mahallelerden öğrenci toplar ve zil çaldığında teneffüs korosu sokaklardan duyulur.',
  },
  alaz_kadir_ilkokulu: {
    foundedYear: '1968',
    eraLabel: 'İlköğretim Hamlesi',
    architectOrFounder: 'Olipstan Millî Eğitim Bakanlığı',
    historicalFact:
      'Alaz Kadir Devlet Okulu kampüsünün doğu kanadında 1.–4. sınıf öğrencilerine özel aydınlık derslikler ve avlu oyun alanlarıyla hizmet verir.',
    trivia:
      'Her yıl bahar şenliğinde ilkokul öğrencilerinin avludaki seksek ve kâğıt uçak yarışmaları tüm mahalleyi neşelendirir.',
  },
  alaz_kadir_anaokulu: {
    foundedYear: '1996',
    eraLabel: 'Modern Okul Öncesi Dönemi',
    architectOrFounder: 'Olipli Çocuk Gelişim Enstitüsü',
    historicalFact:
      'Girişindeki dev pastel renkli kalem sütunlarıyla şehrin en tanınan okul öncesi yuvasıdır; 3–6 yaş arası miniklere boyama, masal ve müzik eğitimi sunar.',
    trivia:
      'Sabah saat 10.00’da anaokulunun fırınından yayılan tarçınlı kurabiye ve sıcak süt kokusu bütün okul sokağını sarar.',
  },
  alaz_kadir_kampus_park: {
    foundedYear: '2016',
    eraLabel: 'Yaşayan Kampüs Projesi',
    architectOrFounder: 'Olipstan Belediyesi & Alaz Kadir Aile Birliği',
    historicalFact:
      'Devlet Okulu, İlkokul ve Anaokulu’nu tek bir yürüyüş avlusunda birleştiren çocuk oyun parkı, güneş sistemi maketli STEM bilim köşkü ve açık hava okuma durağıdır.',
    trivia:
      'Güneybatı köşesindeki güneş enerjili mini planetaryum teleskopu, hafta sonları mahalle çocuklarına ücretsiz yıldız gözlemi yaptırır.',
  },
  olip_tower: {
    foundedYear: '2001',
    eraLabel: 'Dijital İletişim Çağı',
    architectOrFounder: 'OlipTel & OlipPay Mimarları',
    historicalFact:
      '92 metrelik cam cephesiyle Olipli’nin ilk modern gökdeleni olan Olip Tower, şehrin 5G altyapısını ve dijital ödeme ağı OlipPay’i yönetir.',
    trivia:
      'Şehirdeki tüm Sakaap mesajları ve OlipPhone arama yönlendirmeleri bu kulenin çatı anteninden geçer.',
  },
  alaz_tower: {
    foundedYear: '2019',
    eraLabel: 'Modern Başkent Silüeti',
    architectOrFounder: 'Alaz Holding & Yüksek Yapı Konsorsiyumu',
    historicalFact:
      'Tam 90 kat ve 270 metre yüksekliğiyle Olipstan’ın en yüksek gökdelenidir. Cumhurbaşkanı Alaz Kadir Öztürk’ün adını taşır ve 200 OLI banknotunun arka yüzünü süsler.',
    trivia:
      '90. kat seyir terasından açık bir günde hem Zeytin Adası’nın feneri hem de EVERTON Uzay Alanı’ndaki roket rampası aynı anda görülebilir.',
  },
  olip_stadium: {
    foundedYear: '1984',
    eraLabel: 'Spor Altın Çağı',
    architectOrFounder: 'Olipli Spor Mühendisliği',
    historicalFact:
      '45.000 koltuk kapasiteli ulusal stadyum, Olipstan millî maçlarına ve 22 Mayıs Cumhuriyet Bayramı törenlerine ev sahipliği yapar.',
    trivia:
      'Stadyumun dört köşesindeki dev projektör kuleleri şehirdeki elektrik şebekesinin en güçlü aydınlatmasına sahiptir.',
  },
  oliphotel: {
    foundedYear: '1994',
    eraLabel: 'Turizm Yükselişi',
    architectOrFounder: 'OlipHospitality Grubu',
    historicalFact:
      'Kültür Bulvarı’nda diplomatları, pilotları ve ziyaretçileri ağırlayan 5 yıldızlı şehir otelidir.',
    trivia:
      'Çatı katındaki ısıtmalı havuzunda dinlenen misafirlerin günlük yorgunluğu %100 oranında sıfırlanır.',
  },
  olipcinema: {
    foundedYear: '2011',
    eraLabel: 'Sinema & Kültür',
    architectOrFounder: 'Olipli Film Enstitüsü',
    historicalFact:
      'Olipstan yönetmenlerinin üç dilli yerli filmlerini IMAX perdesinde sunan ana sinema kompleksidir.',
    trivia:
      'Her yıl "Midnight City Drive" belgesel gösterimleri bu salonda kapalı gişe oynar.',
  },
  olipbank: {
    foundedYear: '1961',
    eraLabel: 'Finans Büyümesi',
    architectOrFounder: 'OlipBank Kurucu Kurulu',
    historicalFact:
      'Merkez Bankası ile koordineli çalışarak vatandaşlara 8 farklı döviz biriminde anlık dönüşüm ve ATM ağı sağlayan ilk ticari bankadır.',
    trivia:
      'Finans Caddesi’ndeki mermer kaplı ana şube, Olipstan’ın ilk çelik kasa odasına sahip sivil binasıdır.',
  },
  olipmarket: {
    foundedYear: '1988',
    eraLabel: 'Perakende Devrimi',
    architectOrFounder: 'OlipGıda Kooperatifi',
    historicalFact:
      'Yerli üreticilerin ürünlerini doğrudan Olipli halkıyla buluşturan ilk süpermarket zinciridir.',
    trivia:
      'Cocrar Cola, Ice Tea Şeftali ve Chips Olip ilk kez 1988 yazında bu şubenin raflarında satışa çıkmıştır.',
  },
  olippark: {
    foundedYear: '1928',
    eraLabel: 'Cumhuriyet Şehirciliği',
    architectOrFounder: 'Peyzaj Mimarı Leyla İpekçi',
    historicalFact:
      'Şehrin tam merkezindeki 82x82 metrelik yeşil meydan parkı, 10 OLI banknotunun tasarımına ilham veren fıskiyeli havuzuyla ünlüdür.',
    trivia:
      'M1 ve M2 metro hatlarının kesiştiği OlipPark Merkez İstasyonu tam bu meydanın altında yer alır.',
  },
  embassy_sy: {
    foundedYear: '1947',
    eraLabel: 'Tarihî Dostluk Antlaşması',
    architectOrFounder: 'Suriye-Olipstan Kültür Heyeti',
    historicalFact:
      'Olipstan’ın bağımsızlığından sonra Diplomatik Bölge’de akredite edilen ilk iki kurucu büyükelçilikten biridir.',
    trivia:
      'Elçilik bahçesinde Şam yasemini ve Olipstan zeytin ağaçları yan yana yetiştirilir; ziyaretçilere özel konsolosluk damgası basılır.',
  },
  embassy_jp: {
    foundedYear: '1956',
    eraLabel: 'Teknoloji & Kültür Ortaklığı',
    architectOrFounder: 'Japonya-Olipstan Dostluk Vakfı',
    historicalFact:
      'Diplomatik Bölge’deki iki kurucu elçilikten diğeri olan Japonya Büyükelçiliği, OlipMetro ve OlipTrain hızlı raylı sistem teknolojilerinin ülkeye kazandırılmasında kilit rol oynamıştır.',
    trivia:
      'Her bahar elçilik girişindeki sakura ağaçları açtığında şehir sakinleri fotoğraf çekmek için sıraya girer.',
  },
  embassy_tr: {
    foundedYear: '1961',
    eraLabel: 'Kardeşlik & Ticaret Paktı',
    architectOrFounder: 'Ankara – Olipli Mimarlık Bürosu',
    historicalFact:
      'Batı Diplomatik Bulvarı’nın kuzey kapısında yer alan Türkiye Büyükelçiliği, iki ülke arasındaki kültür ve mühendislik projelerinin merkezidir.',
    trivia:
      'Girişindeki mermer kemerler ve ay-yıldızlı bayrak direği Olipstan mimari ödülü almıştır.',
  },
  embassy_us: {
    foundedYear: '1964',
    eraLabel: 'Havacılık & Teknoloji İttifakı',
    architectOrFounder: 'Olipstan-ABD Diplomatik Vakfı',
    historicalFact:
      'Oranboğa Havalimanı radar sistemleri ve EVERTON Space projelerinde stratejik işbirliği yürüten yüksek güvenlikli diplomatik kompleks.',
    trivia:
      'Geniş neoklasik sütunlu avlusu 7/24 özel diplomatik güvenlik ekipleri tarafından korunur.',
  },
  embassy_gb: {
    foundedYear: '1966',
    eraLabel: 'Parlamentolar Arası Dostluk',
    architectOrFounder: 'Londra Kraliyet Tasarım Ofisi',
    historicalFact:
      'Kırmızı tuğla cephesi ve Union Jack bayrağıyla Batı Bulvarı’nda kültür, eğitim ve finans diplomasisi yürütür.',
    trivia:
      'Büyükelçilik kütüphanesinde 1920’lerden kalma Olipstan-İngiltere denizcilik haritaları saklanır.',
  },
  embassy_de: {
    foundedYear: '1970',
    eraLabel: 'Mühendislik & Sanayi İşbirliği',
    architectOrFounder: 'Berlin – Olipli Mühendislik Konsorsiyumu',
    historicalFact:
      'OlipTeleferik dağ halat sistemleri ve Mossernam üretim tesislerinin kalite standartlarının oluşturulmasında önemli payı vardır.',
    trivia:
      'Modern cam cephesi güneş enerjisi panelleriyle kendi elektriğinin tamamını üretir.',
  },
  embassy_fr: {
    foundedYear: '1973',
    eraLabel: 'Kültür, Sanat & Gastronomi Köprüsü',
    architectOrFounder: 'Paris – Olipli Kültür Enstitüsü',
    historicalFact:
      'Olipli Kültür Merkezi ve Olipstan Devlet Tiyatrosu festivallerine ortaklık eden zarif taş cepheli büyükelçilik binasıdır.',
    trivia:
      'Bahçe avlusunda her yıl Olipstan-Fransa klasik müzik ve sinema haftası düzenlenir.',
  },
  embassy_sa: {
    foundedYear: '1978',
    eraLabel: 'Enerji & Kültür Ortaklığı',
    architectOrFounder: 'Riyad – Olipli Mimari Kurulu',
    historicalFact:
      'Kemerli çöl sarayı mimarisi ve hurma ağaçlı avlusuyla enerji, turizm ve uluslararası zirve koordinasyonunun önemli adresidir.',
    trivia:
      'Misafir kabul salonunda geleneksel Arap kahvesi ve Olipstan zeytin tatlısı birlikte ikram edilir.',
  },
  expo_live: {
    foundedYear: '2025',
    eraLabel: 'Küresel Fuar & Festival Çağı',
    architectOrFounder: 'Olipstan EXPO Live Konsorsiyumu',
    historicalFact:
      'Doğu bulvarında kurulan dev açık hava sergi ve konser şehri; ülke pavyonları, otomobil tanıtımları ve robot gösterilerini tek alanda toplar.',
    trivia:
      'Oyun içi takvime göre her gün farklı bir teknoloji, otomobil veya kültür konseptiyle sahne ışıkları değişir.',
  },
  jelibon_fabrikasi: {
    foundedYear: '2018',
    eraLabel: 'Tatlı Sanayi Devrimi',
    architectOrFounder: 'OlipJelibon Gıda Mühendisliği',
    historicalFact:
      'Saatlik 120 bin paket üretim kapasiteli renkli üretim bantları ve dev şeker silolarıyla Olipstan’ın en neşeli fabrikasıdır.',
    trivia:
      'Ziyaretçi galerisinden geçen herkes üretim bandından taze çıkan çilek ve ekşi elma jelibonlarını tadabilir.',
  },
  mega_elektronik: {
    foundedYear: '2024',
    eraLabel: 'Dijital Perakende Çağı',
    architectOrFounder: 'OlipTech Perakende A.Ş.',
    historicalFact:
      'Çok katlı showroomları, dev kampanya LED duvarları ve canlı demo masalarıyla ülkenin en büyük elektronik mağazasıdır.',
    trivia:
      'Mağaza içindeki OlipStation 5 ve OlipPhone demo stantları tüm ziyaretçilere ücretsiz deneme imkânı sunar.',
  },
  gadulu_dagi: {
    foundedYear: 'Jeolojik Devir',
    eraLabel: 'Kuzey Alp Zirvesi',
    architectOrFounder: 'Doğa & Ğadulu Dağcılık Derneği',
    historicalFact:
      '115 metre rakımıyla Olipstan’ın en yüksek karlı dağıdır; eteğindeki turistik köy ve zirve seyir terasıyla yıl boyu kar ve dağ esintisi sunar.',
    trivia:
      'Teleferik hattıyla şehir merkezinden birkaç dakika içinde karlı zirveye çıkmak mümkündür.',
  },
  kaleon_dagi: {
    foundedYear: 'Jeolojik Devir',
    eraLabel: 'Batı Kızıl Kanyon',
    architectOrFounder: 'Kaleon Doğa Koruma Vakfı',
    historicalFact:
      '96 metrelik kızıl kaya yamaçları, etek köyü ve sıcak rüzgarlı kanyon atmosferiyle Ğadulu’dan tamamen farklı bir doğa harikasıdır.',
    trivia:
      'Eteğindeki köy fırınında pişen sıcak sac gözleme, Kaleon Teleferiği ile gelenlerin ilk durağıdır.',
  },
  mossernam_showroom: {
    foundedYear: '1972',
    eraLabel: 'Yerli Otomotiv Çağı',
    architectOrFounder: 'Mossernam Motor A.Ş.',
    historicalFact:
      'Olipstan’ın millî otomotiv markası Mossernam’ın ilk Suvella prototipini tanıttığı tarihi showroom binasıdır.',
    trivia:
      'Marka adını kurucusunun iki dağ köyü olan "Mosser" ve "Nam" kelimelerinin birleşiminden alır; GT Lüks modeli hâlâ test sürüşüne açıktır.',
  },
  aquapark: {
    foundedYear: '2014',
    eraLabel: 'Batı Eğlence Kuşağı',
    architectOrFounder: 'Olipli Su Parkları İşletmesi',
    historicalFact:
      'Batı bulvarının sıcak yaz günlerinde nefes alması için kurulan dev su kaydırağı ve dalga havuzu merkezidir.',
    trivia:
      'En yüksek mavi kaydıraktan inenler havuza saatte 45 km hıza yakın bir ivmeyle ulaşır.',
  },
  doctor_clinic: {
    foundedYear: '1975',
    eraLabel: 'Halk Sağlığı Dönemi',
    architectOrFounder: 'Dr. Arda Bey Sağlık Vakfı',
    historicalFact:
      'Olipli’nin 7/24 kesintisiz acil bakım ve OlipAmbulans 112 koordinasyonunu yürüten semt kliniğidir.',
    trivia:
      'Doktor Arda Bey’in formüle ettiği "OlipVitamin" iksiri, şehirdeki koşucular ve taksi şoförleri arasında efsanedir.',
  },
  manifest_concert: {
    foundedYear: '2022',
    eraLabel: 'Modern Müzik Kültürü',
    architectOrFounder: 'Manifest Festival Komitesi',
    historicalFact:
      'Olipstan’ın en popüler müzik grubu Manifest için Batı Festival Meydanı’na kurulan dev açık hava sahnesidir.',
    trivia:
      'Konser ışıkları açıldığında sahne hoparlörlerinden çıkan ses dalgaları üç mahalle öteden bile duyulur.',
  },
  madasco_rest: {
    foundedYear: '2016',
    eraLabel: 'Yeni Nesil Gastronomi',
    architectOrFounder: 'Şef Tarık Madas',
    historicalFact:
      'Ticaret Meydanı’nda hem yerinde masa deneyimi hem de OlipTel/Sakaap üzerinden drone ve kuryeyle sıcak yemek teslimatı başlatan ilk restorandır.',
    trivia:
      'Özel "Smash Burger" ve "Izgara Bonfile" sosunun tarifi kilitli bir tarif defterinde yalnızca baş aşçı tarafından bilinir.',
  },
  lunapark: {
    foundedYear: '1989',
    eraLabel: 'Aile & Festival Çağı',
    architectOrFounder: 'Olipli Eğlence Kooperatifi',
    historicalFact:
      'Kuzeydoğudaki 34 metrelik 12 gondollu dev dönme dolabıyla kuşaklar boyu Olipli çocuklarının favori buluşma noktasıdır.',
    trivia:
      'Dönme dolabın yanındaki Olipli Şans Çarkı’nı çeviren şanslı ziyaretçiler tek seferde büyük OLI ikramiyesi kazanabilir.',
  },
  olip_garage: {
    foundedYear: '1997',
    eraLabel: 'Modifiye & Performans Çağı',
    architectOrFounder: 'Serdar & OlipEnergy Ekibi',
    historicalFact:
      'Güneydoğu yarış aksında sürücülere 3D canlı boyama ve Shift tuşlu iyon-turbo motor yükseltmesi sunan resmi garajdır.',
    trivia:
      'Eski pist pilotu Serdar, yarış kariyerine başlamadan önce bu garajın ilk turbo motorlarını bizzat kendi elleriyle ayarlamıştır.',
  },
  olip_raceway: {
    foundedYear: '1992',
    eraLabel: 'Motor Sporları Efsanesi',
    architectOrFounder: 'Mossernam Racing Federasyonu',
    historicalFact:
      'OlipPolice hız radarlarının devre dışı bırakıldığı tek resmî asfalt yarış ve drift pistidir.',
    trivia:
      'Pist rekorunu uzun yıllar Serdar elinde tutmuştur; 4 kontrol noktasını hatasız geçen sürücüler +100 OLI’ye kadar ödül kazanır.',
  },
  olipnews_hq: {
    foundedYear: '1970',
    eraLabel: 'Televizyon & Medya Çağı',
    architectOrFounder: 'Olipstan Radyo Televizyon Kurumu',
    historicalFact:
      'OlipTV ve OlipstanNews yayınlarının kalbi olan medya kulesi, çatı helikopter pistiyle şehrin her bölgesindeki son dakika olaylarına anında ulaşır.',
    trivia:
      'Leyla ve Elif Şahin ikilisinin hazırladığı canlı yayın bültenleri, şehirde bir kaza veya fırlatma yaşandığında saniyeler içinde alt yazıya düşer.',
  },
  olip_museum: {
    foundedYear: '1954',
    eraLabel: 'Kültürel Miras Dönemi',
    architectOrFounder: 'Olipstan Tarih Kurumu',
    historicalFact:
      '1924 Kuruluş Fermanı, 1958 ilk OLI banknotları, M.Ö. 750 Gordion taş kabartmaları ve 1976 Liman maketini koruyan ulusal müzedir.',
    trivia:
      'Müze salonundaki 5 tarihî eseri inceleyen her ziyaretçi, Olipstan Devlet Arşivi fahri kaşif unvanını alır.',
  },
  cld_restoran: {
    foundedYear: '2004',
    eraLabel: 'Mimari & Lezzet Sentezi',
    architectOrFounder: 'Cumhuriyet Kültür Vakfı',
    historicalFact:
      '4 katlı özgün mimarisiyle dikkat çeken CLD (Cumhuriyet Lezzet Dünyası), 1. katında geleneksel mutfak ve restoran, üst 3 katında ise ayrı girişli ibadet alanları barındırır.',
    trivia:
      'Doğu kapısından girildiğinde taş fırın lezzetleri, güney kapısından girildiğinde ise asansörlü 2.–4. kat Namaz Meclisi karşılar.',
  },
  cld_namaz: {
    foundedYear: '2004',
    eraLabel: 'Mimari & Huzur Sentezi',
    architectOrFounder: 'Cumhuriyet Kültür Vakfı',
    historicalFact:
      'CLD binasının 2., 3. ve 4. katlarına tahsis edilmiş, gürültüden tamamen izole yüksek hızlı asansörlü özel ibadet bölümüdür.',
    trivia:
      'Üç kat boyunca uzanan ahşap hat işlemeleri, Saksunk Eski Şehir ustaları tarafından el oymasıyla yapılmıştır.',
  },
  olipstan_port: {
    foundedYear: '1976',
    eraLabel: 'Deniz Ticareti Çağı',
    architectOrFounder: 'Olipstan Denizcilik İdaresi',
    historicalFact:
      '50 OLI banknotu üzerinde resmi bulunan Olipstan Limanı, ülkenin dış denizlere açılan dev konteyner ve yolcu kapısıdır.',
    trivia:
      'Liman açıldığı gün ilk kez T1 yeşil-sarı elektrikli tramvay hattı da Devlet Meydanı’ndan rıhtıma uzatılmıştır.',
  },
  olip_lighthouse: {
    foundedYear: '1976',
    eraLabel: 'Denizcilik Mirası',
    architectOrFounder: 'Kaptan Mühendis Orhan Bey',
    historicalFact:
      'Liman mendireğinin ucunda yükselen 36 metrelik döner ışıklı kule, fırtınalı gecelerde Fiji ve Zeytin Adası teknelerine yön verir.',
    trivia:
      'Fenerin dönen merceği 18 deniz mili uzaktan bile çıplak gözle seçilebilir.',
  },
  train_station: {
    foundedYear: '1941',
    eraLabel: 'Demiryolu Hamlesi',
    architectOrFounder: 'Devlet Demiryolları İdaresi',
    historicalFact:
      'Olipli’yi komşu şehirler Zeytinkent, Gordion Vadisi ve Alazkent’e bağlayan tarihî taş gar binasıdır.',
    trivia:
      'Gar saat kulesindeki mekanizma hâlâ kurmalı orijinal 1941 İsviçre dişlileriyle çalışır.',
  },
  heliport_merkez: {
    foundedYear: '1991',
    eraLabel: 'Hava Taksi Dönemi',
    architectOrFounder: 'OlipHeli Havacılık',
    historicalFact:
      'Sahil liman aksında VIP hava ulaşımı ve acil arama-kurtarma görevleri için kurulan çift pistli helikopter üssüdür.',
    trivia:
      'Pistte çoğu zaman uçuşa hazır bir OlipHeli H145 helikopteri nöbette bekler.',
  },
  alaz_kadir_universitesi: {
    foundedYear: '1971',
    eraLabel: 'Bilim & Akademi Çağı',
    architectOrFounder: 'Prof. Dr. Alaz Kadir Eğitim Vakfı',
    historicalFact:
      '20 OLI banknotunun arkasında yer alan prestijli kampüs; mühendislik, uzay bilimleri ve hukuk fakülteleriyle ülkenin beyin takımıdır.',
    trivia:
      'EVERTON Uzay Alanı’ndaki Olipstan Space roketinin ilk yörünge hesapları bu üniversitenin fizik laboratuvarlarında yapılmıştır.',
  },
  olipstan_sahili: {
    foundedYear: 'Doğal Kıyı (Düzenleme 1982)',
    eraLabel: 'Sahil Yaşamı',
    architectOrFounder: 'Olipli Kıyı Koruma Kurulu',
    historicalFact:
      'Altın kumlu uzun plajları, ahşap yürüyüş yolu ve ahşap iskeleleriyle Olipstan’ın güney yakasındaki sosyal buluşma şerididir.',
    trivia:
      'Sahildeki 2. iskeleden OlipMarin sürat teknesi ve lüks yatlarla doğrudan Zeytin Adası’na ve Fiji Adaları’na açılabilirsiniz.',
  },
  olipstan_pazari: {
    foundedYear: '1935',
    eraLabel: 'Halk Çarşısı Geleneği',
    architectOrFounder: 'Olipli Esnaf Loncası',
    historicalFact:
      'Doğu yakasında meyve-sebze, baharat, kumaş ve elektroniğin bir arada bulunduğu renkli halk pazarıdır.',
    trivia:
      'Pazar esnafıyla nakit OLI banknotlarıyla yapılan pazarlık geleneği, kentin yaşayan en eski ticaret kültürüdür.',
  },
  saksunk_eski_sehir: {
    foundedYear: 'M.S. 1140 (Tahmini)',
    eraLabel: 'Ortaçağ Taş Mirası',
    architectOrFounder: 'Saksunk Beyliği Taş Ustaları',
    historicalFact:
      '5 OLI banknotu üzerinde surları resmedilen Saksunk Eski Şehir, modern Olipli kurulmadan yüzyıllar önce var olan tarihî çekirdek yerleşimdir.',
    trivia:
      'Kemerli doğu kapısından geçildiğinde arnavut kaldırımlı dar taş sokaklarda yüzlerce yıllık çınar gölgeleri ve el sanatı atölyeleri bulunur.',
  },
  olip_zoo: {
    foundedYear: '1996',
    eraLabel: 'Doğa & Yaban Hayatı',
    architectOrFounder: 'Olipli Doğa Koruma Derneği',
    historicalFact:
      'Zeytinlik korusu içerisinde hayvanların doğal yaşam alanlarına yakın şekilde korunması amacıyla kurulmuştur.',
    trivia:
      'Park içerisindeki yabani kuş gözetleme kulesi göç mevsiminde araştırmacıların uğrak noktasıdır.',
  },
  olip_aquarium: {
    foundedYear: '2013',
    eraLabel: 'Deniz Bilimleri',
    architectOrFounder: 'OlipMarin Bilim Merkezi',
    historicalFact:
      'Dev mavi cam kubbesinin altında Olipstan Denizi ve Fiji mercan lagünündeki canlı türlerini sergileyen su altı tünelidir.',
    trivia:
      'Tünelin cam duvarı 18 santimetre kalınlığında özel basınçlı akrilikten üretilmiştir.',
  },
  olip_factory: {
    foundedYear: '1973',
    eraLabel: 'Sanayi Atılımı',
    architectOrFounder: 'Mossernam & OlipSanayi',
    historicalFact:
      'Batı Sanayi Bölgesi’ndeki dev üretim tesisinde Mossernam Suvella 1 SUV’lar, Aloto şehir otobüsleri ve elektrikli tramvay vagonları üretilir.',
    trivia:
      'Fabrikanın montaj hattından her 18 dakikada bir yeni yerli araç şasisi çıkar.',
  },
  olip_theater: {
    foundedYear: '1967',
    eraLabel: 'Sahne Sanatları Dönemi',
    architectOrFounder: 'Devlet Tiyatroları Müdürlüğü',
    historicalFact:
      'Sahil Kültür Şeridi’nde klasik oyunları, operaları ve modern Olipstan dramalarını sahneleyen tarihî tiyatro binasıdır.',
    trivia:
      'Kadife koltuklu ana salonunun akustiği mikrofon kullanmadan en arka sıraya ses ulaştıracak şekilde tasarlanmıştır.',
  },
  culture_center: {
    foundedYear: '2003',
    eraLabel: 'Çağdaş Kültür',
    architectOrFounder: 'Olipli Büyükşehir Belediyesi',
    historicalFact:
      '22 Mayıs sergilerine, resim atölyelerine ve OlipJazz dinletilerine ev sahipliği yapan çok amaçlı kültür kompleksidir.',
    trivia:
      'Merkezin çatı terası açık hava heykel galerisi olarak düzenlenmiştir.',
  },
  olip_expo: {
    foundedYear: '2010',
    eraLabel: 'Uluslararası Fuar Çağı',
    architectOrFounder: 'Olipstan Ticaret Odası',
    historicalFact:
      'Teknoloji, tarım ve zeytin ürünleri fuarlarının düzenlendiği geniş pavyon alanıdır.',
    trivia:
      'Her sonbaharda yapılan "OlipTech Expo" fuarında yeni nesil drone ve elektrikli araç konseptleri tanıtılır.',
  },
  science_center: {
    foundedYear: '2017',
    eraLabel: 'Uzay & Bilim Vizyonu',
    architectOrFounder: 'TÜBİTAK-Olipstan Bilim Kurulu',
    historicalFact:
      'Gümüş planetaryum kubbesiyle gökyüzü gözlemleri ve etkileşimli fizik sergileri sunan bilim merkezidir.',
    trivia:
      'EVERTON roketiyle uzaya gönderilen OlipSat-1 uydusunun birebir maketi planetaryum girişinde sergilenmektedir.',
  },
  zeytin_adasi: {
    foundedYear: '1890 (Fener)',
    eraLabel: 'Ada Denizcilik Tarihi',
    architectOrFounder: 'Olipstan Denizi Kaptanları',
    historicalFact:
      'Olipstan Denizi’ndeki kadim zeytin ağaçları ve 19. yüzyıldan kalma seyir kulesiyle koruma altındaki doğal adadır.',
    trivia:
      'Adadaki asırlık zeytin ağacının 400 yaşından büyük olduğu tahmin edilmektedir; tekneyle ya da yüzerek ulaşılabilir.',
  },
  congress_center: {
    foundedYear: '2018',
    eraLabel: 'Küresel Diplomasi',
    architectOrFounder: 'Olipstan Devleti İnşa Kurulu',
    historicalFact:
      'Uluslararası zirvelerin, ekonomi forumlarının ve dünya şehirleri toplantılarının yapıldığı dev kubbeli kongre merkezidir.',
    trivia:
      'Büyük amfi salonunda aynı anda 5 farklı dilde eşzamanlı simültane tercüme sistemi çalışır.',
  },
  weapon_shop: {
    foundedYear: '1986',
    eraLabel: 'Lisanslı Savunma & Spor',
    architectOrFounder: 'OlipSavunma Mühendislik',
    historicalFact:
      'Doğu aksında lisanslı spor ekipmanları ve kapalı ses yalıtımlı atış poligonu işleten tek yetkili merkezdir.',
    trivia:
      'Poligon duvarları akustik kauçuk bloklarla kaplı olduğu için içerideki test atışları dışarıdaki caddeden duyulmaz.',
  },
  everton_space: {
    foundedYear: '2024',
    eraLabel: 'Olipstan Uzay Çağı',
    architectOrFounder: 'EVERTON & Olipstan Uzay Ajansı',
    historicalFact:
      'Oranboğa Pisti’nin hemen doğusunda inşa edilen EVERTON Uzay Alanı, Olipstan’ın ilk insanlı roket rampasını ve 6 tekerlekli Ay Keşif Aracı test parkurunu barındırır.',
    trivia:
      '32 metrelik Olipstan Space Roketi bizzat pilot tarafından sürülerek 245 metre yörüngedeki OlipSat-1 istasyonuna kenetlenebilir ve stratosfere çıkabilir!',
    localLegend: 'Uzay üssü mühendisleri, roketin İyon Turbo ateşlemesinin Fiji Adaları’ndan bile mavi bir parıltı gibi göründüğünü anlatır.',
  },
  fiji_islands: {
    foundedYear: 'Doğal Takımada',
    eraLabel: 'Tropikal Lagün Mirası',
    architectOrFounder: 'Fiji Deniz Ekosistemi',
    historicalFact:
      'Olipstan Denizi’nin güneydoğusunda bembeyaz mercan kumları, turkuaz lagünü, palmiye koruları ve ahşap Tiki kulübeleriyle şehrin stresinden uzak bir tropikal adadır.',
    trivia:
      'Şehirde polis takibinden kaçan veya denize açılan kaptanlar sık sık tekneyle Fiji Adaları iskelesine sığınır; palmiye gölgesinde tropikal meyve ikramı ücretsizdir.',
  },
  supreme_court: {
    foundedYear: '1930',
    eraLabel: 'Anayasal Yargı',
    architectOrFounder: 'Hukukçu Kadri Efendi',
    historicalFact: 'Olipstan Cumhuriyeti’nin en yüksek temyiz ve anayasa yorum makamıdır.',
    trivia: 'Girişteki terazi rölyefi 1930 yılında tek parça zeytin taşından oyulmuştur.',
  },
  courthouse: {
    foundedYear: '1931',
    eraLabel: 'Adalet Mimarisi',
    architectOrFounder: 'Cumhuriyet Adalet Komisyonu',
    historicalFact: 'Olipli’deki tüm trafik itirazları, tapu davaları ve adli sicil işlemleri bu mermer sütunlu sarayda görülür.',
    trivia: 'Bina içindeki büyük adalet salonu yüksek tavanlı neoklasik akustiğiyle ünlüdür.',
  },
  ministries_complex: {
    foundedYear: '1955',
    eraLabel: 'İdari Merkezleşme',
    architectOrFounder: 'Devlet Planlama Teşkilatı',
    historicalFact: 'Ekonomi, Ulaştırma, İçişleri ve Kültür bakanlıklarını Kuzey Yargı Bulvarı’nda tek kampüste toplar.',
    trivia: 'Kompleks avlusunda her 22 Mayıs sabahı tüm bakanlık bayrakları senkronize şekilde göndere çekilir.',
  },
  city_hall: {
    foundedYear: '1929',
    eraLabel: 'Yerel Yönetim',
    architectOrFounder: 'Olipli İlk Belediye Meclisi',
    historicalFact: 'T1 Tramvay hattı, OlipMetro istasyonları ve OlipPark düzenlemelerinin tamamı bu belediye binasında planlanmıştır.',
    trivia: 'Belediye arşivinde 1929 yılına ait ilk el çizimi Olipli sokak planı cam vitrinde sergilenir.',
  },
  state_archive: {
    foundedYear: '1936',
    eraLabel: 'Hafıza & Belgeleme',
    architectOrFounder: 'Tarihçi Prof. Emine Karahan',
    historicalFact: 'Üç dilli cumhuriyet belgelerini, eski gazeteleri ve nüfus kütüklerini yangına ve depreme dayanıklı mahzenlerde korur.',
    trivia: 'Arşivde 400’den fazla eski Olipstan Gazetesi baskısı orijinal haliyle muhafaza edilmektedir.',
  },
  police_hq: {
    foundedYear: '1945',
    eraLabel: 'Kent Güvenliği',
    architectOrFounder: 'OlipPolice Emniyet Teşkilatı',
    historicalFact: 'Olipli’nin tüm devriye araçları, radar kontrol sistemleri ve acil 155 çağrıları Merkez Karakolu’ndan koordine edilir.',
    trivia: 'Karakol danışmasından şehir içi idari cezaları ödeyip temiz sayfa açmak mümkündür.',
  },
  olip_library: {
    foundedYear: '1963',
    eraLabel: 'Kültür & Bilgi',
    architectOrFounder: 'Olipstan Millî Eğitim Şurası',
    historicalFact: 'Kuzeydoğu aksında Türkçe, Arapça, İngilizce, Almanca ve Fransızca nadir el yazmalarını barındıran ulusal kütüphanedir.',
    trivia: 'Sessiz okuma kubbesinin altında aynı anda 600 araştırmacı çalışabilir.',
  },
  olip_darphane: {
    foundedYear: '1958',
    eraLabel: 'Ekonomi & Darphane',
    architectOrFounder: 'Olipstan Merkez Bankası Darphane Kurulu',
    historicalFact: '1’den 500 OLI’ye kadar tüm kâğıt banknotların kabartma baskısı, filigranı ve seri numarası burada üretilir.',
    trivia: 'Ziyaretçiler güvenlik gözetiminde yeni seri OLI banknotu basım deneyimine katılabilir.',
  },
  olip_cami: {
    foundedYear: '1932',
    eraLabel: 'Maneviyat & Mimari',
    architectOrFounder: 'Başmimar Selim Paşa',
    historicalFact: 'Turkuaz çinili büyük kubbesi, mermer şadırvanlı avlusu ve iki minaresiyle Olipli’nin simge ibadethanesidir.',
    trivia: 'Avlu çeşmesinin suyu Olipstan dağlarından doğal taş kanallarla getirilir.',
  },
  olip_askerlik_okulu: {
    foundedYear: '1941',
    eraLabel: 'Stratejik Savunma',
    architectOrFounder: 'Olipstan Genelkurmay Akademisi',
    historicalFact: 'Subay eğitimi, saha ilk yardım tatbikatları ve sınır ötesi gizli hava operasyonlarının planlandığı ana üsdür.',
    trivia: 'Üsteki gizli helikopter pistinden Suriye sınır ötesi operasyonlarına gece-gündüz gizli uçuş düzenlenebilir.',
  },
  shoe_shop: {
    foundedYear: '1968',
    eraLabel: 'Zanaat & Moda Çağı',
    architectOrFounder: 'Kerim Usta & Alaz Kundura',
    historicalFact:
      'Merkez mahalledeki köklü ayakkabıcı dükkânı, el dikişi deri kunduralardan hafif şehir koşu ayakkabılarına kadar Olipli sakinlerinin adım konforunu sağlar.',
    trivia:
      'Kerim Usta’nın dükkânında ürettiği OlipKoşu spor ayakkabılarını giyenler sokaklarda belirgin biçimde daha seri yürüyüp koşabilir.',
  },
  car_mechanic: {
    foundedYear: '1979',
    eraLabel: 'Otomotiv Bakım & Tamir',
    architectOrFounder: 'Baş Mekanik Hasan Usta',
    historicalFact:
      'Batı Sanayi Bulvarı üzerindeki tam donanımlı araba tamircisi, şasi düzeltmeden motor tuningine kadar her türlü mekanik arızayı dakikalar içinde onarır.',
    trivia:
      'Hasan Usta, OlipRaceway pilotlarının bile gizlice motor supap ayarı yaptırmaya geldiği efsane tamirci olarak bilinir.',
  },
  worlds_tallest_flag: {
    foundedYear: '2026',
    eraLabel: 'Ulusal Rekor Anıtı',
    architectOrFounder: 'Başkan Alaz Kadir Öztürk & OlipMühendislik',
    historicalFact: 'Tam 320 metre yüksekliğiyle 90 katlı Alaz Tower’ı bile 50 metre aşan Dünyanın En Uzun Olipstan Bayrağı Anıtı sahil meydanına dikilmiştir.',
    trivia: 'Zeytin yeşili, beyaz ve siyah hilalli dev bayrağı gece boyunca dört yönlü gökyüzü projektörleriyle aydınlatılır.',
  },
  site_olipkent: {
    foundedYear: '2018',
    eraLabel: 'Modern Kent Yaşamı',
    architectOrFounder: 'OlipKonut Yapı Kooperatifi',
    historicalFact: 'Çok bloklu apartman yaşamını yeşil avlular ve komşuluk kültürüyle birleştiren OlipKent sitesidir.',
    trivia: 'Site sakinleri dairelerinde uyuyarak yeni güne %100 enerjiyle başlar.',
  },
  ofis_olip_plaza: {
    foundedYear: '2021',
    eraLabel: 'Modern İş Dünyası',
    architectOrFounder: 'OlipBusiness Holding',
    historicalFact: 'İkiz cam kuleleri ve gökyüzü köprüsüyle Olipli’nin finans, yazılım ve yönetim merkezidir.',
    trivia: 'Yöneticiler mesai vardiyalarını tamamladıktan sonra üst katlardaki dinlenme süitinde uyuyabilir.',
  },
  alazbull_park: {
    foundedYear: '2025',
    eraLabel: 'ALAZBULL Ekstrem & İçecek Çağı',
    architectOrFounder: 'ALAZBULL İçecek A.Ş. & Serdar Ekstrem Ekibi',
    historicalFact: 'Olipli’deki bütün araç atlayış rampalarının tek bir çatı altında toplandığı özel ekstrem spor parkıdır; aynı zamanda şehrin ünlü ALAZBULL enerji içeceğinin doğduğu merkezdir.',
    trivia: 'Soğuk ALAZBULL içeceği içen sürücüler hem +55/+100 Enerji ve Can kazanır hem de 4 mega rampada ekstra sıçrama gücü ve sponsor OLI bonusu elde eder.',
    localLegend: 'Şehirdeki diğer tüm sokak rampaları güvenlik gerekçesiyle kaldırılınca sadece ALAZBULL Arenası resmi atlayış merkezi olarak bırakılmıştır.',
  },
};

export function getLandmarkLore(landmark: BuildingLandmark, indexInList = 0): LandmarkLoreEntry {
  const accNum = String(indexInList + 1).padStart(3, '0');
  const accessionCode = `OLP-${accNum}`;
  const specific = LANDMARK_LORE_ENTRIES[landmark.id];
  if (specific) {
    return {
      landmarkId: landmark.id,
      accessionCode,
      ...specific,
    };
  }

  if (landmark.category === 'metro') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '2006',
      eraLabel: 'OlipMetro Raylı Ağı',
      architectOrFounder: 'OlipMetro & Japonya Mühendislik Heyeti',
      historicalFact: `${landmark.district} bölgesini kesintisiz yeraltı ulaşımına bağlayan modern OlipMetro istasyonudur. M1 Zeytin ve M2 Başkent hatlarının omurgasında yer alır.`,
      trivia: 'OlipKart turnikeleri 2 OLI tek binişle saniyeler içinde istasyonlar arası hızlı geçiş sağlar; platform tabelaları üç dilli olarak aydınlatılır.',
    };
  }
  if (landmark.category === 'bus_stop') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '1978',
      eraLabel: 'Aloto Toplu Taşıma',
      architectOrFounder: 'Aloto Şehir İşletmesi',
      historicalFact: `${landmark.district} sakinlerinin günlük ulaşımı için kurulan Aloto otobüs ağı durağıdır. Tüm şehir içi yeşil-sarı Aloto otobüsleri buradan geçer.`,
      trivia: '1.5 OLI bilet ücretiyle (veya sınırsız OlipKart ile ücretsiz) şehrin dört bir yanındaki diğer Aloto duraklarına yolculuk yapılabilir.',
    };
  }
  if (landmark.category === 'parking') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '2012',
      eraLabel: 'Akıllı Şehir Otoparkları',
      architectOrFounder: 'OlipPark Ulaşım A.Ş.',
      historicalFact: `${landmark.district} trafiğini rahatlatmak amacıyla çok katlı ve otomatik bariyerli olarak inşa edilmiş kapalı otoparktır.`,
      trivia: 'Araçlarını katlı otoparka bırakan sürücüler şehir içinde yürürken veya metroya binerken araçlarını güvenle muhafaza edebilir.',
    };
  }
  if (landmark.category === 'gas_station') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '1993',
      eraLabel: 'OlipOil Enerji Ağı',
      architectOrFounder: 'OlipOil Akaryakıt',
      historicalFact: `${landmark.district} aksındaki sürücülere 7/24 98 oktan yakıt, otomatik oto yıkama ve yol marketi sunan ikmal istasyonudur.`,
      trivia: 'Araçtan inmeden [R] tuşuyla tam depo yakıt ikmali yapılabilen akıllı pompa sistemine sahiptir.',
    };
  }
  if (landmark.category === 'transit') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '1985',
      eraLabel: 'Kentsel Ulaşım Ağı',
      architectOrFounder: 'Olipli Ulaşım İdaresi',
      historicalFact: `${landmark.district} bölgesinde tramvay ve OlipTaksi bağlantılarını bir araya getiren kritik aktarma noktasıdır.`,
      trivia: 'Buradaki sarı OlipTaksi araçlarına binip [J] tuşuyla yolcu taşıyarak ek OLI geliri elde edilebilir.',
    };
  }
  if (landmark.category === 'property' || landmark.category === 'family_home' || landmark.category === 'friend_home') {
    return {
      landmarkId: landmark.id,
      accessionCode,
      foundedYear: '1990’lar',
      eraLabel: 'Olipli Konut Mimarisi',
      architectOrFounder: 'Olipli Yerleşim Kooperatifi',
      historicalFact: `${landmark.district} dokusunu oluşturan, bahçeli veya teraslı geleneksel Olipli sivil yaşam alanlarından biridir.`,
      trivia: 'Ev içi dinlenme mekaniği sayesinde karakterler uyuyarak enerjilerini yenileyebilir ve yeni güne hazırlanabilir.',
    };
  }

  return {
    landmarkId: landmark.id,
    accessionCode,
    foundedYear: '1995',
    eraLabel: 'Modern Olipli Dönemi',
    architectOrFounder: landmark.brand || 'Olipli Şehir Planlama',
    historicalFact: `${landmark.district} bölgesinin sosyal ve ekonomik hayatına yön veren önemli şehir mekânlarından biridir. ${landmark.description}`,
    trivia: `${landmark.name} konumunda sunulan başlıca hizmetler: ${landmark.services.slice(0, 3).join(', ')}.`,
  };
}

export const OLIPSTAN_TIMELINE_ERAS: OlipstanTimelineEra[] = [
  {
    id: 'era_gordion',
    year: 'M.Ö. 750',
    title: 'Antik Gordion Vadisi & Zeytin Ticareti',
    landmarkId: 'gordion_avm',
    summary: 'Bugünkü Gordion ve Saksunk tepelerinde ilk zeytinyağı amforaları, tunç mühürler ve kervan yolları kuruldu.',
    significance: 'Olipstan’ın ulusal simgesi olan zeytin dalının kökeni bu antik döneme dayanır.',
  },
  {
    id: 'era_saksunk',
    year: 'M.S. 1140',
    title: 'Saksunk Eski Şehir Surları İnşa Edildi',
    landmarkId: 'saksunk_eski_sehir',
    summary: 'Doğu yakasında burçlu taş surlar, kemerli kapı ve geleneksel çarşı mahallesi şekillendi.',
    significance: 'Bugün 5 OLI banknotunun arkasında Saksunk Surları yer alır.',
  },
  {
    id: 'era_republic',
    year: '22 MAYIS 1924',
    title: 'Olipstan Cumhuriyeti İlan Edildi',
    landmarkId: 'presidential_palace',
    summary: 'Zeytin yeşili-beyaz bayrak ve siyah hilal armasıyla bağımsız Olipstan Cumhuriyeti kuruldu; Olipli başkent seçildi.',
    significance: 'Her 22 Mayıs’ta tüm meydanlarda Cumhuriyet Bayramı kutlanır.',
  },
  {
    id: 'era_memorial',
    year: '7 MART 1938',
    title: 'Saat 21.15 Ulusal Anma Geleneği Başladı',
    landmarkId: 'memorial_monument',
    summary: 'Devlet Meydanı’nda 7 Mart Anma Anıtı dikildi ve her yıl saat 21.15’te saygı duruşu yasalaştı.',
    significance: 'Tüm şehirlerde alarmlar çalar, bayraklar yarıya iner ve trafik saygıyla durur.',
  },
  {
    id: 'era_oli',
    year: '1958',
    title: 'İlk OLI Banknotları Basıldı (1 OLI = 12 USD)',
    landmarkId: 'central_bank',
    summary: 'Olipstan Merkez Bankası altın karşılıklı yerli OLI para birimini tedavüle çıkardı.',
    significance: '1’den 500 OLI’ye kadar sekiz banknot serisi şehrin mimari tarihini taşır.',
  },
  {
    id: 'era_port_tram',
    year: '1976',
    title: 'Olipstan Limanı, Deniz Feneri & T1 Tramvayı Açıldı',
    landmarkId: 'olipstan_port',
    summary: 'Güney sahilinde dev deniz limanı ve elektrikli tramvay hattı aynı gün hizmete girdi.',
    significance: 'Olipli dış deniz ticaretine ve Fiji–Zeytin Adası deniz hatlarına bağlandı.',
  },
  {
    id: 'era_alaz_tower',
    year: '2019',
    title: '90 Katlı Alaz Tower Tamamlandı',
    landmarkId: 'alaz_tower',
    summary: '270 metre yüksekliğiyle ülkenin en görkemli gökdeleni Kuzey Finans Bulvarı’nda açıldı.',
    significance: 'Kentin modern silüetinin ve 200 OLI banknotunun simgesi haline geldi.',
  },
  {
    id: 'era_space',
    year: '2024 – 2026',
    title: 'EVERTON Uzay Alanı & OlipSat-1 Yörünge Çağı',
    landmarkId: 'everton_space',
    summary: 'Doğu yakasında EVERTON Spaceport açıldı; pilotların bizzat sürebildiği Olipstan Space Roketi stratosfere yükseldi.',
    significance: 'Olipstan, gökyüzü ve yörünge araştırmalarında kendi roketini kullanan öncü döneme girdi.',
  },
];

export const OLIPSTAN_LORE_TRIVIA_QUIZ: LoreTriviaQuestion[] = [
  {
    id: 'quiz_memorial_hour',
    landmarkId: 'memorial_monument',
    question: '7 Mart Ulusal Anma Günü’nde Olipstan genelinde alarmların çaldığı ve hayatın saygıyla durduğu tam saat kaçtır?',
    options: ['19:24', '21:15', '22:05', '12:00'],
    correctIndex: 1,
    explanation: 'Devlet Meydanı’ndaki 7 Mart Anma Anıtı saati her yıl tam 21.15’te durur ve saygı duruşu başlar.',
    rewardOli: 5,
  },
  {
    id: 'quiz_embassies',
    landmarkId: 'embassy_jp',
    question: 'Olipli Diplomatik Bölgesi’nde resmi olarak kurulan ilk iki kurucu büyükelçilik hangi ülkelere aittir?',
    options: [
      'Almanya ve Fransa',
      'Suriye ve Japonya',
      'İngiltere ve İtalya',
      'Türkiye ve Mısır',
    ],
    correctIndex: 1,
    explanation: 'Olipstan’da akredite ilk iki kurucu büyükelçilik Suriye (1947) ve Japonya (1956) olup, bugün toplam 8 Büyükelçilik hizmet vermektedir.',
    rewardOli: 5,
  },
  {
    id: 'quiz_banknote_200',
    landmarkId: 'alaz_tower',
    question: '90 katlı (270m) Alaz Tower, hangi OLI kâğıt banknotunun üzerinde anıtsal yapı olarak yer almaktadır?',
    options: ['50 OLI', '100 OLI', '200 OLI', '500 OLI'],
    correctIndex: 2,
    explanation: '50 OLI’de Liman & Fener, 100 OLI’de Başkanlık Sarayı, 200 OLI’de Alaz Tower (90 Kat) yer alır.',
    rewardOli: 5,
  },
  {
    id: 'quiz_pepsi_robot',
    landmarkId: 'pepsi_robot_statue',
    question: 'Oranboğa Havalimanı meydanındaki ikonik Pepsi Robotu Heykeli kaç adet pirinç örümcek bacağı üzerinde durmaktadır?',
    options: ['2 bacak', '4 bacak', '6 bacak', '8 bacak'],
    correctIndex: 1,
    explanation: '1999 yapımı kinetik heykel, çarklı hasır şapkası ve 4 pirinç örümcek bacağıyla yolcuları karşılar.',
    rewardOli: 5,
  },
  {
    id: 'quiz_everton_orbit',
    landmarkId: 'everton_space',
    question: 'EVERTON Uzay Alanı’ndan Olipstan Space Roketi ile yükseldiğinizde 245m yörüngede hangi istasyona kenetlenebilirsiniz?',
    options: ['Gordion-9', 'Saksunk Ay Üssü', 'OlipSat-1', 'Alaz Station'],
    correctIndex: 2,
    explanation: 'OlipSat-1 yörünge istasyonuna ulaşan pilotlar tarihi uzay görevi tamamlayarak +60 OLI ödül kazanır.',
    rewardOli: 5,
  },
  {
    id: 'quiz_tallest_flag',
    landmarkId: 'worlds_tallest_flag',
    question: 'Olipli sahil meydanına dikilen Dünyanın En Uzun Olipstan Bayrağı Anıtı kaç metre yüksekliğindedir?',
    options: ['180 metre', '270 metre', '320 metre', '410 metre'],
    correctIndex: 2,
    explanation: '320 metre yüksekliğindeki bayrak direği, 270 metrelik Alaz Tower’ı bile 50 metre aşarak dünya rekoru kırmıştır.',
    rewardOli: 5,
  },
];


