# CampusFind 🎓🔍

## Overview
**CampusFind** is a comprehensive, digital Lost and Found platform designed specifically for university and college campuses. It aims to bridge the gap between individuals who have lost their belongings and those who have found them, utilizing an intelligent matching system to streamline the recovery process securely and efficiently.

## Key Features 🚀
- **Intelligent AI Matching**: Automatically compares lost and found items using visual embeddings, metadata (brand, color), and location data to suggest potential matches with a percentage confidence score.
- **Secure Verification System**: Employs hidden verification details (like IMEI for phones or Serial Numbers for laptops/watches) that are never shown publicly, ensuring items are only returned to their true rightful owners.
- **Role-Based Access Control**: Distinct dashboards and permissions tailored for Students, Faculty, Staff, and Administrators.
- **Comprehensive Reporting**: Multi-step, easy-to-use forms for reporting both lost and found items, complete with image uploads and categorical dynamic filtering.
- **Real-time Status Tracking**: Tracks an item's journey through its complete lifecycle: *Lost ➔ Found ➔ Claim Pending ➔ Under Verification ➔ Approved ➔ Handed Over*.
- **Admin Oversight**: A dedicated admin dashboard for reviewing claims, managing user disputes, and tracking platform analytics.

---

## Technology Stack 💻

### Frontend (Client-Side)
- **Framework**: React 19 (bootstrapped with Vite for extremely fast compilation)
- **Language**: TypeScript for type safety and better developer experience
- **Styling**: Tailwind CSS paired with `shadcn/ui` for beautiful, accessible, and modern UI components
- **State Management**: Zustand (lightweight global state)
- **Routing**: React Router DOM v7
- **Form Handling & Validation**: React Hook Form combined with Zod schema validation
- **Data Visualization**: Recharts (for admin dashboard analytics)

### Backend (Server-Side)
- **Runtime & Framework**: Node.js with Express.js v5 (Main API) & Python Flask (ML Microservice)
- **Language**: TypeScript & Python
- **Database ORM**: Prisma ORM
- **Database**: PostgreSQL (Hosted on Supabase cloud)
- **Authentication**: JSON Web Tokens (JWT) & `bcryptjs`
- **File Uploads**: Multer
- **Security**: Helmet & CORS enabled

### AI & Matching Architecture 🧠
The application features a dedicated **Python Machine Learning Microservice** running a pre-trained **PyTorch ResNet18** model to calculate visual similarities. It evaluates matches based on:
1. **Visual Score (45%)**: PyTorch ResNet18 extracts 512-dimensional image embeddings, and the backend calculates the exact Cosine Similarity.
2. **Metadata Score (20%)**: Comparing structured data attributes like Category, Brand, Model, and Color.
3. **Location Score (10%)**: Analyzing the proximity of where the item was lost vs. where it was found.
4. **Base Context (15%)**: General contextual alignments (timeframes, categories).

*Matches scoring above a 60% confidence threshold are automatically flagged as "AI Matches" for the user to review.*

---

## Project Workflow (How It Works) 🔄

1. **Reporting**: A user loses an item and submits a "Report Lost Item" form with detailed descriptions, images, and hidden verification data (e.g., IMEI).
2. **Finding**: Another user finds an item on campus and submits a "Report Found Item" form.
3. **AI Matching**: The backend system runs the matching algorithm to compare the new item against the existing database, calculating match scores.
4. **Claiming**: The user who lost the item navigates to their "AI Matches", reviews potential matches, and initiates a "Claim" on the correct item.
5. **Verification**: The admin (or the automated system) cross-references the hidden details provided by the loser against the found item.
6. **Handover**: Once the claim is approved, a secure handover is coordinated (often at a designated campus security desk) to return the item to its owner.
