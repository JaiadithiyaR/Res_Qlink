import { motion } from "framer-motion";
import { AlertTriangle, Heart, Flame, Users, Baby, Cloud, ChevronRight, Phone, Copy, Loader2, MapPin } from "lucide-react";
import { useState } from "react";

export type ServiceType = 'police' | 'ambulance' | 'fire' | 'women_helpline' | 'child_helpline' | 'disaster';

export interface EmergencyService {
  id: ServiceType;
  name: string;
  emergencyNumber: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  textColor: string;
  category: string;
  estimatedResponseTime: { min: number; max: number; unit: string; };
  isCritical: boolean;
}

export const EMERGENCY_SERVICES: EmergencyService[] = [
  {
    id: 'police',
    name: 'Police',
    emergencyNumber: '100',
    description: 'Crime, safety, and security incidents',
    icon: <AlertTriangle className="w-6 h-6" />,
    color: 'bg-blue-500/20 border-blue-500/50',
    bgColor: 'bg-blue-950/40',
    textColor: 'text-blue-400',
    category: 'Crime',
    estimatedResponseTime: { min: 10, max: 20, unit: 'mins' },
    isCritical: true
  },
  {
    id: 'ambulance',
    name: 'Ambulance',
    emergencyNumber: '108',
    description: 'Medical emergencies and healthcare',
    icon: <Heart className="w-6 h-6" />,
    color: 'bg-rose-500/20 border-rose-500/50',
    bgColor: 'bg-rose-950/40',
    textColor: 'text-rose-400',
    category: 'Medical',
    estimatedResponseTime: { min: 8, max: 15, unit: 'mins' },
    isCritical: true
  },
  {
    id: 'fire',
    name: 'Fire & Rescue',
    emergencyNumber: '101',
    description: 'Fire, accidents, and rescue operations',
    icon: <Flame className="w-6 h-6" />,
    color: 'bg-orange-500/20 border-orange-500/50',
    bgColor: 'bg-orange-950/40',
    textColor: 'text-orange-400',
    category: 'Fire',
    estimatedResponseTime: { min: 12, max: 25, unit: 'mins' },
    isCritical: true
  },
  {
    id: 'women_helpline',
    name: 'Women Helpline',
    emergencyNumber: '181',
    description: 'Women safety and harassment support',
    icon: <Users className="w-6 h-6" />,
    color: 'bg-pink-500/20 border-pink-500/50',
    bgColor: 'bg-pink-950/40',
    textColor: 'text-pink-400',
    category: 'Women Safety',
    estimatedResponseTime: { min: 0, max: 2, unit: 'mins' },
    isCritical: false
  },
  {
    id: 'child_helpline',
    name: 'Child Helpline',
    emergencyNumber: '1098',
    description: 'Child safety, abuse, and welfare',
    icon: <Baby className="w-6 h-6" />,
    color: 'bg-purple-500/20 border-purple-500/50',
    bgColor: 'bg-purple-950/40',
    textColor: 'text-purple-400',
    category: 'Child Welfare',
    estimatedResponseTime: { min: 0, max: 2, unit: 'mins' },
    isCritical: false
  },
  {
    id: 'disaster',
    name: 'Disaster Management',
    emergencyNumber: '1070',
    description: 'Natural disasters and calamities',
    icon: <Cloud className="w-6 h-6" />,
    color: 'bg-slate-500/20 border-slate-500/50',
    bgColor: 'bg-slate-950/40',
    textColor: 'text-slate-400',
    category: 'Disaster',
    estimatedResponseTime: { min: 15, max: 60, unit: 'mins' },
    isCritical: false
  },
];

interface EmergencyServiceSelectorProps {
  onSelectService: (service: EmergencyService, location?: { lat: number; lng: number; address: string }) => void;
  selectedService?: ServiceType;
  onLocationDetected?: (location: { lat: number; lng: number; address: string }) => void;
}

function CallNowButton({ service }: { service: EmergencyService }) {
  const [showCopyPopup, setShowCopyPopup] = useState(false);

  const handleCall = () => {
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
      // Mobile: use tel:// protocol
      window.location.href = `tel:${service.emergencyNumber}`;
    } else {
      // Desktop: show copy popup
      setShowCopyPopup(true);
      setTimeout(() => setShowCopyPopup(false), 3000);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleCall}
        className="w-full flex items-center justify-center px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 hover:text-red-300 transition-all font-medium text-sm"
      >
        <Phone className="w-4 h-4 mr-2" />
        Call Now: {service.emergencyNumber}
      </button>

      {showCopyPopup && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-background border border-border rounded-lg p-3 shadow-lg z-50"
        >
          <p className="text-xs text-muted-foreground mb-2">Emergency Number: <span className="font-bold text-foreground">{service.emergencyNumber}</span></p>
          <p className="text-xs text-muted-foreground mb-3">Tamil Nadu Emergency Services</p>
          <button
            onClick={() => {
              navigator.clipboard.writeText(service.emergencyNumber);
              setShowCopyPopup(false);
            }}
            className="w-full flex items-center justify-center px-3 py-1 rounded bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-all"
          >
            <Copy className="w-3 h-3 mr-1" />
            Copy Number
          </button>
        </motion.div>
      )}
    </div>
  );
}

