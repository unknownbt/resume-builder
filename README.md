# 📄 Resume Builder — Node.js + Razorpay

A professional resume builder web app with a **₹1 Razorpay payment gate** before PDF export.  
Built with **Node.js + Express** backend and a clean HTML/CSS/JS frontend.

---

## ✨ Features

- 🎨 **Two resume templates** — Classic (ATS-friendly) & Modern (two-column)
- ✏️ **Live real-time editing** — all changes reflect instantly in the preview
- 💳 **Razorpay payment gate** — users pay ₹1 before printing/saving as PDF
- 🔒 **Secure payment verification** — HMAC-SHA256 signature check on the backend
- 🚀 **Deploy-ready** — one-click deploy to Render.com or Railway.app

---

## 📁 Project Structure

```
resume-builder/
├── public/
│   ├── style.css          ← All styles (unchanged from original)
│   └── script.js          ← Frontend logic + Razorpay payment gate
├── views/
│   └── index.html         ← Main HTML page served by Express
├── routes/
│   └── payment.js         ← POST /api/create-order + /api/verify-payment
├── .env.example           ← Template for environment variables
├── .env                   ← Your actual secrets (never commit this!)
├── .gitignore
├── app.js                 ← Express server entry point
├── package.json
└── README.md
```

---

## 🚀 Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up Razorpay credentials

**a)** Create a free account at [razorpay.com](https://razorpay.com)

**b)** Go to **Settings → API Keys → Generate Key** (make sure you're in **Test Mode**)

**c)** Copy `.env.example` to `.env` and fill in your keys:
```bash
copy .env.example .env
```

Edit `.env`:
```env
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID_HERE
RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET_HERE
PAYMENT_AMOUNT_PAISE=100
PORT=3000
```

### 3. Start the server
```bash
npm start
```

Open **http://localhost:3000** in your browser.

---

## 💳 Testing Payments (Test Mode)

Use these Razorpay test card details:

| Field | Value |
|---|---|
| Card Number | `4111 1111 1111 1111` |
| Expiry | Any future date (e.g. `12/26`) |
| CVV | Any 3 digits (e.g. `123`) |
| OTP | `1234` |

For UPI test: use `success@razorpay`

---

## 🌐 Deploy to Render.com (Free)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit — Resume Builder with Razorpay"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/resume-builder.git
git push -u origin main
```
> ⚠️ Make sure `.env` is in `.gitignore` — **never push your secrets!**

### Step 2 — Create Render Web Service
1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub repository
3. Configure:
   - **Name**: `resume-builder`
   - **Build Command**: `npm install`
   - **Start Command**: `node app.js`
   - **Instance Type**: Free

### Step 3 — Add Environment Variables in Render
Go to **Environment** tab and add:
```
RAZORPAY_KEY_ID      = rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET  = YOUR_KEY_SECRET
PAYMENT_AMOUNT_PAISE = 100
```

### Step 4 — Deploy!
Click **Create Web Service**. Render will auto-deploy on every `git push`.

---

## 🚂 Deploy to Railway.app (Alternative)

1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**
2. Select your repository
3. Go to **Variables** tab and add the same env vars as above
4. Railway auto-detects Node.js and deploys automatically

---

## 🔴 Switch to Live Payments (Production)

1. In Razorpay Dashboard → **Settings → API Keys → switch to Live Mode**
2. Generate new Live mode keys
3. Update env vars in Render/Railway:
   ```
   RAZORPAY_KEY_ID     = rzp_live_YOUR_LIVE_KEY_ID
   RAZORPAY_KEY_SECRET = YOUR_LIVE_KEY_SECRET
   ```
4. Redeploy — that's it!

---

## 💰 Change Payment Amount

Edit `PAYMENT_AMOUNT_PAISE` in your `.env`:
```env
PAYMENT_AMOUNT_PAISE=100    # ₹1
PAYMENT_AMOUNT_PAISE=499    # ₹4.99
PAYMENT_AMOUNT_PAISE=4900   # ₹49
```
Minimum is `100` (₹1) as per Razorpay's limit.

---

## 🛠️ API Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/` | Serves the resume builder UI |
| `POST` | `/api/create-order` | Creates Razorpay order, returns `order_id` |
| `POST` | `/api/verify-payment` | Verifies HMAC-SHA256 signature |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---|---|---|
| `express` | `^4.18.2` | Web server framework |
| `razorpay` | `^2.9.2` | Razorpay Node.js SDK |
| `dotenv` | `^16.0.3` | Load `.env` variables |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing |

---

## 🔒 Security Notes

- Payment signature is verified using **HMAC-SHA256** on the server — cannot be faked client-side
- `RAZORPAY_KEY_SECRET` is **never sent to the browser**
- `.env` is excluded from git via `.gitignore`
- No user data is stored — stateless payment flow

---

*Built by Shahzan Mansoori*
