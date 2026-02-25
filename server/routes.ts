import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

// Mock AI functionality for Triage Analyze
async function mockAITriage(description: string) {
  const isCritical = description.toLowerCase().includes("fire") || description.toLowerCase().includes("heart") || description.toLowerCase().includes("collision");
  return {
    severity: isCritical ? "critical" : "medium",
    urgencyLevel: isCritical ? 5 : 3,
    explanation: "AI detected keywords indicating " + (isCritical ? "immediate life threat." : "standard response needed."),
    confidence: 85,
    entities: { locations: ["Main St"], persons: [] }
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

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
  app.post(api.auth.login.path, passport.authenticate('local'), (req, res) => {
    res.json(req.user);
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
      const incident = await storage.createIncident(input);
      res.status(201).json(incident);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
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
      const input = api.incidents.update.input.parse(req.body);
      const updated = await storage.updateIncident(Number(req.params.id), input);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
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
  
  // SEED Data on startup
  async function seed() {
    try {
      const admin = await storage.getUserByEmail("admin@resqlink.ai");
      if (!admin) {
        await storage.createUser({ email: "admin@resqlink.ai", password: "demo123", name: "Admin User", role: "admin" });
        await storage.createUser({ email: "supervisor@resqlink.ai", password: "demo123", name: "Supervisor User", role: "supervisor" });
        await storage.createUser({ email: "dispatcher@resqlink.ai", password: "demo123", name: "Dispatcher User", role: "dispatcher" });
        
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
