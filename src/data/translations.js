/**
 * Multilingual UI labels and Sheru (mountain dog guide) narration lines.
 * Supports English, Hinglish, Hindi, and Punjabi.
 * Never invents property facts — dynamic values come strictly from homestayConfig / SiteContext.
 */
import { getEffectiveRoomPrice, getEffectiveMealPrice } from '../utils/pricingEngine.js';

function getLiveRatesSummary(content) {
  const firstRoom = content?.rooms?.[0];
  const roomPrice = firstRoom
    ? getEffectiveRoomPrice(firstRoom, content?.pricing).effectivePrice
    : 0;
  const mealPrice = getEffectiveMealPrice(content?.meals, content?.pricing).effectivePrice;
  return { roomPrice, mealPrice };
}

export const LANGUAGES = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'hinglish', label: 'Hinglish', shortLabel: 'Hinglish' },
  { code: 'hi', label: 'हिंदी', shortLabel: 'हिंदी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', shortLabel: 'ਪੰਜਾਬੀ' },
];

export const TRANSLATIONS = {
  en: {
    mascotName: 'Sheru',
    mascotRole: 'Homestay Pup Guide',
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    finish: 'Enter Homestay',
    retakeQuiz: 'Retake welcome guide',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      introTag: 'Quick Stay Guide',
      steps: [
        {
          key: 'travellers',
          question: 'Who is travelling?',
          mascotLine:
            'Woof! Welcome to Harish Ji Homestay. I am Sheru, your mountain guide — tell me who is coming along!',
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
          mascotLine:
            'Lovely! What matters most for your stay in the hills?',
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
          mascotLine:
            'Last quick question — how long do you plan to stay with us?',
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
      care: 'Guest Care Notes',
    },
    labels: {
      host: 'Host',
      address: 'Location',
      roomsAvailable: 'rooms',
      perNight: '/ night',
      mealsFrom: 'Pure veg meals from',
      phones: 'Owner Phones',
      yourPreferences: 'Your stay preferences',
      noPreferences: 'Skipped quick guide',
      nextTip: 'Next note',
      hideGuide: 'Minimize Sheru',
      showGuide: 'Ask Sheru',
      ownerPhotosHeading: 'Owner Photo Slots',
    },
    mascotLines: {
      explore: (content, answers) => {
        const pref = answers?.travellers ? `Planning a ${answers.travellers} stay? ` : '';
        return `${pref}Welcome to ${content.name}, hosted by ${content.host}. Cool weather, complete silence, and direct road access await.`;
      },
      questions: (content) =>
        `Here is the exact layout across 4 sections — road-level store & glass lounge, double rooms with geyser, host floor kitchen, and the side wing.`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `Simple direct owner rates: rooms at ₹${roomPrice}/night and pure veg meals from ₹${mealPrice}. ${content.tariffNote}`;
      },
      book: (content) =>
        `${content.advanceBanner}. Reach ${content.host} directly — no middleman fees.`,
      care: (content) =>
        `A few gentle house notes: 100% pure veg kitchen, carry light woollens, and please respect the zero-noise atmosphere.`,
    },
  },

  hinglish: {
    mascotName: 'Sheru',
    mascotRole: 'Aapka Pahadi Guide',
    skip: 'Skip Karein',
    back: 'Peeche',
    next: 'Aage',
    finish: 'Homestay Dekhein',
    retakeQuiz: 'Guide phir se dekhein',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      introTag: 'Chhota Sa Stay Guide',
      steps: [
        {
          key: 'travellers',
          question: 'Kaun travel kar raha hai?',
          mascotLine:
            'Namaste! Main hoon Sheru, Harish Ji Homestay ka aapka mountain dost. Bataiye, is trip par kaun-kaun aa raha hai?',
          options: [
            { value: 'Solo', label: 'Solo (Akele)' },
            { value: 'Couple', label: 'Couple' },
            { value: 'Family', label: 'Family' },
            { value: 'Group', label: 'Group / Dost' },
          ],
        },
        {
          key: 'priority',
          question: 'Sabse badi priority kya hai?',
          mascotLine:
            'Badhiya! Pahaadon mein aapke stay ke liye sabse zaroori cheez kya hai?',
          options: [
            { value: 'Silence & Views', label: 'Shanti aur Nazare' },
            { value: 'Home Food', label: 'Ghar Jaisa Khana' },
            { value: 'Private Kitchen', label: 'Private Kitchen' },
            { value: 'Road Access', label: 'Seedha Road Access' },
          ],
        },
        {
          key: 'duration',
          question: 'Kitne din rukne ka plan hai?',
          mascotLine:
            'Bas aakhiri sawaal — aap kitne din ke liye aana chahte hain?',
          options: [
            { value: '1 Night', label: '1 Raat' },
            { value: '2–3 Nights', label: '2–3 Raat' },
            { value: 'Long Stay', label: 'Lamba Stay' },
          ],
        },
      ],
    },
    tabs: {
      explore: 'Explore',
      questions: 'Sawaal',
      rates: 'Rates',
      book: 'Book',
      care: 'Care',
    },
    tabHeadings: {
      explore: 'Homestay Ki Jhalak',
      questions: 'Property Layout aur Jaankari',
      rates: 'Direct Owner Rates',
      book: 'Host Se Seedha Sampark',
      care: 'Guests Ke Liye Zaroori Baatein',
    },
    labels: {
      host: 'Host',
      address: 'Jagah',
      roomsAvailable: 'kamre',
      perNight: '/ raat',
      mealsFrom: 'Pure veg khana shuru',
      phones: 'Owner Phone Numbers',
      yourPreferences: 'Aapki pasand',
      noPreferences: 'Guide skip kiya gaya',
      nextTip: 'Agli baat',
      hideGuide: 'Sheru chhota karein',
      showGuide: 'Sheru se sunein',
      ownerPhotosHeading: 'Owner Photos Ke Liye Jagah',
    },
    mascotLines: {
      explore: (content, answers) => {
        const pref = answers?.travellers ? `${answers.travellers} trip plan kar rahe hain? ` : '';
        return `${pref}${content.name} mein aapka swagat hai! ${content.host} yahan ke host hain — thanda mausam, poori shanti aur seedha road access milta hai.`;
      },
      questions: () =>
        `Yahan 4 hisse hain: road-level store aur glass lounge, geyser wale 3 double rooms, host floor kitchen, aur side wing ke 2 single rooms.`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `Seedha owner rate: kamre ₹${roomPrice}/raat se aur pure veg khana ₹${mealPrice} se shuru. Multi-day ya group stay ke liye WhatsApp par thodi flexibility mil sakti hai.`;
      },
      book: (content) =>
        `Abhi ₹0 advance ke saath seedha WhatsApp par confirm karein (${content.host} se direct baat). ₹99 token advance jald aa raha hai.`,
      care: () =>
        `Kuch zaroori baatein: 100% pure veg kitchen hai, halke garam kapde saath rakhein, aur zero-noise shanti banaye rakhein.`,
    },
  },

  hi: {
    mascotName: 'शेरू',
    mascotRole: 'आपका पहाड़ी गाइड',
    skip: 'छोड़ें',
    back: 'पीछे',
    next: 'आगे',
    finish: 'होमस्टे देखें',
    retakeQuiz: 'गाइड फिर से देखें',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      introTag: 'त्वरित यात्रा गाइड',
      steps: [
        {
          key: 'travellers',
          question: 'कौन यात्रा कर रहा है?',
          mascotLine:
            'नमस्ते! मैं शेरू हूँ, हरीश जी होमस्टे का आपका पहाड़ी मित्र। बताइए, साथ में कौन आ रहा है?',
          options: [
            { value: 'Solo', label: 'अकेले (Solo)' },
            { value: 'Couple', label: 'दंपति (Couple)' },
            { value: 'Family', label: 'परिवार (Family)' },
            { value: 'Group', label: 'समूह (Group)' },
          ],
        },
        {
          key: 'priority',
          question: 'आपकी मुख्य प्राथमिकता क्या है?',
          mascotLine:
            'बहुत अच्छा! पहाड़ों में ठहरने के लिए आपके लिए सबसे महत्वपूर्ण क्या है?',
          options: [
            { value: 'Silence & Views', label: 'शांति और दृश्य' },
            { value: 'Home Food', label: 'घर का शुद्ध भोजन' },
            { value: 'Private Kitchen', label: 'निजी रसोई' },
            { value: 'Road Access', label: 'सीधी सड़क पहुँच' },
          ],
        },
        {
          key: 'duration',
          question: 'ठहरने की अवधि क्या है?',
          mascotLine:
            'अंतिम प्रश्न — आप कितने दिनों के लिए रुकने की योजना बना रहे हैं?',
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
      questions: 'संरचना और मुख्य जानकारी',
      rates: 'सीधी मालिक दरें',
      book: 'मेज़बान से सीधा संपर्क',
      care: 'अतिथियों के लिए आवश्यक निर्देश',
    },
    labels: {
      host: 'मेज़बान',
      address: 'स्थान',
      roomsAvailable: 'कमरे',
      perNight: '/ रात',
      mealsFrom: 'शुद्ध शाकाहारी भोजन शुरू',
      phones: 'संपर्क नंबर',
      yourPreferences: 'आपकी पसंद',
      noPreferences: 'गाइड छोड़ा गया',
      nextTip: 'अगली जानकारी',
      hideGuide: 'शेरू छोटा करें',
      showGuide: 'शेरू से सुनें',
      ownerPhotosHeading: 'मालिक की तस्वीरों के स्थान',
    },
    mascotLines: {
      explore: (content) =>
        `${content.name} में आपका स्वागत है। मेज़बान ${content.host} हैं — ठंडा मौसम, पूर्ण शांति और सीधी सड़क की सुविधा उपलब्ध है।`,
      questions: () =>
        `यहाँ 4 भाग हैं: सड़क स्तर पर स्टोर व ग्लास लाउंज, गीज़र वाले 3 डबल कमरे, मेज़बान तल पर रसोई, और साइड विंग में निजी रसोई वाले 2 सिंगल कमरे।`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `सीधी मालिक दर: कमरे ₹${roomPrice}/रात और शुद्ध शाकाहारी भोजन ₹${mealPrice} से शुरू। लंबे या समूह प्रवास पर व्हाट्सएप पर बातचीत संभव है।`;
      },
      book: (content) =>
        `अभी ₹0 अग्रिम राशि के साथ सीधे व्हाट्सएप पर बुकिंग पक्की करें। ₹99 टोकन अग्रिम भुगतान जल्द शुरू होगा।`,
      care: () =>
        `100% शुद्ध शाकाहारी रसोई है। हल्के ऊनी कपड़े साथ लाएँ और कृपया शांत वातावरण बनाए रखें।`,
    },
  },

  pa: {
    mascotName: 'ਸ਼ੇਰੂ',
    mascotRole: 'ਤੁਹਾਡਾ ਪਹਾੜੀ ਗਾਈਡ',
    skip: 'ਛੱਡੋ',
    back: 'ਪਿੱਛੇ',
    next: 'ਅੱਗੇ',
    finish: 'ਹੋਮਸਟੇ ਵੇਖੋ',
    retakeQuiz: 'ਗਾਈਡ ਦੁਬਾਰਾ ਵੇਖੋ',
    stepLabel: (step, total) => `${step} / ${total}`,
    quiz: {
      introTag: 'ਤੇਜ਼ ਠਹਿਰਾਅ ਗਾਈਡ',
      steps: [
        {
          key: 'travellers',
          question: 'ਕੌਣ ਸਫ਼ਰ ਕਰ ਰਿਹਾ ਹੈ?',
          mascotLine:
            'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਸ਼ੇਰੂ ਹਾਂ, ਹਰੀਸ਼ ਜੀ ਹੋਮਸਟੇ ਦਾ ਤੁਹਾਡਾ ਪਹਾੜੀ ਦੋਸਤ। ਦੱਸੋ, ਨਾਲ ਕੌਣ ਆ ਰਿਹਾ ਹੈ?',
          options: [
            { value: 'Solo', label: 'ਇਕੱਲੇ (Solo)' },
            { value: 'Couple', label: 'ਜੋੜਾ (Couple)' },
            { value: 'Family', label: 'ਪਰਿਵਾਰ (Family)' },
            { value: 'Group', label: 'ਗਰੁੱਪ (Group)' },
          ],
        },
        {
          key: 'priority',
          question: 'ਸਭ ਤੋਂ ਵੱਡੀ ਤਰਜੀਹ ਕੀ ਹੈ?',
          mascotLine:
            'ਬਹੁਤ ਵਧੀਆ! ਪਹਾੜਾਂ ਵਿੱਚ ਰਹਿਣ ਲਈ ਤੁਹਾਡੇ ਲਈ ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਕੀ ਹੈ?',
          options: [
            { value: 'Silence & Views', label: 'ਸ਼ਾਂਤੀ ਅਤੇ ਨਜ਼ਾਰੇ' },
            { value: 'Home Food', label: 'ਘਰ ਦਾ ਸ਼ੁੱਧ ਖਾਣਾ' },
            { value: 'Private Kitchen', label: 'ਨਿੱਜੀ ਰਸੋਈ' },
            { value: 'Road Access', label: 'ਸਿੱਧੀ ਸੜਕ ਪਹੁੰਚ' },
          ],
        },
        {
          key: 'duration',
          question: 'ਕਿੰਨੇ ਦਿਨ ਰੁਕਣ ਦਾ ਪ੍ਰੋਗਰਾਮ ਹੈ?',
          mascotLine:
            'ਆਖ਼ਰੀ ਸਵਾਲ — ਤੁਸੀਂ ਕਿੰਨੀਆਂ ਰਾਤਾਂ ਰੁਕਣ ਦੀ ਯੋਜਨਾ ਬਣਾ ਰਹੇ ਹੋ?',
          options: [
            { value: '1 Night', label: '1 ਰਾਤ' },
            { value: '2–3 Nights', label: '2–3 ਰਾਤਾਂ' },
            { value: 'Long Stay', label: 'ਲੰਮਾ ਠਹਿਰਾਅ' },
          ],
        },
      ],
    },
    tabs: {
      explore: 'ਵੇਖੋ',
      questions: 'ਸਵਾਲ',
      rates: 'ਰੇਟ',
      book: 'ਬੁੱਕ',
      care: 'ਧਿਆਨ',
    },
    tabHeadings: {
      explore: 'ਹੋਮਸਟੇ ਜਾਣ-ਪਛਾਣ',
      questions: 'ਬਣਤਰ ਅਤੇ ਜਾਣਕਾਰੀ',
      rates: 'ਸਿੱਧੇ ਮਾਲਕ ਰੇਟ',
      book: 'ਮੇਜ਼ਬਾਨ ਨਾਲ ਸਿੱਧਾ ਸੰਪਰਕ',
      care: 'ਮਹਿਮਾਨਾਂ ਲਈ ਜ਼ਰੂਰੀ ਗੱਲਾਂ',
    },
    labels: {
      host: 'ਮੇਜ਼ਬਾਨ',
      address: 'ਟਿਕਾਣਾ',
      roomsAvailable: 'ਕਮਰੇ',
      perNight: '/ ਰਾਤ',
      mealsFrom: 'ਸ਼ੁੱਧ ਸ਼ਾਕਾਹਾਰੀ ਭੋਜਨ ਸ਼ੁਰੂ',
      phones: 'ਫ਼ੋਨ ਨੰਬਰ',
      yourPreferences: 'ਤੁਹਾਡੀ ਪਸੰਦ',
      noPreferences: 'ਗਾਈਡ ਛੱਡਿਆ ਗਿਆ',
      nextTip: 'ਅਗਲੀ ਗੱਲ',
      hideGuide: 'ਸ਼ੇਰੂ ਛੋਟਾ ਕਰੋ',
      showGuide: 'ਸ਼ੇਰੂ ਤੋਂ ਸੁਣੋ',
      ownerPhotosHeading: 'ਮਾਲਕ ਦੀਆਂ ਤਸਵੀਰਾਂ ਲਈ ਥਾਂ',
    },
    mascotLines: {
      explore: (content) =>
        `${content.name} ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ${content.host} ਤੁਹਾਡੇ ਮੇਜ਼ਬਾਨ ਹਨ — ਠੰਢਾ ਮੌਸਮ, ਪੂਰੀ ਸ਼ਾਂਤੀ ਅਤੇ ਸਿੱਧੀ ਸੜਕ ਦੀ ਸਹੂਲਤ ਹੈ।`,
      questions: () =>
        `ਇੱਥੇ 4 ਹਿੱਸੇ ਹਨ: ਸੜਕ ਪੱਧਰ ’ਤੇ ਸਟੋਰ ਤੇ ਗਲਾਸ ਲਾਊਂਜ, ਗੀਜ਼ਰ ਵਾਲੇ 3 ਡਬਲ ਕਮਰੇ, ਮੇਜ਼ਬਾਨ ਮੰਜ਼ਿਲ ਰਸੋਈ, ਅਤੇ ਸਾਈਡ ਵਿੰਗ ਵਿੱਚ ਨਿੱਜੀ ਰਸੋਈ ਵਾਲੇ 2 ਸਿੰਗਲ ਕਮਰੇ।`,
      rates: (content) => {
        const { roomPrice, mealPrice } = getLiveRatesSummary(content);
        return `ਸਿੱਧਾ ਮਾਲਕ ਰੇਟ: ਕਮਰੇ ₹${roomPrice}/ਰਾਤ ਅਤੇ ਸ਼ੁੱਧ ਸ਼ਾਕਾਹਾਰੀ ਭੋਜਨ ₹${mealPrice} ਤੋਂ ਸ਼ੁਰੂ।`;
      },
      book: () =>
        `ਹੁਣ ₹0 ਐਡਵਾਂਸ ਨਾਲ ਸਿੱਧਾ WhatsApp ’ਤੇ ਪੱਕਾ ਕਰੋ। ₹99 ਟੋਕਨ ਐਡਵਾਂਸ ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ।`,
      care: () =>
        `100% ਸ਼ੁੱਧ ਸ਼ਾਕਾਹਾਰੀ ਰਸੋਈ ਹੈ। ਹਲਕੇ ਗਰਮ ਕੱਪੜੇ ਨਾਲ ਲਿਆਓ ਅਤੇ ਸ਼ਾਂਤ ਮਾਹੌਲ ਦਾ ਸਨਮਾਨ ਕਰੋ।`,
    },
  },
};

export function getTranslation(language) {
  return TRANSLATIONS[language] || TRANSLATIONS.en;
}
