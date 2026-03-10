import type { Express } from "express";
import express from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { assignIncidentToNearestStation } from "./dispatch/assignment";
import { STATION_SEED_DATA } from "./dispatch/station-seed";
import { geocodeAddress } from "./dispatch/geocode";
import { handleReverseGeocode } from "./geocoding";
import { handleVoiceIngest } from "./voice/ingest";
import { handleVoiceTranscribe } from "./voice/transcribe";

// Intelligent AI functionality for Triage Analyze
async function mockAITriage(description: string) {
  const descLower = description.toLowerCase();
  
  // Initialize scoring system
  let severityScore = 0;
  let urgencyScore = 0;
  let reasoning: string[] = [];
  let entities = { locations: [] as string[], persons: [] as string[], keywords: [] as string[] };
  
  // Critical life-threatening indicators (high weight)
  const criticalIndicators = {
    'immediate death risk': ['heart attack', 'cardiac arrest', 'not breathing', 'unconscious', 'no pulse', 'stopped breathing', 'severe bleeding', 'heavy bleeding'],
    'fire/explosion': ['building fire', 'explosion', 'blast', 'burning building', 'trapped in fire', 'industrial fire', 'forest fire'],
    'major accidents': ['multi-vehicle', 'collision', 'overturned', 'trapped', 'crushed'],
    'violent crimes': ['shooting', 'stabbing', 'gunshot', 'knife wound', 'assault with weapon'],
    'exploitation/trafficking': ['trafficking', 'exploitation', 'human trafficking', 'child exploitation', 'sexual exploitation']
  };
  
  // High severity indicators (medium-high weight)
  const highIndicators = {
    'medical emergency': ['chest pain', 'difficulty breathing', 'breathing issue', 'breathing problem', 'trouble breathing', 'shortness of breath', 'respiratory issue', 'asthma attack', 'severe pain', 'broken bone', 'head injury', 'bleeding', 'severe asthma', 'allergic reaction', 'anaphylaxis', 'unconsciousness', 'loss of consciousness'],
    'active threats': ['active shooter', 'armed robbery', 'hostage', 'kidnapping', 'assault'],
    'fire-related': ['smoke', 'fire alarm', 'gas leak', 'chemical spill', 'vehicle fire'],
    'natural disasters': ['flood', 'earthquake', 'landslide', 'storm', 'tornado', 'cyclone']
  };
  
  // Medium severity indicators (medium weight)
  const mediumIndicators = {
    'health concerns': ['injury', 'fell', 'hurt', 'sick', 'dizzy', 'vomiting', 'fracture', 'wound'],
    'crime/theft': ['theft', 'burglary', 'break-in', 'stolen', 'robbery'],
    'property damage': ['vandalism', 'damaged', 'destroyed', 'damaged property'],
    'disturbances': ['fight', 'argument', 'domestic', 'noise complaint', 'harassment', 'abuse'],
    'social concerns': ['neglect', 'child protection', 'welfare concern', 'suspicious activity']
  };
  
  // Low severity indicators (low weight)
  const lowIndicators = {
    'minor issues': ['lost', 'found', 'suspicious person', 'parking', 'minor damage', 'traffic issue'],
    'information requests': ['question', 'inquiry', 'report', 'complaint']
  };
  
  // Check critical indicators (score +50 each)
  for (const [category, keywords] of Object.entries(criticalIndicators)) {
    for (const keyword of keywords) {
      if (descLower.includes(keyword)) {
        severityScore += 50;
        urgencyScore += 2;
        reasoning.push(`Critical: ${category} detected`);
        entities.keywords.push(keyword);
      }
    }
  }
  
  // Check high severity indicators (score +30 each)
  for (const [category, keywords] of Object.entries(highIndicators)) {
    for (const keyword of keywords) {
      if (descLower.includes(keyword)) {
        severityScore += 30;
        urgencyScore += 1.5;
        reasoning.push(`High severity: ${category} identified`);
        entities.keywords.push(keyword);
      }
    }
  }
  
  // Check medium severity indicators (score +15 each)
  for (const [category, keywords] of Object.entries(mediumIndicators)) {
    for (const keyword of keywords) {
      if (descLower.includes(keyword)) {
        severityScore += 15;
        urgencyScore += 1;
        reasoning.push(`Moderate concern: ${category} noted`);
        entities.keywords.push(keyword);
      }
    }
  }
  
  // Check low severity indicators (score +5 each)
  for (const [category, keywords] of Object.entries(lowIndicators)) {
    for (const keyword of keywords) {
      if (descLower.includes(keyword)) {
        severityScore += 5;
        urgencyScore += 0.5;
        reasoning.push(`Low priority: ${category} reported`);
        entities.keywords.push(keyword);
      }
    }
  }
  
  // Contextual analysis for urgency multipliers
  if (descLower.match(/\b(multiple|many|several)\b/) && descLower.match(/\b(people|victims|injured)\b/)) {
    severityScore += 25;
    urgencyScore += 1;
    reasoning.push('Multiple casualties increase urgency');
  }
  
  if (descLower.match(/\b(child|children|baby|infant)\b/)) {
    severityScore += 15;
    urgencyScore += 1;
    reasoning.push('Vulnerable individual (child) involved');
  }
  
  if (descLower.match(/\b(elderly|senior|old person)\b/)) {
    severityScore += 10;
    urgencyScore += 0.5;
    reasoning.push('Vulnerable individual (elderly) involved');
  }
  
  if (descLower.match(/\b(now|right now|immediately|urgent|emergency|help)\b/)) {
    urgencyScore += 1;
    reasoning.push('Immediate response requested');
  }
  
  // Determine final severity level
  let severity: string;
  let confidence: number;
  
  if (severityScore >= 50) {
    severity = 'critical';
    confidence = Math.min(95, 75 + (severityScore - 50) * 0.2);
  } else if (severityScore >= 30) {
    severity = 'high';
    confidence = Math.min(90, 70 + (severityScore - 30) * 0.5);
  } else if (severityScore >= 15) {
    severity = 'medium';
    confidence = Math.min(85, 65 + (severityScore - 15) * 0.8);
  } else {
    severity = 'low';
    confidence = Math.min(75, 50 + severityScore * 1.5);
  }
  
  // Calculate urgency level (1-5 scale)
  const urgencyLevel = Math.max(1, Math.min(5, Math.round(urgencyScore)));
  
  // Generate comprehensive explanation
  let explanation = reasoning.length > 0 
    ? `Analysis: ${reasoning.join(' • ')}`
    : 'Limited context available - default assessment applied';
  
  if (entities.keywords.length === 0) {
    explanation += ' • No specific emergency indicators detected in description';
    confidence = Math.max(50, confidence - 20); // Lower confidence if no keywords found
  }
  
  return {
    severity,
    urgencyLevel,
    explanation,
    confidence: Math.round(confidence),
    entities
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed service stations on startup
  await storage.seedStationsIfEmpty(STATION_SEED_DATA);

  // Auth setup
  app.use(session({ secret: 'resqlink_secret', resave: false, saveUninitialized: false }));
  app.use(passport.initialize());
  app.use(passport.session());
  
  passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return done(null, false, { message: 'Invalid credentials' });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));
  
  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || 'Invalid credentials' });
      
      // If department is specified, store it in the user session
      if (req.body.department && user.role === 'department_officer') {
        user.selectedDepartment = req.body.department;
      }
      
      req.logIn(user, (err) => {
        if (err) return next(err);
        res.json(user);
      });
    })(req, res, next);
  });
  
  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logged out" });
    });
  });
  
  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  // Incidents Routes
  app.post(api.incidents.create.path, async (req, res) => {
    try {
      const input = api.incidents.create.input.parse(req.body);
      const payload = { ...input } as any;

      console.log(`[Incident Create] Input: location="${payload.location}", lat=${payload.lat}, lng=${payload.lng}`);

      if ((!payload.lat || !payload.lng) && payload.location) {
        console.log(`[Incident Create] Geocoding needed for "${payload.location}"`);
        const geocoded = await geocodeAddress(payload.location);
        if (!geocoded) {
          console.error(`[Incident Create] Geocoding failed for "${payload.location}"`);
          return res.status(400).json({
            message: "Unable to determine coordinates from entered address. Please refine location.",
            field: "location",
          });
        }
        payload.lat = geocoded.lat;
        payload.lng = geocoded.lng;
        payload.location = geocoded.formattedAddress || payload.location;
        console.log(`[Incident Create] Geocoded successfully: lat=${payload.lat}, lng=${payload.lng}`);
      }
      
      // Validate service type is provided (required policy)
      const validServices = ['police', 'ambulance', 'fire', 'women_helpline', 'child_helpline', 'disaster'];
      if (!input.serviceType || !validServices.includes(input.serviceType)) {
        return res.status(400).json({ 
          message: "Service type is required and must be valid",
          validServices 
        });
      }
      
      // Validate category matches service type
      const categoryByService: Record<string, string[]> = {
        fire: ['Building Fire', 'Forest Fire', 'Vehicle Fire', 'Industrial Fire', 'Other'],
        ambulance: ['Injury', 'Breathing Issue', 'Chest Pain', 'Unconsciousness', 'Allergic Reaction', 'Other'],
        police: ['Theft', 'Assault', 'Suspicious Activity', 'Vandalism', 'Traffic Issue', 'Other'],
        women_helpline: ['Harassment', 'Abuse', 'Safety Threat', 'Other'],
        child_helpline: ['Abuse', 'Neglect', 'Trafficking', 'Exploitation', 'Other'],
        disaster: ['Flood', 'Earthquake', 'Landslide', 'Storm', 'Other'],
      };
      
      if (input.category && !categoryByService[input.serviceType]?.includes(input.category)) {
        return res.status(400).json({ 
          message: "Category does not match selected service type",
          validCategories: categoryByService[input.serviceType]
        });
      }
      
      // Auto-route based on service type for status and dispatcher assignment
      const incident = await storage.createIncident(payload);

      // Intelligent dispatch auto-assignment for primary services
      if (["police", "ambulance", "fire"].includes(incident.serviceType || "")) {
        try {
          await assignIncidentToNearestStation(incident);
        } catch (error) {
          console.error("Auto-dispatch error:", error);
        }
      }

      res.status(201).json(incident);
    } catch (err) {
      if (err instanceof z.ZodError) {
        console.warn("Incident create validation error", err.errors);
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
          issues: err.errors.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message,
          }))
        });
      }
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get(api.incidents.list.path, async (req, res) => {
    const incidents = await storage.getIncidents();
    res.json(incidents);
  });

  app.get(api.incidents.get.path, async (req, res) => {
    const incident = await storage.getIncident(Number(req.params.id));
    if (!incident) return res.status(404).json({ message: "Not found" });
    res.json(incident);
  });

  app.patch(api.incidents.update.path, async (req, res) => {
    try {
      // Check authentication
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userRole = (req.user as any)?.role;
      const userId = (req.user as any)?.id;
      const input = api.incidents.update.input.parse(req.body);
      const incidentId = Number(req.params.id);

      // Role-based permission checks for status updates
      if (input.status) {
        const allowedStatuses: Record<string, string[]> = {
          admin: ["open", "assigned", "in_progress", "resolved", "closed"],
          supervisor: ["open", "assigned", "in_progress", "resolved", "closed"],
          dispatcher: ["open", "assigned", "in_progress", "resolved"],
          department_officer: ["resolved"],
          user: []
        };

        const userAllowedStatuses = allowedStatuses[userRole] || [];

        if (!userAllowedStatuses.includes(input.status)) {
          return res.status(403).json({
            message: `Role '${userRole}' cannot set status to '${input.status}'`,
            allowedStatuses: userAllowedStatuses
          });
        }

        // When marking as resolved, auto-fill resolved metadata
        if (input.status === "resolved") {
          (input as any).resolvedAt = new Date();
          (input as any).resolvedBy = userId;
        }
      }

      const updated = await storage.updateIncident(incidentId, input);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.delete(api.incidents.delete.path, async (req, res) => {
    try {
      const incidentId = Number(req.params.id);
      const deleted = await storage.deleteIncident(incidentId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Incident not found" });
      }
      
      res.json({ message: "Incident deleted successfully" });
    } catch (err) {
      console.error("[Delete Incident] Error:", err);
      res.status(500).json({ message: "Internal Error" });
    }
  });

  // Triage
  app.post(api.triage.analyze.path, async (req, res) => {
    try {
      const { description } = api.triage.analyze.input.parse(req.body);
      const analysis = await mockAITriage(description);
      res.json(analysis);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Dispatch
  app.post("/api/dispatch/auto", async (req, res) => {
    try {
      const input = z.object({ incidentId: z.number() }).parse(req.body);
      const incident = await storage.getIncident(input.incidentId);

      if (!incident) {
        return res.status(404).json({ message: "Incident not found" });
      }

      const assignment = await assignIncidentToNearestStation(incident);
      res.json(assignment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get("/api/dispatch/assignment/:incidentId", async (req, res) => {
    try {
      const incidentId = Number(req.params.incidentId);
      const incident = await storage.getIncident(incidentId);

      if (!incident) {
        return res.status(404).json({ message: "Incident not found" });
      }

      const assignment = await storage.getIncidentAssignment(incidentId);
      const station = assignment ? await storage.getStation(assignment.stationId) : null;

      res.json({
        incident,
        assignment,
        station,
      });
    } catch (err) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get("/api/stations/list", async (_req, res) => {
    const stations = await storage.listStations();
    res.json(stations);
  });

  app.post(api.dispatch.send.path, async (req, res) => {
    try {
      const input = api.dispatch.send.input.parse(req.body);
      // Ensure user is authenticated to get dispatcherId
      const dispatcherId = req.isAuthenticated() ? (req.user as any).id : 1; // fallback to 1 if testing
      
      const log = await storage.createDispatchLog({
        incidentId: input.incidentId,
        dispatcherId,
        responderDetails: input.responderDetails,
        status: "dispatched",
        estimatedArrival: input.estimatedArrival
      });
      
      // Update incident status
      await storage.updateIncident(input.incidentId, { status: "dispatched" });
      
      res.json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Error" });
    }
  });

  // Analytics
  app.get(api.analytics.metrics.path, async (req, res) => {
    const metrics = await storage.getAnalytics();
    res.json(metrics);
  });

  // Admin-only endpoints for incident management
  app.delete("/api/admin/incidents/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
      if ((req.user as any)?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const incidentId = Number(req.params.id);
      const incident = await storage.getIncident(incidentId);
      if (!incident) return res.status(404).json({ message: "Incident not found" });
      
      // Soft delete by setting status to a special deleted marker
      await storage.updateIncident(incidentId, { status: "deleted" } as any);
      res.json({ message: "Incident deleted successfully" });
    } catch (err) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.patch("/api/admin/incidents/:id/severity", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
      if ((req.user as any)?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { severity } = req.body;
      if (!["low", "medium", "high", "critical"].includes(severity)) {
        return res.status(400).json({ message: "Invalid severity" });
      }

      const updated = await storage.updateIncident(Number(req.params.id), { severity });
      if (!updated) return res.status(404).json({ message: "Incident not found" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get("/api/admin/dispatcher-performance", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
      if ((req.user as any)?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const incidents = await storage.getIncidents();
      const dispatcherStats: Record<string, { dispatched: number; resolved: number; closed: number }> = {};
      
      incidents.forEach(inc => {
        if (inc.resolvedBy) {
          const dispatcherId = String(inc.resolvedBy);
          if (!dispatcherStats[dispatcherId]) {
            dispatcherStats[dispatcherId] = { dispatched: 0, resolved: 0, closed: 0 };
          }
          if (inc.status === "dispatched") dispatcherStats[dispatcherId].dispatched++;
          else if (inc.status === "resolved") dispatcherStats[dispatcherId].resolved++;
          else if (inc.status === "closed") dispatcherStats[dispatcherId].closed++;
        }
      });

      res.json(dispatcherStats);
    } catch (err) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  // Step 1: Voice ingest (record + upload only, no transcription yet)
  app.post(
    "/api/voice/ingest",
    express.raw({ type: "*/*", limit: "25mb" }),
    handleVoiceIngest
  );

  app.post(
    "/api/voice/transcribe",
    express.raw({ type: "*/*", limit: "25mb" }),
    handleVoiceTranscribe
  );

  // Reverse Geocoding: Convert GPS coordinates to address
  // Returns: { address, lat, lng }
  app.get("/api/geocode/reverse", handleReverseGeocode);
  
  // SEED Data on startup
  async function seed() {
    try {
      const admin = await storage.getUserByEmail("admin@resqlink.ai");
      if (!admin) {
        await storage.createUser({ email: "admin@resqlink.ai", password: "demo123", name: "Admin User", role: "admin" });
        await storage.createUser({ email: "supervisor@resqlink.ai", password: "demo123", name: "Supervisor User", role: "supervisor" });
        await storage.createUser({ email: "dispatcher@resqlink.ai", password: "demo123", name: "Dispatcher User", role: "dispatcher" });
        await storage.createUser({ email: "user@resqlink.ai", password: "demo123", name: "User", role: "user" });
        
        await storage.createIncident({
          title: "Multi-vehicle collision",
          description: "Major accident on highway 101, multiple injuries reported.",
          location: "Highway 101 MM 45",
          lat: 37.7749, lng: -122.4194,
          status: "open",
          severity: "critical",
          urgencyLevel: 5,
          confidence: 95,
          source: "public",
          reporterInfo: "555-0199"
        });
        
        await storage.createIncident({
          title: "Medical Emergency",
          description: "Elderly male experiencing chest pains",
          location: "123 Main St, Apt 4B",
          status: "dispatched",
          severity: "high",
          urgencyLevel: 4,
          confidence: 88,
          source: "voice"
        });
      }
    } catch (e) {
      console.log("Seeding failed or skipped", e);
    }
  }
  
  // Run seed
  seed();

  return httpServer;
}
