export const LANGUAGE_OPTIONS = [
  { code: 'hi-IN', label: 'हिंदी / Hinglish', shortLabel: 'हिंदी' },
  { code: 'en-IN', label: 'English', shortLabel: 'EN' },
  { code: 'mr-IN', label: 'मराठी', shortLabel: 'मराठी' },
  { code: 'ta-IN', label: 'தமிழ்', shortLabel: 'தமிழ்' }
];

export const UI_COPY = {
  'hi-IN': {
    tagline: 'Bolo, Form Khud Bharega',
    heroTitle: 'Apni Bhasha Mein Bolein, 15 Second Mein Shikayat Darj Karein',
    heroSubtitle:
      'Ab 10-field ke angrezi municipal forms bharne ki zaroorat nahi. Hindi, Hinglish, Marathi, Tamil ya English mein bolein — JanAwaaz aapka ticket banakar sahi CPGRAMS ya State Portal par route karta hai.',
    ctaFile: 'Awaaz Se Shikayat Darj Karein',
    ctaTrack: 'Shikayat Track Karein',
    speakPrompt: 'Hindi, Hinglish, Marathi, Tamil ya English mein apni samasya bolein',
    confirmHint: 'Bolein "Haan, submit karo" ya Confirm dabayein',
    navHome: 'Home',
    navFile: 'File by Voice',
    navTrack: 'Track Status',
    navBoard: 'Civic Board',
    navOfficer: 'Officer Portal'
  },
  'en-IN': {
    tagline: 'Speak, And Your Civic Form Fills Itself',
    heroTitle: 'Speak in Your Language, File a Municipal Grievance in 15 Seconds',
    heroSubtitle:
      'Replace complex 10-field English government forms with a single voice conversation. JanAwaaz understands Hindi, Hinglish, Marathi, Tamil & English, captures GPS context, and routes directly to CPGRAMS or State ULB portals.',
    ctaFile: 'File Complaint by Voice',
    ctaTrack: 'Track Existing Complaint',
    speakPrompt: 'Speak naturally in English, Hinglish, Hindi, Marathi, or Tamil',
    confirmHint: 'Say "Confirm" / "Haan, submit karo" or tap below',
    navHome: 'Home',
    navFile: 'File by Voice',
    navTrack: 'Track Status',
    navBoard: 'Civic Board',
    navOfficer: 'Officer Portal'
  },
  'mr-IN': {
    tagline: 'बोला, तुमचा तक्रार फॉर्म आपोआप भरेल',
    heroTitle: 'तुमच्या भाषेत बोला, १५ सेकंदांत नागरी तक्रार नोंदवा',
    heroSubtitle:
      'आता १० रकान्यांचे कठीण इंग्रजी फॉर्म भरण्याची गरज नाही. मराठी, हिंदी किंवा इंग्रजीत बोला — JanAwaaz तुमची तक्रार आपोआप Aaple Sarkar किंवा CPGRAMS कडे पाठवते.',
    ctaFile: 'आवाजाने तक्रार नोंदवा',
    ctaTrack: 'तक्रार स्थिती तपासा',
    speakPrompt: 'मराठी, हिंदी किंवा इंग्रजीत तुमची समस्या आणि ठिकाण बोला',
    confirmHint: '"होय, सबमिट करा" बोला किंवा बटण दाबा',
    navHome: 'Home',
    navFile: 'File by Voice',
    navTrack: 'Track Status',
    navBoard: 'Civic Board',
    navOfficer: 'Officer Portal'
  },
  'ta-IN': {
    tagline: 'பேசுங்கள், உங்கள் புகார் படிவம் தானாக நிரம்பும்',
    heroTitle: 'உங்கள் மொழியில் பேசுங்கள், 15 வினாடிகளில் புகார் பதிவு செய்யுங்கள்',
    heroSubtitle:
      '10-புலம் கொண்ட ஆங்கில படிவங்களை நிரப்ப வேண்டியதில்லை. தமிழ், ஹிந்தி அல்லது ஆங்கிலத்தில் பேசுங்கள் — JanAwaaz உங்கள் புகாரை TN CM Helpline அல்லது CPGRAMS-க்கு அனுப்பும்.',
    ctaFile: 'குரல் மூலம் புகார் பதிவு',
    ctaTrack: 'புகார் நிலையைப் பார்க்க',
    speakPrompt: 'தமிழ், ஹிந்தி அல்லது ஆங்கிலத்தில் உங்கள் பிரச்சனையைப் பேசுங்கள்',
    confirmHint: '"ஆம், சமர்ப்பி" என்று சொல்லவும் அல்லது Confirm தட்டவும்',
    navHome: 'Home',
    navFile: 'File by Voice',
    navTrack: 'Track Status',
    navBoard: 'Civic Board',
    navOfficer: 'Officer Portal'
  }
};

export function getUiCopy(lang) {
  return UI_COPY[lang] || UI_COPY['hi-IN'];
}
