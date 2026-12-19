export type Language = 'en' | 'bn';

export const LANG_COOKIE_NAME = 'carefolio_lang';

export interface Dictionary {
  brandTagline: string;
  nav: {
    dashboard: string;
    snapToSave: string;
    medications: string;
    labs: string;
    allergies: string;
    shareQr: string;
    profile: string;
    signOut: string;
    signIn: string;
    getStarted: string;
  };
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    feature1Title: string;
    feature1Body: string;
    feature2Title: string;
    feature2Body: string;
    feature3Title: string;
    feature3Body: string;
    feature4Title: string;
    feature4Body: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    signupTitle: string;
    signupSubtitle: string;
    fullName: string;
    phone: string;
    email: string;
    password: string;
    signInButton: string;
    signUpButton: string;
    noAccount: string;
    haveAccount: string;
    checkEmailNotice: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    quickSnap: string;
    quickShare: string;
    statAllergies: string;
    statActiveMeds: string;
    statAntibiotics90d: string;
    statLabTests: string;
    alertsHeading: string;
    noAlerts: string;
    recentDocsHeading: string;
    noDocs: string;
    recentAntibioticsHeading: string;
    noAntibiotics: string;
    labTrendsHeading: string;
    viewAll: string;
  };
  snap: {
    title: string;
    subtitle: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    choosePhoto: string;
    extractButton: string;
    extracting: string;
    reviewTitle: string;
    reviewSubtitle: string;
    saveRecord: string;
    saving: string;
    warningsLabel: string;
    plainSummaryLabel: string;
    medicationsLabel: string;
    labsLabel: string;
    addMedRow: string;
    addLabRow: string;
    docTypeLabel: string;
    clinicLabel: string;
    doctorLabel: string;
    dateLabel: string;
    needsReviewBadge: string;
    antibioticLabel: string;
    geminiKeyMissing: string;
  };
  medications: {
    title: string;
    subtitle: string;
    addManual: string;
    brandName: string;
    genericName: string;
    dosage: string;
    frequency: string;
    durationDays: string;
    startDate: string;
    clinic: string;
    status: string;
    active: string;
    completed: string;
    stopped: string;
    antibioticBadge: string;
    empty: string;
  };
  labs: {
    title: string;
    subtitle: string;
    addManual: string;
    testName: string;
    value: string;
    unit: string;
    testedAt: string;
    labName: string;
    comparisonTitle: string;
    referenceRange: string;
    latest: string;
    previous: string;
    older: string;
    empty: string;
  };
  allergies: {
    title: string;
    subtitle: string;
    addLabel: string;
    allergenPlaceholder: string;
    reactionPlaceholder: string;
    severity: string;
    mild: string;
    moderate: string;
    severe: string;
    addButton: string;
    empty: string;
  };
  share: {
    title: string;
    subtitle: string;
    visitLabel: string;
    durationLabel: string;
    includeImagesLabel: string;
    generateButton: string;
    activeQrTitle: string;
    expiresIn: string;
    copyLink: string;
    copied: string;
    openDoctorView: string;
    revokeButton: string;
    historyTitle: string;
    revokedBadge: string;
    expiredBadge: string;
    activeBadge: string;
  };
  doctorView: {
    badge: string;
    title: string;
    expiresAt: string;
    patientLabel: string;
    bloodGroup: string;
    sex: string;
    dob: string;
    safetyBannerTitle: string;
    allergiesTitle: string;
    noAllergies: string;
    antibioticGuardTitle: string;
    noRecentAntibiotics: string;
    last30Days: string;
    days31To90: string;
    clashAlertsTitle: string;
    noClashes: string;
    activeMedsTitle: string;
    noActiveMeds: string;
    labComparisonTitle: string;
    noLabs: string;
    originalDocsTitle: string;
    disclaimer: string;
    expiredTitle: string;
    expiredBody: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    loading: string;
    daysAgo: string;
    today: string;
    lightMode: string;
    darkMode: string;
  };
}

