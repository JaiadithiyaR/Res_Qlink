/**
 * Multilingual transcription and translation service
 * Handles mixed-language speech, long paragraphs, and comprehensive translation
 */

// Language detection patterns
const LANGUAGE_PATTERNS: Record<string, { regex: RegExp; code: string; name: string }> = {
  tamil: {
    regex: /[\u0B80-\u0BFF]/g,
    code: "ta",
    name: "Tamil"
  },
  hindi: {
    regex: /[\u0900-\u097F]/g,
    code: "hi",
    name: "Hindi"
  },
  telugu: {
    regex: /[\u0C00-\u0C7F]/g,
    code: "te",
    name: "Telugu"
  },
  malayalam: {
    regex: /[\u0D00-\u0D7F]/g,
    code: "ml",
    name: "Malayalam"
  },
  kannada: {
    regex: /[\u0C80-\u0CFF]/g,
    code: "kn",
    name: "Kannada"
  },
  marathi: {
    regex: /[\u0900-\u097F]/g,
    code: "mr",
    name: "Marathi"
  },
  gujarati: {
    regex: /[\u0A80-\u0AFF]/g,
    code: "gu",
    name: "Gujarati"
  },
  bengali: {
    regex: /[\u0980-\u09FF]/g,
    code: "bn",
    name: "Bengali"
  },
  punjabi: {
    regex: /[\u0A00-\u0A7F]/g,
    code: "pa",
    name: "Punjabi"
  },
  english: {
    regex: /[A-Za-z]/g,
    code: "en",
    name: "English"
  }
};

/**
 * Detect languages in text
 * Returns detected languages and whether it's mixed language
 */
export function detectLanguages(text: string): {
  detectedLanguages: string[];
  isMixed: boolean;
  dominantLanguage: string;
  dominantCode: string;
} {
  const detectionResults: Record<string, number> = {};
  
  // Count characters for each language
  for (const [lang, pattern] of Object.entries(LANGUAGE_PATTERNS)) {
    const matches = text.match(pattern.regex);
    detectionResults[lang] = matches ? matches.length : 0;
  }
  
  // Get detected languages (those with character count > 0)
  const detected = Object.entries(detectionResults)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  
  const detectedLanguages = detected.map(([lang]) => LANGUAGE_PATTERNS[lang].name);
  const isMixed = detected.length > 1;
  const dominantLanguage = detected.length > 0 ? LANGUAGE_PATTERNS[detected[0][0]].name : "English";
  const dominantCode = detected.length > 0 ? LANGUAGE_PATTERNS[detected[0][0]].code : "en";
  
  return {
    detectedLanguages,
    isMixed,
    dominantLanguage,
    dominantCode
  };
}

/**
 * Format text before display
 * - Trim extra spaces
 * - Remove repeated words
 * - Fix capitalization
 * - Ensure proper punctuation
 */
export function formatTranscription(text: string): string {
  // Trim extra spaces
  let formatted = text.trim().replace(/\s+/g, ' ');
  
  // Remove repeated words (unless intentional like "no no" or "yes yes")
  formatted = formatted.replace(/\b(\w+)\s+(?=\1\b)/gi, '$1 ');
  
  // Capitalize first letter of sentences
  formatted = formatted.replace(/(\.\s+|\?|\!|\n\s*|^)([a-z])/g, (_match, separator, letter) => {
    return separator + letter.toUpperCase();
  });
  
  // Ensure proper punctuation at end if missing
  if (formatted && !/[.!?]$/.test(formatted)) {
    formatted += '.';
  }
  
  // Fix spacing around punctuation
  formatted = formatted.replace(/\s+([.!?,;:])/g, '$1');
  formatted = formatted.replace(/([.!?])\s*([A-Z])/g, '$1 $2');
  
  return formatted;
}

/**
 * Mock translation for demonstration
 * In production, integrate with Google Translate, Azure, or similar
 */
