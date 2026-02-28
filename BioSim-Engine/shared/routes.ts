import { z } from 'zod';
import { insertDrugSchema, insertPatientSchema, insertTrialSchema, drugs, patients, trials, trialResults } from './schema';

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
};

export const api = {
  drugs: {
    list: {
      method: 'GET' as const,
      path: '/api/drugs' as const,
      responses: {
        200: z.array(z.custom<typeof drugs.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/drugs/:id' as const,
      responses: {
        200: z.custom<typeof drugs.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/drugs' as const,
      input: insertDrugSchema,
      responses: {
        201: z.custom<typeof drugs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
  patients: {
    list: {
      method: 'GET' as const,
      path: '/api/patients' as const,
      responses: {
        200: z.array(z.custom<typeof patients.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/patients' as const,
      input: insertPatientSchema,
      responses: {
        201: z.custom<typeof patients.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
  trials: {
    list: {
      method: 'GET' as const,
      path: '/api/trials' as const,
      responses: {
        200: z.array(z.custom<typeof trials.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/trials/:id' as const,
      responses: {
        200: z.custom<typeof trials.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/trials' as const,
      input: insertTrialSchema,
      responses: {
        201: z.custom<typeof trials.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    run: {
      method: 'POST' as const,
      path: '/api/trials/:id/run' as const,
      input: z.object({
         patientCount: z.number().min(1).max(500).default(50)
      }),
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    results: {
      method: 'GET' as const,
      path: '/api/trials/:id/results' as const,
      responses: {
        200: z.array(z.custom<typeof trialResults.$inferSelect>()),
        404: errorSchemas.notFound,
      },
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
