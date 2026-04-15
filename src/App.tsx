import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Forbidden from "./pages/Forbidden";
import LeadsV1 from "./pages/crm/leads/LeadsV1";
import Orders from "./pages/sales/Orders";
import Inventory from "./pages/products/Inventory";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <SidebarProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/403" element={<Forbidden />} />
              
              {/* Protected routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Index />
                </ProtectedRoute>
              } />
              <Route path="/crm/leads/leadsv1" element={
                <ProtectedRoute requiredPermission="crm.leads.read">
                  <LeadsV1 />
                </ProtectedRoute>
              } />
              <Route path="/sales/orders" element={
                <ProtectedRoute requiredPermission="sales.orders.read">
                  <Orders />
                </ProtectedRoute>
              } />
              <Route path="/products/inventory" element={
                <ProtectedRoute requiredPermission="products.inventory.read">
                  <Inventory />
                </ProtectedRoute>
              } />
              
              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </SidebarProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
