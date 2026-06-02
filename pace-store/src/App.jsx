import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';
import { StoreProvider } from './contexts/StoreContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import Dashboard from './admin/Dashboard';
import Analytics from './admin/Analytics';
import ProductList from './admin/Products/ProductList';
import ProductForm from './admin/Products/ProductForm';
import OrderList from './admin/Orders/OrderList';
import OrderDetail from './admin/Orders/OrderDetail';
import Labels from './admin/Labels/Labels';
import Customers from './admin/Customers/Customers';
import Discounts from './admin/Discounts/Discounts';
import {
  StoreSettings, ThemeSettings, PaymentSettings,
  DeliverySettings, GSTSettings, APISettings,
  CategoriesSettings, PagesSettings
} from './admin/Settings/AllSettings';

import StoreLayout from './store/StoreLayout';
import Homepage from './store/Homepage';
import ProductListing from './store/ProductListing';
import { ProductDetail, Checkout, OrderTracking, UserProfile, Login } from './store/StorePages';
import { PrivacyPolicy, TermsOfService, ContactPage } from './store/pages/LegalPages';

function ProtectedAdmin({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace/>;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <StoreProvider>
          <AuthProvider>
            <CartProvider>
              <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: '12px', fontSize: '14px' } }}/>
              <Routes>
                {/* Admin */}
                <Route path="/admin/login" element={<AdminLogin/>}/>
                <Route path="/admin" element={<ProtectedAdmin><AdminLayout/></ProtectedAdmin>}>
                  <Route index element={<Dashboard/>}/>
                  <Route path="products" element={<ProductList/>}/>
                  <Route path="products/:id" element={<ProductForm/>}/>
                  <Route path="orders" element={<OrderList/>}/>
                  <Route path="orders/:id" element={<OrderDetail/>}/>
                  <Route path="labels" element={<Labels/>}/>
                  <Route path="customers" element={<Customers/>}/>
                  <Route path="discounts" element={<Discounts/>}/>
                  <Route path="analytics" element={<Analytics/>}/>
                  <Route path="settings/store" element={<StoreSettings/>}/>
                  <Route path="settings/theme" element={<ThemeSettings/>}/>
                  <Route path="settings/payment" element={<PaymentSettings/>}/>
                  <Route path="settings/delivery" element={<DeliverySettings/>}/>
                  <Route path="settings/gst" element={<GSTSettings/>}/>
                  <Route path="settings/api" element={<APISettings/>}/>
                  <Route path="settings/categories" element={<CategoriesSettings/>}/>
                  <Route path="settings/pages" element={<PagesSettings/>}/>
                </Route>

                {/* Store */}
                <Route path="/" element={<StoreLayout/>}>
                  <Route index element={<Homepage/>}/>
                  <Route path="products" element={<ProductListing/>}/>
                  <Route path="products/:id" element={<ProductDetail/>}/>
                  <Route path="checkout" element={<Checkout/>}/>
                  <Route path="track" element={<OrderTracking/>}/>
                  <Route path="profile" element={<UserProfile/>}/>
                  <Route path="login" element={<Login/>}/>
                  <Route path="privacy" element={<PrivacyPolicy/>}/>
                  <Route path="terms" element={<TermsOfService/>}/>
                  <Route path="contact" element={<ContactPage/>}/>
                </Route>
              </Routes>
            </CartProvider>
          </AuthProvider>
        </StoreProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
