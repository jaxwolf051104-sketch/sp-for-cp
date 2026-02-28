import { db } from "./db";
import {
  drugs, patients, trials, trialResults,
  type InsertDrug, type Drug,
  type InsertPatient, type Patient,
  type InsertTrial, type Trial,
  type InsertTrialResult, type TrialResult
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getDrugs(): Promise<Drug[]>;
  getDrug(id: number): Promise<Drug | undefined>;
  createDrug(drug: InsertDrug): Promise<Drug>;

  getPatients(): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;

  getTrials(): Promise<Trial[]>;
  getTrial(id: number): Promise<Trial | undefined>;
  createTrial(trial: InsertTrial): Promise<Trial>;
  updateTrialStatus(id: number, status: string): Promise<Trial>;

  getTrialResults(trialId: number): Promise<TrialResult[]>;
  createTrialResult(result: InsertTrialResult): Promise<TrialResult>;
}

export class DatabaseStorage implements IStorage {
  async getDrugs(): Promise<Drug[]> {
    return await db.select().from(drugs);
  }

  async getDrug(id: number): Promise<Drug | undefined> {
    const [drug] = await db.select().from(drugs).where(eq(drugs.id, id));
    return drug;
  }

  async createDrug(drug: InsertDrug): Promise<Drug> {
    const [newDrug] = await db.insert(drugs).values(drug).returning();
    return newDrug;
  }

  async getPatients(): Promise<Patient[]> {
    return await db.select().from(patients);
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const [newPatient] = await db.insert(patients).values(patient).returning();
    return newPatient;
  }

  async getTrials(): Promise<Trial[]> {
    return await db.select().from(trials).orderBy(desc(trials.createdAt));
  }

  async getTrial(id: number): Promise<Trial | undefined> {
    const [trial] = await db.select().from(trials).where(eq(trials.id, id));
    return trial;
  }

  async createTrial(trial: InsertTrial): Promise<Trial> {
    const [newTrial] = await db.insert(trials).values(trial).returning();
    return newTrial;
  }

  async updateTrialStatus(id: number, status: string): Promise<Trial> {
    const [updated] = await db.update(trials).set({ status }).where(eq(trials.id, id)).returning();
    return updated;
  }

  async getTrialResults(trialId: number): Promise<TrialResult[]> {
    return await db.select().from(trialResults).where(eq(trialResults.trialId, trialId)).orderBy(trialResults.week);
  }

  async createTrialResult(result: InsertTrialResult): Promise<TrialResult> {
    const [newResult] = await db.insert(trialResults).values(result).returning();
    return newResult;
  }
}

export const storage = new DatabaseStorage();
