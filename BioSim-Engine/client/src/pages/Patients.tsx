import { Layout } from "@/components/Layout";
import { NeonCard } from "@/components/NeonCard";
import { usePatients, useCreatePatient } from "@/hooks/use-patients";
import { useState } from "react";
import { Dna, Plus, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { InsertPatient } from "@shared/routes";

export default function Patients() {
  const { data: patients = [], isLoading } = usePatients();
  const createPatient = useCreatePatient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState<InsertPatient>({
    age: 35,
    sex: "M",
    bloodType: "A+",
    ethnicity: "Caucasian",
    weight: 75,
    genes: { CYP2C9: "*1/*1" },
    conditions: ["Hypertension"],
    currentMeds: []
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createPatient.mutateAsync(formData);
    setIsModalOpen(false);
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <Dna className="w-8 h-8 text-emerald-400" />
            Genetic Population
          </h1>
          <p className="text-slate-400 mt-2">Manage synthetic human analogues for trial simulations.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 rounded-lg transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        >
          <Plus className="w-4 h-4" /> Generate Subject
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {patients.map((patient, i) => (
            <NeonCard key={patient.id} delay={i * 0.05} className="group hover:border-emerald-500/40 p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-full text-emerald-400">
                  <User className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-emerald-300/70 border border-emerald-500/20 px-2 py-0.5 rounded bg-black/20">
                    ID: SBJ-{patient.id.toString().padStart(4, '0')}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm mb-4">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Age / Sex</span>
                  <span className="font-medium text-slate-200">{patient.age} / {patient.sex}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Blood Type</span>
                  <span className="font-medium text-red-400">{patient.bloodType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Weight</span>
                  <span className="font-medium text-slate-200">{patient.weight} kg</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Ethnicity</span>
                  <span className="font-medium text-slate-200 truncate block" title={patient.ethnicity}>{patient.ethnicity}</span>
                </div>
              </div>

              <div className="border-t border-white/5 pt-3">
                <span className="text-[10px] text-slate-500 uppercase block mb-1.5">Conditions</span>
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(patient.conditions) && patient.conditions.length > 0 ? (
                    patient.conditions.map((cond: string, idx: number) => (
                      <span key={idx} className="px-1.5 py-0.5 bg-amber-500/10 text-amber-300 rounded text-[10px] border border-amber-500/20">
                        {cond}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None</span>
                  )}
                </div>
              </div>
            </NeonCard>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md glass-panel rounded-2xl p-6 border border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.15)]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-display font-bold text-white">Generate Subject</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Age</label>
                    <input 
                      required type="number" min="1" max="120"
                      value={formData.age} onChange={e => setFormData({...formData, age: Number(e.target.value)})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Sex</label>
                    <select 
                      value={formData.sex} onChange={e => setFormData({...formData, sex: e.target.value})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all appearance-none"
                    >
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Blood Type</label>
                    <select 
                      value={formData.bloodType} onChange={e => setFormData({...formData, bloodType: e.target.value})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all appearance-none"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bt => (
                        <option key={bt} value={bt}>{bt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Weight (kg)</label>
                    <input 
                      required type="number" min="30" max="250"
                      value={formData.weight} onChange={e => setFormData({...formData, weight: Number(e.target.value)})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Ethnicity</label>
                  <input 
                    required type="text"
                    value={formData.ethnicity} onChange={e => setFormData({...formData, ethnicity: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all"
                  />
                </div>
                
                <div className="pt-4 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">
                    Cancel
                  </button>
                  <button 
                    type="submit" disabled={createPatient.isPending}
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all disabled:opacity-50"
                  >
                    {createPatient.isPending ? "Generating..." : "Save Subject"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
