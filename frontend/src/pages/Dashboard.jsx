import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI, pharmacyAPI, medicineAPI } from '../services/api'

const languageOptions = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'marathi', label: 'Marathi' },
  { value: 'tamil', label: 'Tamil' },
  { value: 'telugu', label: 'Telugu' },
  { value: 'bengali', label: 'Bengali' },
  { value: 'kannada', label: 'Kannada' },
  { value: 'malayalam', label: 'Malayalam' },
  { value: 'gujarati', label: 'Gujarati' },
  { value: 'punjabi', label: 'Punjabi' },
]

const dashboardTranslations = {
  english: {
    loading: 'Loading...',
    welcome: 'Welcome',
    subtitle: 'View and manage your orders',
    regionalLanguagePreference: 'Regional Language Preference',
    languageHelp: 'Select the language you prefer for communication.',
    saving: 'Saving...',
    saveLanguage: 'Save Language',
    languageUpdatedSuccess: 'Preferred language updated successfully.',
    languageUpdatedError: 'Failed to update language preference.',
    searchMedicines: 'Search Medicines',
    yourOrders: 'Your Orders',
    noOrders: 'No orders yet.',
    searchForMedicines: 'Search for medicines',
    placeFirstOrder: 'to place your first order.',
    order: 'Order',
    pharmacy: 'Pharmacy',
    deliveryAddress: 'Delivery Address',
    emergency: 'Emergency',
    yes: 'Yes',
    no: 'No',
    distance: 'Distance',
    items: 'Items',
    trackOrder: 'Track Order',
    km: 'km',
    nearbyPharmacies: 'Nearby Pharmacies',
    noPharmacies: 'No pharmacies found nearby.',
    openNow: 'Open Now',
    phone: 'Phone',
    licenseNumber: 'License Number',
    verified: 'Verified',
    notVerified: 'Not Verified',
    statuses: {
      pending: 'PENDING',
      accepted: 'ACCEPTED',
      preparing: 'PREPARING',
      out_for_delivery: 'OUT FOR DELIVERY',
      delivered: 'DELIVERED',
      cancelled: 'CANCELLED',
    },
  },
  hindi: {
    loading: 'लोड हो रहा है...',
    welcome: 'स्वागत है',
    subtitle: 'अपने ऑर्डर देखें और प्रबंधित करें',
    regionalLanguagePreference: 'क्षेत्रीय भाषा प्राथमिकता',
    languageHelp: 'संचार के लिए अपनी पसंदीदा भाषा चुनें।',
    saving: 'सेव हो रहा है...',
    saveLanguage: 'भाषा सेव करें',
    languageUpdatedSuccess: 'पसंदीदा भाषा सफलतापूर्वक अपडेट हुई।',
    languageUpdatedError: 'भाषा प्राथमिकता अपडेट नहीं हो सकी।',
    searchMedicines: 'दवाइयां खोजें',
    yourOrders: 'आपके ऑर्डर',
    noOrders: 'अभी तक कोई ऑर्डर नहीं है।',
    searchForMedicines: 'दवाइयां खोजें',
    placeFirstOrder: 'ताकि आप अपना पहला ऑर्डर कर सकें।',
    order: 'ऑर्डर',
    pharmacy: 'फार्मेसी',
    deliveryAddress: 'डिलीवरी पता',
    emergency: 'आपातकाल',
    yes: 'हां',
    no: 'नहीं',
    distance: 'दूरी',
    items: 'आइटम्स',
    trackOrder: 'ऑर्डर ट्रैक करें',
    km: 'कि.मी.',
    nearbyPharmacies: 'पास की फार्मेसियां',
    noPharmacies: 'पास कोई फार्मेसी नहीं मिली।',
    openNow: 'अभी खुली है',
    phone: 'फोन',
    licenseNumber: 'लाइसेंस नंबर',
    verified: 'सत्यापित',
    notVerified: 'सत्यापित नहीं',
    statuses: {
      pending: 'लंबित',
      accepted: 'स्वीकृत',
      preparing: 'तैयार हो रहा है',
      out_for_delivery: 'डिलीवरी के लिए भेजा गया',
      delivered: 'डिलीवर हो गया',
      cancelled: 'रद्द',
    },
  },
  marathi: {
    loading: 'लोड होत आहे...',
    welcome: 'स्वागत',
    subtitle: 'तुमच्या ऑर्डर्स पाहा आणि व्यवस्थापित करा',
    regionalLanguagePreference: 'प्रादेशिक भाषा प्राधान्य',
    languageHelp: 'संवादासाठी तुमची पसंतीची भाषा निवडा.',
    saving: 'जतन होत आहे...',
    saveLanguage: 'भाषा जतन करा',
    languageUpdatedSuccess: 'पसंतीची भाषा यशस्वीरीत्या अपडेट झाली.',
    languageUpdatedError: 'भाषा प्राधान्य अपडेट करता आले नाही.',
    searchMedicines: 'औषधे शोधा',
    yourOrders: 'तुमच्या ऑर्डर्स',
    noOrders: 'अजून कोणतीही ऑर्डर नाही.',
    searchForMedicines: 'औषधे शोधा',
    placeFirstOrder: 'आणि तुमची पहिली ऑर्डर करा.',
    order: 'ऑर्डर',
    pharmacy: 'फार्मसी',
    deliveryAddress: 'डिलिव्हरी पत्ता',
    emergency: 'आपत्कालीन',
    yes: 'होय',
    no: 'नाही',
    distance: 'अंतर',
    items: 'आयटम्स',
    trackOrder: 'ऑर्डर ट्रॅक करा',
    km: 'कि.मी.',
    nearbyPharmacies: 'जवळच्या फार्मसी',
    noPharmacies: 'जवळ कोणतीही फार्मसी सापडली नाही.',
    openNow: 'आता उघडे आहे',
    phone: 'फोन',
    licenseNumber: 'लाइसेन्स क्रमांक',
    verified: 'सत्यापित',
    notVerified: 'सत्यापित नाही',
    statuses: {
      pending: 'प्रलंबित',
      accepted: 'स्वीकृत',
      preparing: 'तयारीत',
      out_for_delivery: 'वितरणासाठी निघाले',
      delivered: 'पोचवले',
      cancelled: 'रद्द',
    },
  },
  tamil: {
    loading: 'ஏற்றப்படுகிறது...',
    welcome: 'வரவேற்கிறோம்',
    subtitle: 'உங்கள் ஆர்டர்களை பாருங்கள் மற்றும் நிர்வகிக்கவும்',
    regionalLanguagePreference: 'பிராந்திய மொழி விருப்பம்',
    languageHelp: 'தொடர்புக்கு உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்.',
    saving: 'சேமிக்கப்படுகிறது...',
    saveLanguage: 'மொழியை சேமிக்கவும்',
    languageUpdatedSuccess: 'விருப்ப மொழி வெற்றிகரமாக புதுப்பிக்கப்பட்டது.',
    languageUpdatedError: 'மொழி விருப்பத்தை புதுப்பிக்க முடியவில்லை.',
    searchMedicines: 'மருந்துகள் தேடுக',
    yourOrders: 'உங்கள் ஆர்டர்கள்',
    noOrders: 'இன்னும் ஆர்டர்கள் இல்லை.',
    searchForMedicines: 'மருந்துகள் தேடுக',
    placeFirstOrder: 'உங்கள் முதல் ஆர்டரை இடுங்கள்.',
    order: 'ஆர்டர்',
    pharmacy: 'மருந்தகம்',
    deliveryAddress: 'டெலிவரி முகவரி',
    emergency: 'அவசரம்',
    yes: 'ஆம்',
    no: 'இல்லை',
    distance: 'தூரம்',
    items: 'பொருட்கள்',
    trackOrder: 'ஆர்டரை கண்காணிக்கவும்',
    km: 'கி.மீ.',
    nearbyPharmacies: 'அருகிலுள்ள மருந்தகங்கள்',
    noPharmacies: 'அருகில் மருந்தகங்கள் கிடைக்கவில்லை.',
    openNow: 'இப்போது திறந்திருக்கிறது',
    phone: 'தொலைபேசி',
    licenseNumber: 'உரிமை எண்',
    verified: 'சரிபார்க்கப்பட்ட',
    notVerified: 'சரிபார்க்கப்படவில்லை',
    statuses: {
      pending: 'நிலுவையில்',
      accepted: 'ஏற்றுக்கொள்ளப்பட்டது',
      preparing: 'தயாராகிறது',
      out_for_delivery: 'விநியோகத்திற்கு வெளியே',
      delivered: 'வழங்கப்பட்டது',
      cancelled: 'ரத்து செய்யப்பட்டது',
    },
  },
  telugu: {
    loading: 'లోడ్ అవుతోంది...',
    welcome: 'స్వాగతం',
    subtitle: 'మీ ఆర్డర్లను చూడండి మరియు నిర్వహించండి',
    regionalLanguagePreference: 'ప్రాంతీయ భాష ప్రాధాన్యం',
    languageHelp: 'సంబంధాల కోసం మీకు ఇష్టమైన భాషను ఎంచుకోండి.',
    saving: 'సేవ్ అవుతోంది...',
    saveLanguage: 'భాష సేవ్ చేయండి',
    languageUpdatedSuccess: 'ఇష్ట భాష విజయవంతంగా నవీకరించబడింది.',
    languageUpdatedError: 'భాష ప్రాధాన్యాన్ని నవీకరించలేకపోయాం.',
    searchMedicines: 'మందులు వెతకండి',
    yourOrders: 'మీ ఆర్డర్లు',
    noOrders: 'ఇంకా ఆర్డర్లు లేవు.',
    searchForMedicines: 'మందులు వెతకండి',
    placeFirstOrder: 'మొదటి ఆర్డర్ చేయండి.',
    order: 'ఆర్డర్',
    pharmacy: 'ఫార్మసీ',
    deliveryAddress: 'డెలివరీ చిరునామా',
    emergency: 'అత్యవసరం',
    yes: 'అవును',
    no: 'కాదు',
    distance: 'దూరం',
    items: 'అంశాలు',
    trackOrder: 'ఆర్డర్ ట్రాక్ చేయండి',
    km: 'కి.మీ.',
    nearbyPharmacies: 'సమీపంలోని ఫార్మసీలు',
    noPharmacies: 'సమీపంలో ఫార్మసీలు కనుగొనబడలేదు.',
    openNow: 'ఇప్పుడు తెరవబడిన',
    phone: 'ఫోన్',
    licenseNumber: 'లైసెన్సు నంబర్',
    verified: 'ధృవీకరించబడింది',
    notVerified: 'ధృవీకరించబడలేదు',
    statuses: {
      pending: 'పెండింగ్',
      accepted: 'అంగీకరించబడింది',
      preparing: 'సిద్ధం అవుతోంది',
      out_for_delivery: 'డెలివరీకి బయల్దేరింది',
      delivered: 'డెలివర్ అయింది',
      cancelled: 'రద్దు',
    },
  },
  bengali: {
    loading: 'লোড হচ্ছে...',
    welcome: 'স্বাগতম',
    subtitle: 'আপনার অর্ডার দেখুন এবং পরিচালনা করুন',
    regionalLanguagePreference: 'আঞ্চলিক ভাষা পছন্দ',
    languageHelp: 'যোগাযোগের জন্য আপনার পছন্দের ভাষা নির্বাচন করুন।',
    saving: 'সেভ হচ্ছে...',
    saveLanguage: 'ভাষা সেভ করুন',
    languageUpdatedSuccess: 'পছন্দের ভাষা সফলভাবে আপডেট হয়েছে।',
    languageUpdatedError: 'ভাষার পছন্দ আপডেট করা যায়নি।',
    searchMedicines: 'ওষুধ খুঁজুন',
    yourOrders: 'আপনার অর্ডারসমূহ',
    noOrders: 'এখনও কোনো অর্ডার নেই।',
    searchForMedicines: 'ওষুধ খুঁজুন',
    placeFirstOrder: 'এবং আপনার প্রথম অর্ডার করুন।',
    order: 'অর্ডার',
    pharmacy: 'ফার্মেসি',
    deliveryAddress: 'ডেলিভারি ঠিকানা',
    emergency: 'জরুরি',
    yes: 'হ্যাঁ',
    no: 'না',
    distance: 'দূরত্ব',
    items: 'আইটেম',
    trackOrder: 'অর্ডার ট্র্যাক করুন',
    km: 'কিমি',
    nearbyPharmacies: 'কাছাকাছি ফার্মেসি',
    noPharmacies: 'কাছাকাছি কোনো ফার্মেসি পাওয়া যায়নি।',
    openNow: 'এখন খোলা',
    phone: 'ফোন',
    licenseNumber: 'লাইসেন্স নম্বর',
    verified: 'যাচাইকৃত',
    notVerified: 'যাচাইকৃত নয়',
    statuses: {
      pending: 'অপেক্ষমাণ',
      accepted: 'গৃহীত',
      preparing: 'প্রস্তুত হচ্ছে',
      out_for_delivery: 'ডেলিভারির জন্য রওনা হয়েছে',
      delivered: 'ডেলিভার হয়েছে',
      cancelled: 'বাতিল',
    },
  },
  kannada: {
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    welcome: 'ಸ್ವಾಗತ',
    subtitle: 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ',
    regionalLanguagePreference: 'ಪ್ರಾದೇಶಿಕ ಭಾಷಾ ಆಯ್ಕೆ',
    languageHelp: 'ಸಂಪರ್ಕಕ್ಕಾಗಿ ನಿಮ್ಮ ಇಷ್ಟದ ಭಾಷೆಯನ್ನು ಆರಿಸಿ.',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
    saveLanguage: 'ಭಾಷೆ ಉಳಿಸಿ',
    languageUpdatedSuccess: 'ಇಷ್ಟದ ಭಾಷೆ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
    languageUpdatedError: 'ಭಾಷಾ ಆಯ್ಕೆಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    searchMedicines: 'ಔಷಧಗಳನ್ನು ಹುಡುಕಿ',
    yourOrders: 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳು',
    noOrders: 'ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ.',
    searchForMedicines: 'ಔಷಧಗಳನ್ನು ಹುಡುಕಿ',
    placeFirstOrder: 'ಮತ್ತು ನಿಮ್ಮ ಮೊದಲ ಆರ್ಡರ್ ಮಾಡಿ.',
    order: 'ಆರ್ಡರ್',
    pharmacy: 'ಫಾರ್ಮಸಿ',
    deliveryAddress: 'ವಿತರಣೆ ವಿಳಾಸ',
    emergency: 'ತುರ್ತು',
    yes: 'ಹೌದು',
    no: 'ಇಲ್ಲ',
    distance: 'ದೂರ',
    items: 'ಐಟಂಗಳು',
    trackOrder: 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    km: 'ಕಿ.ಮೀ.',
    nearbyPharmacies: 'ಸಮೀಪದ ಔಷಧಾಲೆಗಳು',
    noPharmacies: 'ಸಮೀಪದಲ್ಲಿ ಔಷಧಾಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    openNow: 'ಈಗ ತೆರೆಯಲ್ಪಟ್ಟಿದೆ',
    phone: 'ಫೋನ್',
    licenseNumber: 'ಲೈಸೆನ್ಸ್ ಸಂಖ್ಯೆ',
    verified: 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    notVerified: 'ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ',
    statuses: {
      pending: 'ಬಾಕಿ',
      accepted: 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
      preparing: 'ತಯಾರಾಗುತ್ತಿದೆ',
      out_for_delivery: 'ವಿತರಣೆಗೆ ಹೊರಟಿದೆ',
      delivered: 'ವಿತರಿಸಲಾಗಿದೆ',
      cancelled: 'ರದ್ದು',
    },
  },
  malayalam: {
    loading: 'ലോഡ് ചെയ്യുന്നു...',
    welcome: 'സ്വാഗതം',
    subtitle: 'നിങ്ങളുടെ ഓർഡറുകൾ കാണുകയും നിയന്ത്രിക്കുകയും ചെയ്യൂ',
    regionalLanguagePreference: 'പ്രാദേശിക ഭാഷാ മുൻഗണന',
    languageHelp: 'സംസാരത്തിനായി നിങ്ങളുടെ ഇഷ്ടഭാഷ തിരഞ്ഞെടുക്കുക.',
    saving: 'സേവ് ചെയ്യുന്നു...',
    saveLanguage: 'ഭാഷ സേവ് ചെയ്യുക',
    languageUpdatedSuccess: 'ഇഷ്ടഭാഷ വിജയകരമായി പുതുക്കി.',
    languageUpdatedError: 'ഭാഷാ മുൻഗണന പുതുക്കാനായില്ല.',
    searchMedicines: 'മരുന്നുകൾ തിരയുക',
    yourOrders: 'നിങ്ങളുടെ ഓർഡറുകൾ',
    noOrders: 'ഇനിയും ഓർഡറുകളൊന്നുമില്ല.',
    searchForMedicines: 'മരുന്നുകൾ തിരയുക',
    placeFirstOrder: 'നിങ്ങളുടെ ആദ്യ ഓർഡർ ചെയ്യൂ.',
    order: 'ഓർഡർ',
    pharmacy: 'ഫാർമസി',
    deliveryAddress: 'ഡെലിവറി വിലാസം',
    emergency: 'അത്യാവശ്യം',
    yes: 'അതെ',
    no: 'ഇല്ല',
    distance: 'ദൂരം',
    items: 'ഇനങ്ങൾ',
    trackOrder: 'ഓർഡർ ട്രാക്ക് ചെയ്യുക',
    km: 'കി.മീ.',
    nearbyPharmacies: 'സമീപത്തുള്ള ഫാർമസികൾ',
    noPharmacies: 'സമീപത്ത് ഫാർമസികൾ കണ്ടെത്തിയില്ല.',
    openNow: 'ഇപ്പോൾ തുറന്നിരിക്കുന്നു',
    phone: 'ഫോൺ',
    licenseNumber: 'ലൈസൻസ് നമ്പർ',
    verified: 'സ്ഥിരീകരിച്ചു',
    notVerified: 'സ്ഥിരീകരിച്ചിട്ടില്ല',
    statuses: {
      pending: 'കാത്തിരിക്കുന്നു',
      accepted: 'അംഗീകരിച്ചു',
      preparing: 'തയ്യാറാക്കുന്നു',
      out_for_delivery: 'ഡെലിവറിയ്ക്കായി പുറപ്പെട്ടു',
      delivered: 'ഡെലിവർ ചെയ്തു',
      cancelled: 'റദ്ദാക്കി',
    },
  },
  gujarati: {
    loading: 'લોડ થઈ રહ્યું છે...',
    welcome: 'સ્વાગત છે',
    subtitle: 'તમારા ઓર્ડર જુઓ અને મેનેજ કરો',
    regionalLanguagePreference: 'પ્રાદેશિક ભાષા પસંદગી',
    languageHelp: 'સંચાર માટે તમારી પસંદગીની ભાષા પસંદ કરો.',
    saving: 'સેવ થઈ રહ્યું છે...',
    saveLanguage: 'ભાષા સેવ કરો',
    languageUpdatedSuccess: 'પસંદગીની ભાષા સફળતાપૂર્વક અપડેટ થઈ.',
    languageUpdatedError: 'ભાષા પસંદગી અપડેટ થઈ નહીં.',
    searchMedicines: 'દવાઓ શોધો',
    yourOrders: 'તમારા ઓર્ડર',
    noOrders: 'હજી સુધી કોઈ ઓર્ડર નથી.',
    searchForMedicines: 'દવાઓ શોધો',
    placeFirstOrder: 'અને તમારો પહેલો ઓર્ડર કરો.',
    order: 'ઓર્ડર',
    pharmacy: 'ફાર્મસી',
    deliveryAddress: 'ડિલિવરી સરનામું',
    emergency: 'આપત્કાલીન',
    yes: 'હા',
    no: 'ના',
    distance: 'અંતર',
    items: 'આઇટમ્સ',
    trackOrder: 'ઓર્ડર ટ્રેક કરો',
    km: 'કિ.મી.',
    nearbyPharmacies: 'નજીકના ફાર્મસી શોપ્સ',
    noPharmacies: 'નજીકમાં ફાર્મસી્શોપ્સ મળ્યા નથી.',
    openNow: 'હવે ખુલ્લું છે',
    phone: 'ફોન',
    licenseNumber: 'લાયસેન્સ નંબર',
    verified: 'ચકાસાયેલ',
    notVerified: 'ચકાસાયેલ નથી',
    statuses: {
      pending: 'બાકી',
      accepted: 'સ્વીકાર્યું',
      preparing: 'તૈયારીમાં',
      out_for_delivery: 'ડિલિવરી માટે નીકળ્યું',
      delivered: 'પહોંચાડ્યું',
      cancelled: 'રદ્દ',
    },
  },
  punjabi: {
    loading: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...',
    welcome: 'ਸਵਾਗਤ ਹੈ',
    subtitle: 'ਆਪਣੇ ਆਰਡਰ ਵੇਖੋ ਅਤੇ ਪ੍ਰਬੰਧਿਤ ਕਰੋ',
    regionalLanguagePreference: 'ਖੇਤਰੀ ਭਾਸ਼ਾ ਪਸੰਦ',
    languageHelp: 'ਸੰਚਾਰ ਲਈ ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ।',
    saving: 'ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...',
    saveLanguage: 'ਭਾਸ਼ਾ ਸੇਵ ਕਰੋ',
    languageUpdatedSuccess: 'ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਸਫਲਤਾਪੂਰਵਕ ਅਪਡੇਟ ਹੋ ਗਈ।',
    languageUpdatedError: 'ਭਾਸ਼ਾ ਪਸੰਦ ਅਪਡੇਟ ਨਹੀਂ ਹੋ ਸਕੀ।',
    searchMedicines: 'ਦਵਾਈਆਂ ਖੋਜੋ',
    yourOrders: 'ਤੁਹਾਡੇ ਆਰਡਰ',
    noOrders: 'ਹਾਲੇ ਕੋਈ ਆਰਡਰ ਨਹੀਂ ਹੈ।',
    searchForMedicines: 'ਦਵਾਈਆਂ ਖੋਜੋ',
    placeFirstOrder: 'ਅਤੇ ਆਪਣਾ ਪਹਿਲਾ ਆਰਡਰ ਕਰੋ।',
    order: 'ਆਰਡਰ',
    pharmacy: 'ਫਾਰਮੇਸੀ',
    deliveryAddress: 'ਡਿਲਿਵਰੀ ਪਤਾ',
    emergency: 'ਐਮਰਜੈਂਸੀ',
    yes: 'ਹਾਂ',
    no: 'ਨਹੀਂ',
    distance: 'ਦੂਰੀ',
    items: 'ਆਈਟਮ',
    trackOrder: 'ਆਰਡਰ ਟਰੈਕ ਕਰੋ',
    km: 'ਕਿ.ਮੀ.',
    nearbyPharmacies: 'ਨੇੜਲੇ ਫਾਰਮੇਸੀ',
    noPharmacies: 'ਨੇੜਲੇ ਕੋਈ ਫਾਰਮੇਸੀ ਨਹੀਂ ਮਿਲੀ।',
    openNow: 'ਹੁਣ ਖੁੱਲਾ ਹੈ',
    phone: 'ਫੋਨ',
    licenseNumber: 'ਲਾਇਸਨਸ ਨੰਬਰ',
    verified: 'ਸਤਿਆਪਿਤ',
    notVerified: 'ਸਤਿਆਪਿਤ ਨਹੀਂ',
    statuses: {
      pending: 'ਲੰਬਿਤ',
      accepted: 'ਸਵੀਕਾਰ ਕੀਤਾ',
      preparing: 'ਤਿਆਰੀ ਵਿੱਚ',
      out_for_delivery: 'ਡਿਲਿਵਰੀ ਲਈ ਨਿਕਲਿਆ',
      delivered: 'ਡਿਲਿਵਰ ਹੋ ਗਿਆ',
      cancelled: 'ਰੱਦ',
    },
  },
}

