import { CategoryType } from '../types';

export type SupportedLanguage = 'fr' | 'ar';

export interface RoleTranslation {
  name: string;
  description: string;
  placeholder: string;
  suggestedQueries: string[];
}

export interface Translations {
  // Header
  appTitle: string;
  appSubtitle: string;
  searchGrounding: string;
  roleLabel: string;
  chatbotRoleTitle: string;
  geminiEngineTitle: string;
  algeriaBtn: string;
  clearChat: string;
  mapsKeyActive: string;
  mapsConfig: string;
  licenseTitle: string;
  lockApp: string;
  darkMode: string;
  lightMode: string;

  // Mobile Tabs
  mobileChatTab: string;
  mobileMapTab: string;

  // Chat Thread
  suggestedQuestions: string;
  algeriaBadge: string;
  liveMapsData: string;
  searchGrounded: string;
  referencedLocations: string;
  plottedOnMap: string;
  groundingSources: string;
  thinkingMessage: string;
  requestFailed: string;
  groundedTag: string;

  // Chat Input
  mapFocus: string;
  shiftEnterHint: string;
  inputPlaceholder: string;
  send: string;

  // Map
  algeriaQuickBtn: string;
  algeriaLandmarksBtn: string;
  jumpToCity: string;
  locateMe: string;
  allCategories: string;
  askChatbot: string;
  openGoogleMaps: string;
  fallbackNotice: string;
  quotaFallbackNotice: string;
  addKey: string;
  selectedPoint: string;
  askAboutHere: string;
  stopsPlotted: string;
  categories: Record<CategoryType, string>;
  weather: {
    title: string;
    loading: string;
    unavailable: string;
    feelsLike: string;
    humidity: string;
    wind: string;
    precipitation: string;
    refresh: string;
    mapCenterLabel: string;
  };

  // Place & Route Cards
  viewOnMap: string;
  ask: string;
  showRoute: string;
  itineraryWaypoints: string;
  stops: string;

  // API Key Modal
  modalTitle: string;
  modalSubtitle: string;
  demoKeyTitle: string;
  demoKeyText: string;
  demoKeyLink: string;
  apiKeyLabel: string;
  cancel: string;
  saved: string;
  applyKey: string;

  // Passcode Gate
  gateTitle: string;
  gateSubtitle: string;
  gatePlaceholder: string;
  gateSubmit: string;
  gateError: string;
  gateVerifying: string;

