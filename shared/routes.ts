import { z } from 'zod';
import { insertIncidentSchema, incidents, users, dispatchLogs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  })
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  incidents: {
    create: {
      method: 'POST' as const,
      path: '/api/incidents/create' as const,
      input: insertIncidentSchema,
      responses: {
        201: z.custom<typeof incidents.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/incidents/list' as const,
      responses: {
        200: z.array(z.custom<typeof incidents.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/incidents/:id' as const,
      responses: {
        200: z.custom<typeof incidents.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/incidents/update/:id' as const,
      input: insertIncidentSchema.partial(),
      responses: {
        200: z.custom<typeof incidents.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    }
  },
  triage: {
    analyze: {
      method: 'POST' as const,
      path: '/api/triage/analyze' as const,
      input: z.object({ description: z.string() }),
      responses: {
        200: z.object({
          severity: z.string(),
          urgencyLevel: z.number(),
          explanation: z.string(),
          confidence: z.number(),
          entities: z.record(z.any()),
        })
      }
    }
  },
  dispatch: {
    send: {
      method: 'POST' as const,
      path: '/api/dispatch/send' as const,
      input: z.object({
        incidentId: z.number(),
        responderDetails: z.string(),
        estimatedArrival: z.number(),
      }),
      responses: {
        200: z.custom<typeof dispatchLogs.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  analytics: {
    metrics: {
      method: 'GET' as const,
      path: '/api/analytics/metrics' as const,
      responses: {
        200: z.object({
          totalIncidents: z.number(),
          openIncidents: z.number(),
          dispatchedIncidents: z.number(),
          resolvedIncidents: z.number(),
          avgResponseTime: z.number(),
          severityDistribution: z.record(z.number()),
        })
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
