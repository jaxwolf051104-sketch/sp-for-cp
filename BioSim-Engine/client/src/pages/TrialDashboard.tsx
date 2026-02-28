import { Layout } from "@/components/Layout";
import { NeonCard } from "@/components/NeonCard";
import { useTrial, useTrialResults } from "@/hooks/use-trials";
import { useDrugs } from "@/hooks/use-drugs";
import { useRoute } from "wouter";
import { Activity, AlertTriangle, ChevronLeft, Cpu, Dna, FileText } from "lucide-react";
import { Link } from "wouter";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function TrialDashboard() {
  const [, params] = useRoute("/trials/:id");
  const trialId = parseInt(params?.id || "0");
  
  const { data: trial, isLoading: isLoadingTrial } = useTrial(trialId);
  const { data: results = [], isLoading: isLoadingResults } = useTrialResults(trialId);
  const { data: drugs = [] } = useDrugs();

  if (isLoadingTrial) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
          <Cpu className="w-16 h-16 text-cyan-500 animate-pulse" />
          <p className="text-cyan-400 font-mono tracking-widest uppercase">Loading Matrix...</p>
        </div>
      </Layout>
    );
  }

  if (!trial) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-white mb-2">Trial Not Found</h2>
          <Link href="/dashboard" className="text-cyan-400 hover:underline">Return to Overview</Link>
        </div>
      </Layout>
    );
  }

  const drug = drugs.find(d => d.id === trial.drugId);

  // Processing state / Empty results
  if (results.length === 0) {
    return (
      <Layout>
        <div className="mb-6">
          <Link href="/dashboard" className="text-slate-400 hover:text-cyan-400 flex items-center gap-1 w-fit transition-colors mb-4">
            <ChevronLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-3xl font-display font-bold text-white mb-2">{trial.name}</h1>
          <div className="flex items-center gap-3 text-sm">
            <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded">RUNNING</span>
            <span className="text-slate-400">Compound: {drug?.name}</span>
          </div>
        </div>

        <NeonCard className="py-24 flex flex-col items-center justify-center border-cyan-500/50 shadow-[0_0_50px_rgba(0,240,255,0.1)] relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-cyan-400 border-t-transparent border-l-transparent rounded-full animate-[spin_2s_linear_infinite]" />
              <div className="absolute inset-2 border-4 border-blue-500/20 rounded-full" />
              <div className="absolute inset-2 border-4 border-blue-400 border-b-transparent border-r-transparent rounded-full animate-[spin_3s_linear_infinite_reverse]" />
              <Dna className="absolute inset-0 m-auto w-8 h-8 text-cyan-300 animate-pulse" />
            </div>
            
            <h2 className="text-2xl font-display font-bold neon-text mb-2">Simulating Neural & Genetic Pathways</h2>
            <p className="text-slate-400 text-center max-w-md">
              The AI engine is currently processing individual patient variables, mapping genetic interactions, and projecting 12-week clinical outcomes.
            </p>
            <p className="text-xs text-cyan-500/70 font-mono mt-6 uppercase tracking-widest animate-pulse">
              System polling enabled. Please stand by...
            </p>
          </div>
        </NeonCard>
      </Layout>
    );
  }

  // --- Data Crunching for Charts ---

  // 1. Status distribution (latest week per patient)
  const patientLatestStatus = new Map<number, string>();
  results.forEach(r => patientLatestStatus.set(r.patientId, r.status));
  
  const statusCounts = { active: 0, hospitalized: 0, withdrawn: 0 };
  patientLatestStatus.forEach(status => {
    if (status in statusCounts) statusCounts[status as keyof typeof statusCounts]++;
  });
  const pieData = [
    { name: "Active", value: statusCounts.active, color: "#10b981" }, // emerald
    { name: "Withdrawn", value: statusCounts.withdrawn, color: "#f59e0b" }, // amber
    { name: "Hospitalized", value: statusCounts.hospitalized, color: "#ef4444" }, // red
  ].filter(d => d.value > 0);

  // 2. Efficacy trend over weeks
  const weekDataMap = new Map<number, { week: number, totalEfficacy: number, count: number, adverseEvents: number }>();
  results.forEach(r => {
    const existing = weekDataMap.get(r.week) || { week: r.week, totalEfficacy: 0, count: 0, adverseEvents: 0 };
    existing.totalEfficacy += r.efficacy;
    existing.count += 1;
    if (r.adverseEvent) existing.adverseEvents += 1;
    weekDataMap.set(r.week, existing);
  });
  
  const trendData = Array.from(weekDataMap.values())
    .sort((a, b) => a.week - b.week)
    .map(d => ({
      week: `Week ${d.week}`,
      avgEfficacy: Math.round((d.totalEfficacy / d.count) * 10) / 10,
      adverseEvents: d.adverseEvents
    }));

  return (
    <Layout>
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-slate-400 hover:text-cyan-400 flex items-center gap-1 w-fit transition-colors mb-4">
            <ChevronLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-3xl font-display font-bold text-white mb-2">{trial.name}</h1>
          <div className="flex items-center gap-3 text-sm font-mono">
            <span className="text-cyan-400">ID: TR-{trial.id.toString().padStart(4, '0')}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Compound: <span className="text-purple-400">{drug?.name}</span></span>
          </div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 px-4 py-2 rounded-lg flex gap-6">
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Total Subjects</p>
            <p className="text-lg font-bold text-white">{patientLatestStatus.size}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Adverse Events</p>
            <p className="text-lg font-bold text-red-400">{results.filter(r => r.adverseEvent).length}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Retention Pie */}
        <NeonCard className="lg:col-span-1 p-5">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Subject Retention
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(0,240,255,0.2)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </NeonCard>

        {/* Efficacy Line Chart */}
        <NeonCard className="lg:col-span-2 p-5">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Mean Efficacy Over Time
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(0,240,255,0.2)', borderRadius: '8px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="avgEfficacy" 
                  name="Efficacy Score"
                  stroke="#00f0ff" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#00f0ff', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#fff', stroke: '#00f0ff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </NeonCard>

        {/* Adverse Events Bar Chart */}
        <NeonCard className="lg:col-span-3 p-5">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Adverse Events Frequency
          </h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px' }}
                />
                <Bar dataKey="adverseEvents" name="Recorded Events" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </NeonCard>
      </div>

      {/* Detailed Table */}
      <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-2">
        <FileText className="w-5 h-5 text-cyan-500" /> Detailed Event Log
      </h2>
      <div className="glass-panel rounded-xl overflow-hidden overflow-x-auto border border-white/10">
        <table className="w-full text-sm text-left">
          <thead className="bg-black/40 text-xs text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Subject ID</th>
              <th className="px-6 py-4 font-medium">Timeline</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Efficacy</th>
              <th className="px-6 py-4 font-medium text-right">INR Level</th>
              <th className="px-6 py-4 font-medium">Recorded Symptoms</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {results.slice().sort((a,b) => b.week - a.week || a.patientId - b.patientId).map((row, i) => (
              <tr key={row.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-3 font-mono text-cyan-300">SBJ-{row.patientId}</td>
                <td className="px-6 py-3 text-slate-300">Week {row.week}</td>
                <td className="px-6 py-3">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                    row.status === 'active' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    row.status === 'withdrawn' ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                    "bg-red-500/10 text-red-400 border border-red-500/20"
                  )}>
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400" style={{ width: `${row.efficacy}%` }} />
                    </div>
                    <span className="text-slate-200">{row.efficacy}</span>
                  </div>
                </td>
                <td className="px-6 py-3 text-right font-mono text-slate-400">
                  {row.inr ? row.inr.toFixed(1) : '-'}
                </td>
                <td className="px-6 py-3">
                  {row.adverseEvent ? (
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(row.sideEffects) && row.sideEffects.length > 0 ? (
                        row.sideEffects.map((se: string, idx: number) => (
                          <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-300 rounded border border-red-500/30">
                            {se}
                          </span>
                        ))
                      ) : (
                        <span className="text-red-400 text-xs">Adverse Event</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-500 italic text-xs">None</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
