# 🎙️ Enable Real Voice Transcription

## Current Status

The application currently uses **MOCK demo data** for voice transcription. 

To enable **REAL voice recognition** that actually transcribes what users say, follow these steps:

---

## Step 1: Install Google Cloud Libraries

```bash
npm install @google-cloud/speech @google-cloud/translate
```

---

## Step 2: Set Up Google Cloud Project

### 2a. Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Copy the **Project ID** (you'll need it)

### 2b. Enable APIs
1. Enable **Speech-to-Text API**
2. Enable **Cloud Translation API**

### 2c. Create Service Account
1. Go to **IAM & Admin → Service Accounts**
2. Click **Create Service Account**
3. Give it a name like `intelligent-dispatch-sa`
4. Grant these roles:
   - `Cloud Speech-to-Text Admin`
   - `Cloud Translation Admin`
5. Go to **Keys** tab
6. Click **Add Key → Create new key → JSON**
7. Download the JSON file (keep it safe!)

---

## Step 3: Set Environment Variables

### On Your Local Machine:

**Windows (PowerShell):**
```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\path\to\service-account.json"
$env:GCP_PROJECT_ID = "your-project-id"
```

**Linux/Mac (Bash):**
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
export GCP_PROJECT_ID="your-project-id"
```

**In `.env` file (if using dotenv):**
```
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
GCP_PROJECT_ID=your-project-id
```

---

## Step 4: Enable Real Transcription

### In `server/services/multilingual.ts`:

**Uncomment the real implementation** (around line 26):

```typescript
// REAL IMPLEMENTATION - Uncomment to use with Google Cloud
/*
import * as speech from "@google-cloud/speech";
import * as translate from "@google-cloud/translate";

const speechClient = new speech.SpeechClient();
const translationClient = new translate.v3.TranslationServiceClient();

export async function realTranscribeWithGoogleCloud(audioBuffer: Buffer) {
  // ... implementation ...
}
*/
```

Remove the `/*` and `*/` to uncomment.

### In `server/voice/transcribe.ts`:

The endpoint will automatically **detect** if GCP credentials are available and use real transcription.

---

## Step 5: Restart Server

```bash
npm run dev
```

Watch the console logs:
- If credentials found: `[Voice Transcribe] Attempting real Google Cloud transcription...`
- If missing: `[Voice Transcribe] No GCP credentials found. Using DEMO mock data...`

---

## Testing

### Test with Real Voice:

1. Open http://localhost:5173
2. Go to **Emergency Request** → Select a service
3. Click **Record Voice** button
4. **Speak in Tamil, Hindi, or English** (or mixed)
5. Stop recording
6. System will transcribe YOUR actual voice!

### Example Test Cases:

**Tamil:**
```
"என் வீட்டில் fire accident நடந்திருக்கிறது"
→ Expected: "There is a fire accident in my house"
```

**English:**
```
"There has been a multi-vehicle collision on the highway"
→ Expected: Same (already in English)
```

**Mixed (Tamil + English):**
```
"There is a fire accident in my house. தீ வெகு வேகமாக பரவிக்கொண்டிருக்கிறது"
→ Expected: Full paragraph in English with both parts translated
```

---

## Troubleshooting

### "GOOGLE_APPLICATION_CREDENTIALS is not set"
- Make sure you downloaded the JSON file
- Make sure environment variable points to correct path
- Restart your terminal/IDE

### "Permission denied" errors
- Check JSON file permissions (should be readable)
- Verify service account has correct roles in GCP

### "Speech-to-Text API not enabled"
- Go to Google Cloud Console
- Search for "Speech-to-Text API"
- Click it and press "Enable"

### "Quota exceeded"
- Google Cloud provides free tier (60 minutes/month)
- Check usage in Cloud Console: **APIs & Services → Quotas**

---

## Current Architecture

```
User Records Voice
    ↓
Frontend: MediaRecorder captures audio (WAV/WebM)
    ↓
Frontend: Converts to base64, sends to server
    ↓
Server: Receives in /api/voice/transcribe endpoint
    ↓
    ├─ If GCP credentials available → Use Google Cloud
    │   ├─ Speech-to-Text: Transcribe to original language
    │   ├─ Detect: Which language(s) spoken
    │   └─ Translate: Convert to English if needed
    │
    └─ Else → Use DEMO mock (current mode)
    ↓
Server: Returns structured response
    {
      "original_transcript": "என் வீட்டில் நெருப்பு",
      "translated_text": "There is fire in my house",
      "detected_language": "ta",
      "detected_languages": ["Tamil"],
      "confidence_score": 0.92,
      "mode": "REAL" or "DEMO"
    }
    ↓
Frontend: Displays in form with original + translation
    ↓
Dispatch: Uses English translation for incident analysis
```

---

## FAQ

**Q: Can I use other speech-to-text services?**
- Yes! The code can be adapted for:
  - Azure Speech Services
  - AWS Transcribe
  - AssemblyAI
  - Deepgram

**Q: Will this recognize mixed languages?**
- Yes! Google Cloud supports multilingual transcription

**Q: What languages are supported?**
- Google Cloud supports 120+ languages
- Tamil, Hindi, Telugu, Malayalam, Kannada, English, etc. all supported

**Q: How much will this cost?**
- Free tier: 60 minutes/month
- After that: ~$1.50/hour of audio

**Q: Can I test without paying?**
- Yes! Google Cloud gives free credits for new accounts (~$300)

---

## Next Steps

Once you enable real transcription:

1. Test with actual voice input
2. Verify language detection works
3. Test mixed-language speech
4. Monitor costs in GCP console
5. Consider implementing caching for common phrases

---

For more details, see:
- [Google Cloud Speech-to-Text Docs](https://cloud.google.com/speech-to-text/docs)
- [Google Cloud Translation Docs](https://cloud.google.com/translate/docs)
