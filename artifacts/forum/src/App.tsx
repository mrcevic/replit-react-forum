import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Home from "@/pages/home";
import Threads from "@/pages/threads";
import ThreadDetail from "@/pages/thread-detail";
import NewThread from "@/pages/new-thread";
import NotFound from "@/pages/not-found";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminCategories from "@/pages/admin/categories";
import AdminThreads from "@/pages/admin/threads";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/threads" component={Threads} />
        <Route path="/threads/:id" component={ThreadDetail} />
        <Route path="/new-thread" component={NewThread} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/categories" component={AdminCategories} />
        <Route path="/admin/threads" component={AdminThreads} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