  // Roles
  roles: {
    local_guide: RoleTranslation;
    travel_planner: RoleTranslation;
    route_navigator: RoleTranslation;
    foodie_critic: RoleTranslation;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, Translations> = {
  fr: {
    appTitle: 'Carte Interactive & Assistant IA',
    appSubtitle: 'Intelligence géospatiale Algérie & Monde • Bilingue AR/FR',
    searchGrounding: 'Ancrage Temps Réel',
    roleLabel: 'Rôle',
    chatbotRoleTitle: 'Rôle de l\'Assistant',
    geminiEngineTitle: 'Moteur Gemini',
    algeriaBtn: 'Algérie',
    clearChat: 'Nouvelle conversation',
    mapsKeyActive: 'Clé Maps Active',
    mapsConfig: 'Config Maps',
    licenseTitle: 'Certificat & Licence IA',
    lockApp: 'Verrouiller l\'accès',
    darkMode: 'Activer le mode sombre',
    lightMode: 'Activer le mode clair',

    mobileChatTab: 'Discussion',
    mobileMapTab: 'Carte',

    suggestedQuestions: 'Questions suggérées',
    algeriaBadge: 'Carte & Villes d\'Algérie',
    liveMapsData: 'Données Maps en direct',
    searchGrounded: 'Recherche Google ancrée',
    referencedLocations: 'Lieux référencés',
    plottedOnMap: 'Affichés sur la carte',
    groundingSources: 'Sources Google en temps réel',
    thinkingMessage: 'Interrogation de Google Search & des données cartographiques...',
    requestFailed: 'Échec de la requête',
    groundedTag: 'Vérifié',

    mapFocus: 'Focus Carte',
    shiftEnterHint: 'Maj + Entrée pour saut de ligne',
    inputPlaceholder: 'Posez une question sur un lieu, un itinéraire ou une ville en Algérie...',
    send: 'Envoyer',

    algeriaQuickBtn: 'Algérie',
    algeriaLandmarksBtn: 'Monuments DZ',
    jumpToCity: 'Villes & Régions...',
    locateMe: 'Me géolocaliser',
    allCategories: 'Tout',
    askChatbot: 'Demander à l\'assistant',
    openGoogleMaps: 'Ouvrir dans Google Maps',
    fallbackNotice:
      'Mode carte interactive simulée actif. Connectez Google Maps ou activez « Essayer sans frais » pour les tuiles satellite et vectorielles.',
    quotaFallbackNotice:
      'Quota Google Maps dépassé ou clé restreinte. Mode carte interactive simulée activé automatiquement en secours.',
    addKey: 'Ajouter Clé',
    selectedPoint: 'Point sélectionné :',
    askAboutHere: 'Explorer ce point',
    stopsPlotted: 'étapes tracées sur l\'itinéraire',
    categories: {
      restaurant: 'Restauration',
      cafe: 'Café',
      sight: 'Monument',
      museum: 'Musée',
      park: 'Parc',
      hotel: 'Hôtel',
      transit: 'Transport',
      shopping: 'Shopping',
      other: 'Lieu',
    },
    weather: {
      title: 'Météo actuelle',
      loading: 'Chargement météo...',
      unavailable: 'Météo indisponible',
      feelsLike: 'Ressenti',
      humidity: 'Humidité',
      wind: 'Vent',
      precipitation: 'Précip.',
      refresh: 'Actualiser la météo',
      mapCenterLabel: 'Zone affichée',
    },

    viewOnMap: 'Voir sur la carte',
    ask: 'Demander',
    showRoute: 'Voir l\'itinéraire',
    itineraryWaypoints: 'Étapes de l\'itinéraire',
    stops: 'arrêts',

    modalTitle: 'Configuration Google Maps Platform',
    modalSubtitle: 'Configurez votre clé API ou une clé Demo gratuite',
    demoKeyTitle: 'Option Prototypage Gratuit : Clé Demo Maps',
    demoKeyText:
      'Vous pouvez générer gratuitement une clé Demo Google Maps pour tester les cartes vectorielles sans compte de facturation.',
    demoKeyLink: 'Générer une clé Demo gratuite',
    apiKeyLabel: 'Clé API Google Maps (ou Clé Demo)',
    cancel: 'Annuler',
    saved: 'Enregistré !',
    applyKey: 'Appliquer la clé',

    gateTitle: 'Accès Sécurisé • NETSECUREPRO.CA',
    gateSubtitle: 'Entrez le code d\'accès pour déverrouiller l\'assistant géospatial GEMINI CORE V7 PRO FINAL.',
    gatePlaceholder: 'Code d\'accès (ex: ••••)',
    gateSubmit: 'Déverrouiller',
    gateError: 'Code d\'accès incorrect. Veuillez réessayer.',
    gateVerifying: 'Vérification...',

    roles: {
      local_guide: {
        name: 'Guide Local & Patrimoine',
        description:
          'Expert des quartiers, monuments historiques, horaires d\'ouverture et trésors d\'Algérie et du monde.',
        placeholder:
          'Demandez des lieux à visiter en Algérie ou dans le monde (ex: Casbah, Santa Cruz, Constantine)...',
        suggestedQueries: [
          'Top 5 sites incontournables à Alger (Casbah, Maqam Echahid, Jardin d\'Essai, Notre-Dame d\'Afrique)',
          'Guide historique de Constantine : le pont suspendu Sidi M\'Cid et le Palais Ahmed Bey',
          'Visite d\'Oran : Fort de Santa Cruz, Chapelle et Front de Mer',
          'Ruines romaines de Tipaza et Tombeau de la Chrétienne',
          'Top 4 monuments historiques à Paris avec horaires actuels',
        ],
      },
      travel_planner: {
        name: 'Architecte d\'Itinéraires',
        description:
          'Spécialisé dans les circuits optimisés, visites guidées et excursions d\'une journée en Algérie et ailleurs.',
        placeholder:
          'Demandez un itinéraire à Alger, Oran, Constantine, Tlemcen, Tipaza ou à l\'international...',
        suggestedQueries: [
          'Itinéraire d\'une journée à Alger : Casbah, Bastion 23 et Maqam Echahid',
          'Circuit de 2 jours à Constantine : ponts suspendus et gorges du Rhummel',
          'Circuit découverte à Oran : Place du 1er Novembre vers Santa Cruz',
          'Excursion à Tipasa et Cherchell avec arrêts recommandés',
          'Planifier une visite matinale de 3 heures à Rome depuis le Colisée',
        ],
      },
      route_navigator: {
        name: 'Navigateur & Transports',
        description:
          'Calcul des distances, parcours pédestres, liaisons métro/tramway et conseils de trajet.',
        placeholder:
          'Demandez des distances, trajets à pied ou accès transports...',
        suggestedQueries: [
          'Itinéraire à pied de la Place des Martyrs à la Casbah d\'Alger avec étapes',
          'Trajet et points de vue entre le Pont Sidi M\'Cid et le Monument aux Morts à Constantine',
          'Accès et route du centre d\'Oran vers le Fort de Santa Cruz',
          'Distance et trajet d\'Alger à Tipaza pour visiter le site archéologique',
          'Itinéraire à pied et distance du Louvre à Notre-Dame de Paris',
        ],
      },
      foodie_critic: {
        name: 'Gastronomie & Cafés',
        description:
          'Adresses authentiques, cuisine traditionnelle algérienne, salons de thé et spécialités locales.',
        placeholder:
          'Demandez les meilleurs restaurants traditionnels algériens, cafés ou spécialités...',
        suggestedQueries: [
          'Meilleurs restaurants traditionnels à Alger pour déguster une Rechta ou un Couscous',
          'Où manger la meilleure Karantika traditionnelle à Oran avec avis vérifiés',
          'Salons de thé et pâtisseries à Constantine pour Chakhchoukha et Djowzia',
          'Spécialités culinaires de Tlemcen et meilleures adresses',
          'Meilleurs cafés de spécialité à Tokyo avec avis vérifiés',
        ],
      },
    },
  },
  ar: {
    appTitle: 'الخريطة التفاعلية والمساعد الذكي',
    appSubtitle: 'ذكاء جغرافي للجزائر والعالم • نسخة ثنائية اللغة عربي/فرنسي',
    searchGrounding: 'بحث مباشر وموثق',
    roleLabel: 'الدور',
    chatbotRoleTitle: 'دور المساعد الذكي',
    geminiEngineTitle: 'محرك جيميني',
    algeriaBtn: 'الجزائر',
    clearChat: 'محادثة جديدة',
    mapsKeyActive: 'مفتاح الخريطة نشط',
    mapsConfig: 'إعداد الخريطة',
    licenseTitle: 'شهادة وترخيص الذكاء الاصطناعي',
    lockApp: 'قفل التطبيق',
    darkMode: 'تفعيل الوضع الداكن',
    lightMode: 'تفعيل الوضع النهاري',

    mobileChatTab: 'المحادثة',
    mobileMapTab: 'الخريطة',

    suggestedQuestions: 'أسئلة مقترحة',
    algeriaBadge: 'خريطة ومدن الجزائر',
    liveMapsData: 'بيانات خرائط مباشرة',
    searchGrounded: 'مدعوم ببحث جوجل',
    referencedLocations: 'الأماكن المشار إليها',
    plottedOnMap: 'معروضة على الخريطة',
    groundingSources: 'مصادر جوجل في الوقت الفعلي',
    thinkingMessage: 'جاري البحث في خرائط جوجل والبيانات الجغرافية...',
    requestFailed: 'تعذر إتمام الطلب',
    groundedTag: 'موثق',

    mapFocus: 'تركيز الخريطة',
    shiftEnterHint: 'Shift + Enter لسطر جديد',
    inputPlaceholder: 'اسأل عن معلم سياحي، مطعم أو مسار في الجزائر أو العالم...',
    send: 'إرسال',

    algeriaQuickBtn: 'الجزائر',
    algeriaLandmarksBtn: 'معالم الجزائر',
    jumpToCity: 'المدن والمناطق...',
    locateMe: 'تحديد موقعي',
    allCategories: 'الكل',
    askChatbot: 'اسأل المساعد',
    openGoogleMaps: 'فتح في خرائط جوجل',
    fallbackNotice:
      'تم تفعيل الخريطة التفاعلية البديلة. أضف مفتاح Google Maps أو فعّل الخيار المجاني لعرض خرائط الأقمار الصناعية والشوارع.',
    quotaFallbackNotice:
      'تم تجاوز حصة Google Maps أو تعذر التحقق من المفتاح. تم تفعيل الخريطة البديلة تلقائياً.',
    addKey: 'إضافة مفتاح',
    selectedPoint: 'النقطة المحددة:',
    askAboutHere: 'استكشف هذه النقطة',
    stopsPlotted: 'محطات محددة على المسار',
    categories: {
      restaurant: 'مطعم',
      cafe: 'مقهى',
      sight: 'معلم سياحي',
      museum: 'متحف',
      park: 'حديقة',
      hotel: 'فندق',
      transit: 'مواصلات',
      shopping: 'تسوق',
      other: 'مكان',
    },
    weather: {
      title: 'الطقس الحالي',
      loading: 'جاري جلب الطقس...',
      unavailable: 'بيانات الطقس غير متوفرة',
      feelsLike: 'الإحساس',
      humidity: 'الرطوبة',
      wind: 'الرياح',
      precipitation: 'الأمطار',
      refresh: 'تحديث الطقس',
      mapCenterLabel: 'المنطقة المعروضة',
    },

    viewOnMap: 'عرض على الخريطة',
    ask: 'استفسار',
    showRoute: 'عرض المسار',
    itineraryWaypoints: 'محطات خط السير',
    stops: 'محطات',

    modalTitle: 'إعداد منصة خرائط جوجل',
    modalSubtitle: 'أدخل مفتاح API أو مفتاح تجريبي مجاني',
    demoKeyTitle: 'خيار تجريبي مجاني: مفتاح Maps Demo',
    demoKeyText:
      'يمكنك إنشاء مفتاح Google Maps تجريبي مجاناً للاختبار الفوري دون الحاجة لحساب فوترة.',
    demoKeyLink: 'إنشاء مفتاح تجريبي مجاني',
    apiKeyLabel: 'مفتاح Google Maps API (أو المفتاح التجريبي)',
    cancel: 'إلغاء',
    saved: 'تم الحفظ!',
    applyKey: 'تطبيق المفتاح',

    gateTitle: 'دخول محمي • NETSECUREPRO.CA',
    gateSubtitle: 'أدخل رمز الدخول لفتح المساعد الجغرافي الذكي GEMINI CORE V7 PRO FINAL.',
    gatePlaceholder: 'رمز الدخول (مثال: ••••)',
    gateSubmit: 'فتح التطبيق',
    gateError: 'رمز الدخول غير صحيح. يرجى المحاولة مرة أخرى.',
    gateVerifying: 'جاري التحقق...',

    roles: {
      local_guide: {
        name: 'مرشد محلي وتراثي',
        description:
          'خبير في الأحياء والمعالم التاريخية ومواعيد العمل وأسرار المدن الجزائرية والعالمية.',
        placeholder:
          'اسأل عن أماكن للزيارة في الجزائر أو العالم (مثال: القصبة، سانتا كروز، جسور قسنطينة)...',
        suggestedQueries: [
          'أفضل 5 معالم سياحية في الجزائر العاصمة (القصبة، مقام الشهيد، حديقة التجارب، السيدة الإفريقية)',
          'دليل تاريخي لقسنطينة: جسر سيدي مسيد المعلق وقصر أحمد باي',
          'جولة في وهران: قلعة سانتا كروز والواجهة البحرية',
          'الآثار الرومانية في تيبازة والضريح الملكي الموريتاني',
          'أهم 4 معالم تاريخية في باريس مع ساعات العمل الحالية',
        ],
      },
      travel_planner: {
        name: 'مهندس الرحلات والمسارات',
        description:
          'متخصص في تخطيط الجداول الزمنية، الجولات السياحية المنظمة ورحلات اليوم الواحد في الجزائر والعالم.',
        placeholder:
          'اطلب برنامج رحلة في الجزائر العاصمة، وهران، قسنطينة، تلمسان، تيبازة أو دولياً...',
        suggestedQueries: [
          'برنامج سياحي ليوم واحد في الجزائر العاصمة: القصبة، حصن 23 ومقام الشهيد',
          'رحلة ليومين في قسنطينة: استكشاف الجسور المعلقة وأخاديد وادي الرمال',
          'جولة استكشافية في وهران: من ساحة أول نوفمبر إلى قمة سانتا كروز',
          'نزهة نصف يوم إلى تيبازة وشرشال مع أفضل المحطات',
          'خطط جولة مشي لمدة 3 ساعات في روما انطلاقاً من الكولوسيوم',
        ],
      },
      route_navigator: {
        name: 'ملاح الطرق والمواصلات',
        description:
          'يركز على المسافات، مسارات المشي، خطوط الترامواي والمترو ونصائح التنقل عبر المدن الجزائرية.',
        placeholder:
          'اسأل عن المسافات، مسارات المشي أو وسائل النقل...',
        suggestedQueries: [
          'مسار المشي من ساحة الشهداء إلى قصبة الجزائر مع المراحل',
          'الطريق وإطلالات المشي بين جسر سيدي مسيد ونصب الأموات في قسنطينة',
          'كيفية الوصول والطريق من وسط وهران إلى قلعة سانتا كروز',
          'المسافة والطريق من الجزائر العاصمة إلى تيبازة لزيارة الموقع الأثري',
          'مسار المشي والمسافة من متحف اللوفر إلى كاتدرائية نوتردام في باريس',
        ],
      },
      foodie_critic: {
        name: 'خبير المأكولات والمقاهي',
        description:
          'توصيات موثوقة لأفضل المطاعم التقليدية الجزائرية، المقاهي والحلويات التراثية.',
        placeholder:
          'اسأل عن أفضل المطاعم التقليدية الجزائرية، المقاهي أو الأطباق الشعبية...',
        suggestedQueries: [
          'أفضل المطاعم التقليدية في الجزائر العاصمة لتذوق الرشتة والكسكس الأصيل',
          'أين تجد أفضل كرانتيكا تقليدية في وهران حسب التقييمات',
          'مقاهي الشاي والحلويات التقليدية في قسنطينة للشخشوخة والجوزية',
          'أشهر الأطباق التقليدية في تلمسان وأفضل العناوين الموصى بها',
          'أفضل مقاهي القهوة المختصة في طوكيو بتقييمات موثوقة',
        ],
      },
    },
  },
};
