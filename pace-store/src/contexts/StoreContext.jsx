import { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

const DEFAULT_CONFIG = {
  storeName: 'PACE Store',
  logo: '',
  tagline: 'Premium Collection',
  currency: 'INR',
  currencySymbol: '₹',
  primaryColor: '#0a0a0a',
  accentColor: '#c8a96e',
  heroBanner: '',
  heroTitle: 'New Arrivals',
  heroSubtitle: 'Explore the latest collection',
  announcementText: 'Free shipping on orders above ₹999 · Use code WELCOME10 for 10% off',
  gstEnabled: true,
  gstRate: 18,
  gstNumber: '',
  activePaymentGateway: 'razorpay',
  razorpay: { keyId: '', keySecret: '' },
  paytm: { merchantId: '', merchantKey: '', website: 'DEFAULT', industryType: 'Retail', channelId: 'WEB' },
  activeDeliveryPartner: 'delhivery',
  deliveryPartners: {
    delhivery: { enabled: false, token: '', warehouseName: '', returnPin: '' },
    shiprocket: { enabled: false, email: '', password: '', channelId: '' },
    xpressbees: { enabled: false, userId: '', password: '', accountCode: '' },
    bluedart: { enabled: false, loginId: '', licenseKey: '', version: '' },
  },
  socialLinks: { instagram: '', facebook: '', twitter: '', youtube: '' },
  contactEmail: '',
  contactPhone: '',
  address: '',
  metaTitle: 'PACE Store',
  metaDescription: '',
  showOutOfStock: true,
  allowGuestCheckout: true,
  minOrderAmount: 0,
  freeShippingAbove: 0,
  shippingCharges: 0,
  // Categories - editable from admin
  categories: ['Men', 'Women'],
  // Legal pages
  privacyPolicy: `**Privacy Policy**\n\nLast updated: ${new Date().getFullYear()}\n\nAt ${'{storeName}'}, we take your privacy seriously. This policy describes how we collect, use, and protect your personal information.\n\n**Information We Collect**\nWe collect information you provide when placing orders: name, email, phone, and delivery address. We also collect payment information processed securely through our payment partners.\n\n**How We Use Your Information**\nYour information is used solely to process orders, send order updates, and improve our service. We never sell your data to third parties.\n\n**Discreet Packaging**\nAll orders are shipped in plain, unmarked packaging. No product names or store branding appear on the outside of packages.\n\n**Data Security**\nWe use industry-standard encryption to protect your data. Payment information is processed by certified payment gateways and never stored on our servers.\n\n**Contact Us**\nFor privacy concerns, contact us at our support email.`,
  termsOfService: `**Terms of Service**\n\nLast updated: ${new Date().getFullYear()}\n\n**Acceptance of Terms**\nBy using our website and placing orders, you agree to these terms.\n\n**Products & Pricing**\nAll products are for adult use only (18+). Prices are inclusive of applicable taxes. We reserve the right to change prices without notice.\n\n**Orders & Payments**\nOrders are confirmed upon successful payment. We accept major cards, UPI, and net banking. COD available on select orders.\n\n**Shipping**\nWe ship across India in discreet packaging. Delivery typically takes 3-7 business days. Free shipping on orders above our threshold.\n\n**Returns & Refunds**\nOnly products marked as returnable are eligible for return within 7 days of delivery, provided they are unused and in original packaging. Refunds are processed within 7-10 business days.\n\n**Age Verification**\nBy placing an order, you confirm you are 18 years of age or older.\n\n**Limitation of Liability**\nWe are not liable for any indirect damages arising from use of our products.\n\n**Contact**\nFor queries, reach us at our support email listed on the website.`,
};

export function StoreProvider({ children }) {
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('pace_store_config');
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch(e) { return DEFAULT_CONFIG; }
  });

  const updateConfig = (updates) => {
    setConfig(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('pace_store_config', JSON.stringify(next));
      return next;
    });
  };

  const updateNestedConfig = (key, updates) => {
    setConfig(prev => {
      const next = { ...prev, [key]: { ...prev[key], ...updates } };
      localStorage.setItem('pace_store_config', JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--store-primary', config.primaryColor);
    document.documentElement.style.setProperty('--store-accent', config.accentColor);
    document.title = config.metaTitle || config.storeName;
  }, [config.primaryColor, config.accentColor, config.metaTitle, config.storeName]);

  return (
    <StoreContext.Provider value={{ config, updateConfig, updateNestedConfig, DEFAULT_CONFIG }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
