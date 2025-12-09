# ⏱️ TimeTrack AI – Daily Time Tracking & Analytics Dashboard

An AI-powered productivity web application that helps users track their daily activities, visualize how their 24 hours are spent, and gain meaningful insights through beautifully designed analytics dashboards.

Built using:

- ⚛️ **React**
- ⚡ **Vite**
- 🎨 **Tailwind CSS**
- 🔐 **Firebase Authentication**
- 🗄️ **Firebase Realtime Database**
## 🚀 Live Demo

🔗 **Live App:** https://timetrack-ai-ct4v-kdqylcgba-khalida-thummalas-projects.vercel.app/

🎥 **Video Walkthrough**  
🔗 Video Link: https://drive.google.com/drive/folders/1kv5Q_TSDK0_-mVirUJC8G7TRdSutfFD9
## 🛠️ Tech Stack

| Category        | Technology                                  |
|-----------------|----------------------------------------------|
| Frontend        | React + Vite                                 |
| Styling         | Tailwind CSS                                 |
| Charts          | Recharts                                     |
| Icons           | Lucide Icons                                 |
| Backend         | Firebase Authentication                       |
| Database        | Firebase Realtime Database                    |
| Deployment      | GitHub Pages / Vercel / Firebase Hosting      |
| Version Control | Git & GitHub                                  |
## ✨ Features

### 🔐 Authentication System
- Email + password signup  
- Login using **email OR username**  
- Auth state persistence  
- Secure user-specific data access  
- Realtime Database security rules enabled  

---

### 📝 Activity Management
- Add activities: **name, category, duration**  
- Edit activities anytime  
- Delete activities  
- Date-based tracking with calendar picker  
- Prevents exceeding **1440 minutes per day**  

---

### 🧠 Smart Validation
- Enforces the 24-hour daily limit  
- Username uniqueness check  
- Instant error feedback  
- Clean and smooth UI responses  

---

### 📊 Analytics Dashboard
- **Pie Chart:** Time distribution per category  
- **Bar Chart:** Duration of each activity  
- **Stats Summary:**  
  - Total minutes tracked  
  - Number of activities  
  - Number of categories used  
- Beautiful empty-state UI  
- Charts powered by **Recharts**  

---

### 🎨 UI & UX
- Modern gradient UI using Tailwind  
- Fully responsive design  
- Mobile-friendly layout  
- Smooth transitions  
## ⚙️ How to Run the Project Locally

## 1️⃣ Clone the Repository
```bash
git clone <YOUR_REPO_URL>
cd timetrack-ai
```
## 2️⃣ Install Dependencies
```bash
npm install
```
### 3️⃣ Set Up Firebase
```bash
- Open **Firebase Console**
- Create a new project → Add **Web App**
- Enable **Email/Password Authentication**
- Enable **Realtime Database** → *Start in Test Mode*
- Copy your Firebase config
- Paste it into:
- src/config/firebase.js
```
### 4️⃣ Run Dev Server
```bash
npm run dev
```

### 🔒 Realtime Database Rules

These rules are required for email login + username login:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
## 🚧 Future Improvements

- Weekly & Monthly analytics  
- Export data as **CSV / PDF**  
- Dark mode  
- Notifications and reminders  
- Social sharing  
- Mobile app version  
