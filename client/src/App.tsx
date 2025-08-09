import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import { usePageTracking } from "@/hooks/usePageTracking";
import CookieConsent from "@/components/CookieConsent";
import LiveChat from "@/components/LiveChat";
import { ChatWidget } from "@/components/ChatWidget";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Login from "@/pages/Login";
import OrderHistory from "@/pages/OrderHistory";
import AdminSubscribers from "@/pages/AdminSubscribers";
import AdminQuickBooks from "@/pages/AdminQuickBooks";
import AdminChats from "@/pages/AdminChats";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminInventory from "@/pages/AdminInventory";
import AdminProductResearch from "@/pages/AdminProductResearch";
import AdminBulkImport from "@/pages/AdminBulkImport";
import AdminBulkExport from "@/pages/AdminBulkExport";
import Profile from "@/pages/Profile";
import ContactUs from "@/pages/ContactUs";
import ShippingPolicy from "@/pages/ShippingPolicy";
import RefundPolicy from "@/pages/RefundPolicy";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import Terms from "@/pages/Terms";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PromoBar from "@/components/PromoBar";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/products/:category" component={Products} />
      <Route path="/product/:slug" component={ProductDetail} />
      <Route path="/cart" component={Cart} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/login" component={Login} />
      <Route path="/profile" component={Profile} />
      <Route path="/orders" component={OrderHistory} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/subscribers" component={AdminSubscribers} />
      <Route path="/admin/inventory" component={AdminInventory} />
      <Route path="/admin/quickbooks" component={AdminQuickBooks} />
      <Route path="/admin/chats" component={AdminChats} />
      <Route path="/admin/product-research" component={AdminProductResearch} />
      <Route path="/admin/orders" component={NotFound} />
      <Route path="/admin/returns" component={NotFound} />
      <Route path="/admin/products" component={NotFound} />
      <Route path="/admin/customers" component={NotFound} />
      <Route path="/admin/reports" component={NotFound} />
      <Route path="/admin/analytics" component={NotFound} />
      <Route path="/admin/tax-shipping" component={NotFound} />
      <Route path="/admin/email-templates" component={NotFound} />
      <Route path="/admin/bulk-import" component={AdminBulkImport} />
      <Route path="/admin/bulk-export" component={AdminBulkExport} />
      <Route path="/admin/send-newsletter" component={NotFound} />
      <Route path="/contact-us" component={ContactUs} />
      <Route path="/shipping-policy" component={ShippingPolicy} />
      <Route path="/refund-policy" component={RefundPolicy} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <Route path="/terms" component={Terms} />
      <Route path="/eula" component={Terms} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Track page views for analytics
  usePageTracking();
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <div className="min-h-screen bg-gray-50">
            <PromoBar />
            <Header />
            <main>
              <Router />
            </main>
            <Footer />
          </div>
          <Toaster />
          <CookieConsent />
          <LiveChat />
          <ChatWidget />
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
