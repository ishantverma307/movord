# 🎬 MOVORD
### Define the Cinema Experience in 3 Words.

**Movord** is a social movie discovery and rating platform where users define films through a constrained vocabulary. Instead of long-winded reviews, users select exactly three "Cinematic Words" that capture the essence of a film, which are then aggregated into a dynamic community "identity" for every movie.

---

## 🚀 Key Features
* **Unique 3-Word Rating:** A specialized review system that forces users to be precise.
* **Dynamic Identity:** Movie cards automatically calculate and display the top 2 most-used community words in real-time.
* **Global Leaderboard:** A ranking system that tracks the most active "Cinephiles" using relational database joins.
* **Unique Identity System:** Custom username validation during sign-up to ensure every user has a distinct profile.
* **Mobile-First Design:** Fully responsive navigation with a specialized sidebar and glassmorphism UI.

---

## 🛠️ Tech Stack
* **Frontend:** React.js, Tailwind CSS
* **Icons:** Lucide-React
* **Backend & Auth:** Supabase (PostgreSQL)
* **Routing:** React Router v6
* **State Management:** React Hooks (useState, useEffect)

---

## 🧠 Technical Challenges & Learnings

### **1. Real-Time Data Aggregation**
The biggest technical hurdle was the "Identity" system. Rather than storing static tags, I built a logic layer that fetches all reviews for a specific movie ID, flattens the arrays, and uses a frequency-counting algorithm to determine the two most popular words. This ensures the "vibe" of a movie changes as the community grows.

### **2. Database Integrity & Constraints**
I implemented SQL constraints in Supabase to ensure username uniqueness. I also handled the "Race Condition" on the frontend by performing a pre-flight check during sign-up, providing a better UX by catching duplicate names before the Auth process begins.

### **3. Responsive Layout Logic**
Handling the main content area alongside a fixed sidebar required careful math with Tailwind's flexbox. I solved horizontal overflow issues by managing the `max-width` and `overflow-x` properties on the main wrapper, ensuring a seamless experience from mobile to ultra-wide monitors.

---