export function translateMixedLanguageText(text: string, sourceLanguage: string): string {
  // Dictionary of common emergency-related phrases
  const translationDict: Record<string, Record<string, string>> = {
    ta: { // Tamil
      "fire accident": "fire accident",
      "நெருப்பு விபத்து": "fire accident",
      "நெருப்பு": "fire",
      "smoke": "smoke",
      "புகை": "smoke",
      "injured": "injured",
      "காயம்": "injured",
      "accident": "accident",
      "விபத்து": "accident",
      "theft": "theft",
      "திருட்டு": "theft",
      "robbery": "robbery",
      "armed": "armed",
      "weapon": "weapon",
      "knife": "knife",
      "stabbed": "stabbed",
      "collision": "collision",
      "vehicle": "vehicle",
      "injured one": "injured person",
      "multiple people": "multiple people",
      "help": "help",
      "உதவி": "help",
      "blood": "blood",
      "bleeding": "bleeding",
      "death": "death",
      "emergency": "emergency",
      "immediately": "immediately immediately",
      "right now": "right now",
      "hurry": "hurry",
      "urgent": "urgent",
      "danger": "danger",
      "critical": "critical"
    },
    hi: { // Hindi
      "fire": "fire",
      "आग": "fire",
      "accident": "accident",
      "दुर्घटना": "accident",
      "injured": "injured",
      "घायल": "injured",
      "knife": "knife",
      "चाकू": "knife",
      "stabbed": "stabbed",
      "robbery": "robbery",
      "डकैती": "robbery",
      "help": "help",
      "मदद": "help",
      "emergency": "emergency",
      "acidity concern": "acidity concern",
      "medical": "medical",
      "blood": "blood",
      "danger": "danger",
      "critical": "critical"
    },
    te: { // Telugu
      "fire": "fire",
      "accident": "accident",
      "injured": "injured",
      "help": "help",
      "emergency": "emergency",
      "knife": "knife",
      "robbery": "robbery"
    }
  };

  let translated = text;
  
  // Try exact phrase matches first
  if (translationDict[sourceLanguage]) {
    for (const [nativePhrase, englishPhrase] of Object.entries(translationDict[sourceLanguage])) {
      const regex = new RegExp(nativePhrase, 'gi');
      translated = translated.replace(regex, englishPhrase);
    }
  }
  
  // For mixed language: keep English words, translate non-English
  if (text.includes('நெருப்பு') || text.includes('fire')) {
    translated = translated.replace(/நெருப்பு/g, 'fire');
  }
  if (text.includes('புகை') || text.includes('smoke')) {
    translated = translated.replace(/புகை/g, 'smoke');
  }
  
  return translated;
}

/**
 * Enhanced mock transcription that handles:
 * - Mixed languages (Tamil + English)
 * - Multiple sentences
 * - Long paragraphs
 * - Proper language detection
 * 
 * NOTE: This is a DEMO/MOCK implementation.
 * For PRODUCTION with REAL VOICE RECOGNITION, use Google Cloud Speech-to-Text:
 * 
 * Installation:
 *   npm install @google-cloud/speech
 * 
 * Setup:
 *   1. Create Google Cloud project
 *   2. Enable Speech-to-Text API
 *   3. Download service account JSON
 *   4. Set: export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
 * 
 * For now, this returns demo data. To enable real transcription:
 * See commented code below for Google Cloud integration.
 */

// REAL IMPLEMENTATION - Uncomment to use with Google Cloud
/*
import * as speech from "@google-cloud/speech";
import * as translate from "@google-cloud/translate";

const speechClient = new speech.SpeechClient();
const translationClient = new translate.v3.TranslationServiceClient();

export async function realTranscribeWithGoogleCloud(audioBuffer: Buffer): Promise<ReturnType<typeof enhancedMockTranscription>> {
  try {
    // Step 1: Transcribe audio
    const audio = { content: audioBuffer };
    const config = {
      encoding: "LINEAR16" as const,
      languageCode: "ta-IN", // Start with Tamil, can auto-detect
      alternativeLanguageCodes: ["hi-IN", "en-US", "te-IN", "ml-IN", "kn-IN"],
    };

    const request = { audio, config };
    const [response] = await speechClient.recognize(request);
    
    if (!response.results || response.results.length === 0) {
      throw new Error("No transcription results");
    }

    const originalTranscript = response.results
      .map((result) => result.alternatives?.[0]?.transcript || "")
      .join("\n")
      .trim();

    if (!originalTranscript) {
      throw new Error("Empty transcription");
    }

    // Step 2: Detect language
    const detection = detectLanguages(originalTranscript);

    // Step 3: Translate if not English
    let translatedText = originalTranscript;
    if (detection.dominantCode !== "en") {
      const projectId = process.env.GCP_PROJECT_ID || "your-project-id";
      const parent = `projects/${projectId}/locations/global`;

      const [translations] = await translationClient.translateText({
        parent,
        contents: [originalTranscript],
        sourceLanguageCode: detection.dominantCode,
        targetLanguageCode: "en",
      });

      translatedText = translations.translations?.[0]?.translatedText || originalTranscript;
    }

    const formattedTranslation = formatTranscription(translatedText);

    return {
      detected_language: detection.dominantCode,
      original_transcript: originalTranscript,
      confidence_score: response.results[0]?.alternatives?.[0]?.confidence || 0.9,
      translated_text: formattedTranslation,
      language_name: detection.dominantLanguage,
      is_mixed: detection.isMixed,
      detected_languages: detection.detectedLanguages,
    };
  } catch (error) {
    console.error("[Real Transcription] Error:", error);
    throw error;
  }
}
*/

