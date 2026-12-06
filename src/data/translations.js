/**
 * Bilingual UI labels and Your Assistant narration lines (English & Hindi).
 * Never invents property facts — dynamic values come strictly from homestayConfig / SiteContext.
 */
import { getEffectiveRoomPrice, getEffectiveMealPrice, formatInr } from '../utils/pricingEngine.js';

function getLiveRatesSummary(content) {
  const firstRoom = content?.rooms?.[0];
  const roomPrice = firstRoom
    ? getEffectiveRoomPrice(firstRoom, content).finalPrice
    : 0;
  const mealPrice = getEffectiveMealPrice(content).finalPrice;
  return { roomPrice: formatInr(roomPrice), mealPrice: formatInr(mealPrice) };
}

export const LANGUAGES = [
  { code: 'en', label: 'English', shortLabel: 'English' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिन्दी' },
];

export const TRANSLATIONS = {
  en: {
    assistantName: 'Your Assistant',
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    finish: 'Enter Homestay',
    retakeQuiz: 'Guide',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      languageStep: {
        key: 'language',
        question: 'Choose your language',
        subtitle: 'अपनी भाषा चुनें',
        assistantLine: 'Namaste! I am your assistant. Let me help you find the right stay.',
      },
      steps: [
        {
          key: 'travellers',
          question: 'Who is travelling?',
          assistantLine: 'Namaste! Tell me who is coming along for the stay.',
          options: [
            { value: 'Solo', label: 'Solo' },
            { value: 'Couple', label: 'Couple' },
            { value: 'Family', label: 'Family' },
            { value: 'Group', label: 'Group' },
          ],
        },
        {
          key: 'priority',
          question: 'Top priority?',
          assistantLine: 'Thank you. What matters most for your stay?',
          options: [
            { value: 'Silence & Views', label: 'Silence & Views' },
            { value: 'Home Food', label: 'Home Food' },
            { value: 'Private Kitchen', label: 'Private Kitchen' },
            { value: 'Road Access', label: 'Road Access' },
          ],
        },
        {
          key: 'duration',
          question: 'Stay duration?',
          assistantLine: 'One last question. How long will you stay?',
          options: [
            { value: '1 Night', label: '1 Night' },
            { value: '2–3 Nights', label: '2–3 Nights' },
            { value: 'Long Stay', label: 'Long Stay' },
          ],
        },
      ],
    },
    tabs: {
      explore: 'Explore',
      questions: 'Questions',
      rates: 'Rates',
      book: 'Book',
      care: 'Care',
    },
    tabHeadings: {
      explore: 'Property Overview',
      questions: 'Quick Facts & Layout',
      rates: 'Direct Owner Tariff',
      book: 'Direct Host Contact',
      care: 'House Rules & Guest Care',
    },
    labels: {
      host: 'Host',
      hostedBy: 'Hosted by',
      address: 'Location',
      roomsAvailable: 'rooms',
      perNight: '/ night',
      mealsFrom: '100% pure-vegetarian, home-cooked, from',
      perPlate: '/plate',
      phones: 'Owner Phones',
      ownerPhotosHeading: 'Owner Photo Slots',
      hideAssistant: 'Hide assistant',
      showAssistant: 'Show assistant',
      yourName: 'Your Name',
      enterName: 'Enter your name',
      emailAddress: 'Email Address',
      yourQuestion: 'Your Question',
      questionPlaceholder: 'Ask about rooms, meals, parking, or stay dates',
      sending: 'Sending...',
      questionSent: 'Your question has been sent to',
      fillAllFields: 'Please fill in your name, email, and question.',
      locationFact: 'Location',
      foodKitchenFact: 'Food & Kitchen',
      powerClimateFact: 'Power & Climate',
      bookingAdvanceFact: 'Booking Advance',
      preferredRoom: 'Preferred Room',
      stayDuration: 'Stay Duration',
      copied: 'Copied',
      night1: '1 Night',
      nights23: '2–3 Nights',
      longStay: 'Long Stay',
    },
    assistantLines: {
      explore: (content, answers) => {
        const pref = answers?.travellers ? `Planning a ${answers.travellers} stay? ` : '';
        return `${pref}Namaste! Welcome to ${content.name}. Hosted by ${content.host}.`;
      },
      questions: () =>
        `Here are the property facts and room layout. You may also send a question below.`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `Direct owner rates: rooms at ₹${roomPrice}/night and pure veg meals from ₹${mealPrice}.`;
      },
      book: (content) =>
        `Reach ${content.host} directly on phone or WhatsApp. No middleman fees.`,
      care: () =>
        `Please review these simple house notes for a peaceful stay.`,
    },
  },

  hi: {
    assistantName: 'आपका सहायक',
    skip: 'छोड़ें',
    back: 'पीछे',
    next: 'आगे',
    finish: 'होमस्टे देखें',
    retakeQuiz: 'गाइड',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      languageStep: {
        key: 'language',
        question: 'अपनी भाषा चुनें',
        subtitle: 'Choose your language',
        assistantLine: 'नमस्ते! मैं आपका सहायक हूँ। आइए आपके लिए सही कमरा चुनते हैं।',
      },
      steps: [
        {
          key: 'travellers',
          question: 'कौन यात्रा कर रहा है?',
          assistantLine: 'नमस्ते! बताइए, आपके साथ कौन आ रहा है?',
          options: [
            { value: 'Solo', label: 'अकेले' },
            { value: 'Couple', label: 'दंपति' },
            { value: 'Family', label: 'परिवार' },
            { value: 'Group', label: 'समूह' },
          ],
        },
        {
          key: 'priority',
          question: 'सबसे ज़रूरी क्या है?',
          assistantLine: 'धन्यवाद। आपके ठहरने में सबसे ज़रूरी क्या है?',
          options: [
            { value: 'Silence & Views', label: 'शांति और दृश्य' },
            { value: 'Home Food', label: 'घर का शुद्ध भोजन' },
            { value: 'Private Kitchen', label: 'निजी रसोई' },
            { value: 'Road Access', label: 'सीधी सड़क पहुँच' },
          ],
        },
        {
          key: 'duration',
          question: 'कितने दिन रुकना है?',
          assistantLine: 'एक आख़िरी सवाल। आप कितने दिन रुकेंगे?',
          options: [
            { value: '1 Night', label: '1 रात' },
            { value: '2–3 Nights', label: '2–3 रातें' },
            { value: 'Long Stay', label: 'लंबा प्रवास' },
          ],
        },
      ],
    },
    tabs: {
      explore: 'देखें',
      questions: 'सवाल',
      rates: 'दरें',
      book: 'बुक',
      care: 'ध्यान',
    },
    tabHeadings: {
      explore: 'होमस्टे परिचय',
      questions: 'त्वरित जानकारी और बनावट',
      rates: 'सीधी मालिक दरें',
      book: 'मेज़बान से सीधा संपर्क',
      care: 'अतिथि ध्यान और नियम',
    },
    labels: {
      host: 'मेज़बान',
      hostedBy: 'मेज़बान:',
      address: 'स्थान',
      roomsAvailable: 'कमरे',
      perNight: '/ रात',
      mealsFrom: '100% शुद्ध शाकाहारी, घर का बना भोजन, शुरुआत',
      perPlate: '/थाली',
      phones: 'संपर्क नंबर',
      ownerPhotosHeading: 'होमस्टे की तस्वीरें',
      hideAssistant: 'सहायक छुपाएँ',
      showAssistant: 'सहायक दिखाएँ',
      yourName: 'आपका नाम',
      enterName: 'अपना नाम लिखें',
      emailAddress: 'ईमेल पता',
      yourQuestion: 'आपका सवाल',
      questionPlaceholder: 'कमरे, भोजन, पार्किंग या तारीखों के बारे में पूछें',
      sending: 'भेजा जा रहा है...',
      questionSent: 'आपका सवाल भेज दिया गया है:',
      fillAllFields: 'कृपया अपना नाम, ईमेल और सवाल भरें।',
      locationFact: 'स्थान',
      foodKitchenFact: 'भोजन और रसोई',
      powerClimateFact: 'बिजली और मौसम',
      bookingAdvanceFact: 'बुकिंग अग्रिम',
      preferredRoom: 'पसंदीदा कमरा',
      stayDuration: 'ठहरने की अवधि',
      copied: 'कॉपी हो गया',
      night1: '1 रात',
      nights23: '2–3 रातें',
      longStay: 'लंबा प्रवास',
    },
    assistantLines: {
      explore: (content) =>
        `नमस्ते! ${content.name} में आपका स्वागत है। मेज़बान ${content.host} हैं।`,
      questions: () =>
        `यहाँ मुख्य जानकारी दी गई है। आप नीचे अपना सवाल भी भेज सकते हैं।`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `सीधी मालिक दर: कमरे ₹${roomPrice}/रात और शुद्ध शाकाहारी भोजन ₹${mealPrice} से शुरू।`;
      },
      book: (content) =>
        `${content.host} से सीधे फ़ोन या व्हाट्सएप पर बात करें। कोई अतिरिक्त शुल्क नहीं।`,
      care: () =>
        `शांत और सुखद प्रवास के लिए कृपया ये सरल नियम पढ़ें।`,
    },
  },
};

export function getTranslation(language) {
  return language === 'hi' ? TRANSLATIONS.hi : TRANSLATIONS.en;
}
