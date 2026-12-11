import { Injectable, signal, computed, effect } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { CLINIC_CONFIG, BilingualText } from '../config/clinic.config';

export type Lang = 'en' | 'ar';

const LANG_KEY = 'clinic_lang';

const UI_TEXT = {
  en: {
    // Demo badge
    demoTag: 'Portfolio Demo',
    demoBannerText: 'Interactive Demo Preview — Fictional doctor & sample data. Bookings are simulated locally.',
    demoSimulatedNotice: 'Demo Mode: This booking is simulated locally for preview purposes. No real appointment is created and no personal data is transmitted or stored.',
    demoContactNotice: 'Demo Mode: Contact actions are disabled for fictional clinic numbers so visitors never message unrelated people.',

    // Navbar
    navHome: 'Home',
    navServices: 'Services',
    navAbout: 'About',
    navContact: 'Contact',
    navDashboard: 'Dashboard',
    navStaffLogin: 'Staff Login',
    navSignOut: 'Sign Out',
    navBookNow: 'Book Appointment',
    langSwitchLabel: 'العربية',
    langSwitchAria: 'Switch language to Arabic',

    // Hero
    heroBookBtn: 'Book Appointment',
    heroWhatsappBtn: 'WhatsApp Demo',
    heroYearsLabel: 'Years Practice',
    heroPatientsLabel: 'Demo Patients',
    heroRatingLabel: 'Sample Rating',
    heroAvailable: 'Available',
    heroDaysPerWeek: 'Days / week',
    heroAvgWait: 'Avg wait',
    heroOnline: 'Online',
    heroAvailableTag: 'Available',
    heroFloatingQuote: '"Best doctor I\'ve ever seen. Very thorough and caring."',
    heroFloatingAuthor: '— Nadia M., Sample Review',

    // Services
    servicesEyebrow: 'Medical Services',
    servicesTitleLine1: 'Comprehensive Care',
    servicesTitleLine2: 'Under One Roof',
    servicesSub: 'From routine checkups to chronic disease management — sample service catalog customizable for any specialty.',
    servicesBookCta: 'Schedule a Consultation',
    minUnit: 'min',

    // About
    aboutEyebrow: 'About The Doctor',
    aboutViewProfile: 'View Full Profile',
    aboutBookVisit: 'Book a Visit',

    // Reviews
    reviewsEyebrow: 'Patient Testimonials',
    reviewsTitle: 'Sample Patient Feedback',
    reviewsVerifiedDemo: 'Sample Review',

    // FAQ
    faqEyebrow: 'FAQ',
    faqTitle: 'Common Questions',
    faqSub: 'Everything patients and clinic owners need to know.',

    // Contact
    contactEyebrow: 'Find Us',
    contactTitle: 'Visit the Clinic',
    contactSub: 'Open 6 days a week with morning and evening shifts. All branch details are customizable.',
    contactAddress: 'Address',
    contactPhone: 'Phone',
    contactHours: 'Clinic Hours',
    contactEmail: 'Email',
    contactBookOnline: 'Book Online',
    contactDirections: 'Open Map',

    // Footer & Developer Marketing
    footerPatients: 'Patients',
    footerInfo: 'Information',
    footerStaff: 'Staff Demo',
    footerFindUs: 'Find Us',
    footerDoctorProfile: 'Doctor Profile',
    footerOurServices: 'Our Services',
    footerAbout: 'About',
    footerLogin: 'Login',
    footerDashboard: 'Dashboard',
    footerRights: 'Demo Website · All clinic info is fictional for portfolio showcase.',
    footerDesignedBy: 'Designed & Developed by',
    getWebsiteCta: 'Get a Website Like This',
    devModalEyebrow: 'For Doctors & Clinics',
    devModalTitle: 'Launch a Custom Website for Your Clinic',
    devModalDesc: 'Need a fast, bilingual (Arabic & English) clinic website with online appointment booking tailored to your brand, specialty, and branches?',
    devModalIncludes: [
      'Full Arabic (RTL) & English (LTR) support',
      'Custom branding, domain, and doctor/services setup',
      'Direct WhatsApp booking & optional staff dashboard',
    ],
    devModalWhatsapp: 'Chat on WhatsApp',
    devModalEmail: 'Send Email',
    devModalClose: 'Close',
    devContactMissing: 'Direct developer contact links can be configured in clinic.config.ts.',

    // Doctor Profile
    backToHome: 'Back to Home',
    yearsExperienceSuffix: '+ Years Experience',
    perVisit: '/ visit',
    expertiseTitle: 'Areas of Expertise',
    educationTitle: 'Education',
    certificationsTitle: 'Certifications',
    locationsTitle: 'Clinic Locations',
    primaryBadge: 'Primary',
    bookHere: 'Book Here',
    doctorNotFound: 'Doctor profile not found.',

    // Service Detail
    whatsIncluded: "What's Included",
    howToPrepare: 'How to Prepare',
    serviceFaqs: 'Frequently Asked Questions',
    readyToBookPrefix: 'Ready to book',
    readyToBookSub: 'Available 6 days a week, in-person or online.',
    bookThisService: 'Book This Service',
    bookNow: 'Book Now',
    serviceNotFound: 'Service details not found.',

    // Booking Wizard
    bookingTitle: 'Book an Appointment',
    bookingSub: 'Complete the steps below to preview the online booking flow.',
    stepService: 'Service',
    stepDateTime: 'Date & Time',
    stepYourInfo: 'Your Info',
    chooseService: 'Choose a Service',
    chooseDateTime: 'Choose Date & Time',
    apptDateLabel: 'Appointment Date',
    closedFridayHint: 'Clinic is closed on Fridays (sample schedule). Please select Saturday–Thursday.',
    noSlots: 'No available slots on this date. Please pick another day.',
    yourInfoTitle: 'Patient Information (Demo)',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g. Mohamed Hassan',
    phoneLabel: 'Phone Number *',
    phonePlaceholder: '+20 10X XXX XXXX',
    emailLabel: 'Email (optional)',
    emailPlaceholder: 'name@example.com',
    dobLabel: 'Date of Birth (optional)',
    notesLabel: 'Notes / Symptoms (optional)',
    notesPlaceholder: 'Brief reason for visit (demo only — do not enter sensitive data)...',
    errNameRequired: 'Please enter your full name (at least 3 characters).',
    errPhoneRequired: 'Please enter a valid phone number (8–15 digits).',
    errEmailInvalid: 'Please enter a valid email address.',
    errDobFuture: 'Date of birth cannot be in the future.',
    continueBtn: 'Continue',
    backBtn: 'Back',
    confirmBookingBtn: 'Simulate Booking',
    bookingLoading: 'Simulating...',
    summaryTitle: 'Booking Summary',
    summaryClinic: 'Clinic',
    summaryService: 'Service',
    summaryDuration: 'Duration',
    summaryFee: 'Fee',
    summaryDate: 'Date',
    summaryTime: 'Time',

    // Booking Confirmation
    confirmTitle: 'Simulated Booking Preview',
    confirmSub: 'This confirmation is generated locally for portfolio demonstration only — no real appointment was booked or stored.',
    confirmBadgeDemo: 'Demo Simulation (Not Saved)',
    confirmRefLabel: 'Sample Reference',
    confirmDoctor: 'Doctor',
    confirmClinic: 'Clinic',
    confirmService: 'Service',
    confirmDate: 'Date',
    confirmTime: 'Time',
    confirmPatient: 'Patient Name',
    confirmStatus: 'Simulation Status',
    confirmStatusValue: 'Simulated Preview',
    confirmPrivacyNote: 'No personal information was sent to a server or stored in your browser. In a live clinic website, this confirmation triggers an instant WhatsApp/SMS notice and updates the staff calendar.',
    confirmBookAnother: 'Try Another Booking',
    confirmNotFound: 'No simulated booking found in this session.',
    confirmNotFoundSub: 'Simulated bookings are kept only in memory during your current visit for privacy.',
  },
  ar: {
    // Demo badge
    demoTag: 'موقع عرض تجريبي',
    demoBannerText: 'معاينة تفاعلية للعرض — بيانات الطبيب والحجوزات افتراضية بالكامل ولا يتم حفظ أي بيانات حقيقية.',
    demoSimulatedNotice: 'وضع العرض التجريبي: هذا الحجز محاكاة محلية للعرض فقط. لم يتم إنشاء موعد حقيقي ولم يتم إرسال أو حفظ أي بيانات شخصية.',
    demoContactNotice: 'وضع العرض التجريبي: تم تعطيل التواصل مع الأرقام الافتراضية حتى لا يتم مراسلة جهات غير مرتبطة.',

    // Navbar
    navHome: 'الرئيسية',
    navServices: 'الخدمات',
    navAbout: 'عن الطبيب',
    navContact: 'تواصل معنا',
    navDashboard: 'لوحة التحكم',
    navStaffLogin: 'دخول الطاقم',
    navSignOut: 'تسجيل الخروج',
    navBookNow: 'احجز موعداً',
    langSwitchLabel: 'EN',
    langSwitchAria: 'تغيير اللغة إلى الإنجليزية',

    // Hero
    heroBookBtn: 'احجز موعداً',
    heroWhatsappBtn: 'واتساب (تجريبي)',
    heroYearsLabel: 'عاماً من الخبرة',
    heroPatientsLabel: 'مريض (عرض)',
    heroRatingLabel: 'تقييم تجريبي',
    heroAvailable: 'متاح للحجز',
    heroDaysPerWeek: 'أيام / أسبوع',
    heroAvgWait: 'متوسط الانتظار',
    heroOnline: 'أونلاين',
    heroAvailableTag: 'متاح',
    heroFloatingQuote: '«من أفضل الأطباء الذين تعاملت معهم، مستمع جيد ويشرح الحالة بوضوح.»',
    heroFloatingAuthor: '— نادية م.، تقييم تجريبي',

    // Services
    servicesEyebrow: 'الخدمات الطبية',
    servicesTitleLine1: 'رعاية طبية شاملة',
    servicesTitleLine2: 'تحت سقف واحد',
    servicesSub: 'من الفحص الدوري الشامل إلى متابعة الأمراض المزمنة — قائمة خدمات قابلة للتخصيص بالكامل لأي تخصص طبي.',
    servicesBookCta: 'احجز استشارة الآن',
    minUnit: 'دقيقة',

    // About
    aboutEyebrow: 'نبذة عن الطبيب',
    aboutViewProfile: 'عرض الملف الشخصي',
    aboutBookVisit: 'احجز زيارة',

    // Reviews
    reviewsEyebrow: 'آراء المرضى',
    reviewsTitle: 'نماذج تقييمات المرضى',
    reviewsVerifiedDemo: 'تقييم تجريبي',

    // FAQ
    faqEyebrow: 'الأسئلة الشائعة',
    faqTitle: 'إجابات تهمك',
    faqSub: 'كل ما يحتاج المريض أو صاحب العيادة معرفته قبل الحجز.',

    // Contact
    contactEyebrow: 'موقعنا',
    contactTitle: 'زيارة العيادة',
    contactSub: 'نعمل ٦ أيام أسبوعياً على فترتين صباحية ومسائية. جميع بيانات الفروع قابلة للتعديل بسهولة.',
    contactAddress: 'العنوان',
    contactPhone: 'الهاتف',
    contactHours: 'ساعات العمل',
    contactEmail: 'البريد الإلكتروني',
    contactBookOnline: 'حجز أونلاين',
    contactDirections: 'عرض الخريطة',

    // Footer & Developer Marketing
    footerPatients: 'للمرضى',
    footerInfo: 'معلومات',
    footerStaff: 'الإدارة (عرض)',
    footerFindUs: 'موقع العيادة',
    footerDoctorProfile: 'ملف الطبيب',
    footerOurServices: 'الخدمات الطبية',
    footerAbout: 'عن الطبيب',
    footerLogin: 'تسجيل الدخول',
    footerDashboard: 'لوحة التحكم',
    footerRights: 'نموذج عرض توضيحي · جميع بيانات العيادة افتراضية لأغراض العرض.',
    footerDesignedBy: 'تصميم وتطوير',
    getWebsiteCta: 'احصل على موقع مماثل لعيادتك',
    devModalEyebrow: 'للأطباء والعيادات والمراكز الطبية',
    devModalTitle: 'احصل على موقع احترافي مخصص لعيادتك',
    devModalDesc: 'هل ترغب في موقع طبي سريع باللغتين العربية والإنجليزية مع نظام حجز مواعيد مصمم خصيصاً لهوية عيادتك وتخصصك وفروعك؟',
    devModalIncludes: [
      'دعم كامل للغة العربية (RTL) والإنجليزية (LTR)',
      'تخصيص الألوان، الشعار، التخصص، والخدمات الطبية',
      'ربط مباشر مع واتساب العيادة ولوحة تحكم اختيارية للمواعيد',
    ],
    devModalWhatsapp: 'تواصل عبر واتساب',
    devModalEmail: 'إرسال بريد إلكتروني',
    devModalClose: 'إغلاق',
    devContactMissing: 'يمكن إضافة بيانات تواصل المطور مباشرة في ملف clinic.config.ts.',

    // Doctor Profile
    backToHome: 'العودة للرئيسية',
    yearsExperienceSuffix: '+ عاماً من الخبرة',
    perVisit: '/ كشف',
    expertiseTitle: 'مجالات التخصص',
    educationTitle: 'المؤهلات العلمية',
    certificationsTitle: 'الشهادات والاعتمادات',
    locationsTitle: 'فروع العيادة',
    primaryBadge: 'الفرع الرئيسي',
    bookHere: 'احجز في هذا الفرع',
    doctorNotFound: 'ملف الطبيب غير متوفر.',

    // Service Detail
    whatsIncluded: 'ماذا تشمل الخدمة',
    howToPrepare: 'تعليمات قبل الزيارة',
    serviceFaqs: 'أسئلة شائعة حول الخدمة',
    readyToBookPrefix: 'هل أنت مستعد لحجز',
    readyToBookSub: 'متاح ٦ أيام في الأسبوع — بالعيادة أو أونلاين.',
    bookThisService: 'احجز هذه الخدمة',
    bookNow: 'احجز الآن',
    serviceNotFound: 'تفاصيل الخدمة غير متوفرة.',

    // Booking Wizard
    bookingTitle: 'حجز موعد',
    bookingSub: 'أكمل الخطوات التالية لتجربة مسار الحجز الإلكتروني.',
    stepService: 'الخدمة',
    stepDateTime: 'التاريخ والوقت',
    stepYourInfo: 'بياناتك',
    chooseService: 'اختر الخدمة الطبية',
    chooseDateTime: 'اختر التاريخ والوقت',
    apptDateLabel: 'تاريخ الموعد',
    closedFridayHint: 'العيادة مغلقة يوم الجمعة (جدول تجريبي). يرجى اختيار يوم من السبت إلى الخميس.',
    noSlots: 'لا توجد مواعيد متاحة في هذا اليوم. يرجى اختيار يوم آخر.',
    yourInfoTitle: 'بيانات المريض (تجريبية)',
    fullNameLabel: 'الاسم الكامل *',
    fullNamePlaceholder: 'مثال: محمد حسن',
    phoneLabel: 'رقم الهاتف *',
    phonePlaceholder: '+20 10X XXX XXXX',
    emailLabel: 'البريد الإلكتروني (اختياري)',
    emailPlaceholder: 'name@example.com',
    dobLabel: 'تاريخ الميلاد (اختياري)',
    notesLabel: 'ملاحظات أو أعراض (اختياري)',
    notesPlaceholder: 'سبب الزيارة باختصار (للعرض فقط — يرجى عدم إدخال بيانات حساسة)...',
    errNameRequired: 'يرجى إدخال الاسم الكامل (٣ أحرف على الأقل).',
    errPhoneRequired: 'يرجى إدخال رقم هاتف صحيح (من ٨ إلى ١٥ رقماً).',
    errEmailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
    errDobFuture: 'تاريخ الميلاد لا يمكن أن يكون في المستقبل.',
    continueBtn: 'التالي',
    backBtn: 'السابق',
    confirmBookingBtn: 'معاينة تأكيد الحجز',
    bookingLoading: 'جاري المعاينة...',
    summaryTitle: 'ملخص الحجز',
    summaryClinic: 'العيادة',
    summaryService: 'الخدمة',
    summaryDuration: 'المدة',
    summaryFee: 'الرسوم',
    summaryDate: 'التاريخ',
    summaryTime: 'الوقت',

    // Booking Confirmation
    confirmTitle: 'معاينة تأكيد الحجز (تجريبي)',
    confirmSub: 'تم إنشاء هذا التأكيد محلياً لأغراض العرض فقط — لم يتم تسجيل موعد فعلي أو حفظ أي بيانات.',
    confirmBadgeDemo: 'محاكاة تجريبية (غير محفوظة)',
    confirmRefLabel: 'رقم مرجعي تجريبي',
    confirmDoctor: 'الطبيب',
    confirmClinic: 'العيادة',
    confirmService: 'الخدمة',
    confirmDate: 'التاريخ',
    confirmTime: 'الوقت',
    confirmPatient: 'اسم المريض',
    confirmStatus: 'حالة الحجز',
    confirmStatusValue: 'معاينة تجريبية',
    confirmPrivacyNote: 'لم يتم إرسال أي بيانات شخصية إلى أي خادم ولم يتم تخزينها في المتصفح. في النسخة الفعلية للعيادة، يتم إرسال تأكيد عبر واتساب وتحديث جدول العيادة فوراً.',
    confirmBookAnother: 'تجربة حجز آخر',
    confirmNotFound: 'لا يوجد حجز تجريبي في الجلسة الحالية.',
    confirmNotFoundSub: 'يتم الاحتفاظ ببيانات المحاكاة في الذاكرة المؤقتة فقط أثناء التصفح حفاظاً على الخصوصية.',
  },
} as const;

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.loadInitialLang());
  readonly isRtl = computed(() => this.lang() === 'ar');
  readonly dir = computed<'rtl' | 'ltr'>(() => (this.isRtl() ? 'rtl' : 'ltr'));
  readonly t = computed(() => UI_TEXT[this.lang()]);

  constructor(private title: Title, private meta: Meta) {
    effect(() => {
      const current = this.lang();
      const dir = current === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = current;
      document.documentElement.dir = dir;
      try {
        localStorage.setItem(LANG_KEY, current);
      } catch {
        // Ignore storage restrictions in private browsing
      }
      this.updatePageTitle();
    });
  }

  toggleLang() {
    this.lang.update(l => (l === 'en' ? 'ar' : 'en'));
  }

  setLang(lang: Lang) {
    this.lang.set(lang);
  }

  pick(text: BilingualText | undefined | null): string {
    if (!text) return '';
    return text[this.lang()];
  }

  updatePageTitle(pageTitle?: BilingualText) {
    const clinicName = this.pick(CLINIC_CONFIG.clinic.name);
    const spec = this.pick(CLINIC_CONFIG.doctor.specialization);
    const full = pageTitle ? `${this.pick(pageTitle)} — ${clinicName}` : `${clinicName} — ${spec}`;
    this.title.setTitle(full);

    const desc =
      this.lang() === 'ar'
        ? `${clinicName} — ${spec}. نموذج موقع طبي احترافي ثنائي اللغة مع نظام حجز مواعيد.`
        : `${clinicName} — ${spec}. Bilingual medical clinic portfolio demo with interactive appointment scheduling.`;
    this.meta.updateTag({ name: 'description', content: desc });
  }

  formatTime(t: string): string {
    const [hStr, mStr] = t.split(':');
    const hour = parseInt(hStr, 10);
    const m = mStr ?? '00';
    if (this.lang() === 'ar') {
      const suffix = hour < 12 ? 'ص' : 'م';
      return `${hour % 12 || 12}:${m} ${suffix}`;
    }
    return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`;
  }

  formatDate(isoDate: string): string {
    try {
      const d = new Date(`${isoDate}T00:00:00`);
      return new Intl.DateTimeFormat(this.lang() === 'ar' ? 'ar-EG' : 'en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(d);
    } catch {
      return isoDate;
    }
  }

  private loadInitialLang(): Lang {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  }
}
