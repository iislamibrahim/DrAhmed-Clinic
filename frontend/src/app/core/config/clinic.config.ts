export interface BilingualText {
  en: string;
  ar: string;
}

export interface ConfigurableService {
  serviceId: number;
  slug: string;
  icon: string;
  categoryName: BilingualText;
  name: BilingualText;
  description: BilingualText;
  durationMinutes: number;
  basePrice: number;
  imageUrl?: string;
  benefits: BilingualText[];
  preparationInstructions: BilingualText[];
  faqs: { question: BilingualText; answer: BilingualText }[];
}

export interface ConfigurableReview {
  reviewId: number;
  patientName: BilingualText;
  rating: number;
  comment: BilingualText;
  createdAt: string;
}

export interface ConfigurableFaq {
  id: number;
  category: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface ClinicTemplateConfig {
  /**
   * Set to `false` when deploying for a real clinic client.
   * When `true`:
   * - Displays subtle "Portfolio Demo" indicator & simulated booking notices
   * - Prevents real data transmission or contacting unrelated external numbers
   * - Keeps search-engine noindex protections active
   */
  isDemoMode: boolean;

  /**
   * Optional real API base URL for local/production backend.
   * In static demo deployments (e.g. GitHub Pages), requests stay local/simulated
   * so there are zero console network errors.
   */
  localApiBaseUrl: string;

  /**
   * Brand palette & typography — customize once here to re-theme the whole template.
   */
  theme: {
    primaryTeal: string;
    primaryTealDark: string;
    primaryTealMid: string;
    accentGold: string;
    accentGoldDark: string;
    ink: string;
    surfaceStone: string;
    surfaceStoneDark: string;
    heroGradient: string;
  };

  /**
   * Clinic identity, contact details, hours, map & social channels.
   */
  clinic: {
    clinicId: number;
    slug: string;
    name: BilingualText;
    shortName: BilingualText;
    tagline: BilingualText;
    logoUrl?: string; // Optional image path relative to public/ (SVG pulse icon is used if omitted)
    address: BilingualText;
    city: BilingualText;
    country: BilingualText;
    /**
     * Leave as sample demo format when isDemoMode = true.
     * Replace with real client digits (e.g. "201001234567") when going live.
     */
    phoneDisplay: string;
    phoneHref?: string;
    whatsappNumber?: string; // Digits only with country code, e.g. "2010XXXXXXXX"
    email: string;
    openingHours: BilingualText;
    mapEmbedUrl: string;
    googleMapsUrl: string;
    socialLinks: { platform: BilingualText; icon: string; url: string }[];
  };

  /**
   * Primary physician profile (easily extended for multi-doctor setups).
   */
  doctor: {
    doctorId: number;
    slug: string;
    fullName: BilingualText;
    shortCredentials: BilingualText;
    specialization: BilingualText;
    heroBadge: BilingualText;
    heroTitleLine1: BilingualText;
    heroTitleAccent: BilingualText;
    heroDescription: BilingualText;
    photoUrl: string;
    clinicPhotoUrl: string;
    leadBio: BilingualText;
    bio: BilingualText;
    yearsOfExperience: number;
    consultationFee: number;
    currency: BilingualText;
    rating: string;
    reviewCountLabel: BilingualText;
    daysPerWeek: string;
    avgWaitTime: BilingualText;
    languages: BilingualText[];
    cardSpecialties: BilingualText[];
    qualifications: { title: BilingualText; institution: BilingualText; year?: number }[];
    certifications: { name: BilingualText; issuedBy: BilingualText; year?: number }[];
    expertiseAreas: { icon: string; label: BilingualText }[];
    trustStrip: BilingualText[];
    locations: {
      clinicId: number;
      name: BilingualText;
      address: BilingualText;
      hours: BilingualText;
      isPrimary: boolean;
      fee: number;
    }[];
  };

  stats: { value: BilingualText; label: BilingualText }[];
  services: ConfigurableService[];
  reviews: ConfigurableReview[];
  faqs: ConfigurableFaq[];

  /**
   * Scheduling settings for the booking wizard simulation & availability rules.
   */
  schedule: {
    closedDayOfWeek: number; // 5 = Friday
    slotIntervalMinutes: number;
    shifts: { startHour: number; endHour: number }[];
  };

  /**
   * Developer marketing credit & direct inquiry CTA.
   */
  developer: {
    name: BilingualText;
    title: BilingualText;
    whatsappNumber: string; // Digits only with country code, e.g. "2010..."
    email: string;
    portfolioUrl?: string;
  };
}

export const CLINIC_CONFIG: ClinicTemplateConfig = {
  isDemoMode: true,
  localApiBaseUrl: 'http://localhost:5050/api',

  theme: {
    primaryTeal: '#0E6B73',
    primaryTealDark: '#095760',
    primaryTealMid: '#1A8A94',
    accentGold: '#C9933A',
    accentGoldDark: '#B07E2A',
    ink: '#0D1B2A',
    surfaceStone: '#F5F2EE',
    surfaceStoneDark: '#E4DDD4',
    heroGradient: 'linear-gradient(150deg, #0a3d45 0%, #0e5c67 45%, #116b78 100%)',
  },

  clinic: {
    clinicId: 1,
    slug: 'dr-ahmed-kamel-giza',
    name: {
      en: 'Dr. Ahmed Kamel Clinic',
      ar: 'عيادة د. أحمد كامل',
    },
    shortName: {
      en: 'Dr. Ahmed Kamel',
      ar: 'د. أحمد كامل',
    },
    tagline: {
      en: 'Internal Medicine · Portfolio Demo',
      ar: 'الباطنة العامة · نموذج عرض',
    },
    address: {
      en: '123 Medical Centre Blvd, 3rd Floor, Giza (Demo Address)',
      ar: '١٢٣ شارع المركز الطبي، الدور الثالث، الجيزة (عنوان تجريبي)',
    },
    city: { en: 'Giza', ar: 'الجيزة' },
    country: { en: 'Egypt', ar: 'مصر' },
    phoneDisplay: '+20 2 0000 0000 (Demo)',
    phoneHref: '', // Empty in demo mode so no accidental call to an unrelated number
    whatsappNumber: '', // Empty in demo mode; set real clinic digits when customizing for a client
    email: 'demo@clinic-template.example',
    openingHours: {
      en: 'Sun–Thu & Sat: 9:00 AM – 1:00 PM · 4:00 PM – 8:00 PM',
      ar: 'السبت – الخميس: ٩:٠٠ صباحاً – ١:٠٠ ظهراً · ٤:٠٠ عصراً – ٨:٠٠ مساءً',
    },
    mapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=31.19,30.00,31.23,30.03&layer=mapnik&marker=30.013056,31.208853',
    googleMapsUrl: 'https://maps.google.com/?q=30.013056,31.208853',
    socialLinks: [
      { platform: { en: 'Website Demo', ar: 'معاينة الموقع' }, icon: '🌐', url: '#services' },
      { platform: { en: 'Book Flow', ar: 'تجربة الحجز' }, icon: '📅', url: '/book' },
    ],
  },

  doctor: {
    doctorId: 1,
    slug: 'dr-ahmed-kamel',
    fullName: {
      en: 'Dr. Ahmed Kamel',
      ar: 'د. أحمد كامل',
    },
    shortCredentials: {
      en: 'MD, Internal Medicine',
      ar: 'دكتوراه الأمراض الباطنية',
    },
    specialization: {
      en: 'Internal Medicine Specialist',
      ar: 'استشاري الأمراض الباطنية',
    },
    heroBadge: {
      en: 'Accepting New Patients · Giza, Egypt (Demo)',
      ar: 'نستقبل المرضى الجدد · الجيزة، مصر (نسخة عرض)',
    },
    heroTitleLine1: {
      en: 'Expert Care',
      ar: 'رعاية طبية متخصصة',
    },
    heroTitleAccent: {
      en: 'You Can Trust',
      ar: 'تستحق ثقتك',
    },
    heroDescription: {
      en: 'Fictional demo profile: Board-certified Internal Medicine Specialist with 15+ years treating diabetes, hypertension, and chronic conditions. In-clinic & online consultations.',
      ar: 'ملف تعريفي تجريبي: استشاري الأمراض الباطنية بخبرة تزيد عن ١٥ عاماً في علاج السكري وارتفاع ضغط الدم والأمراض المزمنة، مع إمكانية الحجز في العيادة أو أونلاين.',
    },
    photoUrl: 'images/doctor-portrait.jpg',
    clinicPhotoUrl: 'images/clinic-consultation.jpg',
    leadBio: {
      en: 'Sample specialist profile demonstrating over 15 years of clinical experience in Cairo and Giza.',
      ar: 'نموذج تعريفي لطبيب استشاري أمراض باطنية بخبرة تمتد لأكثر من ١٥ عاماً في القاهرة والجيزة.',
    },
    bio: {
      en: 'Dr. Ahmed Kamel (fictional demo persona) takes a patient-centred approach — spending time to understand each patient’s medical history, lifestyle, and concerns before recommending a tailored, evidence-based treatment plan.',
      ar: 'يتبع د. أحمد كامل (شخصية افتراضية للعرض) منهجاً يركز على المريض أولاً — من خلال الاستماع الجيد وفهم التاريخ المرضي ونمط الحياة قبل وضع خطة علاجية دقيقة مبنية على أحدث الأدلة الطبية.',
    },
    yearsOfExperience: 15,
    consultationFee: 300,
    currency: { en: 'EGP', ar: 'ج.م' },
    rating: '4.9',
    reviewCountLabel: {
      en: 'Sample rating shown for portfolio demonstration (200+ demo reviews)',
      ar: 'تقييم افتراضي للعرض التوضيحي (أكثر من ٢٠٠ مراجعة تجريبية)',
    },
    daysPerWeek: '6',
    avgWaitTime: { en: '20 min', ar: '٢٠ د' },
    languages: [
      { en: 'Arabic', ar: 'العربية' },
      { en: 'English', ar: 'الإنجليزية' },
    ],
    cardSpecialties: [
      { en: 'Diabetes', ar: 'السكري' },
      { en: 'Hypertension', ar: 'ضغط الدم' },
      { en: 'Thyroid', ar: 'الغدة الدرقية' },
      { en: 'Lipids', ar: 'الدهون والكوليسترول' },
    ],
    qualifications: [
      {
        title: { en: 'MBBCh (Sample Credential)', ar: 'بكالوريوس الطب والجراحة (بيانات عرض)' },
        institution: { en: 'Cairo University Faculty of Medicine', ar: 'كلية طب قصر العيني - جامعة القاهرة' },
        year: 2006,
      },
      {
        title: { en: 'MD Internal Medicine', ar: 'دكتوراه الأمراض الباطنية' },
        institution: { en: 'Ain Shams University', ar: 'جامعة عين شمس' },
        year: 2012,
      },
    ],
    certifications: [
      {
        name: { en: 'Board Certification in Internal Medicine', ar: 'الزمالة المصرية في الأمراض الباطنية' },
        issuedBy: { en: 'Egyptian Medical Syndicate (Demo)', ar: 'نقابة الأطباء المصرية (بيانات تجريبية)' },
        year: 2013,
      },
      {
        name: { en: 'Advanced Cardiac Life Support (ACLS)', ar: 'دعم الحياة القلبي المتقدم (ACLS)' },
        issuedBy: { en: 'American Heart Association', ar: 'جمعية القلب الأمريكية' },
        year: 2020,
      },
    ],
    expertiseAreas: [
      { icon: '🩸', label: { en: 'Diabetes & Blood Sugar', ar: 'مرض السكري وسكر الدم' } },
      { icon: '❤️', label: { en: 'Hypertension Care', ar: 'ارتفاع ضغط الدم' } },
      { icon: '🦋', label: { en: 'Thyroid Disorders', ar: 'اضطرابات الغدة الدرقية' } },
      { icon: '💊', label: { en: 'Chronic Disease Care', ar: 'متابعة الأمراض المزمنة' } },
      { icon: '🧪', label: { en: 'Lipid & Cholesterol', ar: 'الدهون الثلاثية والكوليسترول' } },
      { icon: '🛡️', label: { en: 'Preventive Medicine', ar: 'الطب الوقائي والفحص الشامل' } },
    ],
    trustStrip: [
      { en: 'Board Certified (Demo)', ar: 'استشاري معتمد (عرض)' },
      { en: 'Cairo University, MBBCh', ar: 'طب القاهرة، بكالوريوس' },
      { en: 'Ain Shams MD', ar: 'دكتوراه عين شمس' },
      { en: 'Bilingual AR / EN Ready', ar: 'يدعم العربية والإنجليزية' },
      { en: 'Online Consultations', ar: 'استشارات أونلاين' },
    ],
    locations: [
      {
        clinicId: 1,
        name: { en: 'Giza Medical Center Branch (Demo)', ar: 'فرع الجيزة الطبي (موقع تجريبي)' },
        address: { en: '123 Medical Centre Blvd, 3rd Floor, Giza', ar: '١٢٣ شارع المركز الطبي، الدور الثالث، الجيزة' },
        hours: { en: 'Sun–Thu & Sat: 9:00 AM – 1:00 PM · 4:00 PM – 8:00 PM', ar: 'السبت – الخميس: ٩ صباحاً – ١ ظهراً · ٤ عصراً – ٨ مساءً' },
        isPrimary: true,
        fee: 300,
      },
    ],
  },

  stats: [
    { value: { en: '15+', ar: '+١٥' }, label: { en: 'Years clinical practice (Demo)', ar: 'عاماً من الخبرة (تجريبي)' } },
    { value: { en: '5,000+', ar: '+٥,٠٠٠' }, label: { en: 'Patients served (Demo)', ar: 'مريض تمت خدمته (تجريبي)' } },
    { value: { en: '6 days', ar: '٦ أيام' }, label: { en: 'Open per week', ar: 'عمل أسبوعياً' } },
    { value: { en: '<30 min', ar: 'أقل من ٣٠ د' }, label: { en: 'Average wait time', ar: 'متوسط وقت الانتظار' } },
  ],

  services: [
    {
      serviceId: 1,
      slug: 'general-checkup',
      icon: '🩺',
      categoryName: { en: 'General Medicine', ar: 'الطب العام' },
      name: { en: 'General Checkup', ar: 'الفحص الطبي الشامل' },
      description: {
        en: 'A comprehensive head-to-toe physical examination to assess your overall health status and detect potential issues early.',
        ar: 'فحص سريري شامل لتقييم الحالة الصحية العامة والكشف المبكر عن أي مؤشرات مرضية قبل تفاقمها.',
      },
      durationMinutes: 30,
      basePrice: 300,
      benefits: [
        { en: 'Full physical examination & vital signs', ar: 'فحص سريري كامل وقياس العلامات الحيوية' },
        { en: 'Blood pressure & heart rate check', ar: 'فحص ضغط الدم ومعدل نبضات القلب' },
        { en: 'Targeted lab test recommendations', ar: 'توصيات دقيقة بالتحاليل الطبية اللازمة' },
      ],
      preparationInstructions: [
        { en: 'Bring any recent lab results or prescriptions.', ar: 'يرجى إحضار أحدث التحاليل أو الروشتات السابقة.' },
        { en: 'Arrive 10 minutes prior to your appointment.', ar: 'يرجى الحضور قبل الموعد بـ ١٠ دقائق.' },
      ],
      faqs: [
        {
          question: { en: 'How often should I schedule a general checkup?', ar: 'كم مرة يُنصح بإجراء الفحص الشامل؟' },
          answer: {
            en: 'Once a year for healthy adults, or every 3–6 months if managing chronic conditions.',
            ar: 'مرة واحدة سنوياً للبالغين الأصحاء، أو كل ٣ إلى ٦ أشهر في حالات الأمراض المزمنة.',
          },
        },
      ],
    },
    {
      serviceId: 2,
      slug: 'diabetes-management',
      icon: '🩸',
      categoryName: { en: 'Chronic Disease', ar: 'الأمراض المزمنة' },
      name: { en: 'Diabetes Management', ar: 'متابعة وعلاج السكري' },
      description: {
        en: 'Personalized diabetes care including blood sugar monitoring, medication adjustment, nutrition guidance, and screening.',
        ar: 'خطة متكاملة لضبط السكر التراكمي وتعديل الجرعات الدوائية مع إرشادات التغذية والوقاية من المضاعفات.',
      },
      durationMinutes: 45,
      basePrice: 350,
      benefits: [
        { en: 'HbA1c & daily glucose trend review', ar: 'تقييم السكر التراكمي وقراءات السكر اليومية' },
        { en: 'Medication & insulin dose optimization', ar: 'تعديل جرعات الدواء والأنسولين بدقة' },
        { en: 'Kidney, nerve & foot complication screening', ar: 'فحص دوري لحماية الكلى والأعصاب والقدم السكري' },
      ],
      preparationInstructions: [
        { en: 'Fast for 8 hours before fasting blood tests (water is allowed).', ar: 'الصيام لمدة ٨ ساعات قبل تحاليل الصائم (يُسمح بشرب الماء).' },
        { en: 'Bring your home blood glucose log from the past 2 weeks.', ar: 'إحضار سجل قياسات السكر المنزلية لآخر أسبوعين.' },
      ],
      faqs: [
        {
          question: { en: 'Should I take my morning diabetes medication before fasting tests?', ar: 'هل أتناول دواء السكر صباحاً قبل التحليل؟' },
          answer: {
            en: 'Bring your medication with you and confirm with our nurse before blood draw if you are fasting.',
            ar: 'يُفضل إحضار الدواء معك وتأجيله حتى سحب العينة في حالة الصيام بعد استشارة الطبيب.',
          },
        },
      ],
    },
    {
      serviceId: 3,
      slug: 'hypertension-followup',
      icon: '❤️',
      categoryName: { en: 'Chronic Disease', ar: 'الأمراض المزمنة' },
      name: { en: 'Hypertension Follow-up', ar: 'متابعة ضغط الدم' },
      description: {
        en: 'Regular monitoring and evidence-based management of high blood pressure to protect heart and vascular health.',
        ar: 'متابعة منتظمة لضغط الدم وتنظيم العلاج الدوائي والغذائي لحماية القلب والأوعية الدموية.',
      },
      durationMinutes: 30,
      basePrice: 300,
      benefits: [
        { en: 'Accurate blood pressure & trend assessment', ar: 'قياس دقيق لضغط الدم ومراجعة القراءات المنزلية' },
        { en: 'Medication review & side-effect check', ar: 'مراجعة الأدوية والتأكد من عدم وجود آثار جانبية' },
        { en: 'Cardiovascular risk reduction plan', ar: 'خطة وقائية لتقليل مخاطر القلب والشرايين' },
      ],
      preparationInstructions: [
        { en: 'Avoid caffeine and smoking 30 minutes before your visit.', ar: 'تجنب الكافيين والتدخين قبل الكشف بـ ٣٠ دقيقة.' },
        { en: 'Bring a record of recent home blood pressure readings.', ar: 'إحضار جدول قراءات الضغط المنزلية خلال الأسبوع الماضي.' },
      ],
      faqs: [
        {
          question: { en: 'Do I need to stop my blood pressure pills before the appointment?', ar: 'هل أوقف دواء الضغط قبل الكشف؟' },
          answer: {
            en: 'No — always take your prescribed blood pressure medication on schedule unless instructed otherwise.',
            ar: 'لا، يجب الالتزام بمواعيد دواء الضغط المعتادة قبل الحضور للكشف.',
          },
        },
      ],
    },
    {
      serviceId: 4,
      slug: 'chronic-disease-management',
      icon: '💊',
      categoryName: { en: 'Chronic Disease', ar: 'الأمراض المزمنة' },
      name: { en: 'Chronic Disease Care', ar: 'إدارة الأمراض المزمنة' },
      description: {
        en: 'Coordinated care for multiple chronic conditions, thyroid imbalances, and cholesterol disorders in one thorough visit.',
        ar: 'رعاية شاملة ومتناسقة للمرضى الذين يعانون من أكثر من حالة مزمنة أو اضطرابات الغدة والدهون في زيارة واحدة.',
      },
      durationMinutes: 60,
      basePrice: 400,
      benefits: [
        { en: 'Multi-condition coordination in one session', ar: 'تقييم شامل ومتكامل لجميع الحالات المزمنة في جلسة واحدة' },
        { en: 'Complete medication reconciliation', ar: 'مراجعة التداخلات الدوائية وتبسيط جدول العلاج' },
        { en: 'Long-term preventive care roadmap', ar: 'خطة متابعة طويلة المدى لتحسين جودة الحياة' },
      ],
      preparationInstructions: [
        { en: 'Bring all current medications or clear photos of the boxes.', ar: 'إحضار جميع الأدوية الحالية أو صور واضحة للعبوات.' },
      ],
      faqs: [],
    },
    {
      serviceId: 5,
      slug: 'online-consultation',
      icon: '💻',
      categoryName: { en: 'General Medicine', ar: 'الطب العام' },
      name: { en: 'Online Consultation', ar: 'استشارة طبية أونلاين' },
      description: {
        en: 'Convenient video consultation for lab result reviews, prescription renewals, and follow-up questions from home.',
        ar: 'استشارة مرئية مريحة من المنزل لمناقشة نتائج التحاليل ومتابعة الحالات وتجديد الوصفات الطبية.',
      },
      durationMinutes: 20,
      basePrice: 200,
      benefits: [
        { en: 'No clinic commute or waiting room', ar: 'توفير وقت التنقل والانتظار في العيادة' },
        { en: 'Lab review & follow-up guidance', ar: 'قراءة التحاليل وشرح الخطة العلاجية بوضوح' },
      ],
      preparationInstructions: [
        { en: 'Ensure a quiet space and stable internet connection.', ar: 'توفير مكان هادئ واتصال مستقر بالإنترنت.' },
        { en: 'Have your lab reports ready to share on screen.', ar: 'تجهيز ملفات التحاليل أو التقارير لمشاركتها أثناء المكالمة.' },
      ],
      faqs: [
        {
          question: { en: 'How is the online consultation conducted?', ar: 'كيف تتم الاستشارة الأونلاين؟' },
          answer: {
            en: 'In a live clinic setup, the reception team sends a private video link before your confirmed slot.',
            ar: 'في النسخة الفعلية للعيادة، يرسل فريق الاستقبال رابط المكالمة الخاصة قبل الموعد المؤكد.',
          },
        },
      ],
    },
  ],

  reviews: [
    {
      reviewId: 1,
      patientName: { en: 'Nadia M. (Sample)', ar: 'نادية م. (نموذج عرض)' },
      rating: 5,
      comment: {
        en: 'Dr. Ahmed takes the time to truly listen. I never feel rushed, and he explains every step of the treatment plan clearly.',
        ar: 'دكتور أحمد يستمع للمريض باهتمام شديد ولا يتعجل في الكشف، ويشرح كل تفاصيل الخطة العلاجية بوضوح وهدوء.',
      },
      createdAt: '2026-08-01',
    },
    {
      reviewId: 2,
      patientName: { en: 'Karim S. (Sample)', ar: 'كريم س. (نموذج عرض)' },
      rating: 5,
      comment: {
        en: 'Booking online took less than a minute and the clinic ran right on schedule. Calm atmosphere and attentive care.',
        ar: 'حجز الموعد أونلاين استغرق أقل من دقيقة والالتزام بالمواعيد ممتاز جداً. عيادة منظمة وخدمة راقية.',
      },
      createdAt: '2026-08-05',
    },
    {
      reviewId: 3,
      patientName: { en: 'Heba A. (Sample)', ar: 'هبة أ. (نموذج عرض)' },
      rating: 5,
      comment: {
        en: 'The online follow-up consultation saved me so much time when reviewing my lab results from home.',
        ar: 'خدمة الاستشارة أونلاين وفرت عليّ وقتاً ومجهوداً كبيراً لمتابعة نتائج التحاليل من المنزل بسهولة.',
      },
      createdAt: '2026-08-10',
    },
  ],

  faqs: [
    {
      id: 1,
      category: 'Booking',
      question: {
        en: 'How do I book an appointment in this demo?',
        ar: 'كيف أقوم بتجربة حجز موعد في هذا العرض؟',
      },
      answer: {
        en: 'Click "Book Appointment", choose a medical service, pick an available date and time slot, and enter sample info to preview the instant booking confirmation screen (no real data is stored).',
        ar: 'اضغط على "احجز موعداً"، اختر الخدمة الطبية ثم التاريخ والوقت المتاح، وأدخل بيانات تجريبية لمعاينة شاشة تأكيد الحجز الفورية (لا يتم حفظ أي بيانات حقيقية).',
      },
    },
    {
      id: 2,
      category: 'Booking',
      question: {
        en: 'Can this website be customized for my own clinic?',
        ar: 'هل يمكن تخصيص هذا الموقع لعيادتي أو مركزي الطبي؟',
      },
      answer: {
        en: 'Yes! Doctor profile, specialty, services, prices, branches, colors, working hours, and full Arabic/English text can all be tailored to your practice.',
        ar: 'نعم بالتأكيد! يمكن تخصيص اسم الطبيب، التخصص، الخدمات، الأسعار، الفروع، الألوان، مواعيد العمل، والمحتوى العربي والإنجليزي بالكامل ليناسب عيادتك.',
      },
    },
    {
      id: 3,
      category: 'General',
      question: {
        en: 'What should patients bring to a clinic visit?',
        ar: 'ما الذي يُنصح بإحضاره عند زيارة العيادة؟',
      },
      answer: {
        en: 'Patients are advised to bring previous lab tests, medical reports, and a list of any current medications.',
        ar: 'يُنصح بإحضار نتائج التحاليل السابقة والتقارير الطبية وقائمة بالأدوية الحالية.',
      },
    },
    {
      id: 4,
      category: 'Technical',
      question: {
        en: 'Does it support real WhatsApp booking and staff dashboards?',
        ar: 'هل يدعم الموقع الحجز عبر واتساب ولوحة تحكم للعيادة؟',
      },
      answer: {
        en: 'Yes — in live clinic deployments, WhatsApp CTAs connect directly to your clinic reception, and an optional backend powers real-time slot management and staff dashboards.',
        ar: 'نعم — عند الإطلاق الفعلي لعيادتك، تتصل أزرار واتساب برقم استقبال العيادة مباشرة، مع إمكانية ربط لوحة تحكم متكاملة لإدارة المواعيد والمرضى.',
      },
    },
  ],

  schedule: {
    closedDayOfWeek: 5, // Friday
    slotIntervalMinutes: 30,
    shifts: [
      { startHour: 9, endHour: 13 },
      { startHour: 16, endHour: 20 },
    ],
  },

  developer: {
    name: { en: 'Islam Ibrahim', ar: 'إسلام إبراهيم' },
    title: {
      en: 'Full-Stack Web Developer · Custom Clinic Platforms',
      ar: 'مطور مواقع وتطبيقات ويب · منصات متخصصة للعيادات',
    },
    // Update with Islam's business WhatsApp number (digits with country code, e.g. "2010XXXXXXXX")
    whatsappNumber: '',
    // Update with Islam's business email address
    email: '',
    portfolioUrl: 'https://github.com/iislamibrahim',
  },
};