function LocationDetector({ service, onDetected }: { service: EmergencyService; onDetected: (loc: { lat: number; lng: number; address: string }) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectLocation = async () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation not supported. Please enable location services.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse geocode using Nominatim (OpenStreetMap)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const address = data.address?.road || data.address?.town || data.address?.city || 'Location detected';
          
          onDetected({ lat: latitude, lng: longitude, address });
          setLoading(false);
        } catch (err) {
          setError('Could not get address. Location saved with coordinates.');
          onDetected({ lat: latitude, lng: longitude, address: `${latitude}, ${longitude}` });
          setLoading(false);
        }
      },
      (err) => {
        if (err.code === 1) {
          setError('Location access denied. You can enter address manually.');
        } else {
          setError('Could not detect location. Please enter manually.');
        }
        setLoading(false);
      }
    );
  };

  return (
    <button
      onClick={detectLocation}
      disabled={loading}
      className="w-full flex items-center justify-center px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary transition-all font-medium text-sm disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <MapPin className="w-4 h-4 mr-2" />
      )}
      {loading ? 'Detecting...' : 'Detect Location'}
    </button>
  );
}

export function EmergencyServiceSelector({ onSelectService, selectedService, onLocationDetected }: EmergencyServiceSelectorProps) {
  const [detectedLocation, setDetectedLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [showingLocationFor, setShowingLocationFor] = useState<ServiceType | null>(null);

  const handleLocationDetected = (service: EmergencyService, location: { lat: number; lng: number; address: string }) => {
    setDetectedLocation(location);
    setShowingLocationFor(service.id);
    if (onLocationDetected) {
      onLocationDetected(location);
    }
    // Trigger service selection with location
    onSelectService(service, location);
  };

  return (
    <div className="space-y-4">
      {/* Emergency Mode Alert */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-lg bg-gradient-to-r from-red-950/30 to-orange-950/30 border border-red-500/30"
      >
        <div className="flex items-start gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex-shrink-0"
          >
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </motion.div>
          <div>
            <h2 className="text-sm font-semibold text-red-400 mb-1">Emergency Services - Tamil Nadu, India</h2>
            <p className="text-xs text-muted-foreground">Select the appropriate emergency service. Help will be dispatched to your location.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {EMERGENCY_SERVICES.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`relative group rounded-xl p-4 border-2 transition-all duration-300 overflow-hidden ${
              selectedService === service.id
                ? `${service.color} bg-gradient-to-br from-transparent to-current/10 shadow-lg ring-2 ring-current`
                : 'border-border/50 bg-background/30 hover:border-border hover:bg-background/50'
            } ${service.isCritical ? 'ring-1 ring-red-500/30' : ''}`}
          >
            {/* Critical Service Indicator */}
            {service.isCritical && (
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute top-0 right-0 w-3 h-3 rounded-full bg-red-500"
              />
            )}

            {/* Background gradient on hover */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${service.bgColor}`} />

            <div className="relative z-10 space-y-3">
              {/* Icon and Header */}
              <div className="flex items-start justify-between">
                <div className={`p-2 rounded-lg ${service.color} ${service.textColor}`}>
                  {service.icon}
                </div>
                {selectedService === service.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center justify-center w-6 h-6 rounded-full bg-current/30 border border-current"
                  >
                    <div className="w-2 h-2 rounded-full bg-current" />
                  </motion.div>
                )}
              </div>

              {/* Service Name & Number */}
              <div>
                <h3 className="font-semibold text-foreground">{service.name}</h3>
                <p className={`text-xs font-mono font-bold mt-1 ${service.textColor}`}>
                  📱 {service.emergencyNumber}
                </p>
              </div>

              {/* Estimated Response Time */}
              <div className="text-xs bg-background/50 p-2 rounded border border-border/50">
                <p className="text-muted-foreground font-mono">
                  ⏱️ <span className="text-foreground font-semibold">
                    {service.estimatedResponseTime.min}–{service.estimatedResponseTime.max} {service.estimatedResponseTime.unit}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  Estimated response time in Tamil Nadu
                </p>
              </div>

              {/* Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {service.description}
              </p>

              {/* Action Buttons */}
              {selectedService === service.id ? (
                <div className="space-y-2 pt-2 border-t border-border/30">
                  <CallNowButton service={service} />
                  <LocationDetector 
                    service={service}
                    onDetected={(loc) => handleLocationDetected(service, loc)}
                  />
                  {detectedLocation && showingLocationFor === service.id && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs p-2 rounded bg-primary/10 border border-primary/50 text-primary"
                    >
                      📍 {detectedLocation.address}
                    </motion.div>
                  )}
                </div>
              ) : (
                <motion.button
                  onClick={() => onSelectService(service)}
                  whileHover={{ x: 4 }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg mt-3 transition-all ${
                    selectedService === service.id
                      ? `${service.color} font-medium`
                      : 'bg-background/50 text-muted-foreground group-hover:bg-background/80'
                  }`}
                >
                  <span className="text-xs font-medium">Select Service</span>
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
