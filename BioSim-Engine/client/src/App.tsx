import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import Drugs from "@/pages/Drugs";
import Patients from "@/pages/Patients";
import RunTrial from "@/pages/RunTrial";
import TrialDashboard from "@/pages/TrialDashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/dashboard" component={Dashboard}/>
      <Route path="/drugs" component={Drugs}/>
      <Route path="/patients" component={Patients}/>
      <Route path="/run-trial" component={RunTrial}/>
      <Route path="/trials/:id" component={TrialDashboard}/>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
