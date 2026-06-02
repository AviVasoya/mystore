# Pace Store v3 — What's Fixed & Added

## Fixes in this version

| Issue | Status |
|-------|--------|
| Checkout details auto-fill profile | ✅ Fixed |
| Profile address/phone/DOB saving | ✅ Fixed |
| Indian states & cities dropdown | ✅ Added |
| Better address form (house, society, street, landmark) | ✅ Added |
| Product click on homepage | ✅ Fixed |
| Free shipping text dynamic from admin | ✅ Fixed |
| Order tracking — click from list | ✅ Fixed |
| Confirm password field | ✅ Added |
| Forgot password (Firebase reset email) | ✅ Added |
| Cancel order by admin with reason | ✅ Added |
| Order detail page in admin | ✅ Added |
| Label printing (4×6 inch, print window) | ✅ Fixed |
| Analytics uses real Firebase data | ✅ Fixed |
| Coupon works from Firebase | ✅ Fixed |

---

## ⚠️ IMAGE/LOGO UPLOAD FIX (Required)

Firebase Storage is blocking uploads by default. Fix it:

1. Go to **Firebase Console → Storage → Rules**
2. Replace with:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```
3. Click **Publish**

---

## 💳 Razorpay Payment Fix

Add this to `index.html` before `</body>` (already in the file, just uncomment):
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

---

## 🏷️ Label Printing Info

- Labels are now **4×6 inch** format (standard shipping label size)
- Opens in a **new print window** — works with any label printer
- Generate AWB first → then print
- Supports bulk printing of all or selected orders

---

## 🔑 Forgot Password

Works automatically using Firebase Auth. User clicks "Forgot password?" on login page → enters email → receives reset link. No extra setup needed.

---

## 📦 AWB & Labels — How it works

1. Order comes in (status: **processing**)
2. Admin assigns **delivery partner** (Delhivery, Shiprocket etc.)
3. Click **Generate** in Labels page → **AWB number** is created
4. AWB is saved to the order in Firebase
5. **Print** the label → stick on package
6. Update order status to **shipped** → customer can track with AWB

---

## 🚚 Delivery Partner API Integration

Currently the app stores delivery partner credentials but calls are manual. For full API integration with Delhivery/Shiprocket, you need a backend server (Node.js) because these APIs require server-side authentication. The admin panel is ready to store all credentials for when you add a backend.

