import OpenAI, { toFile } from "openai";
import { Buffer } from "node:buffer";
import { spawn } from "child_process";
import { writeFile, unlink, readFile } from "fs/promises";
import { randomUUID } from "crypto";
import { tmpdir } from "os";
import { join } from "path";
import ffmpegPath from "ffmpeg-static";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export type AudioFormat = "wav" | "mp3" | "webm" | "mp4" | "ogg" | "unknown";

export function detectAudioFormat(buffer: Buffer): AudioFormat {
  if (buffer.length < 12) return "unknown";

  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) {
    return "wav";
  }
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return "webm";
  }
  if (
    (buffer[0] === 0xff && (buffer[1] === 0xfb || buffer[1] === 0xfa || buffer[1] === 0xf3)) ||
    (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33)
  ) {
    return "mp3";
  }
  if (buffer[4] === 0x66 && buffer[5] === 0x74 && buffer[6] === 0x79 && buffer[7] === 0x70) {
    return "mp4";
  }
  if (buffer[0] === 0x4f && buffer[1] === 0x67 && buffer[2] === 0x67 && buffer[3] === 0x53) {
    return "ogg";
  }
  return "unknown";
}

export async function convertToWav(audioBuffer: Buffer): Promise<Buffer> {
  const inputPath = join(tmpdir(), `input-${randomUUID()}`);
  const outputPath = join(tmpdir(), `output-${randomUUID()}.wav`);

  try {
    await writeFile(inputPath, audioBuffer);
    console.log(`[STT] Written input file: ${inputPath}`);

    await new Promise<void>((resolve, reject) => {
      const ffmpegBinary = ffmpegPath || "ffmpeg";
      console.log(`[STT] Using ffmpeg: ${ffmpegBinary}`);
      
      const ffmpeg = spawn(ffmpegBinary, [
        "-i", inputPath,
        "-vn",
        "-f", "wav",
        "-ar", "16000",
        "-ac", "1",
        "-acodec", "pcm_s16le",
        "-y",
        outputPath,
      ]);

      let stderrOutput = "";
      ffmpeg.stderr.on("data", (chunk) => {
        stderrOutput += chunk.toString();
      });
      
      ffmpeg.on("close", (code) => {
        if (code === 0) {
          console.log(`[STT] ffmpeg conversion successful`);
          resolve();
        } else {
          console.error(`[STT] ffmpeg stderr:`, stderrOutput);
          reject(new Error(`ffmpeg exited with code ${code}`));
        }
      });
      
      ffmpeg.on("error", (err) => {
        console.error(`[STT] ffmpeg spawn error:`, err);
        reject(err);
      });
    });

    const result = await readFile(outputPath);
    console.log(`[STT] Read output file: ${outputPath}, size: ${result.length} bytes`);
    return result;
  } catch (error) {
    console.error(`[STT] Conversion error:`, error);
    throw error;
  } finally {
    await unlink(inputPath).catch(() => {});
    await unlink(outputPath).catch(() => {});
  }
}

export async function ensureCompatibleFormat(
  audioBuffer: Buffer
): Promise<{ buffer: Buffer; format: "wav" | "mp3" }> {
  const detected = detectAudioFormat(audioBuffer);
  console.log(`[STT] Detected audio format: ${detected}`);
  
  if (detected === "wav") return { buffer: audioBuffer, format: "wav" };
  if (detected === "mp3") return { buffer: audioBuffer, format: "mp3" };
  
  console.log(`[STT] Converting ${detected} to WAV...`);
  const wavBuffer = await convertToWav(audioBuffer);
  console.log(`[STT] Conversion complete, WAV size: ${wavBuffer.length} bytes`);
  return { buffer: wavBuffer, format: "wav" };
}

export async function speechToText(
  audioBuffer: Buffer,
  format: "wav" | "mp3" | "webm" = "wav"
): Promise<string> {
  console.log(`[STT] Transcribing audio (${format}, ${audioBuffer.length} bytes)...`);
  
  try {
    const file = await toFile(audioBuffer, `audio.${format}`);
    console.log(`[STT] File object created, calling OpenAI API...`);
    
    const response = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
    });
    
    console.log(`[STT] Transcription result: "${response.text}"`);
    return response.text;
  } catch (error) {
    console.error(`[STT] OpenAI API Error:`, error);
    if (error instanceof Error) {
      console.error(`[STT] Error message:`, error.message);
      console.error(`[STT] Error stack:`, error.stack);
    }
    throw error;
  }
}
