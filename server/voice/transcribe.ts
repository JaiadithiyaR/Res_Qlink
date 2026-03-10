import type { Request, Response } from "express";
import { ensureCompatibleFormat, speechToText } from "../services/local-whisper";

export async function handleVoiceTranscribe(req: Request, res: Response) {
  try {
    console.log("[Voice Transcribe] Request received");
    console.log("[Voice Transcribe] Content-Type:", req.headers["content-type"]);
    console.log("[Voice Transcribe] Body type:", typeof req.body);
    console.log("[Voice Transcribe] Body is Buffer:", Buffer.isBuffer(req.body));
    
    // Check if API key is configured
    const hasKey = !!(process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY);
    console.log("[Voice Transcribe] OpenAI API key configured:", hasKey);
    
    if (!hasKey) {
      console.error("[Voice Transcribe] ERROR: No OpenAI API key found");
      return res.status(503).json({
        error: "service_unavailable",
        message: "Transcription service is not configured. Please add OPENAI_API_KEY to environment.",
      });
    }

    const audioBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || "");
    console.log(`[Voice Transcribe] Audio buffer size: ${audioBuffer.length} bytes`);
    
    if (!audioBuffer.length) {
      console.error("[Voice Transcribe] ERROR: Empty audio buffer");
      return res.status(400).json({
        error: "no_audio",
        message: "Audio payload is required",
      });
    }

    if (audioBuffer.length > 25 * 1024 * 1024) {
      console.error("[Voice Transcribe] ERROR: Audio too large");
      return res.status(413).json({
        error: "audio_too_large",
        message: "Audio file exceeds 25MB limit",
      });
    }

    console.log(`[Voice Transcribe] Processing ${audioBuffer.length} bytes...`);

    const { buffer, format } = await ensureCompatibleFormat(audioBuffer);
    console.log(`[Voice Transcribe] Converted to ${format}, size: ${buffer.length} bytes`);
    
    const text = await speechToText(buffer, format);
    console.log(`[Voice Transcribe] Transcription successful: "${text.substring(0, 50)}..."`);

    if (!text || text.trim().length === 0) {
      console.warn("[Voice Transcribe] No speech detected in the audio");
      return res.status(422).json({
        error: "no_speech",
        message: "No speech detected in audio. Try speaking louder or checking microphone.",
      });
    }

    return res.json({
      text: text.trim(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const stack = error instanceof Error ? error.stack : "";
    console.error("[Voice Transcribe] ERROR:", message);
    console.error("[Voice Transcribe] Stack:", stack);
    return res.status(500).json({
      error: "transcription_failed",
      message: `Failed to transcribe audio: ${message}`,
      details: message,
    });
  }
}
