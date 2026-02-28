import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { batchProcess } from "./replit_integrations/batch";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

async function runSimulation(trialId: number, drugId: number, patientCount: number) {
  try {
    const drug = await storage.getDrug(drugId);
    if (!drug) return;
    
    // get random sample of patients
    let allPatients = await storage.getPatients();
    if (allPatients.length === 0) return;
    
    // shuffle and take requested amount
    const shuffled = allPatients.sort(() => 0.5 - Math.random());
    const selectedPatients = shuffled.slice(0, patientCount);
    
    await batchProcess(
      selectedPatients,
      async (patient) => {
         const prompt = `You are a pharmacogenomics engine. Given this patient profile and drug, return a JSON array of objects with weekly health outcomes for 12 weeks.

Patient: ${patient.age}yo ${patient.sex}, Blood Type ${patient.bloodType}, Ethnicity: ${patient.ethnicity}, Genes: ${JSON.stringify(patient.genes)}, conditions: ${patient.conditions.join(',')}, taking: ${patient.currentMeds.join(',')}
Drug: ${drug.name} (${drug.category})
Time to effect: ${drug.timeToEffect}
Drug genetic interactions: ${JSON.stringify(drug.geneticFactors)}
Drug side effects: ${drug.sideEffectProfile.join(',')}

Return strictly valid JSON array of exactly 12 objects. Each object must have this structure:
{"week": number, "efficacy": number, "inr": number, "sideEffects": string[], "adverseEvent": boolean, "notes": string}

efficacy is 0-100.
inr is optional (1.0-5.0), set to null if not applicable.
sideEffects is an array of strings.
adverseEvent is a boolean.
notes is a brief string explaining the week's outcome based on the patient's genetic profile.

ONLY OUTPUT THE JSON ARRAY. NO OTHER TEXT.`;
         
         const response = await anthropic.messages.create({
           model: "claude-sonnet-4-6",
           max_tokens: 8192,
           messages: [{ role: "user", content: prompt }]
         });
         
         const text = response.content[0].type === "text" ? response.content[0].text : "[]";
         
         let parsed = [];
         try {
           const jsonStart = text.indexOf('[');
           const jsonEnd = text.lastIndexOf(']') + 1;
           const jsonStr = text.substring(jsonStart, jsonEnd);
           parsed = JSON.parse(jsonStr);
         } catch(e) {
           console.error("Failed to parse JSON", text);
         }
         
         for (const w of parsed) {
            await storage.createTrialResult({
               trialId,
               patientId: patient.id,
               week: w.week || 1,
               efficacy: w.efficacy || 0,
               inr: w.inr || null,
               sideEffects: Array.isArray(w.sideEffects) ? w.sideEffects : [],
               adverseEvent: w.adverseEvent || false,
               status: w.adverseEvent ? "hospitalized" : "active",
               notes: w.notes || ""
            });
         }
      },
      { concurrency: 5, retries: 3 }
    );
    
    await storage.updateTrialStatus(trialId, 'completed');
  } catch(e) {
    console.error("Simulation failed", e);
    await storage.updateTrialStatus(trialId, 'failed');
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.drugs.list.path, async (req, res) => {
    const drugs = await storage.getDrugs();
    res.json(drugs);
  });

  app.get(api.drugs.get.path, async (req, res) => {
    const drug = await storage.getDrug(Number(req.params.id));
    if (!drug) return res.status(404).json({ message: 'Not found' });
    res.json(drug);
  });

  app.post(api.drugs.create.path, async (req, res) => {
    try {
      const input = api.drugs.create.input.parse(req.body);
      const drug = await storage.createDrug(input);
      res.status(201).json(drug);
    } catch(err) {
       res.status(400).json({ message: 'Invalid data' });
    }
  });

  app.get(api.patients.list.path, async (req, res) => {
    const patients = await storage.getPatients();
    res.json(patients);
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = api.patients.create.input.parse(req.body);
      const patient = await storage.createPatient(input);
      res.status(201).json(patient);
    } catch(err) {
       res.status(400).json({ message: 'Invalid data' });
    }
  });

  app.get(api.trials.list.path, async (req, res) => {
    const trials = await storage.getTrials();
    res.json(trials);
  });

  app.get(api.trials.get.path, async (req, res) => {
    const trial = await storage.getTrial(Number(req.params.id));
    if (!trial) return res.status(404).json({ message: 'Not found' });
    res.json(trial);
  });

  app.post(api.trials.create.path, async (req, res) => {
    try {
      const input = api.trials.create.input.parse(req.body);
      const trial = await storage.createTrial(input);
      res.status(201).json(trial);
    } catch(err) {
       res.status(400).json({ message: 'Invalid data' });
    }
  });

  app.post(api.trials.run.path, async (req, res) => {
    try {
      const trialId = Number(req.params.id);
      const trial = await storage.getTrial(trialId);
      if (!trial) return res.status(404).json({ message: 'Not found' });
      
      const input = api.trials.run.input.parse(req.body);
      
      await storage.updateTrialStatus(trialId, 'running');
      
      // Run in background
      runSimulation(trialId, trial.drugId, input.patientCount).catch(console.error);
      
      res.status(200).json({ message: 'Simulation started' });
    } catch(err) {
       res.status(400).json({ message: 'Invalid data' });
    }
  });

  app.get(api.trials.results.path, async (req, res) => {
    const results = await storage.getTrialResults(Number(req.params.id));
    res.json(results);
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingDrugs = await storage.getDrugs();
  if (existingDrugs.length === 0) {
    await storage.createDrug({
      name: "Warfarin",
      category: "anticoagulant",
      geneticFactors: {
        "CYP2C9": {
          "*1/*1": "normal metabolism, standard dose",
          "*2/*3": "slow metabolism, reduce dose 50%",
          "*3/*3": "very slow, reduce dose 70%, high bleed risk"
        },
        "VKORC1": {
          "AA": "very sensitive, start low",
          "GG": "resistant, needs high dose"
        }
      },
      bloodTypeFactors: {
        "O": "higher baseline bleeding risk +15%",
        "A": "higher clot risk, monitor closely"
      },
      sideEffectProfile: ["bleeding", "bruising", "hair loss"],
      timeToEffect: "3-5 days"
    });
    
    await storage.createDrug({
      name: "Codeine",
      category: "painkiller",
      geneticFactors: {
        "CYP2D6": {
          "poor metabolizer": "no pain relief",
          "ultra-rapid metabolizer": "high risk of overdose"
        }
      },
      bloodTypeFactors: {},
      sideEffectProfile: ["nausea", "drowsiness", "constipation"],
      timeToEffect: "30-60 mins"
    });
    
    await storage.createDrug({
      name: "Clopidogrel",
      category: "antiplatelet",
      geneticFactors: {
        "CYP2C19": {
          "poor metabolizer": "almost zero benefit, high clot risk",
          "normal": "standard efficacy"
        }
      },
      bloodTypeFactors: {
        "A": "higher baseline clot risk"
      },
      sideEffectProfile: ["bleeding", "itching", "stomach pain"],
      timeToEffect: "2 hours"
    });
  }

  const existingPatients = await storage.getPatients();
  if (existingPatients.length === 0) {
    // Generate 50 mock patients
    const ethnicities = ["European", "East Asian", "African", "Hispanic", "South Asian"];
    const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    const CYP2C9_vars = ["*1/*1", "*1/*2", "*1/*3", "*2/*2", "*2/*3", "*3/*3"];
    const VKORC1_vars = ["GG", "AG", "AA"];
    
    for (let i = 0; i < 50; i++) {
      const e = ethnicities[Math.floor(Math.random() * ethnicities.length)];
      
      let cyp2c9 = CYP2C9_vars[0];
      if (Math.random() > 0.6) cyp2c9 = CYP2C9_vars[Math.floor(Math.random() * CYP2C9_vars.length)];
      
      let vkorc1 = VKORC1_vars[Math.floor(Math.random() * VKORC1_vars.length)];
      
      await storage.createPatient({
        age: 20 + Math.floor(Math.random() * 60),
        sex: Math.random() > 0.5 ? "female" : "male",
        bloodType: bloodTypes[Math.floor(Math.random() * bloodTypes.length)],
        ethnicity: e,
        genes: {
          "CYP2C9": cyp2c9,
          "VKORC1": vkorc1,
          "CYP2D6": Math.random() > 0.8 ? "poor metabolizer" : "normal",
          "CYP2C19": e === "East Asian" && Math.random() > 0.5 ? "poor metabolizer" : "normal"
        },
        conditions: Math.random() > 0.7 ? ["hypertension"] : [],
        currentMeds: Math.random() > 0.8 ? ["metformin"] : [],
        weight: 50 + Math.floor(Math.random() * 50)
      });
    }
  }
}
