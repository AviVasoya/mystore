import { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

const StoreContext = createContext();

const defaultSettings = {
  storeName: 'PACE Store',
  logo: '',
  tagline: 'Bold. Intimate. Yours.',
  accentColor: '#c8a96e',
  currency: 'INR',
  gstEnabled: true,
  gstRate: 18,
  activePaymentGateway: 'razorpay',
  razorpayKeyId: '',
  razorpayKeySecret: '',
  paytmMid: '',
  paytmKey: '',
  activeDelivery: 'delhivery',
  delhiveryToken: '',
  shiprocketEmail: '',
  shiprocketPassword: '',
  xpressbeesKey: '',
  announcements: ['Free shipping on orders above ₹999', 'New arrivals every week', 'Use code PACE10 for 10% off'],
  heroHeading: 'Explore Your Desires',
  heroSubheading: 'Premium intimate products delivered discreetly',
  heroBg: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1600&q=80',
  firebaseApiKey: '',
  firebaseAuthDomain: '',
  firebaseProjectId: '',
  firebaseStorageBucket: '',
  firebaseMessagingSenderId: '',
  firebaseAppId: '',
  autoTrackOrders: true,
  labelFormat: 'A4',
  showOutOfStock: true,
  maintenanceMode: false,
  freeShippingAbove: 999,
  shippingCharge: 99,
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'store'), (snap) => {
      if (snap.exists()) setSettings({ ...defaultSettings, ...snap.data() });
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  const updateSettings = async (data) => {
    await setDoc(doc(db, 'settings', 'store'), data, { merge: true });
    setSettings(p => ({ ...p, ...data }));
  };

  return (
    <StoreContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </StoreContext.Provider>
  );
}
export const useStore = () => useContext(StoreContext);
