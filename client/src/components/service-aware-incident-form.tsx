import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useCreateIncident, useAITriage, useAutoDispatch } from "@/hooks/use-incidents";
import { BrainCircuit, Loader2, Save, ChevronLeft, AlertTriangle, MapPin } from "lucide-react";
import { SeverityBadge } from "@/components/severity-badge";
import { motion } from "framer-motion";
import { EmergencyService } from "@/components/emergency-service-selector";
import { VoiceToText } from "@/components/voice-to-text";

interface ServiceAwareIncidentFormProps {
  selectedService: EmergencyService;
  onChangeService: () => void;
  detectedLocation?: { lat: number; lng: number; address: string };
  onIncidentSubmitted?: (incidentId: number) => void;
}

export function ServiceAwareIncidentForm({
  selectedService,
  onChangeService,
  detectedLocation,
  onIncidentSubmitted
}: ServiceAwareIncidentFormProps) {
  const [, setLocation] = useLocation();
  const createMutation = useCreateIncident();
  const triageMutation = useAITriage();
  const autoDispatchMutation = useAutoDispatch();
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    originalTranscript: "",
    location: detectedLocation?.address || "",
    locationLat: detectedLocation?.lat || null,
    locationLng: detectedLocation?.lng || null,
    category: "",
    severity: "low",
    urgencyLevel: 1,
    explanation: "",
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  const isCriticalService = selectedService.isCritical;

  // Auto-detect GPS location on component mount
  useEffect(() => {
    if (!detectedLocation && navigator.geolocation) {
      setIsDetectingLocation(true);
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          console.log(`[GPS Detected] Latitude: ${latitude}, Longitude: ${longitude}`);
          
          // First, set coordinates immediately so map loads
          setFormData(prev => ({
            ...prev,
            locationLat: latitude,
            locationLng: longitude,
            location: prev.location || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          }));

          // Then try to get address from coordinates using reverse geocoding
          try {
            console.log(`[Geocoding] Fetching address for lat=${latitude}, lng=${longitude}`);
            const response = await fetch(
              `/api/geocode/reverse?lat=${latitude}&lng=${longitude}`
            );
            
            if (!response.ok) {
              console.warn(`[Geocoding] API returned status ${response.status}`);
              throw new Error(`API returned ${response.status}`);
            }
            
            const data = await response.json();
            console.log(`[Geocoding] Received address: ${data.address}`);
            
            if (data.address) {
              setFormData(prev => ({
                ...prev,
                location: data.address,
              }));
            } else {
              console.warn(`[Geocoding] No address in response`, data);
              setFormData(prev => ({
                ...prev,
                location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              }));
            }
          } catch (error) {
            console.error(`[Geocoding] Error: ${error}`);
            setFormData(prev => ({
              ...prev,
              location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            }));
          }
          setIsDetectingLocation(false);
        },
        (error) => {
          setLocationError(
            error.code === 1
              ? "GPS access denied by user"
              : error.code === 2
              ? "Unable to retrieve location"
              : "Location service unavailable"
          );
          setIsDetectingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, [detectedLocation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    setFormData(prev => ({ ...prev, category: "" }));
  }, [selectedService.id]);

  const handleManualLocationDetection = async () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setIsDetectingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log(`[Manual Detect] Latitude: ${latitude}, Longitude: ${longitude}`);
        
        // First, set coordinates immediately so map loads
        setFormData(prev => ({
          ...prev,
          locationLat: latitude,
          locationLng: longitude,
          location: prev.location || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        }));

        // Then try to get address from coordinates using reverse geocoding
        try {
          console.log(`[Geocoding] Fetching address for lat=${latitude}, lng=${longitude}`);
          const response = await fetch(
            `/api/geocode/reverse?lat=${latitude}&lng=${longitude}`
          );
          
          if (!response.ok) {
            console.warn(`[Geocoding] API returned status ${response.status}`);
            throw new Error(`API returned ${response.status}`);
          }
          
          const data = await response.json();
          console.log(`[Geocoding] Received address: ${data.address}`);
          
          if (data.address) {
            setFormData(prev => ({
              ...prev,
              location: data.address,
            }));
          } else {
            console.warn(`[Geocoding] No address in response`, data);
            setFormData(prev => ({
              ...prev,
              location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            }));
          }
        } catch (error) {
          console.error(`[Geocoding] Error: ${error}`);
          setFormData(prev => ({
            ...prev,
            location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          }));
        }
        setLocationError(null);
        setIsDetectingLocation(false);
      },
      (error) => {
        setLocationError(
          error.code === 1
            ? "GPS access denied by user. Please enable location permissions."
            : error.code === 2
            ? "Unable to retrieve location. Try again or enter address manually."
            : "Location service unavailable. Enter your address instead."
        );
        setIsDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleAITriage = async () => {
    if (!formData.description) return;
    
    try {
      const result = await triageMutation.mutateAsync(formData.description);
      setFormData(prev => ({
        ...prev,
        severity: result.severity,
        urgencyLevel: result.urgencyLevel,
        explanation: result.explanation
      }));
    } catch (e) {
      // Error handled by mutation
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const hasCoords = !!formData.locationLat && !!formData.locationLng;
    const hasManualLocation = formData.location.trim().length > 0;

    if (!hasCoords && !hasManualLocation) {
      setSubmitError("Please provide a location or allow GPS access.");
      return;
    }

    if (!formData.category) {
      setSubmitError("Please select an issue type before submitting.");
      return;
    }
    try {
      const result = await createMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        originalTranscript: formData.originalTranscript,
        location: formData.location,
        lat: formData.locationLat,
        lng: formData.locationLng,
        reporterInfo: "",
        serviceType: selectedService.id,
        category: formData.category,
        emergencyNumber: selectedService.emergencyNumber,
        severity: formData.severity,
        urgencyLevel: Number(formData.urgencyLevel),
        explanation: formData.explanation,
      });

      try {
        await autoDispatchMutation.mutateAsync(result.id);
      } catch (error) {
        console.error("Auto dispatch failed:", error);
      }

      if (onIncidentSubmitted) {
        onIncidentSubmitted(result.id);
      } else {
        setLocation(`/incidents/${result.id}`);
      }
    } catch (e: any) {
      setSubmitError(e?.message || "Failed to submit request. Please try again.");
    }
  };

  // Service-specific field configurations
  const serviceFields: Record<string, { label: string; placeholder: string; options?: string[] }[]> = {
    fire: [
      { label: "Type of Fire", placeholder: "Select fire type", options: ["Building Fire", "Forest Fire", "Vehicle Fire", "Industrial Fire", "Other"] },
      { label: "Number of People Inside", placeholder: "Estimated number (if known)" },
    ],
    ambulance: [
      { label: "Type of Emergency", placeholder: "Select medical type", options: ["Injury", "Breathing Issue", "Chest Pain", "Unconsciousness", "Allergic Reaction", "Other"] },
      { label: "Conscious Or Unconscious", placeholder: "Select status", options: ["Conscious", "Unconscious"] },
    ],
    police: [
      { label: "Type of Crime/Issue", placeholder: "Select issue type", options: ["Theft", "Assault", "Suspicious Activity", "Vandalism", "Traffic Issue", "Other"] },
      { label: "Is Anyone Injured?", placeholder: "Select status", options: ["Yes", "No"] },
    ],
    women_helpline: [
      { label: "Type of Issue", placeholder: "Select issue type", options: ["Harassment", "Abuse", "Safety Threat", "Other"] },
      { label: "Need Immediate Police?", placeholder: "Select", options: ["Yes", "No"] },
    ],
    child_helpline: [
      { label: "Type of Concern", placeholder: "Select concern type", options: ["Abuse", "Neglect", "Trafficking", "Exploitation", "Other"] },
      { label: "Child's Safety Risk Level", placeholder: "Select level", options: ["Immediate Danger", "High Risk", "Moderate Risk", "Other"] },
    ],
    disaster: [
      { label: "Type of Disaster", placeholder: "Select disaster type", options: ["Flood", "Earthquake", "Landslide", "Storm", "Other"] },
      { label: "Number of People Affected", placeholder: "Estimated number" },
    ],
  };

  const serviceSpecificFields = serviceFields[selectedService.id] || [];

  const handleVoiceTranscriptChange = (transcript: string) => {
    setFormData((prev) => ({
      ...prev,
      description: transcript,
      originalTranscript: transcript,
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onChangeService}
          className="flex items-center px-3 py-2 rounded-lg bg-background/50 hover:bg-background/80 border border-border/50 text-muted-foreground hover:text-foreground transition-all"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Change Service
        </button>
        <div>
          <h1 className={`text-3xl font-display font-bold ${isCriticalService ? 'text-red-300' : ''}`}>
            New Request - {selectedService.name}
          </h1>
          <p className={`font-mono text-sm mt-1 ${isCriticalService ? 'text-red-400/80' : 'text-muted-foreground'}`}>
            Emergency: <span className={`font-bold ${isCriticalService ? 'text-red-400' : 'text-primary'}`}>
              {selectedService.emergencyNumber}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className={`glass-panel rounded-xl p-6 space-y-6 ${isCriticalService ? 'ring-1 ring-red-500/30' : ''}`}>
            {/* Service-Specific Fields */}
            {serviceSpecificFields.length > 0 && (
              <div className="space-y-4 pb-6 border-b border-border/50">
                <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider">
                  User Details
                </h3>
                {serviceSpecificFields.map((field, idx) => (
                  <div key={idx} className="space-y-2">
                    <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                      {field.label}
                    </label>
                    {field.options ? (
                      <select
                        name={idx === 0 ? "category" : undefined}
                        value={idx === 0 ? formData.category : undefined}
                        onChange={idx === 0 ? handleChange : undefined}
                        className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      >
                        <option value="">{field.placeholder}</option>
                        {field.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        placeholder={field.placeholder}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Standard Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  placeholder="Brief title of your request"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Description / Details (Voice or Type)
                </label>
                <VoiceToText
                  value={formData.description}
                  onChange={handleVoiceTranscriptChange}
                  placeholder="Record audio or type your incident details..."
                />
              </div>

              <button
                type="button"
                onClick={handleAITriage}
                disabled={!formData.description || triageMutation.isPending}
                className="flex items-center px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/20 transition-all font-medium text-sm disabled:opacity-50"
              >
                {triageMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <BrainCircuit className="w-4 h-4 mr-2" />
                )}
                AI Analysis
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Location *
                  </label>
                  
                  {/* Map Container */}
                  {(formData.locationLat && formData.locationLng) && (
                    <div className="rounded-lg overflow-hidden border border-border/50 mb-3 h-48">
                      <iframe
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${formData.locationLng-0.01},${formData.locationLat-0.01},${formData.locationLng+0.01},${formData.locationLat+0.01}&layer=mapnik&marker=${formData.locationLat},${formData.locationLng}`}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                  )}

                  {/* Location Input */}
                  <div className="relative">
                    <input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder={formData.locationLat && formData.locationLng ? `${formData.locationLat.toFixed(4)}, ${formData.locationLng.toFixed(4)}` : "Address or area name"}
                    />
                    {isDetectingLocation && (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      >
                        <Loader2 className="w-4 h-4 text-primary" />
                      </motion.div>
                    )}
                  </div>

                  {/* Display Coordinates Info */}
                  {formData.locationLat && formData.locationLng && (
                    <div className="text-xs text-muted-foreground/70 font-mono">
                      📍 GPS: {formData.locationLat.toFixed(4)}, {formData.locationLng.toFixed(4)}
                    </div>
                  )}

                  {/* Detect Button */}
                  <button
                    type="button"
                    onClick={handleManualLocationDetection}
                    disabled={isDetectingLocation}
                    className="w-full px-4 py-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/50 hover:bg-blue-500/20 transition-all font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                  >
                    {isDetectingLocation ? (
                      <>
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Loader2 className="w-4 h-4" />
                        </motion.div>
                        <span>Detecting...</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-4 h-4" />
                        <span>Detect My Location</span>
                      </>
                    )}
                  </button>

                  {/* Status Messages */}
                  <div className="text-xs space-y-2 mt-2 p-3 rounded-lg bg-slate-500/10 border border-slate-500/30">
                    {isDetectingLocation ? (
                      <p className="text-primary/90 font-mono flex items-center gap-2">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          📍
                        </motion.span>
                        Detecting GPS location & getting address...
                      </p>
                    ) : formData.locationLat && formData.locationLng && formData.location.trim().length > 3 && !formData.location.includes(',') ? (
                      <>
                        <p className="text-green-400 font-mono flex items-center gap-2">
                          ✓ GPS Location Detected - Address Retrieved
                        </p>
                        <p className="text-green-300/80 font-mono text-xs">📍 {formData.location}</p>
                      </>
                    ) : formData.locationLat && formData.locationLng ? (
                      <>
                        <p className="text-green-400 font-mono flex items-center gap-2">
                          ✓ GPS Location Detected
                        </p>
                        <p className="text-blue-300/80 font-mono text-xs">Coordinates: {formData.locationLat.toFixed(4)}, {formData.locationLng.toFixed(4)}</p>
                        <p className="text-muted-foreground/70 text-xs">Address retrieval in progress...</p>
                      </>
                    ) : locationError ? (
                      <>
                        <p className="text-amber-400 font-mono font-semibold">{locationError}</p>
                        <p className="text-muted-foreground/80 font-mono">Tap "Detect My Location" to try again, or enter address manually</p>
                      </>
                    ) : formData.location.trim().length > 0 ? (
                      <>
                        <p className="text-amber-400 font-mono">⚠ Manual Address Entered</p>
                        <p className="text-muted-foreground/80 font-mono">Tap "Detect My Location" for GPS accuracy</p>
                      </>
                    ) : (
                      <>
                        <p className="text-amber-400 font-mono">📍 Waiting for location input</p>
                        <p className="text-muted-foreground/80 font-mono">Use "Detect My Location" or enter your address</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                  {submitError}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-border/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={onChangeService}
                className="px-6 py-2.5 rounded-lg bg-background hover:bg-background/80 text-foreground border border-border font-medium transition-all"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={
                  createMutation.isPending ||
                  !formData.title ||
                  !formData.description ||
                  !formData.location ||
                  !formData.category ||
                  (!formData.locationLat || !formData.locationLng) && formData.location.trim().length === 0
                }
                className={`flex items-center px-6 py-2.5 rounded-lg font-medium transition-all shadow-lg disabled:opacity-50 ${
                  isCriticalService
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-[0_0_15px_-3px_rgb(220,38,38)]'
                    : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_-3px_hsl(var(--primary))]'
                }`}
              >
                {createMutation.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                Submit Request
              </button>
            </div>
          </form>
        </div>

        {/* Triage Results Panel */}
        <div className={`glass-panel rounded-xl p-6 h-fit sticky top-6 ${isCriticalService ? 'ring-1 ring-red-500/30' : ''}`}>
          <div className="flex items-center mb-6">
            <BrainCircuit className="w-5 h-5 text-indigo-400 mr-2" />
            <h3 className="font-display font-semibold text-lg">Triage Assessment</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Severity Level</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary outline-none transition-all appearance-none font-medium"
              >
                <option value="critical">CRITICAL</option>
                <option value="high">HIGH</option>
                <option value="medium">MEDIUM</option>
                <option value="low">LOW</option>
              </select>
              <div className="mt-2">
                <SeverityBadge severity={formData.severity} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Urgency (1-5 Scale)</label>
              <input
                type="range"
                name="urgencyLevel"
                min="1" max="5"
                value={formData.urgencyLevel}
                onChange={handleChange}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs font-mono text-muted-foreground">
                <span>1 (Routine)</span>
                <span className="font-bold text-primary">{formData.urgencyLevel}</span>
                <span>5 (Immediate)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">AI Analysis</label>
              <textarea
                name="explanation"
                value={formData.explanation}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-background/50 border border-border/50 text-sm outline-none resize-none text-muted-foreground"
                placeholder="AI reasoning will appear here after analysis..."
              />
            </div>

            <div className="p-3 rounded-lg bg-background/50 border border-border/50 space-y-2">
              <p className="text-xs font-mono text-muted-foreground">
                <span className="font-bold text-foreground">Selected Service:</span> {selectedService.name}
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                <span className="font-bold text-foreground">Emergency #:</span> {selectedService.emergencyNumber}
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                <span className="font-bold text-foreground">ETA:</span> {selectedService.estimatedResponseTime.min}–{selectedService.estimatedResponseTime.max} mins
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
