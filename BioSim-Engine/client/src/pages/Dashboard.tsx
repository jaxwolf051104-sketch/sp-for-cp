import { Layout } from "@/components/Layout";
import { NeonCard } from "@/components/NeonCard";
import { useTrials } from "@/hooks/use-trials";
import { useDrugs } from "@/hooks/use-drugs";
import { usePatients } from "@/hooks/use-patients";
import { Link } from "wouter";
import { Activity, Beaker, Users, ChevronRight, Play, Microscope } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: trials = [], isLoading: isLoadingTrials } = useTrials();
  const { data: drugs = [] } = useDrugs();
  const { data: patients = [] } = usePatients();

  return (
    <Layout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold neon-text mb-2">Command Center</h1>
          <p className="text-cyan-100/60 max-w-xl">
            Monitor active synthetic clinical trials, drug compound databases, and mapped genetic human analogues.
          </p>
        </div>
        <Link href="/run-trial" className="inline-block">
          <button className="flex items-center gap-2 px-6 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500 text-cyan-300 rounded-xl font-bold tracking-wide uppercase text-sm transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:-translate-y-0.5 group">
            <Play className="w-4 h-4 fill-cyan-400 group-hover:drop-shadow-[0_0_5px_rgba(0,240,255,1)]" />
            Initialize Engine
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <NeonCard delay={0.1} className="flex flex-col">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Active Trials</h3>
              <p className="text-3xl font-display font-bold text-white mt-1">
                {trials.filter(t => t.status === 'running').length}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-white/5">
            <p className="text-xs text-slate-500">Total historical trials: {trials.length}</p>
          </div>
        </NeonCard>

        <NeonCard delay={0.2} className="flex flex-col">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
              <Beaker className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Registered Compounds</h3>
              <p className="text-3xl font-display font-bold text-white mt-1">
                {drugs.length}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-white/5">
            <Link href="/drugs" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View Database <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </NeonCard>

        <NeonCard delay={0.3} className="flex flex-col">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Synthetic Subjects</h3>
              <p className="text-3xl font-display font-bold text-white mt-1">
                {patients.length}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-white/5">
            <Link href="/patients" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              View Population <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </NeonCard>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-display font-bold text-white border-b border-white/10 pb-2">Recent Simulations</h2>
        
        {isLoadingTrials ? (
          <div className="flex justify-center p-12">
            <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : trials.length === 0 ? (
          <NeonCard className="text-center py-12">
            <Microscope className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white">No Trials Initialized</h3>
            <p className="text-slate-400 mt-2">Start your first synthetic human trial to generate data.</p>
          </NeonCard>
        ) : (
          <div className="grid gap-4">
            {trials.slice().reverse().map((trial, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                key={trial.id}
              >
                <Link href={`/trials/${trial.id}`} className="block">
                  <div className="glass-panel p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyan-500/40 hover:bg-white/5 transition-all cursor-pointer group">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg text-white group-hover:text-cyan-300 transition-colors">{trial.name}</h3>
                        <span className={cn(
                          "px-2 py-0.5 rounded text-xs font-mono font-medium border",
                          trial.status === 'running' 
                            ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]" 
                            : "bg-slate-800 text-slate-300 border-slate-700"
                        )}>
                          {trial.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 flex items-center gap-2">
                        <span>Trial ID: TR-{trial.id.toString().padStart(4, '0')}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-600" />
                        <span>Compound: {drugs.find(d => d.id === trial.drugId)?.name || 'Unknown'}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span>{trial.createdAt ? format(new Date(trial.createdAt), 'MMM d, yyyy') : 'Recent'}</span>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
