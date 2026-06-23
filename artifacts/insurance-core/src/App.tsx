import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

import Home from "@/pages/home";
import Courtiers from "@/pages/courtiers";
import Formations from "@/pages/formations";
import Assurances from "@/pages/assurances";
import AssuranceDetail from "@/pages/assurance-detail";
import Compagnies from "@/pages/compagnies";
import Podcasts from "@/pages/podcasts";
import Blog from "@/pages/blog";
import BlogPost from "@/pages/blog-post";
import Connexion from "@/pages/connexion";
import Inscription from "@/pages/inscription";
import Dashboard from "@/pages/tableau-de-bord";
import Forums from "@/pages/forums";
import ForumTopic from "@/pages/forum-topic";
import Chat from "@/pages/chat";
import Newsletters from "@/pages/newsletters";
import Promotions from "@/pages/promotions";
import Questions from "@/pages/questions";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/courtiers" component={Courtiers} />
        <Route path="/formations" component={Formations} />
        <Route path="/assurances" component={Assurances} />
        <Route path="/assurances/:id" component={AssuranceDetail} />
        <Route path="/compagnies" component={Compagnies} />
        <Route path="/podcasts" component={Podcasts} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:id" component={BlogPost} />
        <Route path="/forums" component={Forums} />
        <Route path="/forums/:id" component={ForumTopic} />
        <Route path="/chat" component={Chat} />
        <Route path="/newsletters" component={Newsletters} />
        <Route path="/promotions" component={Promotions} />
        <Route path="/questions" component={Questions} />
        <Route path="/connexion" component={Connexion} />
        <Route path="/inscription" component={Inscription} />
        <Route path="/tableau-de-bord" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

export default function App() {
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
