import type { LaunchTimeline, SolutionTier } from './validation';

export type LanguageCode = 'rw' | 'en' | 'fr';

export const LANGUAGE_OPTIONS: readonly { code: LanguageCode; short: string; label: string }[] = [
  { code: 'rw', short: 'RW', label: 'Kinyarwanda' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'fr', short: 'FR', label: 'Français' },
] as const;

export interface Translations {
  nav: {
    solutions: string;
    locations: string;
    howItWorks: string;
    forChefs: string;
    alerts: string;
    gmail: string;
    logIn: string;
    getStarted: string;
    signInWithGoogle: string;
    myAccount: string;
    gmailHub: string;
    languageLabel: string;
  };
  hero: {
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    getStarted: string;
    requestChefAccount: string;
    realtimeStats: string;
    weeklyRevenueLabel: string;
    efficiencyLabel: string;
  };
  features: {
    heading: string;
    subtitle: string;
    items: { title: string; description: string }[];
  };
  howItWorks: {
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    guideCta: string;
    steps: { number: string; title: string; description: string }[];
  };
  solutions: {
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    getStarted: string;
    items: { tier: SolutionTier; subtitle: string; title: string; description: string }[];
    tierLabels: Record<SolutionTier, string>;
    timelineLabels: Record<LaunchTimeline, string>;
  };
  locations: {
    heading: string;
    subtitleSignedOut: string;
    subtitleSignedIn: string;
    allProvinces: string;
    searchPlaceholder: string;
    districtCountSuffix: string;
    noMatches: string;
    findMyKitchen: string;
    cardEyebrow: string;
    cardTitle: string;
    cardBody: string;
  };
  footer: {
    tagline: string;
    company: string;
    about: string;
    careers: string;
    sustainability: string;
    newsroom: string;
    platform: string;
    solutions: string;
    software: string;
    successStories: string;
    locations: string;
    legal: string;
    privacy: string;
    terms: string;
    cookies: string;
    complaints: string;
    disclaimer: string;
    country: string;
  };
  authModal: {
    eyebrow: string;
    title: string;
    defaultReason: string;
    button: string;
    connecting: string;
    note: string;
    dismiss: string;
  };
  inquiryModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    brandNameLabel: string;
    brandNamePlaceholder: string;
    districtLabel: string;
    stageLabel: string;
    timelineLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submit: string;
    submitting: string;
    cancel: string;
    savedTitle: string;
    savedBody: string;
    viewRequests: string;
    done: string;
  };
  chefModal: {
    eyebrow: string;
    title: string;
    subtitlePrefix: string;
    subtitleSuffix: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    cuisineLabel: string;
    cuisinePlaceholder: string;
    districtLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submittingFrom: string;
    submit: string;
    submitting: string;
    cancel: string;
    savedTitle: string;
    sentTitle: string;
    savedBody: string;
    sentBody: string;
    notifyAdmin: string;
    done: string;
    confirmTitle: string;
    confirmDesc: string;
    confirmSend: string;
    skip: string;
  };
  accountDrawer: {
    profileHeading: string;
    displayNameLabel: string;
    save: string;
    preferredStageLabel: string;
    savedMarketsHeading: string;
    loadingShortlist: string;
    noSavedMarkets: string;
    requestsHeading: string;
    newButton: string;
    loadingRequests: string;
    noRequests: string;
    withdraw: string;
    delete: string;
    signOut: string;
    statusSubmitted: string;
    statusWithdrawn: string;
  };
  gmailHub: {
    adminEyebrow: string;
    userEyebrow: string;
    title: string;
    newRequest: string;
    connectedPrefix: string;
    notConnectedText: string;
    connectGmail: string;
    tabRequests: string;
    tabInbox: string;
    compose: string;
    requestsSummaryAdmin: string;
    requestsSummaryUser: string;
    notifyAll: string;
    loadingRequests: string;
    emptyRequestsTitle: string;
    emptyRequestsBody: string;
    requestAccountBtn: string;
    gmailSentBadge: string;
    notNotifiedBadge: string;
    sendGmailAlert: string;
    reply: string;
    approve: string;
    decline: string;
    statusPending: string;
    statusApproved: string;
    statusDeclined: string;
    connectInboxTitle: string;
    connectInboxBody: string;
    filterChefAlerts: string;
    filterAllInbox: string;
    searchPlaceholder: string;
    searchBtn: string;
    loadingInbox: string;
    emptyInboxTitle: string;
    emptyInboxAlertsBody: string;
    emptyInboxAllBody: string;
    backToMessages: string;
    trash: string;
    newMessageTitle: string;
    close: string;
    recipientPlaceholder: string;
    subjectPlaceholder: string;
    bodyPlaceholder: string;
    reviewAndSend: string;
  };
  superAdmin: {
    badge: string;
    portalTitle: string;
    portalSubtitle: string;
    openPortal: string;
    eyebrow: string;
    statAll: string;
    statPending: string;
    statApproved: string;
    statDeclined: string;
    filterAll: string;
    filterPending: string;
    filterApproved: string;
    filterDeclined: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    submittedAt: string;
    updatedAt: string;
    requestId: string;
    openGmailHub: string;
    refresh: string;
    loading: string;
    emptyTitle: string;
    emptyAllBody: string;
    emptyFilteredBody: string;
    approve: string;
    decline: string;
    markPending: string;
    sendAlert: string;
    delete: string;
    gmailSent: string;
    notNotified: string;
    statusPending: string;
    statusApproved: string;
    statusDeclined: string;
    confirmApproveTitle: string;
    confirmDeclineTitle: string;
    confirmPendingTitle: string;
    confirmDeleteTitle: string;
    confirmDeleteDesc: string;
    confirmNotifyTitle: string;
    confirmEmailNote: string;
    confirmNoEmailNote: string;
    confirmBtn: string;
    showingPrefix: string;
    showingOf: string;
    requestsWord: string;
    backToProfile: string;
  };
  floorPlan: {
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    allZones: string;
    layersLabel: string;
    layerWater: string;
    layerGas: string;
    layerFlow: string;
    layerDims: string;
    areaLabel: string;
    staffLabel: string;
    capacityLabel: string;
    ordersPerDay: string;
    dimensionsLabel: string;
    utilitiesLabel: string;
    complianceLabel: string;
    includedLabel: string;
    bringOwnLabel: string;
    sanitationStationsTitle: string;
    entryLabel: string;
    dispatchLabel: string;
    inspectorHint: string;
    reserveCta: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  rw: {
    nav: {
      solutions: 'Ibisubizo',
      locations: 'Uturere',
      howItWorks: 'Uko bikora',
      forChefs: 'Ku Batetsi',
      alerts: 'Imenyesha',
      gmail: 'Gmail',
      logIn: 'Injira',
      getStarted: 'Tangira',
      signInWithGoogle: 'Injira ukoresheje Google',
      myAccount: 'Konti yanjye',
      gmailHub: 'Ikigo cya Gmail',
      languageLabel: 'Ururimi',
    },
    hero: {
      titleLine1: 'Fungura resitora',
      titleLine2: 'nta mbogamizi.',
      subtitle:
        'Tangiza igikoni cyo guteka no kohereza ibiryo mu byumweru 4 gusa. Gabanya ikiguzi cyo gutangira ho 90% ugere ku bakiriya benshi mu turere twose tw’u Rwanda.',
      getStarted: 'Tangira',
      requestChefAccount: 'Saba konti y’umutetsi',
      realtimeStats: 'Imibare y’ako kanya',
      weeklyRevenueLabel: 'Inyungu y’iki cyumweru',
      efficiencyLabel: 'Ubwiyongere bw’imikorere',
    },
    features: {
      heading: 'Uburyo bugezweho bwo kwagura resitora yawe.',
      subtitle:
        'Ibishire mu gutegura ibiryo biryoshye, twebwe dukemure ibisigaye. Ibikorwaremezo byacu byubatswe ku buryo bufasha ba rwiyemezamirimo gutera imbere.',
      items: [
        {
          title: 'Ongera Inyungu',
          description:
            'Gabanya ikiguzi cy’abakozi n’ubukode ho hejuru ya 75% ukoresheje uburyo bwo kohereza ibiryo.',
        },
        {
          title: 'Tangira mu Byumweru Bike',
          description:
            'Ntutegereze amezi ngo ubone ibyangombwa n’inyubako. Ibikoni byacu byiteguye kugukoreramo ako kanya.',
        },
        {
          title: 'Ahantu Heza mu Turere',
          description:
            'Ibikoni byacu biri mu duce dufite abakiriya benshi mu turere 30 twose tw’u Rwanda.',
        },
        {
          title: 'Nta Mvune',
          description:
            'Tukurikirana isuku, gusana, n’amashanyarazi n’amazi kugira ngo wibande ku guteka gusa.',
        },
      ],
    },
    howItWorks: {
      headingLine1: 'Tangira mu byumweru',
      headingLine2: '4 gusa.',
      subtitle:
        'Kuva ku guhitamo akarere kugeza ku gitunguru cya mbere utetse, tworoheje buri ntambwe yose.',
      guideCta: 'Reba amabwiriza arambuye',
      steps: [
        {
          number: '01',
          title: 'Hitamo Akarere',
          description:
            'Hitamo mu turere 30 tw’u Rwanda aho ubucuruzi bwo kohereza ibiryo buhita bugera ku bakiriya benshi.',
        },
        {
          number: '02',
          title: 'Imukira mu Gikoni',
          description:
            'Ibikoni byacu bifite imyotsi, gazi, n’amashanyarazi. Zana ibikoresho byawe by’ibanze gusa.',
        },
        {
          number: '03',
          title: 'Tangira Gukora',
          description:
            'Tukuhuza n’imbuga zikomeye zo kohereza ibiryo. Utangira kwakira komande ku munsi wa mbere.',
        },
      ],
    },
    solutions: {
      headingLine1: 'Igikoni kuri buri',
      headingLine2: 'cyiciro cy’iterambere.',
      subtitle:
        'Hitamo igisubizo gihuye n’intego z’ubucuruzi bwawe. Ahantu hacu n’ikoranabuhanga bitera imbere hamwe nawe.',
      getStarted: 'Tangira',
      items: [
        {
          tier: 'startup',
          subtitle: 'Tangiza izina ryawe',
          title: 'Imishinga Mishya & Abatetsi',
          description:
            'Bikwiriye abatetsi na ba rwiyemezamirimo bashya bashaka kugerageza igitekerezo ku kiguzi gito.',
        },
        {
          tier: 'growing',
          subtitle: 'Agura isoko ryawe',
          title: 'Amazina Ari Gukura',
          description:
            'Byiza kuri resitora zisanzwe zishaka kwagukira mu tundi turere mu buryo bwihuse.',
        },
        {
          tier: 'enterprise',
          subtitle: 'Aguka ku muvuduko',
          title: 'Ibigo Binini',
          description:
            'Ibisubizo byuzuye by’ibigo bikomeye kugira ngo bigere ku isoko ryose ryo mu Rwanda.',
        },
      ],
      tierLabels: {
        startup: 'Imishinga Mishya & Abatetsi',
        growing: 'Amazina Ari Gukura',
        enterprise: 'Ibigo Binini',
      },
      timelineLabels: {
        asap: 'Vuba bishoboka (ibyumweru 4)',
        '1_3_months': 'Amezi 1–3',
        '3_6_months': 'Amezi 3–6',
        exploring: 'Ndi gusuzuma gusa',
      },
    },
    locations: {
      heading: 'Biraboneka mu turere 30 twose tw’u Rwanda.',
      subtitleSignedOut:
        'Turi kwagukira mu gihugu hose kugira ngo ugere ku bakiriya aho bari hose. Injira ukoresheje Google ubike uturere ukunze kandi usabe gusura igikoni.',
      subtitleSignedIn:
        'Turi kwagukira mu gihugu hose kugira ngo ugere ku bakiriya aho bari hose. Kanda ku karere ugashyire ku rutonde rwawe.',
      allProvinces: 'Intara zose (30)',
      searchPlaceholder: 'Shakisha akarere...',
      districtCountSuffix: 'uturere',
      noMatches: 'Nta karere kabonetse gahuye n’ibyo ushaka.',
      findMyKitchen: 'Shaka igikoni cyanjye',
      cardEyebrow: 'Urubuga rw’Igihugu',
      cardTitle: 'Uturere twose 30',
      cardBody:
        'Gushyira ibikoni mu duce dutuwe cyane mu Rwanda kugira ngo ibiryo bigere vuba ku bakiriya.',
    },
    footer: {
      tagline:
        'Ibikorwaremezo n’ikoranabuhanga ku gihe cya resitora zishingiye ku kohereza ibiryo.',
      company: 'Ikigo',
      about: 'Abo turi bo',
      careers: 'Akazi',
      sustainability: 'Iterambere rirambye',
      newsroom: 'Amakuru',
      platform: 'Urubuga',
      solutions: 'Ibisubizo',
      software: 'Porogaramu',
      successStories: 'Inkuru z’intsinzi',
      locations: 'Uturere',
      legal: 'Amategeko',
      privacy: 'Amabwiriza y’ibanga',
      terms: 'Amategeko y’ikoreshwa',
      cookies: 'Politiki ya Cookies',
      complaints: 'Uko ibibazo bikemurwa',
      disclaimer:
        'CloudKitchens ni ikigo gitanga ibikorwaremezo byo kohereza ibiryo mu Rwanda.',
      country: 'Rwanda',
    },
    authModal: {
      eyebrow: 'Konti y’Umunyamuryango',
      title: 'Injira kuri CloudKitchens',
      defaultReason:
        'Injira ukoresheje Google ubike uturere, usabe konti y’umutetsi, kandi uhuze imenyesha rya Gmail.',
      button: 'Injira ukoresheje Google',
      connecting: 'Biri guhuzwa na Google...',
      note: 'Bikoresha Google Sign-In na Gmail ku ruhushya rwawe gusa. Tokens zibikwa mu bubiko bw’ako kanya gusa.',
      dismiss: 'Funga',
    },
    inquiryModal: {
      eyebrow: 'Gusaba Igikoni',
      title: 'Fata gahunda yo gusura igikoni',
      subtitle: 'Tanga amakuru make ku izina rya resitora yawe n’akarere ushaka.',
      brandNameLabel: 'Izina rya resitora cyangwa iry’ubucuruzi',
      brandNamePlaceholder: 'urugero: Kigali Grill Kitchen',
      districtLabel: 'Akarere ushaka',
      stageLabel: 'Icyiciro cy’iterambere',
      timelineLabel: 'Igihe uteganya gutangira',
      notesLabel: 'Ibindi bisobanuro (si ngombwa)',
      notesPlaceholder: 'Ibikoresho ukeneye, ubwoko bw’ibiryo, cyangwa igihe ushaka gusura',
      submit: 'Ohereza ubusabe',
      submitting: 'Biri koherezwa...',
      cancel: 'Hagarika',
      savedTitle: 'Ubusabe bwabitswe',
      savedBody:
        'Ubusabe bwawe bwo gutangiza igikoni bwabitswe kuri konti yawe. Ushobora kubureba igihe cyose.',
      viewRequests: 'Reba ubusabe bwanjye',
      done: 'Byakozwe',
    },
    chefModal: {
      eyebrow: 'Kwakira Abatetsi',
      title: 'Saba konti y’umutetsi',
      subtitlePrefix: 'Uzuza amakuru y’igikoni cyawe hasi. Tuzamenyesha',
      subtitleSuffix: 'kuri Gmail numara kwemeza.',
      fullNameLabel: 'Amazina yombi',
      fullNamePlaceholder: 'Izina ry’umutetsi',
      phoneLabel: 'Telefoni (si ngombwa)',
      cuisineLabel: 'Ubwoko bw’ibiryo cyangwa igitekerezo',
      cuisinePlaceholder: 'urugero: Pizza z’inkwi / Nyama Choma',
      districtLabel: 'Akarere',
      messageLabel: 'Sobanura iby’igikoni cyawe (si ngombwa)',
      messagePlaceholder: 'Uburambe, igihe uteganya gutangira, cyangwa ibikoresho wifuza',
      submittingFrom: 'Biri koherezwa bivuye kuri',
      submit: 'Ohereza ubusabe',
      submitting: 'Biri kubikwa...',
      cancel: 'Hagarika',
      savedTitle: 'Ubusabe bwabitswe',
      sentTitle: 'Ubusabe n’imenyesha kuri Gmail byoherejwe',
      savedBody: 'Ubusabe bwawe bwa konti y’umutetsi bwabitswe.',
      sentBody: 'Imenyesha kuri email ryoherejwe kuri',
      notifyAdmin: 'Menyesha umuyobozi kuri Gmail',
      done: 'Byakozwe',
      confirmTitle: 'Ohoreza imenyesha kuri Gmail?',
      confirmDesc: 'Emeza kohereza ubusabe bwawe kuri Gmail y’umuyobozi.',
      confirmSend: 'Emeza & Ohereza',
      skip: 'Simbuka ubu',
    },
    accountDrawer: {
      profileHeading: 'Umwirondoro',
      displayNameLabel: 'Izina rigaragara',
      save: 'Bika',
      preferredStageLabel: 'Icyiciro wahisemo',
      savedMarketsHeading: 'Uturere wabitswe',
      loadingShortlist: 'Biri gufungura urutonde...',
      noSavedMarkets: 'Nta karere wabitswe. Kanda ku karere mu gice cy’Uturere ugabike.',
      requestsHeading: 'Ubusabe bw’Ibikoni',
      newButton: 'Bishya',
      loadingRequests: 'Biri gufungura ubusabe...',
      noRequests: 'Nturahaba ubusabe bwo gusura igikoni.',
      withdraw: 'Kuramo',
      delete: 'Siba',
      signOut: 'Sohoka',
      statusSubmitted: 'Byoherejwe',
      statusWithdrawn: 'Byakuwemo',
    },
    gmailHub: {
      adminEyebrow: 'Imenyesha rya Gmail ry’Umuyobozi',
      userEyebrow: 'Ubusabe bw’Abatetsi & Gmail',
      title: 'Ikigo cya Gmail',
      newRequest: 'Saba Konti',
      connectedPrefix: 'Gmail irahujwe · Imenyesha rijya kuri',
      notConnectedText: 'Huza Gmail kugira ngo wohereze imenyesha unasome ubutumwa bwawe.',
      connectGmail: 'Huza Gmail',
      tabRequests: 'Ubusabe bw’Abatetsi',
      tabInbox: 'Ubutumwa bwa Gmail',
      compose: 'Andika',
      requestsSummaryAdmin: 'ubusabe bw’abatetsi · bategereje imenyesha rya Gmail:',
      requestsSummaryUser: 'Kurikirana ubusabe bwawe bwa konti y’umutetsi.',
      notifyAll: 'Menyesha Gmail',
      loadingRequests: 'Biri gufungura ubusabe...',
      emptyRequestsTitle: 'Nta busabe bw’abatetsi burahari',
      emptyRequestsBody:
        'Abatetsi nibasaba konti, ubusabe buzagaragara hano kandi bumenyeshe',
      requestAccountBtn: 'Saba konti y’umutetsi',
      gmailSentBadge: 'Gmail yoherejwe',
      notNotifiedBadge: 'Ntiramenyeshwa',
      sendGmailAlert: 'Ohereza Imenyesha kuri Gmail',
      reply: 'Subiza',
      approve: 'Emeza',
      decline: 'Anga',
      statusPending: 'Bitegereje',
      statusApproved: 'Byemejwe',
      statusDeclined: 'Byanzwe',
      connectInboxTitle: 'Huza ubutumwa bwawe bwa Gmail',
      connectInboxBody:
        'Tanga uruhushya rwa Gmail kugira ngo usome imenyesha ry’abatetsi kandi usubize utavuye hano.',
      filterChefAlerts: 'Imenyesha ry’Abatetsi',
      filterAllInbox: 'Ubutumwa bwose',
      searchPlaceholder: 'Shakisha ubutumwa bwa Gmail...',
      searchBtn: 'Shakisha',
      loadingInbox: 'Biri gushaka ubutumwa kuri Gmail...',
      emptyInboxTitle: 'Nta butumwa buhuye',
      emptyInboxAlertsBody: 'Nta menyesha ry’abatetsi riboneka kuri Gmail kugeza ubu.',
      emptyInboxAllBody: 'Gushakisha kwawe nta butumwa bwabonye.',
      backToMessages: '← Subira ku butumwa',
      trash: 'Jugunya',
      newMessageTitle: 'Ubutumwa bushya bwa Gmail',
      close: 'Funga',
      recipientPlaceholder: 'Email y’uwakira',
      subjectPlaceholder: 'Umutwe w’ubutumwa',
      bodyPlaceholder: 'Andika ubutumwa bwawe...',
      reviewAndSend: 'Suzuma & Ohereza',
    },
    superAdmin: {
      badge: 'Umuyobozi Mukuru',
      portalTitle: 'Ikigo cy’Umuyobozi Mukuru',
      portalSubtitle: 'Reba ubusabe bwose, ubwemejwe, ubitegereje, n’amasaha bwakoreweho.',
      openPortal: 'Fungura Ikigo cy’Umuyobozi Mukuru',
      eyebrow: 'Ubuyobozi Mukuru',
      statAll: 'Byose',
      statPending: 'Bitegereje',
      statApproved: 'Byemejwe',
      statDeclined: 'Byanzwe',
      filterAll: 'Byose',
      filterPending: 'Bitegereje',
      filterApproved: 'Byemejwe',
      filterDeclined: 'Byanzwe',
      searchPlaceholder: 'Shakisha izina, email, ubwoko bw’ibiryo, cyangwa akarere...',
      sortNewest: 'Ibishya mbere',
      sortOldest: 'Ibishaje mbere',
      submittedAt: 'Igihe byasabwe',
      updatedAt: 'Igihe byahinduwe',
      requestId: 'ID y’ubusabe',
      openGmailHub: 'Ikigo cya Gmail',
      refresh: 'Vugurura',
      loading: 'Biri gufungura ubusabe...',
      emptyTitle: 'Nta busabe bubonetse',
      emptyAllBody: 'Abatetsi nibohereza ubusabe bwa konti, buzagaragara hano hamwe n’amasaha.',
      emptyFilteredBody: 'Nta busabe buhuye n’icyiciro cyangwa amagambo washatse.',
      approve: 'Emeza',
      decline: 'Anga',
      markPending: 'Subiza mu bitegereje',
      sendAlert: 'Ohereza Gmail',
      delete: 'Siba',
      gmailSent: 'Gmail yoherejwe',
      notNotified: 'Ntiramenyeshwa',
      statusPending: 'Bitegereje',
      statusApproved: 'Byemejwe',
      statusDeclined: 'Byanzwe',
      confirmApproveTitle: 'Emeza ubu busabe?',
      confirmDeclineTitle: 'Anga ubu busabe?',
      confirmPendingTitle: 'Subiza ubu busabe mu bitegereje?',
      confirmDeleteTitle: 'Siba ubusabe?',
      confirmDeleteDesc: 'Ubu busabe burasibwa burundu mu bubiko.',
      confirmNotifyTitle: 'Ohereza imenyesha kuri Gmail?',
      confirmEmailNote: 'Uburyo buzahinduka kandi email yoherezwe kuri',
      confirmNoEmailNote: 'Uburyo buzahinduka. Huza Gmail niba ushaka no kohereza email.',
      confirmBtn: 'Emeza',
      showingPrefix: 'Birerekana',
      showingOf: 'muri',
      requestsWord: 'ubusabe',
      backToProfile: 'Umwirondoro',
    },
    floorPlan: {
      headingLine1: 'Reba imiterere',
      headingLine2: 'y’igikoni imbere.',
      subtitle:
        'Kanda ku gikoresho icyo ari cyo cyose cyangwa ahantu h’isuku urebe ingano, aho gazi n’amazi binyura, n’ibisabwa ku buziranenge mbere yo gukodesha.',
      allZones: 'Ibice byose',
      layersLabel: 'Ibishushanyo',
      layerWater: 'Amazi & Isuku',
      layerGas: 'Gazi & Umuriro',
      layerFlow: 'Inzira y’ibiryo',
      layerDims: 'Ingero',
      areaLabel: 'Ubuso',
      staffLabel: 'Abakozi',
      capacityLabel: 'Ubushobozi',
      ordersPerDay: 'komande / umunsi',
      dimensionsLabel: 'Ingano',
      utilitiesLabel: 'Imiyoboro',
      complianceLabel: 'Isuku & Umutekano',
      includedLabel: 'Birimo mu bukode',
      bringOwnLabel: 'Umutetsi azana bye',
      sanitationStationsTitle: 'Ahantu h’isuku & kwoza',
      entryLabel: 'Umuryango w’abakozi',
      dispatchLabel: 'Abamotari',
      inspectorHint: 'Kanda ku gikoresho ku gishushanyo urebe amakuru yacyo.',
      reserveCta: 'Fata iki gikoni',
    },
  },
  en: {
    nav: {
      solutions: 'Solutions',
      locations: 'Districts',
      howItWorks: 'How it works',
      forChefs: 'For Chefs',
      alerts: 'Alerts',
      gmail: 'Gmail',
      logIn: 'Log In',
      getStarted: 'Get Started',
      signInWithGoogle: 'Sign in with Google',
      myAccount: 'My Account',
      gmailHub: 'Gmail Hub',
      languageLabel: 'Language',
    },
    hero: {
      titleLine1: 'Open a restaurant',
      titleLine2: 'without the drama.',
      subtitle:
        'Launch a delivery-only kitchen in as little as 4 weeks. Save 90% in startup costs and reach customers across all 30 districts of Rwanda.',
      getStarted: 'Get started',
      requestChefAccount: 'Request chef account',
      realtimeStats: 'Real-time stats',
      weeklyRevenueLabel: 'Revenue this week',
      efficiencyLabel: 'Efficiency increase',
    },
    features: {
      heading: 'The smartest way to scale your restaurant.',
      subtitle:
        'Focus on creating great food while we take care of everything else. Our infrastructure is built for growth-minded entrepreneurs.',
      items: [
        {
          title: 'Maximize Profits',
          description:
            'Lower your labor and real estate costs by over 75% with a streamlined delivery model.',
        },
        {
          title: 'Launch in Weeks',
          description:
            "Don't wait months for permits and construction. Our kitchens are ready for you to start cooking.",
        },
        {
          title: 'Prime Locations',
          description:
            'High-demand delivery zones across all 30 districts of Rwanda help you reach more customers.',
        },
        {
          title: 'Hassle-Free',
          description:
            'We handle cleaning, maintenance, and utilities so you can focus on the food.',
        },
      ],
    },
    howItWorks: {
      headingLine1: 'Launch in as little',
      headingLine2: 'as 4 weeks.',
      subtitle:
        "From picking a district to sending your first order, we've optimized every single step of the process.",
      guideCta: 'View detailed guide',
      steps: [
        {
          number: '01',
          title: 'Pick Your District',
          description:
            'Choose from all 30 districts across Rwanda in high-demand delivery corridors.',
        },
        {
          number: '02',
          title: 'Move In',
          description:
            'Our kitchens come equipped with exhaust hoods, gas, and electricity. Just bring your gear.',
        },
        {
          number: '03',
          title: 'Launch',
          description:
            'We handle tablet integration with top delivery apps. Start receiving orders on day one.',
        },
      ],
    },
    solutions: {
      headingLine1: 'A kitchen for every',
      headingLine2: 'stage of growth.',
      subtitle:
        'Choose the solution that fits your business goals. Our flexible spaces and technology scale with you.',
      getStarted: 'Get started',
      items: [
        {
          tier: 'startup',
          subtitle: 'Launch your brand',
          title: 'Startups & Local Gems',
          description:
            'Ideal for chefs and first-time entrepreneurs looking to test a concept with low risk.',
        },
        {
          tier: 'growing',
          subtitle: 'Expand your reach',
          title: 'Growing Brands',
          description:
            'Perfect for established restaurants looking to grow into new districts efficiently.',
        },
        {
          tier: 'enterprise',
          subtitle: 'Scale rapidly',
          title: 'Global Enterprise',
          description:
            'Turn-key solutions for national and global brands to serve every corner of Rwanda.',
        },
      ],
      tierLabels: {
        startup: 'Startups & Local Gems',
        growing: 'Growing Brands',
        enterprise: 'Global Enterprise',
      },
      timelineLabels: {
        asap: 'As soon as possible (4 weeks)',
        '1_3_months': '1–3 months',
        '3_6_months': '3–6 months',
        exploring: 'Just exploring',
      },
    },
    locations: {
      heading: 'Available in all 30 districts of Rwanda.',
      subtitleSignedOut:
        'Browse every district across Rwanda’s 5 provinces. Sign in with Google to bookmark districts and request a kitchen tour.',
      subtitleSignedIn:
        'Browse every district across Rwanda’s 5 provinces. Click any district to save it to your shortlist.',
      allProvinces: 'All provinces (30)',
      searchPlaceholder: 'Search district...',
      districtCountSuffix: 'districts',
      noMatches: 'No districts match your search.',
      findMyKitchen: 'Find my kitchen',
      cardEyebrow: 'Rwanda Network',
      cardTitle: 'All 30 districts',
      cardBody:
        'Strategic placement across Kigali, Eastern, Northern, Southern, and Western provinces for faster delivery.',
    },
    footer: {
      tagline: 'Infrastructure and technology for the delivery-first restaurant era.',
      company: 'Company',
      about: 'About Us',
      careers: 'Careers',
      sustainability: 'Sustainability',
      newsroom: 'Newsroom',
      platform: 'Platform',
      solutions: 'Solutions',
      software: 'Software',
      successStories: 'Success Stories',
      locations: 'Districts',
      legal: 'Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      cookies: 'Cookie Policy',
      complaints: 'Complaint Procedure',
      disclaimer: 'CloudKitchens is a delivery infrastructure provider serving Rwanda.',
      country: 'Rwanda',
    },
    authModal: {
      eyebrow: 'Operator Account',
      title: 'Sign in to CloudKitchens',
      defaultReason:
        'Sign in with Google to save districts, submit chef account requests, and connect Gmail notifications.',
      button: 'Sign in with Google',
      connecting: 'Connecting to Google...',
      note: 'Uses Google Sign-In and Gmail only with your permission. Access tokens stay in memory only.',
      dismiss: 'Dismiss',
    },
    inquiryModal: {
      eyebrow: 'Launch Request',
      title: 'Reserve a kitchen tour',
      subtitle: 'Share a few details about your brand and preferred district in Rwanda.',
      brandNameLabel: 'Restaurant or brand name',
      brandNamePlaceholder: 'e.g. Kigali Grill Kitchen',
      districtLabel: 'Target district',
      stageLabel: 'Growth stage',
      timelineLabel: 'Target launch timeline',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'Equipment needs, cuisine type, or preferred tour window',
      submit: 'Submit request',
      submitting: 'Submitting...',
      cancel: 'Cancel',
      savedTitle: 'Request saved',
      savedBody:
        'Your kitchen launch inquiry is now saved in your account. You can review or update it anytime.',
      viewRequests: 'View my requests',
      done: 'Done',
    },
    chefModal: {
      eyebrow: 'Chef Onboarding',
      title: 'Request a chef account',
      subtitlePrefix: 'Submit your kitchen concept below. We’ll notify',
      subtitleSuffix: 'on Gmail once you confirm.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Chef name',
      phoneLabel: 'Phone (optional)',
      cuisineLabel: 'Cuisine or concept',
      cuisinePlaceholder: 'e.g. Wood-Fired Pizza',
      districtLabel: 'District',
      messageLabel: 'Tell us about your kitchen (optional)',
      messagePlaceholder: 'Experience, launch target, or special equipment requirements',
      submittingFrom: 'Submitting from',
      submit: 'Submit request',
      submitting: 'Saving request...',
      cancel: 'Cancel',
      savedTitle: 'Request saved',
      sentTitle: 'Request & Gmail alert sent',
      savedBody: 'Your chef account request is saved.',
      sentBody: 'An email notification was sent to',
      notifyAdmin: 'Notify admin via Gmail',
      done: 'Done',
      confirmTitle: 'Send Gmail notification?',
      confirmDesc: 'Confirm to send your chef account request notification via your Gmail account.',
      confirmSend: 'Confirm & Send',
      skip: 'Skip for now',
    },
    accountDrawer: {
      profileHeading: 'Profile',
      displayNameLabel: 'Display name',
      save: 'Save',
      preferredStageLabel: 'Preferred growth stage',
      savedMarketsHeading: 'Saved Districts',
      loadingShortlist: 'Loading your shortlist...',
      noSavedMarkets: 'No districts saved yet. Click any district to bookmark it.',
      requestsHeading: 'Kitchen Requests',
      newButton: 'New',
      loadingRequests: 'Loading requests...',
      noRequests: "You haven't requested a kitchen tour yet.",
      withdraw: 'Withdraw',
      delete: 'Delete',
      signOut: 'Sign out',
      statusSubmitted: 'Submitted',
      statusWithdrawn: 'Withdrawn',
    },
    gmailHub: {
      adminEyebrow: 'Admin Gmail Alerts',
      userEyebrow: 'Chef Requests & Gmail',
      title: 'Gmail Hub',
      newRequest: 'Chef Request',
      connectedPrefix: 'Gmail connected · Alerts go to',
      notConnectedText: 'Connect Gmail to send notifications and read your inbox.',
      connectGmail: 'Connect Gmail',
      tabRequests: 'Chef Requests',
      tabInbox: 'Gmail Inbox',
      compose: 'Compose',
      requestsSummaryAdmin: 'chef account request(s) · awaiting Gmail alert:',
      requestsSummaryUser: 'Track your submitted chef account requests.',
      notifyAll: 'Notify Gmail',
      loadingRequests: 'Loading chef requests...',
      emptyRequestsTitle: 'No chef requests yet',
      emptyRequestsBody:
        'When chefs submit an account request, it appears here and notifies',
      requestAccountBtn: 'Request chef account',
      gmailSentBadge: 'Gmail sent',
      notNotifiedBadge: 'Not notified',
      sendGmailAlert: 'Send Gmail Alert',
      reply: 'Reply',
      approve: 'Approve',
      decline: 'Decline',
      statusPending: 'Pending',
      statusApproved: 'Approved',
      statusDeclined: 'Declined',
      connectInboxTitle: 'Connect your Gmail inbox',
      connectInboxBody:
        'Grant Gmail access with your Google account to read chef request notifications and reply directly here.',
      filterChefAlerts: 'Chef Request Alerts',
      filterAllInbox: 'All Inbox',
      searchPlaceholder: 'Search Gmail messages...',
      searchBtn: 'Search',
      loadingInbox: 'Fetching messages from Gmail...',
      emptyInboxTitle: 'No matching emails',
      emptyInboxAlertsBody: 'No chef request notifications found in Gmail yet.',
      emptyInboxAllBody: 'Your inbox search returned no messages.',
      backToMessages: '← Back to messages',
      trash: 'Trash',
      newMessageTitle: 'New Gmail message',
      close: 'Close',
      recipientPlaceholder: 'Recipient email',
      subjectPlaceholder: 'Subject',
      bodyPlaceholder: 'Write your email...',
      reviewAndSend: 'Review & Send',
    },
    superAdmin: {
      badge: 'Super Admin',
      portalTitle: 'Super Admin Portal',
      portalSubtitle: 'View all requests, approved, pending, and exact submission timestamps.',
      openPortal: 'Open Super Admin Portal',
      eyebrow: 'Super Admin Access',
      statAll: 'All Requests',
      statPending: 'Pending',
      statApproved: 'Approved',
      statDeclined: 'Declined',
      filterAll: 'All',
      filterPending: 'Pending',
      filterApproved: 'Approved',
      filterDeclined: 'Declined',
      searchPlaceholder: 'Search name, email, cuisine, or district...',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      submittedAt: 'Submitted',
      updatedAt: 'Updated',
      requestId: 'Request ID',
      openGmailHub: 'Gmail Hub',
      refresh: 'Refresh',
      loading: 'Loading requests...',
      emptyTitle: 'No requests found',
      emptyAllBody: 'When chefs submit account requests, they will appear here with timestamps.',
      emptyFilteredBody: 'No requests match the selected filter or search query.',
      approve: 'Approve',
      decline: 'Decline',
      markPending: 'Set Pending',
      sendAlert: 'Send Gmail Alert',
      delete: 'Delete',
      gmailSent: 'Gmail sent',
      notNotified: 'Not notified',
      statusPending: 'Pending',
      statusApproved: 'Approved',
      statusDeclined: 'Declined',
      confirmApproveTitle: 'Approve this request?',
      confirmDeclineTitle: 'Decline this request?',
      confirmPendingTitle: 'Move back to pending?',
      confirmDeleteTitle: 'Delete request?',
      confirmDeleteDesc: 'This will permanently delete the chef account request.',
      confirmNotifyTitle: 'Send Gmail notification?',
      confirmEmailNote: 'Status will update and an email will be sent to',
      confirmNoEmailNote: 'Status will update. Connect Gmail if you also want to email the chef.',
      confirmBtn: 'Confirm',
      showingPrefix: 'Showing',
      showingOf: 'of',
      requestsWord: 'requests',
      backToProfile: 'Profile',
    },
    floorPlan: {
      headingLine1: 'Explore the kitchen',
      headingLine2: 'floor plan.',
      subtitle:
        'Click any equipment unit or sanitation station to inspect dimensions, utility hookups, and food-safety compliance before you rent.',
      allZones: 'All zones',
      layersLabel: 'Layers',
      layerWater: 'Water & Drains',
      layerGas: 'Gas Supply',
      layerFlow: 'Order Flow',
      layerDims: 'Dimensions',
      areaLabel: 'Footprint',
      staffLabel: 'Team size',
      capacityLabel: 'Output',
      ordersPerDay: 'orders / day',
      dimensionsLabel: 'Dimensions',
      utilitiesLabel: 'Utilities',
      complianceLabel: 'Hygiene & Safety',
      includedLabel: 'Included with suite',
      bringOwnLabel: 'Renter brings equipment',
      sanitationStationsTitle: 'Sanitation & wash stations',
      entryLabel: 'Staff entry',
      dispatchLabel: 'Courier pickup',
      inspectorHint: 'Select any station on the floor plan to view its specifications.',
      reserveCta: 'Reserve this layout',
    },
  },
  fr: {
    nav: {
      solutions: 'Solutions',
      locations: 'Districts',
      howItWorks: 'Comment ça marche',
      forChefs: 'Pour les Chefs',
      alerts: 'Alertes',
      gmail: 'Gmail',
      logIn: 'Connexion',
      getStarted: 'Commencer',
      signInWithGoogle: 'Se connecter avec Google',
      myAccount: 'Mon Compte',
      gmailHub: 'Espace Gmail',
      languageLabel: 'Langue',
    },
    hero: {
      titleLine1: 'Ouvrez un restaurant',
      titleLine2: 'sans complications.',
      subtitle:
        'Lancez une cuisine dédiée à la livraison en seulement 4 semaines. Réduisez vos coûts de démarrage de 90% et touchez les clients dans les 30 districts du Rwanda.',
      getStarted: 'Commencer',
      requestChefAccount: 'Demander un compte chef',
      realtimeStats: 'Statistiques en direct',
      weeklyRevenueLabel: 'Revenus cette semaine',
      efficiencyLabel: 'Gain d’efficacité',
    },
    features: {
      heading: 'La façon la plus intelligente de développer votre restaurant.',
      subtitle:
        'Concentrez-vous sur votre cuisine pendant que nous gérons tout le reste. Notre infrastructure est conçue pour votre croissance.',
      items: [
        {
          title: 'Maximisez vos Profits',
          description:
            'Réduisez vos coûts de main-d’œuvre et d’immobilier de plus de 75% grâce au modèle livraison.',
        },
        {
          title: 'Lancement Rapide',
          description:
            'Plus besoin d’attendre des mois pour les permis et travaux. Nos cuisines sont prêtes.',
        },
        {
          title: 'Emplacements Clés',
          description:
            'Des zones de forte demande dans les 30 districts du Rwanda pour atteindre plus de clients.',
        },
        {
          title: 'Sans Souci',
          description:
            'Nous gérons le nettoyage, la maintenance et les services pour que vous restiez focalisé sur les plats.',
        },
      ],
    },
    howItWorks: {
      headingLine1: 'Lancez-vous en',
      headingLine2: '4 semaines.',
      subtitle:
        'Du choix du district jusqu’à votre première commande, chaque étape est optimisée.',
      guideCta: 'Voir le guide détaillé',
      steps: [
        {
          number: '01',
          title: 'Choisissez un District',
          description:
            'Sélectionnez parmi les 30 districts du Rwanda dans des zones de livraison très demandées.',
        },
        {
          number: '02',
          title: 'Installez-vous',
          description:
            'Nos cuisines incluent hottes, gaz et électricité. Apportez simplement votre équipement.',
        },
        {
          number: '03',
          title: 'Lancez-vous',
          description:
            'Nous intégrons vos applications de livraison. Recevez vos commandes dès le premier jour.',
        },
      ],
    },
    solutions: {
      headingLine1: 'Une cuisine pour chaque',
      headingLine2: 'étape de croissance.',
      subtitle:
        'Choisissez la solution adaptée à vos objectifs. Nos espaces et technologies évoluent avec vous.',
      getStarted: 'Commencer',
      items: [
        {
          tier: 'startup',
          subtitle: 'Lancez votre marque',
          title: 'Startups & Chefs Locaux',
          description:
            'Idéal pour les chefs et nouveaux entrepreneurs souhaitant tester un concept à faible risque.',
        },
        {
          tier: 'growing',
          subtitle: 'Élargissez votre portée',
          title: 'Marques en Croissance',
          description:
            'Parfait pour les restaurants établis qui souhaitent se développer dans de nouveaux districts.',
        },
        {
          tier: 'enterprise',
          subtitle: 'Passez à l’échelle',
          title: 'Grandes Entreprises',
          description:
            'Des solutions clés en main pour les grandes marques partout au Rwanda.',
        },
      ],
      tierLabels: {
        startup: 'Startups & Chefs Locaux',
        growing: 'Marques en Croissance',
        enterprise: 'Grandes Entreprises',
      },
      timelineLabels: {
        asap: 'Dès que possible (4 semaines)',
        '1_3_months': '1–3 mois',
        '3_6_months': '3–6 mois',
        exploring: 'En exploration',
      },
    },
    locations: {
      heading: 'Disponible dans les 30 districts du Rwanda.',
      subtitleSignedOut:
        'Parcourez les 30 districts répartis dans les 5 provinces du Rwanda. Connectez-vous avec Google pour enregistrer vos favoris.',
      subtitleSignedIn:
        'Parcourez les 30 districts répartis dans les 5 provinces du Rwanda. Cliquez pour ajouter un district à votre sélection.',
      allProvinces: 'Toutes les provinces (30)',
      searchPlaceholder: 'Rechercher un district...',
      districtCountSuffix: 'districts',
      noMatches: 'Aucun district ne correspond à votre recherche.',
      findMyKitchen: 'Trouver ma cuisine',
      cardEyebrow: 'Réseau Rwanda',
      cardTitle: 'Les 30 districts',
      cardBody:
        'Implantation stratégique à Kigali et dans les provinces de l’Est, Nord, Sud et Ouest pour des livraisons plus rapides.',
    },
    footer: {
      tagline:
        'Infrastructure et technologie pour la nouvelle ère de la restauration en livraison.',
      company: 'Entreprise',
      about: 'À propos',
      careers: 'Carrières',
      sustainability: 'Durabilité',
      newsroom: 'Actualités',
      platform: 'Plateforme',
      solutions: 'Solutions',
      software: 'Logiciels',
      successStories: 'Témoignages',
      locations: 'Districts',
      legal: 'Mentions légales',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      cookies: 'Cookies',
      complaints: 'Réclamations',
      disclaimer:
        'CloudKitchens est un fournisseur d’infrastructures de livraison au Rwanda.',
      country: 'Rwanda',
    },
    authModal: {
      eyebrow: 'Compte Opérateur',
      title: 'Se connecter à CloudKitchens',
      defaultReason:
        'Connectez-vous avec Google pour enregistrer des districts, demander un compte chef et activer les alertes Gmail.',
      button: 'Se connecter avec Google',
      connecting: 'Connexion à Google...',
      note: 'Utilise Google Sign-In et Gmail uniquement avec votre autorisation. Les jetons restent en mémoire.',
      dismiss: 'Fermer',
    },
    inquiryModal: {
      eyebrow: 'Demande de Lancement',
      title: 'Réserver une visite de cuisine',
      subtitle: 'Indiquez votre concept et votre district préféré au Rwanda.',
      brandNameLabel: 'Nom du restaurant ou de la marque',
      brandNamePlaceholder: 'ex. Kigali Grill Kitchen',
      districtLabel: 'District cible',
      stageLabel: 'Étape de croissance',
      timelineLabel: 'Calendrier de lancement',
      notesLabel: 'Notes (optionnel)',
      notesPlaceholder: 'Équipement requis, type de cuisine ou créneau souhaité',
      submit: 'Envoyer la demande',
      submitting: 'Envoi...',
      cancel: 'Annuler',
      savedTitle: 'Demande enregistrée',
      savedBody:
        'Votre demande de cuisine est enregistrée dans votre compte. Vous pouvez la consulter à tout moment.',
      viewRequests: 'Voir mes demandes',
      done: 'Terminé',
    },
    chefModal: {
      eyebrow: 'Inscription Chef',
      title: 'Demander un compte chef',
      subtitlePrefix: 'Soumettez votre concept ci-dessous. Nous alerterons',
      subtitleSuffix: 'sur Gmail après votre confirmation.',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Nom du chef',
      phoneLabel: 'Téléphone (optionnel)',
      cuisineLabel: 'Cuisine ou concept',
      cuisinePlaceholder: 'ex. Pizza au feu de bois',
      districtLabel: 'District',
      messageLabel: 'Parlez-nous de votre cuisine (optionnel)',
      messagePlaceholder: 'Expérience, objectif de lancement ou besoins spécifiques',
      submittingFrom: 'Envoyé depuis',
      submit: 'Envoyer la demande',
      submitting: 'Enregistrement...',
      cancel: 'Annuler',
      savedTitle: 'Demande enregistrée',
      sentTitle: 'Demande & alerte Gmail envoyées',
      savedBody: 'Votre demande de compte chef est enregistrée.',
      sentBody: 'Une notification par e-mail a été envoyée à',
      notifyAdmin: 'Notifier l’admin par Gmail',
      done: 'Terminé',
      confirmTitle: 'Envoyer l’alerte Gmail ?',
      confirmDesc: 'Confirmez l’envoi de votre demande via votre compte Gmail.',
      confirmSend: 'Confirmer & Envoyer',
      skip: 'Plus tard',
    },
    accountDrawer: {
      profileHeading: 'Profil',
      displayNameLabel: 'Nom affiché',
      save: 'Enregistrer',
      preferredStageLabel: 'Étape préférée',
      savedMarketsHeading: 'Districts enregistrés',
      loadingShortlist: 'Chargement de votre sélection...',
      noSavedMarkets: 'Aucun district enregistré. Cliquez sur un district pour le sauvegarder.',
      requestsHeading: 'Demandes de Cuisine',
      newButton: 'Nouveau',
      loadingRequests: 'Chargement des demandes...',
      noRequests: 'Vous n’avez pas encore demandé de visite.',
      withdraw: 'Retirer',
      delete: 'Supprimer',
      signOut: 'Déconnexion',
      statusSubmitted: 'Envoyée',
      statusWithdrawn: 'Retirée',
    },
    gmailHub: {
      adminEyebrow: 'Alertes Gmail Admin',
      userEyebrow: 'Demandes Chefs & Gmail',
      title: 'Espace Gmail',
      newRequest: 'Demande Chef',
      connectedPrefix: 'Gmail connecté · Alertes vers',
      notConnectedText: 'Connectez Gmail pour envoyer des alertes et lire vos messages.',
      connectGmail: 'Connecter Gmail',
      tabRequests: 'Demandes Chefs',
      tabInbox: 'Boîte Gmail',
      compose: 'Écrire',
      requestsSummaryAdmin: 'demande(s) chef · en attente d’alerte Gmail :',
      requestsSummaryUser: 'Suivez vos demandes de compte chef.',
      notifyAll: 'Alerter Gmail',
      loadingRequests: 'Chargement des demandes...',
      emptyRequestsTitle: 'Aucune demande chef pour l’instant',
      emptyRequestsBody:
        'Lorsqu’un chef envoie une demande, elle apparaît ici et alerte',
      requestAccountBtn: 'Demander un compte chef',
      gmailSentBadge: 'Gmail envoyé',
      notNotifiedBadge: 'Non notifié',
      sendGmailAlert: 'Envoyer Alerte Gmail',
      reply: 'Répondre',
      approve: 'Approuver',
      decline: 'Refuser',
      statusPending: 'En attente',
      statusApproved: 'Approuvée',
      statusDeclined: 'Refusée',
      connectInboxTitle: 'Connectez votre boîte Gmail',
      connectInboxBody:
        'Autorisez l’accès Gmail pour lire les alertes des chefs et répondre directement ici.',
      filterChefAlerts: 'Alertes Chefs',
      filterAllInbox: 'Toute la boîte',
      searchPlaceholder: 'Rechercher dans Gmail...',
      searchBtn: 'Rechercher',
      loadingInbox: 'Chargement des messages Gmail...',
      emptyInboxTitle: 'Aucun message correspondant',
      emptyInboxAlertsBody: 'Aucune alerte chef trouvée dans Gmail pour le moment.',
      emptyInboxAllBody: 'Aucun message ne correspond à votre recherche.',
      backToMessages: '← Retour aux messages',
      trash: 'Corbeille',
      newMessageTitle: 'Nouveau message Gmail',
      close: 'Fermer',
      recipientPlaceholder: 'E-mail du destinataire',
      subjectPlaceholder: 'Objet',
      bodyPlaceholder: 'Écrivez votre message...',
      reviewAndSend: 'Vérifier & Envoyer',
    },
    superAdmin: {
      badge: 'Super Admin',
      portalTitle: 'Portail Super Admin',
      portalSubtitle: 'Consultez toutes les demandes, approuvées, en attente et leurs horodatages.',
      openPortal: 'Ouvrir le Portail Super Admin',
      eyebrow: 'Accès Super Admin',
      statAll: 'Toutes',
      statPending: 'En attente',
      statApproved: 'Approuvées',
      statDeclined: 'Refusées',
      filterAll: 'Toutes',
      filterPending: 'En attente',
      filterApproved: 'Approuvées',
      filterDeclined: 'Refusées',
      searchPlaceholder: 'Rechercher nom, e-mail, cuisine ou district...',
      sortNewest: 'Plus récentes',
      sortOldest: 'Plus anciennes',
      submittedAt: 'Soumise le',
      updatedAt: 'Mise à jour',
      requestId: 'ID demande',
      openGmailHub: 'Espace Gmail',
      refresh: 'Actualiser',
      loading: 'Chargement des demandes...',
      emptyTitle: 'Aucune demande trouvée',
      emptyAllBody: 'Les demandes de compte chef apparaîtront ici avec leur horodatage.',
      emptyFilteredBody: 'Aucune demande ne correspond au filtre ou à la recherche.',
      approve: 'Approuver',
      decline: 'Refuser',
      markPending: 'Mettre en attente',
      sendAlert: 'Alerte Gmail',
      delete: 'Supprimer',
      gmailSent: 'Gmail envoyé',
      notNotified: 'Non notifié',
      statusPending: 'En attente',
      statusApproved: 'Approuvée',
      statusDeclined: 'Refusée',
      confirmApproveTitle: 'Approuver cette demande ?',
      confirmDeclineTitle: 'Refuser cette demande ?',
      confirmPendingTitle: 'Remettre en attente ?',
      confirmDeleteTitle: 'Supprimer la demande ?',
      confirmDeleteDesc: 'Cette demande de compte chef sera définitivement supprimée.',
      confirmNotifyTitle: 'Envoyer l’alerte Gmail ?',
      confirmEmailNote: 'Le statut sera mis à jour et un e-mail sera envoyé à',
      confirmNoEmailNote: 'Le statut sera mis à jour. Connectez Gmail pour envoyer un e-mail.',
      confirmBtn: 'Confirmer',
      showingPrefix: 'Affichage',
      showingOf: 'sur',
      requestsWord: 'demandes',
      backToProfile: 'Profil',
    },
    floorPlan: {
      headingLine1: 'Explorez le plan',
      headingLine2: 'de la cuisine.',
      subtitle:
        'Cliquez sur chaque équipement ou poste d’hygiène pour vérifier les dimensions, les raccordements et la conformité sanitaire avant de louer.',
      allZones: 'Toutes les zones',
      layersLabel: 'Calques',
      layerWater: 'Eau & Siphons',
      layerGas: 'Gaz',
      layerFlow: 'Flux commandes',
      layerDims: 'Dimensions',
      areaLabel: 'Surface',
      staffLabel: 'Équipe',
      capacityLabel: 'Capacité',
      ordersPerDay: 'commandes / jour',
      dimensionsLabel: 'Dimensions',
      utilitiesLabel: 'Raccordements',
      complianceLabel: 'Hygiène & Sécurité',
      includedLabel: 'Inclus dans la suite',
      bringOwnLabel: 'À apporter par le chef',
      sanitationStationsTitle: 'Postes d’hygiène & lavage',
      entryLabel: 'Entrée personnel',
      dispatchLabel: 'Retrait livreurs',
      inspectorHint: 'Sélectionnez un poste sur le plan pour voir ses spécifications.',
      reserveCta: 'Réserver ce plan',
    },
  },
};
