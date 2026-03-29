# MarocLegal AI - Project Overview

## 1. Project Description
**MarocLegal AI** is a specialized, AI-powered legal contract analysis platform tailored for the Moroccan legal market. It helps lawyers, legal professionals, and businesses quickly analyze, compare, and understand complex legal documents using advanced AI (Google Gemini).

## 2. Tech Stack
- **Frontend:** React 18+, Vite, TypeScript.
- **Styling:** Tailwind CSS, Lucide React (Icons), Framer Motion (Animations).
- **Backend/Infrastructure:** Firebase (Firestore, Authentication, Storage).
- **AI Integration:** Google GenAI SDK (@google/genai) using Gemini models.
- **PDF Handling:** `pdf-lib` for client-side PDF manipulation (page selection).
- **Utilities:** `date-fns` for date formatting, `clsx` & `tailwind-merge` for dynamic classes.

## 3. Core Features & Functionality

### A. Authentication
- Secure login and signup using **Firebase Authentication**.
- Supports **Email/Password** and **Google OAuth** login.
- User profile management (Display Name, Firm Name, Role).

### B. Contract Upload & Analysis
- **Smart Upload:** Supports PDF uploads with a custom page selection feature.
- **AI Analysis:** Automatically generates:
  - Executive Summary.
  - Risk Assessment (Risk Score 0-100).
  - Identification of "Dangerous Clauses" with severity levels (Danger, Warning, OK).
  - Strategic Recommendations.
- **Status Tracking:** Real-time feedback on analysis progress (Processing -> Completed).

### C. Contract Comparison
- Side-by-side comparison of two different contracts or versions.
- AI-driven insights into differences, risks, and improvements between the two documents.

### D. AI Legal Assistant (Chat)
- Context-aware chat assistant that can answer questions about uploaded contracts.
- Uses Gemini to provide legal guidance and document-specific answers.

### E. Dashboard & Activity Tracking
- **Metrics:** Displays "Total Analyses", "Active Contracts", and "Total Actions".
- **Recent Activity:** A real-time log of all user actions (Analyses, Comparisons, Chats, Logins, Profile Updates).
- **Recent Contracts:** Quick access to the latest analyzed documents.

## 4. Data Structure (Firestore)

### `users` Collection
- `uid`: Unique User ID.
- `email`: User's email.
- `displayName`: Full name or firm name.
- `plan`: Subscription level (`free`, `avocat`, `cabinet`).
- `role`: `user` or `admin`.
- `settings`: Preferences (notifications, language, theme).

### `contracts` Collection
- `userId`: Owner ID.
- `fileName`: Original file name.
- `fileUrl`: Link to Firebase Storage.
- `status`: `processing`, `completed`, `failed`.
- `analysis`: JSON object containing summary, dangerous clauses, risk score, and recommendations.

### `activities` Collection
- `userId`: User who performed the action.
- `type`: `analysis`, `comparison`, `deadline`, `chat`, `profile_update`, `login`, `signup`.
- `description`: Human-readable text.
- `metadata`: Contextual data (e.g., `contractId`).

## 5. Security & Rules
- **Firestore Rules:** Implements data isolation (users can only see their own data) and RBAC (admins have broader access).
- **Storage Rules:** Secure file storage with path-based access control (`/contracts/{userId}/{fileName}`).

## 6. Current UI/UX Design
- **Theme:** Modern, professional "Legal Tech" aesthetic.
- **Components:** Uses a mix of custom Tailwind components and specialized UI elements like `Sparkles`, `Timeline`, and `VerticalCutReveal`.
- **Responsiveness:** Fully responsive dashboard and landing pages.

## 7. Potential Roadmap for Improvements
1. **Advanced Search:** Full-text search across all analyzed contracts.
2. **Collaboration:** Ability to share analysis reports with colleagues or clients via secure links.
3. **Multi-language Support:** Full localization for Arabic, French, and English.
4. **Exporting:** Generate professional PDF or Word reports from the AI analysis.
5. **Deadline Tracking:** Automated extraction of key dates and deadlines from contracts with calendar integration.
6. **Moroccan Law Integration:** Training/Prompting refinements to include specific references to the Moroccan Code of Obligations and Contracts (D.O.C).
7. **Billing Integration:** Stripe integration for "Avocat" and "Cabinet" plans.