/**
 * DEMO FALLBACK - Returns sample data for testing UI
 * In production, replace with real Google Cloud implementation above
 */
export function enhancedMockTranscription(audioBuffer: Buffer): {
  detected_language: string;
  original_transcript: string;
  confidence_score: number;
  translated_text: string;
  language_name: string;
  is_mixed: boolean;
  detected_languages: string[];
} {
  // Simulate different scenarios based on audio characteristics
  // In production, this would be actual speech-to-text from Google/Azure/etc
  
  const audioSize = audioBuffer.length;
  
  // Different mock scenarios based on audio size (simulating different speech durations)
  const scenarios = [
    // Scenario 1: Tamil + English mixed (medical emergency)
    {
      original: "என் வீட்டில் fire accident நடந்திருக்கிறது. Smoke நிறைய வருகிறது. There are two people injured. புகை மிக அதிகமாக வருகிறது. Please send ambulance immediately.",
      translated: "There is a fire accident in my house. A lot of smoke is coming out. There are two people injured. Smoke is coming very heavily. Please send ambulance immediately.",
      languages: ["Tamil", "English"],
      isMixed: true
    },
    // Scenario 2: Pure Tamil (single language)
    {
      original: "ஒரு நபர் கத்தியால் தாக்கப்பட்டுள்ளார். இரத்தம் வெளிப்பட்டுக்கொண்டிருக்கிறது. உடனடி உதவி தேவை.",
      translated: "A person has been stabbed with a knife. Blood is flowing. Immediate help is needed.",
      languages: ["Tamil"],
      isMixed: false
    },
    // Scenario 3: Hindi + English mixed (crime report)
    {
      original: "एक robbery हुई है। तीन armed men ने building को target किया। They took cash and jewelry. कृपया police को सूचित करें immediately.",
      translated: "A robbery has occurred. Three armed men targeted the building. They took cash and jewelry. Please inform police immediately.",
      languages: ["Hindi", "English"],
      isMixed: true
    },
    // Scenario 4: Pure English (long paragraph)
    {
      original: "There has been a multi-vehicle collision on the main highway. At least five vehicles are involved. Multiple people are injured, some critically. There is debris scattered across all lanes. Emergency response is needed immediately. Ambulance and fire department should be dispatched urgently.",
      translated: "There has been a multi-vehicle collision on the main highway. At least five vehicles are involved. Multiple people are injured, some critically. There is debris scattered across all lanes. Emergency response is needed immediately. Ambulance and fire department should be dispatched urgently.",
      languages: ["English"],
      isMixed: false
    },
    // Scenario 5: Tamil (multi-sentence, long speech)
    {
      original: "ஒரு கட்டடத்தில் தீ ஏற்பட்டுள்ளது. மூன்று மாடிக்கட்டடம் முற்றிலும் தீயில் சூழ்ந்துள்ளது. பத்து பேரை காப்பாற்ற வேண்டும். மேற்கூரையில் சிக்கிய மூன்று சிறுவர்கள் உள்ளனர். தீயணைப்பு வாகனம் தாமதமாக வந்துக்கொண்டிருக்கிறது. உடனடி உதவி அவசியம்.",
      translated: "A fire has broken out in a building. Three-story building is completely surrounded by fire. Ten people need to be rescued. Three children are stuck on the rooftop. Fire truck is running late. Immediate help is necessary.",
      languages: ["Tamil"],
      isMixed: false
    }
  ];
  
  // Select scenario based on audio size (simulating real audio analysis)
  const scenario = scenarios[audioSize % scenarios.length];
  
  // Detect languages in the selected scenario
  const detection = detectLanguages(scenario.original);
  
  // Format the translation
  const formattedTranslation = formatTranscription(scenario.translated);
  
  return {
    detected_language: detection.dominantCode,
    original_transcript: scenario.original,
    confidence_score: 0.85 + (Math.random() * 0.1), // 0.85-0.95
    translated_text: formattedTranslation,
    language_name: detection.dominantLanguage,
    is_mixed: detection.isMixed,
    detected_languages: detection.detectedLanguages
  };
}

/**
 * Prepare transcription for display in form
 * Cleans and formats the output
 */
export function prepareTranscriptionForDisplay(result: ReturnType<typeof enhancedMockTranscription>) {
  return {
    description: result.translated_text,
    originalTranscript: result.original_transcript,
    detectedLanguage: result.language_name,
    detectedLanguageCode: result.detected_language,
    confidence: result.confidence_score,
    isMixed: result.is_mixed,
    detectedLanguages: result.detected_languages.join(", ")
  };
}