function Dashboard() {
  const { user, updateProfile } = useAuth()
  const [orders, setOrders] = useState([])
  const [nearbyPharmacies, setNearbyPharmacies] = useState([])
  const [pharmaciesLoading, setPharmaciesLoading] = useState(false)
  const [medicines, setMedicines] = useState([])
  const [medicinesLoading, setMedicinesLoading] = useState(false)
  const [medicineFilter, setMedicineFilter] = useState('')
  const [ownerSearchedMedicines, setOwnerSearchedMedicines] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedLanguage, setSelectedLanguage] = useState('english')
  const [languageSaveState, setLanguageSaveState] = useState({
    loading: false,
    error: '',
    success: '',
  })
  const isOwner = user?.role === 'owner'

  // Owner/pharmacy/admin accounts always use English
  const activeLanguage = user?.role === 'user' 
    ? (user?.preferred_language || 'english')
    : 'english'

  const getTranslationObject = () => {
    if (dashboardTranslations[activeLanguage]) {
      return dashboardTranslations[activeLanguage]
    }
    return dashboardTranslations.english
  }

  const translation = getTranslationObject()

  const t = (key) => translation[key] || dashboardTranslations.english[key] || key

  useEffect(() => {
    loadOrders()
    if (isOwner) {
      setMedicines([])
      setOwnerSearchedMedicines(false)
    } else {
      loadNearbyPharmacies()
    }
  }, [isOwner])

  useEffect(() => {
    if (user?.preferred_language) {
      setSelectedLanguage(user.preferred_language)
    }
  }, [user])

  const loadNearbyPharmacies = async () => {
    if (!user?.latitude || !user?.longitude) {
      // Try to get user's location using browser geolocation
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            fetchNearbyPharmacies(position.coords.latitude, position.coords.longitude)
          },
          (error) => {
            console.log('Geolocation error:', error)
            // Fallback: use default location or show message
          }
        )
      }
      return
    }
    fetchNearbyPharmacies(user.latitude, user.longitude)
  }

  const fetchNearbyPharmacies = async (latitude, longitude) => {
    setPharmaciesLoading(true)
    try {
      const response = await pharmacyAPI.getNearbyPharmacies(latitude, longitude, 10)
      setNearbyPharmacies(response.data)
    } catch (error) {
      console.error('Failed to load nearby pharmacies:', error)
      setNearbyPharmacies([])
    } finally {
      setPharmaciesLoading(false)
    }
  }

  const searchMedicinesByName = async (event) => {
    event.preventDefault()
    const query = medicineFilter.trim()
    if (!query) {
      setMedicines([])
      setOwnerSearchedMedicines(false)
      return
    }

    setMedicinesLoading(true)
    setOwnerSearchedMedicines(true)
    try {
      const response = await medicineAPI.searchMedicines(query)
      setMedicines(response.data || [])
    } catch (error) {
      console.error('Failed to load medicines:', error)
      setMedicines([])
    } finally {
      setMedicinesLoading(false)
    }
  }

  useEffect(() => {
    if (user?.preferred_language) {
      setSelectedLanguage(user.preferred_language)
    }
  }, [user])

  const loadOrders = async () => {
    try {
      const response = await orderAPI.getOrders()
      setOrders(response.data)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`
  }

  const saveLanguagePreference = async () => {
    setLanguageSaveState({ loading: true, error: '', success: '' })
    try {
      await updateProfile({ preferred_language: selectedLanguage })
      setLanguageSaveState({
        loading: false,
        error: '',
        success: 'ok',
      })
    } catch (error) {
      setLanguageSaveState({
        loading: false,
        error: error.response?.data?.detail || t('languageUpdatedError'),
        success: '',
      })
    }
  }

  if (loading) {
    return <div className="page"><div className="loading">{t('loading')}</div></div>
  }

  if (isOwner) {
    return (
      <div className="page">
        <div className="page-header">
          <h1>Owner Dashboard, {user?.full_name}!</h1>
          <p>Manage your pharmacy operations and monitor incoming orders.</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/pharmacy" className="btn btn-primary">
            Open Pharmacy Console
          </Link>
          <Link to="/search" className="btn btn-secondary">
            Browse Medicines
          </Link>
        </div>

        <div className="orders-section">
          <h2>Recent Orders for Your Pharmacy</h2>
          {orders.length === 0 ? (
            <div className="card">
              <p>No orders have been assigned yet.</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div>
                      <h3>Order #{order.id}</h3>
                      <span className={getStatusClass(order.status)}>
                        {translation.statuses?.[order.status] || dashboardTranslations.english.statuses[order.status] || order.status}
                      </span>
                    </div>
                    <div className="order-amount">₹{order.total_amount.toFixed(2)}</div>
                  </div>
                  <div className="order-details">
                    <p><strong>Delivery Address:</strong> {order.delivery_address}</p>
                    <p><strong>Emergency:</strong> {order.is_emergency ? 'Yes' : 'No'}</p>
                    <p><strong>Distance:</strong> {order.distance_km} km</p>
                    <p><strong>Items:</strong> {order.order_items.length}</p>
                  </div>
                  <div className="order-actions">
                    <Link to={`/orders/${order.id}`} className="btn btn-secondary">
                      Track Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="orders-section">
          <h2>Available Medicines Catalog</h2>
          <div className="card" style={{ marginBottom: '12px' }}>
            <form onSubmit={searchMedicinesByName}>
              <div className="search-input">
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <input
                    type="text"
                    value={medicineFilter}
                    onChange={(e) => setMedicineFilter(e.target.value)}
                    placeholder="Search medicine by name"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={medicinesLoading}>
                  {medicinesLoading ? 'Searching...' : 'Search'}
                </button>
              </div>
            </form>
          </div>
          {medicinesLoading ? (
            <div className="card">
              <p>Loading medicines...</p>
            </div>
          ) : !ownerSearchedMedicines ? (
            <div className="card">
              <p>Search by medicine name to view details.</p>
            </div>
          ) : medicines.length === 0 ? (
            <div className="card">
              <p>No medicines matched your search.</p>
            </div>
          ) : (
            <div className="orders-list">
              {medicines.map((medicine) => (
                <div key={medicine.id} className="card">
                  <h3>{medicine.name}</h3>
                  <p><strong>Generic Name:</strong> {medicine.generic_name}</p>
                  <p><strong>Manufacturer:</strong> {medicine.manufacturer}</p>
                  <p><strong>Strength:</strong> {medicine.strength || 'N/A'}</p>
                  <p><strong>Dosage Form:</strong> {medicine.dosage_form || 'N/A'}</p>
                  <p><strong>Prescription Required:</strong> {medicine.requires_prescription ? 'Yes' : 'No'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>{t('welcome')}, {user?.full_name}!</h1>
        <p>{t('subtitle')}</p>
      </div>

      {user?.role === 'user' && (
        <div className="card language-card">
          <h2>{t('regionalLanguagePreference')}</h2>
          <p>{t('languageHelp')}</p>
          <div className="language-form-row">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="language-select"
            >
              {languageOptions.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary"
              onClick={saveLanguagePreference}
              disabled={languageSaveState.loading || selectedLanguage === user?.preferred_language}
            >
              {languageSaveState.loading ? t('saving') : t('saveLanguage')}
            </button>
          </div>
          {languageSaveState.error && <p className="error-text">{languageSaveState.error}</p>}
          {languageSaveState.success && <p className="success-text">{t('languageUpdatedSuccess')}</p>}
        </div>
      )}

      <div className="dashboard-actions">
        <Link to="/search" className="btn btn-primary">
          {t('searchMedicines')}
        </Link>
      </div>

      <div className="orders-section">
        <h2>{t('yourOrders')}</h2>
        {orders.length === 0 ? (
          <div className="card">
            <p>{t('noOrders')} <Link to="/search">{t('searchForMedicines')}</Link> {t('placeFirstOrder')}</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>{t('order')} #{order.id}</h3>
                    <span className={getStatusClass(order.status)}>
                      {translation.statuses?.[order.status] || dashboardTranslations.english.statuses[order.status] || order.status}
                    </span>
                  </div>
                  <div className="order-amount">₹{order.total_amount.toFixed(2)}</div>
                </div>
                <div className="order-details">
                  <p><strong>{t('pharmacy')}:</strong> {order.pharmacy.name}</p>
                  <p><strong>{t('deliveryAddress')}:</strong> {order.delivery_address}</p>
                  <p><strong>{t('emergency')}:</strong> {order.is_emergency ? t('yes') : t('no')}</p>
                  <p><strong>{t('distance')}:</strong> {order.distance_km} {t('km')}</p>
                  <p><strong>{t('items')}:</strong> {order.order_items.length}</p>
                </div>
                <div className="order-actions">
                  <Link to={`/orders/${order.id}`} className="btn btn-secondary">
                    {t('trackOrder')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pharmacies-section">
        <h2>{t('nearbyPharmacies')}</h2>
        {pharmaciesLoading ? (
          <div className="card">
            <p>{t('loading')}</p>
          </div>
        ) : nearbyPharmacies.length === 0 ? (
          <div className="card">
            <p>{t('noPharmacies')}</p>
          </div>
        ) : (
          <div className="pharmacies-grid">
            {nearbyPharmacies.map((pharmacy) => (
              <div key={pharmacy.id} className="pharmacy-card">
                <div className="pharmacy-header">
                  <h3>{pharmacy.name}</h3>
                  <span className={`status-badge ${pharmacy.is_open ? 'status-open' : 'status-closed'}`}>
                    {pharmacy.is_open ? t('openNow') : 'Closed'}
                  </span>
                </div>
                <div className="pharmacy-details">
                  <p>{pharmacy.address}</p>
                  <div className="pharmacy-info-row">
                    <span><strong>{t('phone')}:</strong> {pharmacy.phone}</span>
                    <span className="distance-badge">{pharmacy.distance_km} {t('km')}</span>
                  </div>
                  <p><strong>{t('licenseNumber')}:</strong> {pharmacy.license_number}</p>
                  <p>
                    <strong>{t('verified')}:</strong>{' '}
                    <span className={pharmacy.is_verified ? 'verified-yes' : 'verified-no'}>
                      {pharmacy.is_verified ? t('verified') : t('notVerified')}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
