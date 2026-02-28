import { Layout } from "@/components/Layout";
import { NeonCard } from "@/components/NeonCard";
import { useDrugs } from "@/hooks/use-drugs";
import { useCreateTrial, useRunTrial } from "@/hooks/use-trials";
import { useState } from "react";
import { useLocation } from "wouter";
import { Microscope, Play, ShieldAlert, Cpu } from "lucide-react";
import { motion } from "framer-motion";

export default function RunTrial() {
  const [, setLocation] = useLocation();
  const { data: drugs = [], isLoading: isLoadingDrugs } = useDrugs();
  const createTrial = useCreateTrial();
  const runTrial = useRunTrial();
  
  const [formData, setFormData] = useState({
    name: "",
    drugId: "",
    patientCount: 50
  });

  const isPending = createTrial.isPending || runTrial.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.drugId) return;

    try {
      // 1. Create Trial
      const trial = await createTrial.mutateAsync({
        name: formData.name || `Simulation Alpha-${Math.floor(Math.random()*1000)}`,
        drugId: parseInt(formData.drugId),
        status: "running"
      });

      // 2. Start Simulation API
      await runTrial.mutateAsync({
        id: trial.id,
        patientCount: formData.patientCount
      });

      // 3. Navigate to dashboard
      setLocation(`/trials/${trial.id}`);
    } catch (error) {
      console.error("Trial launch failed", error);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20 mb-4 shadow-[0_0_30px_rgba(0,240,255,0.15)]">
            <Cpu className="w-10 h-10 text-cyan-400" />
          </div>
          <h1 className="text-4xl font-display font-bold neon-text mb-3">Simulation Engine</h1>
          <p className="text-slate-400 text-lg">Configure parameters to run a large-scale AI synthetic clinical trial.</p>
        </div>

        <NeonCard className="p-8 border-cyan-500/30">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-cyan-200 mb-2">Trial Designation (Optional)</label>
                <input 
                  type="text"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-lg focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                  placeholder="e.g. Phase III Efficacy Study"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-200 mb-2">Select Test Compound</label>
                <div className="relative">
                  <select 
                    required
                    value={formData.drugId} onChange={e => setFormData({...formData, drugId: e.target.value})}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-lg focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all appearance-none"
                  >
                    <option value="" disabled>-- Select a drug from database --</option>
                    {drugs.map(drug => (
                      <option key={drug.id} value={drug.id}>{drug.name} ({drug.category})</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Microscope className="w-5 h-5 text-slate-500" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-cyan-200">Synthetic Population Size</label>
                  <span className="text-cyan-400 font-mono font-bold">{formData.patientCount} Subjects</span>
                </div>
                <input 
                  type="range" min="10" max="500" step="10"
                  value={formData.patientCount} onChange={e => setFormData({...formData, patientCount: Number(e.target.value)})}
                  className="w-full accent-cyan-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                  <span>10 (Fast)</span>
                  <span>500 (Comprehensive)</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-4 items-start">
              <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
              <p className="text-sm text-slate-300 leading-relaxed">
                <span className="text-red-400 font-semibold block mb-1">WARNING: INTENSIVE COMPUTE</span>
                Running simulations with large populations leverages complex genetic matrix calculations. Results will populate incrementally as the AI evaluates individual subjects over a 12-week simulated timeline.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={isPending || !formData.drugId}
              className="w-full relative overflow-hidden group px-6 py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-display font-bold tracking-widest uppercase shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%,100%_100%] animate-[shimmer_2s_linear_infinite] opacity-0 group-hover:opacity-100" />
              <span className="relative z-10 flex items-center justify-center gap-3">
                {isPending ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Initializing Core...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    Commence Simulation Sequence
                  </>
                )}
              </span>
            </button>
          </form>
        </NeonCard>
      </div>
    </Layout>
  );
}
