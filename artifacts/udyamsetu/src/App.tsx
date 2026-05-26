import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";

import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import ShgGroups from "@/pages/ShgGroups";
import About from "@/pages/About";
import Orders from "@/pages/Orders";
import ShgRegistration from "@/pages/ShgRegistration";
import AdminDashboard from "@/pages/AdminDashboard";
import SHGDashboard from "@/pages/SHGDashboard";
import Checkout from "@/pages/Checkout";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/products/:id" component={ProductDetail} />
      <Route path="/shg" component={ShgGroups} />
      <Route path="/shg/register" component={ShgRegistration} />
      <Route path="/about" component={About} />
      <Route path="/orders" component={Orders} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/shg/dashboard" component={SHGDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
