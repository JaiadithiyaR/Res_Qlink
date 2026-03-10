import type { Request, Response } from "express";

export async function handleVoiceIngest(req: Request, res: Response) {
  try {
    const contentType = req.headers["content-type"] || "application/octet-stream";
    const audioBuffer = req.body as Buffer;

    if (!audioBuffer || audioBuffer.length === 0) {
      return res.status(400).json({
        error: "no_audio",
        message: "No audio data provided",
      });
    }

    if (audioBuffer.length > 25 * 1024 * 1024) {
      return res.status(413).json({
        error: "audio_too_large",
        message: "Audio file exceeds 25MB limit",
      });
    }

    console.log(`[Voice Ingest] Received ${audioBuffer.length} bytes (${contentType})`);

    return res.json({
      ok: true,
      bytes: audioBuffer.length,
      contentType,
    });
  } catch (error) {
    console.error("[Voice Ingest] Error:", error);
    return res.status(500).json({
      error: "ingest_failed",
      message: "Failed to receive audio",
    });
  }
}
