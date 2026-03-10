import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface VoiceToTextProps {
  endpoint?: string;
  placeholder?: string;
  value?: string;
  onChange?: (text: string) => void;
}

// Extend Window interface for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function VoiceToText({
  placeholder = "Transcribed text will appear here...",
  value,
  onChange,
}: VoiceToTextProps) {
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [internalText, setInternalText] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const text = value ?? internalText;

  const setText = (next: string) => {
    if (value === undefined) {
      setInternalText(next);
    }
    onChange?.(next);
  };

  useEffect(() => {
    // Check if SpeechRecognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    // Initialize recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("[SpeechRecognition] Started");
      setIsRecording(true);
      setIsProcessing(false);
      setError("");
      setStatus("Listening... Please speak now.");
      
      // Set timeout for no speech detected
      timeoutRef.current = setTimeout(() => {
        console.log("[SpeechRecognition] Timeout - no speech detected");
        recognition.stop();
        setStatus("");
        setError("No speech detected. Recording cancelled.");
        setIsRecording(false);
      }, 5000);
    };

    recognition.onresult = (event: any) => {
      console.log("[SpeechRecognition] Result received");
      
      // Clear timeout since we got a result
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;
      
      console.log(`[SpeechRecognition] Transcript: "${transcript}" (confidence: ${confidence})`);
      
      setIsProcessing(true);
      setStatus("Processing...");
      
      setTimeout(() => {
        setText(transcript);
        setStatus("Transcription complete!");
        setIsProcessing(false);
        setIsRecording(false);
        
        // Clear success message after 2 seconds
        setTimeout(() => setStatus(""), 2000);
      }, 300);
    };

    recognition.onerror = (event: any) => {
      console.error("[SpeechRecognition] Error:", event.error);
      
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setIsRecording(false);
      setIsProcessing(false);
      setStatus("");

      // Map error codes to user-friendly messages
      switch (event.error) {
        case "no-speech":
          setError("No speech detected. Please try again.");
          break;
        case "audio-capture":
          setError("Microphone not accessible. Please check permissions.");
          break;
        case "not-allowed":
          setError("Microphone permission denied. Please allow access and try again.");
          break;
        case "network":
          setError("Network error. Please check your internet connection.");
          break;
        case "aborted":
          setError("Speech recognition was cancelled.");
          break;
        default:
          setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      console.log("[SpeechRecognition] Ended");
      
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setIsRecording(false);
      if (!text && !error) {
        setStatus("");
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startRecording = () => {
    if (!recognitionRef.current) {
      setError("Speech recognition is not initialized.");
      return;
    }

    setError("");
    setStatus("");
    
    try {
      recognitionRef.current.start();
    } catch (err: any) {
      console.error("[SpeechRecognition] Start error:", err);
      if (err.message && err.message.includes("already started")) {
        setError("Recognition is already running.");
      } else {
        setError("Failed to start speech recognition.");
      }
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button 
          type="button" 
          variant={isRecording ? "destructive" : "outline"} 
          onClick={toggleRecording} 
          disabled={isProcessing}
        >
          {isRecording ? <Square className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
          {isRecording ? "Stop" : "Record"}
        </Button>
        {(isRecording || isProcessing) && (
          <span className="text-sm text-muted-foreground flex items-center">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {status || (isProcessing ? "Processing..." : "Listening...")}
          </span>
        )}
        {status && !isRecording && !isProcessing && (
          <span className="text-sm text-emerald-500">{status}</span>
        )}
      </div>

      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        rows={5}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

export default VoiceToText;
