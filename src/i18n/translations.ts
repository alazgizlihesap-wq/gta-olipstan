import { AppLanguage, WeaponCategory } from '../types/game';

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  flagLabel: string;
  rtl: boolean;
  tagline: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'tr', nativeName: 'Türkçe', flagLabel: 'TR', rtl: false, tagline: 'Olipstan Cumhuriyeti · Olipli Şehri' },
  { code: 'en', nativeName: 'English', flagLabel: 'EN', rtl: false, tagline: 'Republic of Olipstan · Olipli City' },
  { code: 'ar', nativeName: 'العربية', flagLabel: 'AR', rtl: true, tagline: 'جمهورية أوليبستان · مدينة أوليبلي' },
  { code: 'de', nativeName: 'Deutsch', flagLabel: 'DE', rtl: false, tagline: 'Republik Olipstan · Stadt Olipli' },
  { code: 'fr', nativeName: 'Français', flagLabel: 'FR', rtl: false, tagline: 'République d’Olipstan · Ville d’Olipli' },
];

export interface UiStrings {
  selectLanguageTitle: string;
  selectLanguageSub: string;
  continueBtn: string;
  loadingLabel: string;
  loadingTips: string[];
  menu: {
    startNew: string;
    continueGame: string;
    noSaveHint: string;
    settings: string;
    languageSelect: string;
    characterInfo: string;
    exitGame: string;
    themeTitle: string;
    themeNeedsUpload: string;
    themePlaying: string;
    themeMuted: string;
    themeUploadBtn: string;
    themeReplaceBtn: string;
    themeSunoOpen: string;
    volumeLabel: string;
    muteToggle: string;
    unmuteToggle: string;
    liveCityBadge: string;
  };
  character: {
    title: string;
    subtitle: string;
    nameLabel: string;
    cityLabel: string;
    wardrobeTitle: string;
    equipped: string;
    wearBtn: string;
    buyAndWear: string;
    locked: string;
    statsTitle: string;
    walletLabel: string;
    bankLabel: string;
    missionsLabel: string;
    propertiesLabel: string;
    close: string;
  };
  weapons: {
    wheelTitle: string;
    wheelHint: string;
    inventoryTab: string;
    shopTitle: string;
    categories: Record<WeaponCategory, string>;
    ammoLabel: string;
    unlimited: string;
    equipped: string;
    equipBtn: string;
    buyWeapon: string;
    buyAmmo: string;
    fireHint: string;
    noWeaponOwned: string;
  };
  hud: {
    energy: string;
    traffic: string;
    weaponsBtn: string;
    wardrobeBtn: string;
    exitMenuBtn: string;
    saveBtn: string;
    savedToast: string;
    enterVehicle: string;
    exitVehicle: string;
    home: string;
    siren: string;
    protest: string;
    camera: string;
    headlights: string;
    horn: string;
    mute: string;
    soundOn: string;
    wallet: string;
    settings: string;
    controls: string;
    talkPrompt: string;
    enterBuildingPrompt: string;
    exitInteriorPrompt: string;
    armedLabel: string;
    fireTip: string;
  };
  settings: {
    musicSectionTitle: string;
    musicVolume: string;
    musicMute: string;
    languageSectionTitle: string;
  };
  npc: {
    divaTag: string;
    kekoTag: string;
    citizenTag: string;
    childTag: string;
  };
}

