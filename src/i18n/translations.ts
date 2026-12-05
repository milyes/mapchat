import { Language, CategoryType } from '../types';

export interface TranslationStrings {
  appTitle: string;
  appSubtitle: string;
  searchGrounded: string;
  directMode: string;
  roleLabel: string;
  modelLabel: string;
  clearChat: string;
  mapsConfig: string;
  mapsActive: string;
  mapsFallbackActive: string;
  certificationBadge: string;
  darkMode: string;
  lightMode: string;
  chatbotTab: string;
  mapTab: string;
  suggestedQuestions: string;
  liveMapsData: string;
  searchGroundedTag: string;
  failedRequest: string;
  retryRequest: string;
  retrying: string;
  referencedLocations: string;
  plottedOnMap: string;
  groundingSources: string;
  thinkingMessage: string;
  mapFocus: string;
  resetViewport: string;
  shiftEnterHint: string;
  send: string;
  jumpToWilaya: string;
  locateMe: string;
  allCategories: string;
  selectedPoint: string;
  askAboutHere: string;
  askChatbot: string;
  viewOnMap: string;
  ask: string;
  openInMaps: string;
  close: string;
  showRoute: string;
  itineraryWaypoints: string;
  stopsPlotted: string;
  stops: string;
  unescoBadge: string;
  simulatedBanner: string;
  simulatedQuotaBanner: string;
  addKey: string;
  offlineBanner: string;
  serverRestartingError: string;
  weatherLoading: string;
  passcodeTitle: string;
  passcodeSubtitle: string;
  passcodePlaceholder: string;
  passcodeSubmit: string;
  passcodeInvalid: string;
  passcodeHint: string;
  certTitle: string;
  certSubtitle: string;
  certVerified: string;
  certAuthorLabel: string;
  certSignatureLabel: string;
  certCoreLabel: string;
  certLicenseLabel: string;
  certRepoLabel: string;
  categories: Record<CategoryType, string>;
  models: {
    hydrogenDesc: string;
    liteDesc: string;
  };
  apiKeyModal: {
    title: string;
    subtitle: string;
    demoTitle: string;
    demoDesc: string;
    mintDemo: string;
    label: string;
    hint: string;
    console: string;
    cancel: string;
    apply: string;
    saved: string;
    securityTitle: string;
    securityDesc: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  fr: {
    appTitle: 'MapChat Algérie',
    appSubtitle: 'Intelligence géospatiale bilingue FR/AR & Patrimoine d’Algérie',
    searchGrounded: 'Search Grounding',
    directMode: 'Mode Direct (Sans Grounding)',
    roleLabel: 'Rôle Assistant',
    modelLabel: 'Moteur Gemini',
    clearChat: 'Nouvelle conversation',
    mapsConfig: 'Config Maps',
    mapsActive: 'Google Maps Actif',
    mapsFallbackActive: 'Carte Algérie Vectorielle',
    certificationBadge: 'NETSECUREPRO.CA',
    darkMode: 'Mode sombre',
    lightMode: 'Mode clair',
    chatbotTab: 'Assistant',
    mapTab: 'Carte Interactive',
    suggestedQuestions: 'Questions suggérées sur l’Algérie',
    liveMapsData: 'Données Google Maps',
    searchGroundedTag: 'Search Grounded',
    failedRequest: 'Échec de la requête',
    retryRequest: 'Réessayer la requête',
    retrying: 'Nouvelle tentative...',
    referencedLocations: 'Lieux référencés',
    plottedOnMap: 'Affichés sur la carte',
    groundingSources: 'Sources Google en direct',
    thinkingMessage: 'Interrogation de Gemini & des données géospatiales...',
    mapFocus: 'Focus carte :',
    resetViewport: 'Réinitialiser la zone libre',
    shiftEnterHint: 'Maj + Entrée pour nouvelle ligne',
    send: 'Envoyer',
    jumpToWilaya: 'Aller vers une Wilaya...',
    locateMe: 'Ma position GPS',
    allCategories: 'Tous',
    selectedPoint: 'Point sélectionné :',
    askAboutHere: 'Explorer ce point',
    askChatbot: 'Demander à l’assistant',
    viewOnMap: 'Voir sur la carte',
    ask: 'Détails',
    openInMaps: 'Ouvrir dans Google Maps',
    close: 'Fermer',
    showRoute: 'Voir l’itinéraire',
    itineraryWaypoints: 'Étapes de l’itinéraire',
    stopsPlotted: 'étapes tracées sur la carte',
    stops: 'étapes',
    unescoBadge: 'Patrimoine UNESCO',
    simulatedBanner: 'Carte vectorielle Algérie active. Connectez une clé Google Maps Platform pour les tuiles satellite.',
    simulatedQuotaBanner: 'Quota Google Maps atteint ou clé invalide : bascule automatique vers la carte vectorielle Algérie.',
    addKey: 'Configurer',
    offlineBanner: 'Mode hors-ligne actif — Interface et derniers lieux chargés depuis le cache local.',
    serverRestartingError: 'Le serveur est en cours de redémarrage ou a renvoyé une réponse HTML inattendue. Veuillez réessayer dans un instant.',
    weatherLoading: 'Météo...',
    passcodeTitle: 'Accès Sécurisé — MapChat Algérie',
    passcodeSubtitle: 'Entrez le code d’accès pour déverrouiller la plateforme géospatiale NETSECUREPRO.CA.',
    passcodePlaceholder: 'Code d’accès (ex: 1776)',
    passcodeSubmit: 'Déverrouiller',
    passcodeInvalid: 'Code d’accès invalide. Veuillez vérifier et réessayer.',
    passcodeHint: 'Vérification côté serveur active (APP_PASSCODE)',
    certTitle: 'Certificat Officiel de Licence & Signature IA',
    certSubtitle: 'Vérification cryptographique côté serveur (/api/verify-certificate)',
    certVerified: 'CERTIFICAT VALIDE & ACTIF',
    certAuthorLabel: 'Architecte & Auteur',
    certSignatureLabel: 'Signature Logique IA',
    certCoreLabel: 'Noyau Intelligence',
    certLicenseLabel: 'Licence Officielle',
    certRepoLabel: 'Dépôt GitHub',
    categories: {
      restaurant: 'Restaurant',
      cafe: 'Café',
      sight: 'Monument',
      museum: 'Musée',
      park: 'Parc & Jardin',
      hotel: 'Hôtel',
      transit: 'Transport',
      shopping: 'Artisanat & Souk',
      other: 'Lieu',
    },
    models: {
      hydrogenDesc: 'Moteur principal rapide avec recherche Google intégrée',
      liteDesc: 'Latence ultra-faible pour questions géographiques rapides',
    },
    apiKeyModal: {
      title: 'Configuration Google Maps Platform',
      subtitle: 'Détection automatique via AI Studio ou saisie manuelle optionnelle',
      demoTitle: 'Option Gratuite : Maps Demo Key',
      demoDesc: 'Si une clé est déjà injectée dans l’environnement (GOOGLE_MAPS_API_KEY), elle est utilisée automatiquement. Sinon, vous pouvez ajouter une clé ou utiliser la carte vectorielle de repli.',
      mintDemo: 'Créer une Maps Demo Key gratuite',
      label: 'Clé API Google Maps (optionnelle)',
      hint: 'Sauvegardée localement pour cette session, ou via GOOGLE_MAPS_API_KEY / VITE_GOOGLE_MAPS_API_KEY.',
      console: 'Google Cloud Console',
      cancel: 'Annuler',
      apply: 'Appliquer',
      saved: 'Enregistré !',
      securityTitle: 'Recommandation de sécurité :',
      securityDesc: 'En production, restreignez votre clé Google Maps par référent HTTP et par API activée.',
    },
  },
  ar: {
    appTitle: 'ماب شات الجزائر',
    appSubtitle: 'المساعد الجغرافي الذكي بالفرنسية والعربية والتراث الجزائري',
    searchGrounded: 'بحث موثّق',
    directMode: 'الوضع المباشر (بدون بحث)',
    roleLabel: 'دور المساعد',
    modelLabel: 'محرك جيميناي',
    clearChat: 'محادثة جديدة',
    mapsConfig: 'إعداد الخريطة',
    mapsActive: 'خرائط غوغل مفعّلة',
    mapsFallbackActive: 'خريطة الجزائر التفاعلية',
    certificationBadge: 'NETSECUREPRO.CA',
    darkMode: 'الوضع الليلي',
    lightMode: 'الوضع النهاري',
    chatbotTab: 'المساعد',
    mapTab: 'الخريطة التفاعلية',
    suggestedQuestions: 'أسئلة مقترحة حول الجزائر',
    liveMapsData: 'بيانات خرائط غوغل',
    searchGroundedTag: 'موثّق بالبحث',
    failedRequest: 'تعذر إتمام الطلب',
    retryRequest: 'إعادة المحاولة',
    retrying: 'جاري إعادة المحاولة...',
    referencedLocations: 'الأماكن المذكورة',
    plottedOnMap: 'معروضة على الخريطة',
    groundingSources: 'مصادر غوغل المباشرة',
    thinkingMessage: 'جاري استعلام جيميناي والبيانات الجغرافية...',
    mapFocus: 'نطاق الخريطة:',
    resetViewport: 'إعادة ضبط النطاق الحر',
    shiftEnterHint: 'Shift + Enter لسطر جديد',
    send: 'إرسال',
    jumpToWilaya: 'انتقل إلى ولاية...',
    locateMe: 'موقعي الحالي',
    allCategories: 'الكل',
    selectedPoint: 'النقطة المحددة:',
    askAboutHere: 'اسأل عن هذا الموقع',
    askChatbot: 'اسأل المساعد',
    viewOnMap: 'عرض على الخريطة',
    ask: 'تفاصيل',
    openInMaps: 'فتح في خرائط غوغل',
    close: 'إغلاق',
    showRoute: 'عرض المسار',
    itineraryWaypoints: 'محطات المسار',
    stopsPlotted: 'محطات مرسومة على الخريطة',
    stops: 'محطات',
    unescoBadge: 'تراث عالمي يونسكو',
    simulatedBanner: 'خريطة الجزائر التفاعلية نشطة. أضف مفتاح Google Maps لعرض صور الأقمار الصناعية.',
    simulatedQuotaBanner: 'تم تجاوز حصة خرائط غوغل أو المفتاح غير صالح: تم التبديل تلقائياً للخريطة التفاعلية.',
    addKey: 'إعداد',
    offlineBanner: 'وضع عدم الاتصال نشط — تم تحميل الواجهة وآخر الأماكن من الذاكرة المحلية.',
    serverRestartingError: 'الخادم قيد إعادة التشغيل أو أرجع استجابة غير متوقعة. يرجى المحاولة بعد لحظات.',
    weatherLoading: 'الطقس...',
    passcodeTitle: 'دخول محمي — ماب شات الجزائر',
    passcodeSubtitle: 'أدخل رمز الدخول لفتح المنصة الجغرافية المرخصة NETSECUREPRO.CA.',
    passcodePlaceholder: 'رمز الدخول (مثال: 1776)',
    passcodeSubmit: 'فتح القفل',
    passcodeInvalid: 'رمز الدخول غير صحيح. يرجى التحقق والمحاولة مجدداً.',
    passcodeHint: 'التحقق نشط على الخادم (APP_PASSCODE)',
    certTitle: 'شهادة الترخيص الرسمية والتوقيع الذكي',
    certSubtitle: 'تحقق خادمي موثق (/api/verify-certificate)',
    certVerified: 'شهادة صالحة ومفعّلة',
    certAuthorLabel: 'المهندس والمؤلف',
    certSignatureLabel: 'التوقيع المنطقي للذكاء الاصطناعي',
    certCoreLabel: 'النواة الذكية',
    certLicenseLabel: 'الترخيص الرسمي',
    certRepoLabel: 'مستودع GitHub',
    categories: {
      restaurant: 'مطعم',
      cafe: 'مقهى',
      sight: 'معلم تاريخي',
      museum: 'متحف',
      park: 'حديقة',
      hotel: 'فندق',
      transit: 'نقل ومواصلات',
      shopping: 'أسواق وتقليدي',
      other: 'موقع',
    },
    models: {
      hydrogenDesc: 'المحرك الأساسي السريع مع بحث غوغل المباشر',
      liteDesc: 'استجابة فائقة السرعة للأسئلة الجغرافية المباشرة',
    },
    apiKeyModal: {
      title: 'إعداد خرائط غوغل (Google Maps)',
      subtitle: 'كشف تلقائي من البيئة أو إدخال اختياري للمفتاح',
      demoTitle: 'الخيار المجاني: Maps Demo Key',
      demoDesc: 'إذا كان المفتاح مضبوطاً في البيئة سيتم تفعيله تلقائياً، وإلا يمكنك استخدام الخريطة التفاعلية البديلة بسلاسة.',
      mintDemo: 'إنشاء مفتاح تجريبي مجاني',
      label: 'مفتاح Google Maps API (اختياري)',
      hint: 'يُحفظ محلياً لهذه الجلسة أو عبر متغير البيئة VITE_GOOGLE_MAPS_API_KEY.',
      console: 'وحدة تحكم Google Cloud',
      cancel: 'إلغاء',
      apply: 'حفظ وتطبيق',
      saved: 'تم الحفظ!',
      securityTitle: 'توصية أمنية:',
      securityDesc: 'في بيئة الإنتاج، قم بتقييد مفتاح الخرائط بنطاق HTTP المسموح به والواجهات المطلوبة فقط.',
    },
  },
};