export const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    brandTagline: 'Connected patient records for safer clinic visits',
    nav: {
      dashboard: 'Overview',
      snapToSave: 'Snap to Save',
      medications: 'Medications',
      labs: 'Lab Results',
      allergies: 'Allergies',
      shareQr: 'Share QR',
      profile: 'Profile',
      signOut: 'Sign out',
      signIn: 'Sign in',
      getStarted: 'Create account',
    },
    landing: {
      heroTitle: 'Carry your full medical history, not a stack of paper',
      heroSubtitle:
        'Turn handwritten prescriptions and lab reports into clear digital records. Share a 10-second safety summary with any doctor via an expiring QR code.',
      ctaPrimary: 'Start your Carefolio',
      ctaSecondary: 'Sign in',
      feature1Title: 'Snap to Save',
      feature1Body:
        'Photograph paper prescriptions or lab sheets. Gemini extracts brand & generic names, doses, and lab values for your quick confirmation.',
      feature2Title: 'Recent Antibiotic Guard',
      feature2Body:
        'Highlights every antibiotic taken in the past 30–90 days at the top of the Doctor View to prevent blind repeat prescribing.',
      feature3Title: 'Allergy & Clash Alerts',
      feature3Body:
        'Flags known drug allergies, duplicate active ingredients across different clinic brands, and risky medicine combinations.',
      feature4Title: 'Side-by-Side Lab Trends',
      feature4Body:
        'Compares repeated tests over time so clinicians spot trends immediately without ordering duplicate lab work.',
    },
    auth: {
      loginTitle: 'Sign in to Carefolio',
      loginSubtitle: 'Access your prescriptions, lab trends, and doctor QR codes.',
      signupTitle: 'Create your Carefolio account',
      signupSubtitle: 'Keep your family medical history organized and ready for any visit.',
      fullName: 'Full name',
      phone: 'Mobile number (optional)',
      email: 'Email address',
      password: 'Password',
      signInButton: 'Sign in',
      signUpButton: 'Create account',
      noAccount: 'New to Carefolio?',
      haveAccount: 'Already have an account?',
      checkEmailNotice:
        'Account created. If email confirmation is enabled, check your inbox, otherwise sign in now.',
    },
    dashboard: {
      title: 'Health Overview',
      subtitle: 'Your medications, allergies, lab history, and active clinical safety checks.',
      quickSnap: 'Snap prescription or lab',
      quickShare: 'Share with doctor (QR)',
      statAllergies: 'Recorded allergies',
      statActiveMeds: 'Active medicines',
      statAntibiotics90d: 'Antibiotics (90d)',
      statLabTests: 'Tracked lab tests',
      alertsHeading: 'Safety & Medicine Alerts',
      noAlerts: 'No active allergy conflicts or medicine clashes detected.',
      recentDocsHeading: 'Recent Uploaded Documents',
      noDocs: 'No documents scanned yet. Use Snap to Save to digitize your first prescription or lab report.',
      recentAntibioticsHeading: 'Recent Antibiotic Guard (Past 90 Days)',
      noAntibiotics: 'No antibiotics recorded in the past 90 days.',
      labTrendsHeading: 'Past Test Comparison',
      viewAll: 'View all',
    },
    snap: {
      title: 'Snap to Save',
      subtitle: 'Upload a prescription or lab report photo, review the extracted details, and save.',
      dropzoneTitle: 'Drop a prescription or lab report photo here',
      dropzoneHint: 'Supports mobile camera photos, JPG, PNG, or WEBP. Automatically compressed for fast upload.',
      choosePhoto: 'Choose or take photo',
      extractButton: 'Extract with Gemini AI',
      extracting: 'Reading document...',
      reviewTitle: 'Review & Confirm Details',
      reviewSubtitle: 'Verify handwritten medicines or test values before saving to your medical record.',
      saveRecord: 'Confirm & Save Record',
      saving: 'Saving record...',
      warningsLabel: 'Handwriting / Clarity Notes',
      plainSummaryLabel: 'Plain-Language Summary',
      medicationsLabel: 'Extracted Medications',
      labsLabel: 'Extracted Lab Results',
      addMedRow: 'Add medicine',
      addLabRow: 'Add lab test',
      docTypeLabel: 'Document type',
      clinicLabel: 'Clinic / Hospital',
      doctorLabel: 'Doctor name',
      dateLabel: 'Visit / Test date',
      needsReviewBadge: 'Verify handwriting',
      antibioticLabel: 'Antibiotic',
      geminiKeyMissing:
        'GEMINI_API_KEY is not configured yet on the server. Add your Gemini API key to .env.local to run AI extraction, or enter records manually below.',
    },
    medications: {
      title: 'Medications',
      subtitle: 'All prescriptions with generic active ingredients and antibiotic history.',
      addManual: 'Add medication',
      brandName: 'Brand name',
      genericName: 'Generic name',
      dosage: 'Strength / Dose',
      frequency: 'Schedule (e.g. 1+0+1)',
      durationDays: 'Days',
      startDate: 'Start date',
      clinic: 'Clinic / Prescriber',
      status: 'Status',
      active: 'Active',
      completed: 'Completed',
      stopped: 'Stopped',
      antibioticBadge: 'Antibiotic',
      empty: 'No medications recorded yet.',
    },
    labs: {
      title: 'Lab Results & Comparison',
      subtitle: 'Repeated tests aligned side by side so trends are immediately visible.',
      addManual: 'Add lab result',
      testName: 'Test name',
      value: 'Value',
      unit: 'Unit',
      testedAt: 'Test date',
      labName: 'Diagnostic lab',
      comparisonTitle: 'Side-by-Side Test Trends',
      referenceRange: 'Ref range',
      latest: 'Latest',
      previous: 'Previous',
      older: 'Older',
      empty: 'No lab results recorded yet.',
    },
    allergies: {
      title: 'Allergies & Sensitivities',
      subtitle: 'Recorded allergies trigger automatic warnings against prescriptions.',
      addLabel: 'Add an allergy',
      allergenPlaceholder: 'e.g. Penicillin, Sulfa, Aspirin, Seafood',
      reactionPlaceholder: 'Reaction (e.g. Rash, swelling, breathing trouble)',
      severity: 'Severity',
      mild: 'Mild',
      moderate: 'Moderate',
      severe: 'Severe',
      addButton: 'Save allergy',
      empty: 'No allergies recorded. Add any known drug or food allergies.',
    },
    share: {
      title: 'Instant QR Sharing',
      subtitle: 'Generate a temporary, expiring link for any doctor—no clinic software needed.',
      visitLabel: 'Visit label',
      durationLabel: 'Link expires after',
      includeImagesLabel: 'Allow doctor to view original prescription/lab photos',
      generateButton: 'Generate temporary QR code',
      activeQrTitle: 'Ready for doctor scan',
      expiresIn: 'Expires',
      copyLink: 'Copy doctor link',
      copied: 'Copied',
      openDoctorView: 'Preview Doctor View',
      revokeButton: 'Revoke access now',
      historyTitle: 'Share History',
      revokedBadge: 'Revoked',
      expiredBadge: 'Expired',
      activeBadge: 'Active',
    },
    doctorView: {
      badge: 'Temporary Doctor Summary · Read-Only',
      title: '10-Second Clinical Triage Summary',
      expiresAt: 'Access expires',
      patientLabel: 'Patient',
      bloodGroup: 'Blood Group',
      sex: 'Sex',
      dob: 'DOB',
      safetyBannerTitle: 'Critical Safety Highlights',
      allergiesTitle: 'Known Allergies',
      noAllergies: 'No allergies recorded by patient.',
      antibioticGuardTitle: 'Recent Antibiotic Guard (Past 30–90 Days)',
      noRecentAntibiotics: 'No antibiotics recorded in the past 90 days.',
      last30Days: 'Last 30 days',
      days31To90: '31–90 days ago',
      clashAlertsTitle: 'Allergy & Medicine-Clash Alerts',
      noClashes: 'No allergy conflicts, duplicate generics, or major interactions flagged.',
      activeMedsTitle: 'Active & Recent Medications',
      noActiveMeds: 'No active medications listed.',
      labComparisonTitle: 'Past Test Comparison (Side-by-Side)',
      noLabs: 'No laboratory test records available.',
      originalDocsTitle: 'Original Uploaded Prescriptions & Reports',
      disclaimer:
        'Clinical Decision-Support Notice: Carefolio summarizes patient-uploaded records and automated rule checks to support faster history taking. Always confirm clinical details directly with the patient.',
      expiredTitle: 'Share link expired or revoked',
      expiredBody:
        'This temporary Carefolio link is no longer valid. Ask the patient to generate a fresh QR code from their Share screen.',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Remove',
      loading: 'Loading...',
      daysAgo: 'days ago',
      today: 'Today',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
    },
  },
  bn: {
    brandTagline: 'নিরাপদ চিকিৎসার জন্য সংযুক্ত রোগীর স্বাস্থ্যতথ্য',
    nav: {
      dashboard: 'সারসংক্ষেপ',
      snapToSave: 'ছবি থেকে সংরক্ষণ',
      medications: 'ওষুধের তালিকা',
      labs: 'ল্যাব রিপোর্ট',
      allergies: 'অ্যালার্জি',
      shareQr: 'কিউআর শেয়ার',
      profile: 'প্রোফাইল',
      signOut: 'সাইন আউট',
      signIn: 'সাইন ইন',
      getStarted: 'অ্যাকাউন্ট খুলুন',
    },
    landing: {
      heroTitle: 'কাগজের স্তূপ নয়, পুরো চিকিৎসা ইতিহাস রাখুন সাথেই',
      heroSubtitle:
        'হাতে লেখা প্রেসক্রিপশন ও ল্যাব রিপোর্টের ছবি থেকে পরিষ্কার ডিজিটাল রেকর্ড তৈরি করুন। মেয়াদোত্তীর্ণ কিউআর কোডের মাধ্যমে যেকোনো ডাক্তারকে ১০ সেকেন্ডে নিরাপদ সারসংক্ষেপ দেখান।',
      ctaPrimary: 'Carefolio শুরু করুন',
      ctaSecondary: 'সাইন ইন',
      feature1Title: 'ছবি থেকে সংরক্ষণ (Snap to Save)',
      feature1Body:
        'প্রেসক্রিপশন বা রিপোর্টের ছবি তুলুন। জেমিনি এআই ওষুধের ব্র্যান্ড ও জেনেরিক নাম, মাত্রা এবং পরীক্ষার ফল বের করে দেবে—আপনি যাচাই করে সংরক্ষণ করবেন।',
      feature2Title: 'সাম্প্রতিক অ্যান্টিবায়োটিক সতর্কতা',
      feature2Body:
        'গত ৩০–৯০ দিনে নেওয়া সব অ্যান্টিবায়োটিক ডাক্তারের স্ক্রিনের একদম উপরে দেখায়, যাতে একই অ্যান্টিবায়োটিক বারবার দেওয়া না হয়।',
      feature3Title: 'অ্যালার্জি ও ওষুধের সংঘর্ষ সতর্কতা',
      feature3Body:
        'নথিভুক্ত অ্যালার্জি, ভিন্ন ব্র্যান্ডের নামে একই উপাদানের ওষুধ এবং ঝুঁকিপূর্ণ ওষুধের সমন্বয় শনাক্ত করে সতর্ক করে।',
      feature4Title: 'পাশাপাশি ল্যাব পরীক্ষার তুলনা',
      feature4Body:
        'আগের ও সাম্প্রতিক পরীক্ষার ফল পাশাপাশি দেখায়, যাতে ডাক্তার সহজেই পরিবর্তন বুঝতে পারেন এবং অপ্রয়োজনীয় পরীক্ষা এড়ানো যায়।',
    },
    auth: {
      loginTitle: 'Carefolio-তে সাইন ইন করুন',
      loginSubtitle: 'আপনার প্রেসক্রিপশন, ল্যাব রিপোর্ট এবং ডাক্তার কিউআর কোড দেখুন।',
      signupTitle: 'নতুন Carefolio অ্যাকাউন্ট খুলুন',
      signupSubtitle: 'আপনার পরিবারের চিকিৎসা ইতিহাস এক জায়গায় নিরাপদে সংরক্ষণ করুন।',
      fullName: 'পূর্ণ নাম',
      phone: 'মোবাইল নম্বর (ঐচ্ছিক)',
      email: 'ইমেইল ঠিকানা',
      password: 'পাসওয়ার্ড',
      signInButton: 'সাইন ইন',
      signUpButton: 'অ্যাকাউন্ট তৈরি করুন',
      noAccount: 'Carefolio-তে নতুন?',
      haveAccount: 'আগে থেকেই অ্যাকাউন্ট আছে?',
      checkEmailNotice:
        'অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল যাচাইকরণ চালু থাকলে ইনবক্স দেখুন, নতুবা এখনই সাইন ইন করুন।',
    },
    dashboard: {
      title: 'স্বাস্থ্য সারসংক্ষেপ',
      subtitle: 'আপনার ওষুধ, অ্যালার্জি, ল্যাব পরীক্ষার ইতিহাস এবং নিরাপত্তা সতর্কতা।',
      quickSnap: 'প্রেসক্রিপশন বা রিপোর্ট স্ক্যান',
      quickShare: 'ডাক্তারকে দেখান (কিউআর)',
      statAllergies: 'নথিভুক্ত অ্যালার্জি',
      statActiveMeds: 'চলমান ওষুধ',
      statAntibiotics90d: 'অ্যান্টিবায়োটিক (৯০ দিন)',
      statLabTests: 'ট্র্যাক করা ল্যাব পরীক্ষা',
      alertsHeading: 'নিরাপত্তা ও ওষুধ সতর্কতা',
      noAlerts: 'কোনো অ্যালার্জি বা ওষুধের সংঘর্ষ শনাক্ত হয়নি।',
      recentDocsHeading: 'সাম্প্রতিক আপলোড করা কাগজপত্র',
      noDocs: 'এখনো কোনো কাগজ স্ক্যান করা হয়নি। প্রথম প্রেসক্রিপশন বা রিপোর্ট যোগ করতে ছবি থেকে সংরক্ষণ ব্যবহার করুন।',
      recentAntibioticsHeading: 'সাম্প্রতিক অ্যান্টিবায়োটিক গার্ড (গত ৯০ দিন)',
      noAntibiotics: 'গত ৯০ দিনে কোনো অ্যান্টিবায়োটিকের রেকর্ড নেই।',
      labTrendsHeading: 'আগের পরীক্ষার তুলনা',
      viewAll: 'সব দেখুন',
    },
    snap: {
      title: 'ছবি থেকে সংরক্ষণ',
      subtitle: 'প্রেসক্রিপশন বা ল্যাব রিপোর্টের ছবি দিন, তথ্য যাচাই করুন এবং সংরক্ষণ করুন।',
      dropzoneTitle: 'এখানে প্রেসক্রিপশন বা ল্যাব রিপোর্টের ছবি দিন',
      dropzoneHint: 'মোবাইল ক্যামেরার ছবি, JPG, PNG বা WEBP সমর্থিত। দ্রুত আপলোডের জন্য স্বয়ংক্রিয়ভাবে সংকুচিত হয়।',
      choosePhoto: 'ছবি বাছাই করুন বা তুলুন',
      extractButton: 'জেমিনি এআই দিয়ে পড়ুন',
      extracting: 'ডকুমেন্ট পড়া হচ্ছে...',
      reviewTitle: 'তথ্য যাচাই ও নিশ্চিত করুন',
      reviewSubtitle: 'স্থায়ীভাবে সংরক্ষণের আগে হাতে লেখা ওষুধ বা পরীক্ষার মান মিলিয়ে নিন।',
      saveRecord: 'নিশ্চিত করে সংরক্ষণ করুন',
      saving: 'সংরক্ষণ হচ্ছে...',
      warningsLabel: 'হাতের লেখা / স্পষ্টতা নোট',
      plainSummaryLabel: 'সহজ ভাষায় সারসংক্ষেপ',
      medicationsLabel: 'প্রাপ্ত ওষুধসমূহ',
      labsLabel: 'প্রাপ্ত ল্যাব পরীক্ষার ফল',
      addMedRow: 'ওষুধ যোগ করুন',
      addLabRow: 'পরীক্ষা যোগ করুন',
      docTypeLabel: 'ডকুমেন্টের ধরন',
      clinicLabel: 'ক্লিনিক / হাসপাতাল',
      doctorLabel: 'ডাক্তারের নাম',
      dateLabel: 'ভিজিট / পরীক্ষার তারিখ',
      needsReviewBadge: 'হাতের লেখা যাচাই করুন',
      antibioticLabel: 'অ্যান্টিবায়োটিক',
      geminiKeyMissing:
        'সার্ভারে GEMINI_API_KEY সেট করা নেই। এআই স্ক্যানিং চালাতে .env.local-এ কী যোগ করুন, অথবা নিচে হাতে লিখে সংরক্ষণ করুন।',
    },
    medications: {
      title: 'ওষুধের তালিকা',
      subtitle: 'সব প্রেসক্রিপশন, জেনেরিক উপাদান এবং অ্যান্টিবায়োটিকের ইতিহাস।',
      addManual: 'নতুন ওষুধ যোগ করুন',
      brandName: 'ব্র্যান্ড নাম',
      genericName: 'জেনেরিক নাম',
      dosage: 'মাত্রা',
      frequency: 'সেবনবিধি (যেমন ১+০+১)',
      durationDays: 'দিন',
      startDate: 'শুরুর তারিখ',
      clinic: 'ক্লিনিক / চিকিৎসক',
      status: 'অবস্থা',
      active: 'চলমান',
      completed: 'সম্পন্ন',
      stopped: 'বন্ধ',
      antibioticBadge: 'অ্যান্টিবায়োটিক',
      empty: 'এখনো কোনো ওষুধের তথ্য যোগ করা হয়নি।',
    },
    labs: {
      title: 'ল্যাব রিপোর্ট ও তুলনা',
      subtitle: 'বারবার করা পরীক্ষাগুলো পাশাপাশি দেখানো হয়েছে যাতে পরিবর্তন সহজে বোঝা যায়।',
      addManual: 'ল্যাব ফল যোগ করুন',
      testName: 'পরীক্ষার নাম',
      value: 'ফলাফল',
      unit: 'একক',
      testedAt: 'পরীক্ষার তারিখ',
      labName: 'ল্যাব / ডায়াগনস্টিক',
      comparisonTitle: 'পাশাপাশি পরীক্ষার পরিবর্তন',
      referenceRange: 'স্বাভাবিক সীমা',
      latest: 'সর্বশেষ',
      previous: 'পূর্ববর্তী',
      older: 'আগের',
      empty: 'এখনো কোনো ল্যাব রিপোর্ট নেই।',
    },
    allergies: {
      title: 'অ্যালার্জি ও সংবেদনশীলতা',
      subtitle: 'নথিভুক্ত অ্যালার্জি থাকলে প্রেসক্রিপশনের সাথে মিলিয়ে স্বয়ংক্রিয় সতর্কতা দেখানো হয়।',
      addLabel: 'নতুন অ্যালার্জি যোগ করুন',
      allergenPlaceholder: 'যেমন: পেনিসিলিন, সালফা, অ্যাসপিরিন, চিংড়ি',
      reactionPlaceholder: 'প্রতিক্রিয়া (যেমন: র‍্যাশ, ফুলে যাওয়া, শ্বাসকষ্ট)',
      severity: 'তীব্রতা',
      mild: 'হালকা',
      moderate: 'মাঝারি',
      severe: 'তীব্র',
      addButton: 'অ্যালার্জি সংরক্ষণ করুন',
      empty: 'কোনো অ্যালার্জি নথিভুক্ত নেই। জানা থাকলে যোগ করুন।',
    },
    share: {
      title: 'তাৎক্ষণিক কিউআর শেয়ার',
      subtitle: 'কোনো হাসপাতালের সফটওয়্যার ছাড়াই ডাক্তারকে অস্থায়ী এক্সেস দিন।',
      visitLabel: 'ভিজিটের নাম',
      durationLabel: 'মেয়াদকাল',
      includeImagesLabel: 'ডাক্তারকে মূল প্রেসক্রিপশন/রিপোর্টের ছবি দেখার অনুমতি দিন',
      generateButton: 'অস্থায়ী কিউআর কোড তৈরি করুন',
      activeQrTitle: 'ডাক্তার স্ক্যানের জন্য প্রস্তুত',
      expiresIn: 'মেয়াদ শেষ',
      copyLink: 'লিংক কপি করুন',
      copied: 'কপি হয়েছে',
      openDoctorView: 'ডাক্তার ভিউ দেখুন',
      revokeButton: 'এখনই এক্সেস বন্ধ করুন',
      historyTitle: 'শেয়ার ইতিহাস',
      revokedBadge: 'বাতিল',
      expiredBadge: 'মেয়াদোত্তীর্ণ',
      activeBadge: 'সক্রিয়',
    },
    doctorView: {
      badge: 'অস্থায়ী ডাক্তার সারসংক্ষেপ · শুধুমাত্র দেখার জন্য',
      title: '১০-সেকেন্ড ক্লিনিক্যাল ট্রায়াজ সারসংক্ষেপ',
      expiresAt: 'এক্সেস শেষ হবে',
      patientLabel: 'রোগী',
      bloodGroup: 'রক্তের গ্রুপ',
      sex: 'লিঙ্গ',
      dob: 'জন্মতারিখ',
      safetyBannerTitle: 'জরুরি নিরাপত্তা সতর্কতা',
      allergiesTitle: 'নথিভুক্ত অ্যালার্জি',
      noAllergies: 'রোগী কোনো অ্যালার্জি নথিভুক্ত করেননি।',
      antibioticGuardTitle: 'সাম্প্রতিক অ্যান্টিবায়োটিক গার্ড (গত ৩০–৯০ দিন)',
      noRecentAntibiotics: 'গত ৯০ দিনে কোনো অ্যান্টিবায়োটিক নেওয়া হয়নি।',
      last30Days: 'গত ৩০ দিন',
      days31To90: '৩১–৯০ দিন আগে',
      clashAlertsTitle: 'অ্যালার্জি ও ওষুধ সংঘর্ষ সতর্কতা',
      noClashes: 'কোনো অ্যালার্জি বিরোধ, দ্বৈত জেনেরিক বা বড় ওষুধ সংঘর্ষ পাওয়া যায়নি।',
      activeMedsTitle: 'চলমান ও সাম্প্রতিক ওষুধ',
      noActiveMeds: 'কোনো চলমান ওষুধ তালিকাভুক্ত নেই।',
      labComparisonTitle: 'আগের পরীক্ষার তুলনা (পাশাপাশি)',
      noLabs: 'কোনো ল্যাব পরীক্ষার রেকর্ড পাওয়া যায়নি।',
      originalDocsTitle: 'আপলোড করা মূল প্রেসক্রিপশন ও রিপোর্ট',
      disclaimer:
        'ক্লিনিক্যাল ডিসিশন-সাপোর্ট বিজ্ঞপ্তি: Carefolio রোগীর আপলোড করা কাগজপত্র ও স্বয়ংক্রিয় নিয়ম অনুযায়ী সারসংক্ষেপ দেখায়। চিকিৎসার সিদ্ধান্তের আগে রোগীর সাথে সরাসরি তথ্য যাচাই করুন।',
      expiredTitle: 'শেয়ার লিংকের মেয়াদ শেষ বা বাতিল হয়েছে',
      expiredBody:
        'এই অস্থায়ী Carefolio লিংকটি আর কার্যকর নয়। অনুগ্রহ করে রোগীকে নতুন একটি কিউআর কোড তৈরি করতে বলুন।',
    },
    common: {
      save: 'সংরক্ষণ',
      cancel: 'বাতিল',
      delete: 'মুছুন',
      loading: 'লোড হচ্ছে...',
      daysAgo: 'দিন আগে',
      today: 'আজ',
      lightMode: 'হালকা মোড',
      darkMode: 'ডার্ক মোড',
    },
  },
};

export function getDictionary(lang: Language): Dictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.en;
}
