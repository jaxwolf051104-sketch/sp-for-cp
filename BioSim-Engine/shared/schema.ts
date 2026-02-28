import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const drugs = pgTable("drugs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  geneticFactors: jsonb("genetic_factors").notNull(), // e.g. { CYP2C9: { "*1/*1": ... } }
  bloodTypeFactors: jsonb("blood_type_factors").notNull(),
  sideEffectProfile: jsonb("side_effect_profile").notNull(), // string[]
  timeToEffect: text("time_to_effect").notNull(),
});

export const patients = pgTable("patients", {
  id: serial("id").primaryKey(),
  age: integer("age").notNull(),
  sex: text("sex").notNull(),
  bloodType: text("blood_type").notNull(),
  ethnicity: text("ethnicity").notNull(),
  genes: jsonb("genes").notNull(),
  conditions: jsonb("conditions").notNull(), // string[]
  currentMeds: jsonb("current_meds").notNull(), // string[]
  weight: integer("weight").notNull(),
});

export const trials = pgTable("trials", {
  id: serial("id").primaryKey(),
  drugId: integer("drug_id").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull(), // 'running', 'completed'
  createdAt: timestamp("created_at").defaultNow(),
});

export const trialResults = pgTable("trial_results", {
  id: serial("id").primaryKey(),
  trialId: integer("trial_id").notNull(),
  patientId: integer("patient_id").notNull(),
  week: integer("week").notNull(),
  efficacy: integer("efficacy").notNull(),
  inr: real("inr"), 
  sideEffects: jsonb("side_effects").notNull(), // string[]
  status: text("status").notNull(), // 'active', 'hospitalized', 'withdrawn'
  adverseEvent: boolean("adverse_event").notNull().default(false),
  notes: text("notes"),
});

// Zod schemas
export const insertDrugSchema = createInsertSchema(drugs).omit({ id: true });
export const insertPatientSchema = createInsertSchema(patients).omit({ id: true });
export const insertTrialSchema = createInsertSchema(trials).omit({ id: true, createdAt: true });
export const insertTrialResultSchema = createInsertSchema(trialResults).omit({ id: true });

// Type definitions
export type Drug = typeof drugs.$inferSelect;
export type InsertDrug = z.infer<typeof insertDrugSchema>;

export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;

export type Trial = typeof trials.$inferSelect;
export type InsertTrial = z.infer<typeof insertTrialSchema>;

export type TrialResult = typeof trialResults.$inferSelect;
export type InsertTrialResult = z.infer<typeof insertTrialResultSchema>;