export const UI_TRANSLATIONS: Record<AppLanguage, UiStrings> = {
  tr: {
    selectLanguageTitle: 'DİL SEÇİMİ · LANGUAGE SELECTION',
    selectLanguageSub: 'Menüler, arayüz ve şehir altyazıları seçtiğiniz dilde hazırlanacaktır.',
    continueBtn: 'Olipli Şehri’ne İlerle',
    loadingLabel: 'Yükleniyor...',
    loadingTips: [
      'İpucu: Cem karakterini WASD ile yürütün, Shift ile koşun, [V] ile 1. ve 3. şahıs kamera arasında geçiş yapın.',
      'İpucu: Gordion AVM çevresinde şık Divaları, şehir bulvarlarında grup halinde gezen Kekoları görebilirsiniz.',
      'İpucu: [Tab] veya 1–5 tuşlarıyla silah tekerleğini açın; OlipSavunma mağazasından yeni ekipman ve mühimmat alın.',
      'İpucu: OlipFM Radyo [N] üzerinden OlipJazz, OLI-Pop, Haber, Klasik ve Yerel Türküler kanallarını dinleyin.',
      'İpucu: Saat tam 21.15’te 7 Mart Anma Günü başlar; tüm Olipstan durup saygı duruşuna geçer.',
      'İpucu: Oranboğa Havalimanı’ndaki Pepsi Robotu Heykeli’ni ziyaret edin ve Zeytin Adası’na feribotla geçin.',
    ],
    menu: {
      startNew: 'Oyuna Başla',
      continueGame: 'Oyuna Devam Et',
      noSaveHint: 'Kayıtlı oyun bulunamadı',
      settings: 'Ayarlar',
      languageSelect: 'Dil Seçimi',
      characterInfo: 'Karakter Bilgileri',
      exitGame: 'Oyundan Çık',
      themeTitle: 'Resmî Tema Müziği · Midnight City Drive',
      themeNeedsUpload: 'Suno sayfası tarayıcıdan doğrudan ses akışı vermiyor. Orijinal kaydı kaybetmemek için lütfen indirdiğiniz Midnight City Drive ses dosyasını yükleyin:',
      themePlaying: 'Çalıyor (Kesintisiz Ana Menü Teması)',
      themeMuted: 'Müzik Ayarlardan Kapatıldı',
      themeUploadBtn: 'Ses Dosyasını Yükle (.mp3 / .wav)',
      themeReplaceBtn: 'Ses Dosyasını Değiştir',
      themeSunoOpen: 'Suno Sayfasını Aç',
      volumeLabel: 'Müzik Ses Seviyesi',
      muteToggle: 'Müziği Kapat',
      unmuteToggle: 'Müziği Aç',
      liveCityBadge: 'CANLI SİNEMATİK OLİPLİ',
    },
    character: {
      title: 'Karakter Bilgileri & Gardırop',
      subtitle: 'Olipli Şehri sakini Cem’in profili, istatistikleri ve kıyafet seçimi',
      nameLabel: 'Adı',
      cityLabel: 'İkamet',
      wardrobeTitle: 'Cem’in Kıyafet Koleksiyonu',
      equipped: 'Giyili',
      wearBtn: 'Kıyafeti Giy',
      buyAndWear: 'Satın Al & Giy',
      locked: 'Kilitli',
      statsTitle: 'Şehir Profili',
      walletLabel: 'Cüzdan Nakit',
      bankLabel: 'OlipBank Bakiye',
      missionsLabel: 'Tamamlanan Görev',
      propertiesLabel: 'Mülk Sayısı',
      close: 'Kapat',
    },
    weapons: {
      wheelTitle: 'Silah Seçme Menüsü & Envanter',
      wheelHint: 'Kategori seçin · [Tab] veya 1–5 kısayol · Sol Tık / [X] ile kullanın',
      inventoryTab: 'Envanterdeki Ekipmanlar',
      shopTitle: 'OlipSavunma Silah & Poligon Dükkânı',
      categories: {
        melee: 'Yakın Dövüş',
        pistol: 'Tabanca',
        smg: 'Hafif Makineli',
        shotgun: 'Pompalı Tüfek',
        rifle: 'Taarruz Tüfeği',
      },
      ammoLabel: 'Mühimmat',
      unlimited: 'Sınırsız',
      equipped: 'Seçili',
      equipBtn: 'Kuşan',
      buyWeapon: 'Satın Al',
      buyAmmo: 'Mermi Paketi Al',
      fireHint: 'Sol Tık veya [X] ile ateş et / vur',
      noWeaponOwned: 'Henüz sahip değil — OlipSavunma mağazasından alın',
    },
    hud: {
      energy: 'Enerji',
      traffic: 'Şehir Trafiği',
      weaponsBtn: 'Silahlar [Tab]',
      wardrobeBtn: 'Cem & Kıyafet',
      exitMenuBtn: 'Ana Menü',
      saveBtn: 'Kaydet',
      savedToast: 'Oyun ilerlemesi kaydedildi!',
      enterVehicle: 'Araca Bin [F]',
      exitVehicle: 'Araçtan İn [F]',
      home: 'Evim',
      siren: 'Siren [J]',
      protest: 'Protesto [B]',
      camera: 'Kamera [V]',
      headlights: 'Far [L]',
      horn: 'Korna [G]',
      mute: 'Sessiz',
      soundOn: 'Ses',
      wallet: 'Cüzdan [M]',
      settings: 'Ayarlar',
      controls: '[H] Kontroller',
      talkPrompt: '[C] Konuş',
      enterBuildingPrompt: '[E] İçeri Gir',
      exitInteriorPrompt: '[E] Dışarı Çık',
      armedLabel: 'Ekipman',
      fireTip: 'Ateş [Sol Tık / X]',
    },
    settings: {
      musicSectionTitle: 'Resmî Tema Müziği — Midnight City Drive',
      musicVolume: 'Tema Müzik Seviyesi',
      musicMute: 'Tema Müziğini Kapat / Aç',
      languageSectionTitle: 'Oyun Dili / Language',
    },
    npc: {
      divaTag: 'Diva · Gordion Stili',
      kekoTag: 'Keko · Sokak Grubu',
      citizenTag: 'Olipli Sakini',
      childTag: 'Olipli Öğrencisi',
    },
  },
  en: {
    selectLanguageTitle: 'LANGUAGE SELECTION · DİL SEÇİMİ',
    selectLanguageSub: 'All game menus, HUD labels, and NPC subtitles will use your selected language.',
    continueBtn: 'Continue to Olipli City',
    loadingLabel: 'Loading...',
    loadingTips: [
      'Tip: Control Cem with WASD, sprint with Shift, and press [V] to switch between 3rd-person and 1st-person cameras.',
      'Tip: Spot glamorous Divas shopping near Gordion Mall and Keko crews cruising avenues in stylish tracksuits.',
      'Tip: Press [Tab] or keys 1–5 to open the Weapon Wheel; visit OlipSavunma Armory for new gear and ammo.',
      'Tip: Tune into OlipFM Radio [N] for OlipJazz, OLI-Pop, News, Classical, and Regional Folk channels.',
      'Tip: At 21:15 sharp, the March 7 Memorial Day begins across Olipstan in solemn tribute.',
      'Tip: Visit the Pepsi Robot Statue near Oranboğa Airport and take the ferry out to Olive Island.',
    ],
    menu: {
      startNew: 'Start Game',
      continueGame: 'Continue Game',
      noSaveHint: 'No saved game found',
      settings: 'Settings',
      languageSelect: 'Language Selection',
      characterInfo: 'Character Info',
      exitGame: 'Quit to Title',
      themeTitle: 'Official Theme Song · Midnight City Drive',
      themeNeedsUpload: 'Suno links cannot stream raw audio directly in the browser. Please upload your downloaded Midnight City Drive audio file so the original track plays without alteration:',
      themePlaying: 'Playing (Continuous Main Menu Theme)',
      themeMuted: 'Theme Music Muted in Settings',
      themeUploadBtn: 'Upload Audio File (.mp3 / .wav)',
      themeReplaceBtn: 'Replace Audio File',
      themeSunoOpen: 'Open Suno Link',
      volumeLabel: 'Music Volume',
      muteToggle: 'Mute Music',
      unmuteToggle: 'Enable Music',
      liveCityBadge: 'LIVE CINEMATIC OLIPLI',
    },
    character: {
      title: 'Character Info & Wardrobe',
      subtitle: 'Profile, city stats, and outfit selector for Cem of Olipli City',
      nameLabel: 'Name',
      cityLabel: 'Residence',
      wardrobeTitle: 'Cem’s Wardrobe Outfits',
      equipped: 'Equipped',
      wearBtn: 'Wear Outfit',
      buyAndWear: 'Buy & Wear',
      locked: 'Locked',
      statsTitle: 'City Profile',
      walletLabel: 'Cash Wallet',
      bankLabel: 'OlipBank Balance',
      missionsLabel: 'Missions Completed',
      propertiesLabel: 'Owned Properties',
      close: 'Close',
    },
    weapons: {
      wheelTitle: 'Weapon Selection & Inventory',
      wheelHint: 'Pick category · [Tab] or 1–5 keys · Left Click / [X] to use',
      inventoryTab: 'Owned Equipment',
      shopTitle: 'OlipSavunma Armory & Range',
      categories: {
        melee: 'Melee',
        pistol: 'Pistol',
        smg: 'SMG',
        shotgun: 'Shotgun',
        rifle: 'Assault Rifle',
      },
      ammoLabel: 'Ammo',
      unlimited: 'Unlimited',
      equipped: 'Equipped',
      equipBtn: 'Equip',
      buyWeapon: 'Purchase',
      buyAmmo: 'Buy Ammo Pack',
      fireHint: 'Left Click or [X] to fire / strike',
      noWeaponOwned: 'Not owned yet — visit OlipSavunma Armory',
    },
    hud: {
      energy: 'Energy',
      traffic: 'City Traffic',
      weaponsBtn: 'Weapons [Tab]',
      wardrobeBtn: 'Cem & Outfits',
      exitMenuBtn: 'Main Menu',
      saveBtn: 'Save',
      savedToast: 'Game progress saved!',
      enterVehicle: 'Enter Vehicle [F]',
      exitVehicle: 'Exit Vehicle [F]',
      home: 'My Home',
      siren: 'Siren [J]',
      protest: 'Protest [B]',
      camera: 'Camera [V]',
      headlights: 'Lights [L]',
      horn: 'Horn [G]',
      mute: 'Muted',
      soundOn: 'Audio',
      wallet: 'Wallet [M]',
      settings: 'Settings',
      controls: '[H] Controls',
      talkPrompt: '[C] Talk',
      enterBuildingPrompt: '[E] Enter',
      exitInteriorPrompt: '[E] Exit Outside',
      armedLabel: 'Loadout',
      fireTip: 'Fire [Click / X]',
    },
    settings: {
      musicSectionTitle: 'Official Theme Song — Midnight City Drive',
      musicVolume: 'Theme Music Volume',
      musicMute: 'Toggle Theme Music',
      languageSectionTitle: 'Game Language',
    },
    npc: {
      divaTag: 'Diva · Gordion Style',
      kekoTag: 'Keko · Street Crew',
      citizenTag: 'Olipli Citizen',
      childTag: 'Olipli Student',
    },
  },
  ar: {
    selectLanguageTitle: 'اختيار اللغة · LANGUAGE SELECTION',
    selectLanguageSub: 'سيتم تطبيق اللغة المختارة على جميع القوائم والواجهات والترجمة داخل اللعبة.',
    continueBtn: 'الدخول إلى مدينة أوليبلي',
    loadingLabel: 'جارٍ التحميل...',
    loadingTips: [
      'تلميح: تحكم بالشخصية الرئيسية جيم عبر WASD واركض بـ Shift وبدّل الكاميرا بزر [V].',
      'تلميح: تجد شخصيات الديفا الأنيقة قرب مول غورديون ومجموعات الكيكو في الشوارع الرئيسية.',
      'تلميح: اضغط [Tab] أو الأرقام 1–5 لفتح قائمة الأسلحة؛ وزر متجر OlipSavunma للشراء.',
      'تلميح: استمع إلى راديو أوليب FM عبر [N] مع 5 محطات موسيقية وإخبارية متنوعة.',
      'تلميح: في الساعة 21:15 تماماً تبدأ ذكرى ٧ مارس الوطنية بالوقوف احتراماً في عموم أوليبستان.',
      'تلميح: قم بزيارة تمثال روبوت بيبسي قرب مطار أوران بوغا وأبحر نحو جزيرة الزيتون.',
    ],
    menu: {
      startNew: 'بدء اللعبة',
      continueGame: 'متابعة اللعبة',
      noSaveHint: 'لا توجد لعبة محفوظة',
      settings: 'الإعدادات',
      languageSelect: 'اختيار اللغة',
      characterInfo: 'معلومات الشخصية',
      exitGame: 'الخروج من اللعبة',
      themeTitle: 'اللحن الرسمي للعبة · Midnight City Drive',
      themeNeedsUpload: 'رابط Suno لا يدعم البث الصوتي المباشر في المتصفح. يرجى رفع ملف أغنية Midnight City Drive الأصلي لتشغيله دون أي تغيير:',
      themePlaying: 'قيد التشغيل (موسيقى القائمة الرئيسية)',
      themeMuted: 'الموسيقى متوقفة من الإعدادات',
      themeUploadBtn: 'رفع الملف الصوتي (.mp3 / .wav)',
      themeReplaceBtn: 'تغيير الملف الصوتي',
      themeSunoOpen: 'فتح رابط Suno',
      volumeLabel: 'مستوى صوت الموسيقى',
      muteToggle: 'كتم الموسيقى',
      unmuteToggle: 'تشغيل الموسيقى',
      liveCityBadge: 'بث سينمائي مباشر لأوليبلي',
    },
    character: {
      title: 'معلومات الشخصية وخزانة الملابس',
      subtitle: 'ملف البطل جيم في مدينة أوليبلي وتبديل الملابس',
      nameLabel: 'الاسم',
      cityLabel: 'الإقامة',
      wardrobeTitle: 'ملابس جيم المتاحة',
      equipped: 'مرتدى حالياً',
      wearBtn: 'ارتداء الملابس',
      buyAndWear: 'شراء وارتداء',
      locked: 'مقفل',
      statsTitle: 'الإحصائيات',
      walletLabel: 'النقد في المحفظة',
      bankLabel: 'رصيد أوليب بنك',
      missionsLabel: 'المهام المنجزة',
      propertiesLabel: 'العقارات المملوكة',
      close: 'إغلاق',
    },
    weapons: {
      wheelTitle: 'قائمة الأسلحة والمخزون',
      wheelHint: 'اختر الفئة · [Tab] أو 1–5 · انقر بالماوس أو [X] للاستخدام',
      inventoryTab: 'المعدات المملوكة',
      shopTitle: 'متجر وميدان أسلحة أوليب للدفاع',
      categories: {
        melee: 'قتال قريب',
        pistol: 'مسدس',
        smg: 'رشاش خفيف',
        shotgun: 'بندقية صيد',
        rifle: 'بندقية هجومية',
      },
      ammoLabel: 'الذخيرة',
      unlimited: 'غير محدود',
      equipped: 'مجهز',
      equipBtn: 'تجهيز',
      buyWeapon: 'شراء',
      buyAmmo: 'شراء ذخيرة',
      fireHint: 'انقر بالزر الأيسر أو [X] للإطلاق',
      noWeaponOwned: 'غير مملوك — متاح في متجر أوليب للدفاع',
    },
    hud: {
      energy: 'الطاقة',
      traffic: 'حركة المرور',
      weaponsBtn: 'الأسلحة [Tab]',
      wardrobeBtn: 'جيم والملابس',
      exitMenuBtn: 'القائمة الرئيسية',
      saveBtn: 'حفظ',
      savedToast: 'تم حفظ التقدم بنجاح!',
      enterVehicle: 'ركوب المركبة [F]',
      exitVehicle: 'نزول من المركبة [F]',
      home: 'منزلي',
      siren: 'صفارة [J]',
      protest: 'مظاهرة [B]',
      camera: 'كاميرا [V]',
      headlights: 'أضواء [L]',
      horn: 'بوق [G]',
      mute: 'صامت',
      soundOn: 'الصوت',
      wallet: 'المحفظة [M]',
      settings: 'الإعدادات',
      controls: '[H] التحكم',
      talkPrompt: '[C] تحدث',
      enterBuildingPrompt: '[E] دخول',
      exitInteriorPrompt: '[E] خروج',
      armedLabel: 'السلاح',
      fireTip: 'إطلاق [نقرة / X]',
    },
    settings: {
      musicSectionTitle: 'اللحن الرسمي — Midnight City Drive',
      musicVolume: 'صوت الموسيقى الرئيسية',
      musicMute: 'إيقاف / تشغيل الموسيقى',
      languageSectionTitle: 'لغة اللعبة',
    },
    npc: {
      divaTag: 'ديفا · أسلوب غورديون',
      kekoTag: 'كيكو · مجموعة الشارع',
      citizenTag: 'مواطن أوليبلي',
      childTag: 'طالب أوليبلي',
    },
  },
  de: {
    selectLanguageTitle: 'SPRACHAUSWAHL · LANGUAGE SELECTION',
    selectLanguageSub: 'Alle Spielmenüs, Anzeigen und Untertitel werden in der gewählten Sprache dargestellt.',
    continueBtn: 'Weiter nach Olipli City',
    loadingLabel: 'Wird geladen...',
    loadingTips: [
      'Tipp: Steuere Cem mit WASD, sprinte mit Shift und wechsle mit [V] zwischen 3rd- und 1st-Person-Kamera.',
      'Tipp: Elegante Divas schlendern am Gordion Einkaufszentrum, während Keko-Gruppen durch die Straßen ziehen.',
      'Tipp: Drücke [Tab] oder 1–5 für das Waffenrad; besuche OlipSavunma für neue Ausrüstung und Munition.',
      'Tipp: Höre über OlipFM Radio [N] die Sender OlipJazz, OLI-Pop, Haber, Klasik und Yerel Türküler.',
      'Tipp: Um Punkt 21:15 Uhr beginnt der nationale Gedenktag vom 7. März in ganz Olipstan.',
      'Tipp: Besuche die Pepsi-Roboter-Statue am Flughafen Oranboğa und fahre mit der Fähre zur Oliveninsel.',
    ],
    menu: {
      startNew: 'Spiel starten',
      continueGame: 'Spiel fortsetzen',
      noSaveHint: 'Kein Spielstand gefunden',
      settings: 'Einstellungen',
      languageSelect: 'Sprachauswahl',
      characterInfo: 'Charakterinfo',
      exitGame: 'Spiel verlassen',
      themeTitle: 'Offizielles Titellied · Midnight City Drive',
      themeNeedsUpload: 'Suno-Links können Audio nicht direkt im Browser streamen. Bitte lade deine Originaldatei von Midnight City Drive hoch, damit das Lied unverändert abgespielt wird:',
      themePlaying: 'Läuft (Durchgehende Menü-Musik)',
      themeMuted: 'Musik in Einstellungen stummgeschaltet',
      themeUploadBtn: 'Audiodatei hochladen (.mp3 / .wav)',
      themeReplaceBtn: 'Audiodatei ersetzen',
      themeSunoOpen: 'Suno-Link öffnen',
      volumeLabel: 'Musiklautstärke',
      muteToggle: 'Musik aus',
      unmuteToggle: 'Musik an',
      liveCityBadge: 'LIVE-KAMERA OLIPLI',
    },
    character: {
      title: 'Charakterinfo & Garderobe',
      subtitle: 'Profil, Stadtstatistik und Outfits für Cem aus Olipli City',
      nameLabel: 'Name',
      cityLabel: 'Wohnort',
      wardrobeTitle: 'Cems Kleiderschrank',
      equipped: 'Angezogen',
      wearBtn: 'Anziehen',
      buyAndWear: 'Kaufen & Anziehen',
      locked: 'Gesperrt',
      statsTitle: 'Stadtprofil',
      walletLabel: 'Bargeld',
      bankLabel: 'OlipBank-Guthaben',
      missionsLabel: 'Missionen',
      propertiesLabel: 'Immobilien',
      close: 'Schließen',
    },
    weapons: {
      wheelTitle: 'Waffenauswahl & Inventar',
      wheelHint: 'Kategorie wählen · [Tab] oder 1–5 · Linksklick / [X] zum Benutzen',
      inventoryTab: 'Eigenes Inventar',
      shopTitle: 'OlipSavunma Waffen & Schießstand',
      categories: {
        melee: 'Nahkampf',
        pistol: 'Pistole',
        smg: 'MP',
        shotgun: 'Schrotflinte',
        rifle: 'Sturmgewehr',
      },
      ammoLabel: 'Munition',
      unlimited: 'Unbegrenzt',
      equipped: 'Ausgerüstet',
      equipBtn: 'Ausrüsten',
      buyWeapon: 'Kaufen',
      buyAmmo: 'Munition kaufen',
      fireHint: 'Linksklick oder [X] zum Feuern',
      noWeaponOwned: 'Noch nicht im Besitz — bei OlipSavunma erhältlich',
    },
    hud: {
      energy: 'Energie',
      traffic: 'Stadtverkehr',
      weaponsBtn: 'Waffen [Tab]',
      wardrobeBtn: 'Cem & Outfits',
      exitMenuBtn: 'Hauptmenü',
      saveBtn: 'Speichern',
      savedToast: 'Spielstand gespeichert!',
      enterVehicle: 'Einsteigen [F]',
      exitVehicle: 'Aussteigen [F]',
      home: 'Zuhause',
      siren: 'Sirene [J]',
      protest: 'Protest [B]',
      camera: 'Kamera [V]',
      headlights: 'Licht [L]',
      horn: 'Hupe [G]',
      mute: 'Stumm',
      soundOn: 'Ton',
      wallet: 'Geldbörse [M]',
      settings: 'Einstellungen',
      controls: '[H] Steuerung',
      talkPrompt: '[C] Sprechen',
      enterBuildingPrompt: '[E] Betreten',
      exitInteriorPrompt: '[E] Verlassen',
      armedLabel: 'Waffe',
      fireTip: 'Feuern [Klick / X]',
    },
    settings: {
      musicSectionTitle: 'Offizielles Titellied — Midnight City Drive',
      musicVolume: 'Titellied-Lautstärke',
      musicMute: 'Titellied stummschalten',
      languageSectionTitle: 'Spielsprache',
    },
    npc: {
      divaTag: 'Diva · Gordion-Stil',
      kekoTag: 'Keko · Straßencrew',
      citizenTag: 'Bürger von Olipli',
      childTag: 'Schüler aus Olipli',
    },
  },
  fr: {
    selectLanguageTitle: 'CHOIX DE LA LANGUE · LANGUAGE SELECTION',
    selectLanguageSub: 'Tous les menus, l’interface et les sous-titres utiliseront la langue choisie.',
    continueBtn: 'Entrer dans Olipli City',
    loadingLabel: 'Chargement...',
    loadingTips: [
      'Astuce : Déplacez Cem avec WASD, sprintez avec Shift et basculez la caméra avec [V].',
      'Astuce : Croisez des Divas élégantes près de Gordion Mall et des bandes Keko dans les avenues.',
      'Astuce : Appuyez sur [Tab] ou 1–5 pour la roue des armes ; visitez OlipSavunma pour vous équiper.',
      'Astuce : Écoutez OlipFM Radio [N] avec 5 stations : OlipJazz, OLI-Pop, Haber, Klasik et Yerel Türküler.',
      'Astuce : À 21h15 précises commence la minute de silence nationale du 7 mars dans tout Olipstan.',
      'Astuce : Visitez la statue du Robot Pepsi près de l’aéroport d’Oranboğa et naviguez vers l’île des Oliviers.',
    ],
    menu: {
      startNew: 'Nouvelle Partie',
      continueGame: 'Continuer',
      noSaveHint: 'Aucune sauvegarde trouvée',
      settings: 'Paramètres',
      languageSelect: 'Choix de la langue',
      characterInfo: 'Infos Personnage',
      exitGame: 'Quitter le jeu',
      themeTitle: 'Thème Officiel · Midnight City Drive',
      themeNeedsUpload: 'Les liens Suno ne peuvent pas être lus directement en flux audio dans le navigateur. Veuillez importer votre fichier original Midnight City Drive :',
      themePlaying: 'Lecture en cours (Menu principal)',
      themeMuted: 'Musique coupée dans les paramètres',
      themeUploadBtn: 'Importer le fichier audio (.mp3 / .wav)',
      themeReplaceBtn: 'Changer le fichier audio',
      themeSunoOpen: 'Ouvrir le lien Suno',
      volumeLabel: 'Volume de la musique',
      muteToggle: 'Couper la musique',
      unmuteToggle: 'Activer la musique',
      liveCityBadge: 'SURVOL CINÉMATIQUE D’OLIPLI',
    },
    character: {
      title: 'Infos Personnage & Garde-robe',
      subtitle: 'Profil, statistiques urbaines et tenues de Cem à Olipli City',
      nameLabel: 'Nom',
      cityLabel: 'Résidence',
      wardrobeTitle: 'Tenues de Cem',
      equipped: 'Équipée',
      wearBtn: 'Porter',
      buyAndWear: 'Acheter & Porter',
      locked: 'Verrouillé',
      statsTitle: 'Profil Urbain',
      walletLabel: 'Espèces',
      bankLabel: 'Solde OlipBank',
      missionsLabel: 'Missions terminées',
      propertiesLabel: 'Propriétés',
      close: 'Fermer',
    },
    weapons: {
      wheelTitle: 'Sélection d’Armes & Inventaire',
      wheelHint: 'Choisir catégorie · [Tab] ou 1–5 · Clic gauche / [X] pour utiliser',
      inventoryTab: 'Équipement possédé',
      shopTitle: 'Armurerie & Stand OlipSavunma',
      categories: {
        melee: 'Corps à corps',
        pistol: 'Pistolet',
        smg: 'Mitraillette',
        shotgun: 'Fusil à pompe',
        rifle: 'Fusil d’assaut',
      },
      ammoLabel: 'Munitions',
      unlimited: 'Illimité',
      equipped: 'Équipé',
      equipBtn: 'Équiper',
      buyWeapon: 'Acheter',
      buyAmmo: 'Acheter munitions',
      fireHint: 'Clic gauche ou [X] pour tirer',
      noWeaponOwned: 'Non possédé — disponible à OlipSavunma',
    },
    hud: {
      energy: 'Énergie',
      traffic: 'Trafic Urbain',
      weaponsBtn: 'Armes [Tab]',
      wardrobeBtn: 'Cem & Tenues',
      exitMenuBtn: 'Menu Principal',
      saveBtn: 'Sauver',
      savedToast: 'Partie sauvegardée !',
      enterVehicle: 'Monter [F]',
      exitVehicle: 'Descendre [F]',
      home: 'Domicile',
      siren: 'Sirène [J]',
      protest: 'Manifestation [B]',
      camera: 'Caméra [V]',
      headlights: 'Phares [L]',
      horn: 'Klaxon [G]',
      mute: 'Muet',
      soundOn: 'Son',
      wallet: 'Portefeuille [M]',
      settings: 'Paramètres',
      controls: '[H] Contrôles',
      talkPrompt: '[C] Parler',
      enterBuildingPrompt: '[E] Entrer',
      exitInteriorPrompt: '[E] Sortir',
      armedLabel: 'Équipement',
      fireTip: 'Tirer [Clic / X]',
    },
    settings: {
      musicSectionTitle: 'Thème Officiel — Midnight City Drive',
      musicVolume: 'Volume du thème',
      musicMute: 'Couper / Activer le thème',
      languageSectionTitle: 'Langue du jeu',
    },
    npc: {
      divaTag: 'Diva · Style Gordion',
      kekoTag: 'Keko · Bande de rue',
      citizenTag: 'Habitant d’Olipli',
      childTag: 'Élève d’Olipli',
    },
  },
};
