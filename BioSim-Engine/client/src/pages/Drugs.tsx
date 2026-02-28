import { Layout } from "@/components/Layout";
import { NeonCard } from "@/components/NeonCard";
import { useDrugs, useCreateDrug } from "@/hooks/use-drugs";
import { useState } from "react";
import { Beaker, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { InsertDrug } from "@shared/routes";

export default function Drugs() {
  const { data: drugs = [], isLoading } = useDrugs();
  const createDrug = useCreateDrug();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<InsertDrug>({
    name: "",
    category: "",
    geneticFactors: { CYP2C9: "*1/*1" },
    bloodTypeFactors: { O_POS: "Neutral" },
    sideEffectProfile: ["Nausea"],
    timeToEffect: "4 weeks"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createDrug.mutateAsync(formData);
    setIsModalOpen(false);
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <Beaker className="w-8 h-8 text-purple-400" />
            Compound Database
          </h1>
          <p className="text-slate-400 mt-2">Manage synthetic pharmaceutical profiles and genetic interactions.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 text-purple-300 rounded-lg transition-all shadow-[0_0_15px_rgba(168,85,247,0.2)]"
        >
          <Plus className="w-4 h-4" /> Add Compound
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {drugs.map((drug, i) => (
            <NeonCard key={drug.id} delay={i * 0.05} className="group hover:border-purple-500/40">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Beaker className="w-24 h-24" />
              </div>
              <div className="relative z-10">
                <div className="inline-block px-2 py-1 bg-white/5 rounded text-xs font-mono text-purple-300 mb-3 border border-white/10">
                  {drug.category}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{drug.name}</h3>
                
                <div className="space-y-3 mt-4 text-sm">
                  <div>
                    <span className="text-slate-500 block mb-1 text-xs uppercase tracking-wider">Time to Effect</span>
                    <span className="text-slate-200 font-medium">{drug.timeToEffect}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-1 text-xs uppercase tracking-wider">Side Effects</span>
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(drug.sideEffectProfile) && drug.sideEffectProfile.map((se: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-red-500/10 text-red-400 rounded text-xs border border-red-500/20">
                          {se}
                        </span>
                      ))}
                    </div>
                  </div>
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
              className="relative w-full max-w-md glass-panel rounded-2xl p-6 border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.15)]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-display font-bold text-white">Synthesize Compound</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Compound Name</label>
                  <input 
                    required type="text"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all"
                    placeholder="e.g. Dexafluoxetine"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Category</label>
                  <input 
                    required type="text"
                    value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 transition-all"
                    placeholder="e.g. Immunosuppressant"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Time to Effect</label>
                  <input 
                    required type="text"
                    value={formData.timeToEffect} onChange={e => setFormData({...formData, timeToEffect: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 transition-all"
                  />
                </div>
                
                <div className="pt-4 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">
                    Cancel
                  </button>
                  <button 
                    type="submit" disabled={createDrug.isPending}
                    className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50"
                  >
                    {createDrug.isPending ? "Synthesizing..." : "Add to Database"}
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
