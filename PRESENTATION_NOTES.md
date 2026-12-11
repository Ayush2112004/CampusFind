# CampusFind: Project Presentation & Walkthrough Notes

*Use this document as your script or talking points when presenting the project to your supervisor.*

---

## 1. The Introduction (The Problem & Solution)
**"Hi everyone, today I'm presenting CampusFind."**

* **The Problem**: On most college campuses, the lost and found system is incredibly disorganized. Items get handed into random departments, security desks, or lost forever. Students have no centralized way to check if their lost item was found, leading to a huge pile-up of unclaimed items.
* **The Solution**: I built **CampusFind**, a centralized, digital Lost & Found platform. It allows anyone on campus to report lost or found items, and uses a custom **Artificial Intelligence matching engine** to automatically connect the person who lost the item with the person who found it.

---

## 2. The Tech Stack (What I Built It With)
**"To make this scalable and modern, I chose a Microservices Architecture."**

* **Frontend**: I built a fast, responsive UI using **React 19** and **Vite**. I used **Tailwind CSS** for styling, **Zustand** for state management, and **React Router** for navigation.
* **Main Backend**: The core API is built with **Node.js** and **Express.js** using **TypeScript** for type safety.
* **Database**: I am using **PostgreSQL** hosted on the cloud via **Supabase**, and interacting with it using **Prisma ORM**.
* **Machine Learning Backend**: Instead of cramming heavy AI into Node.js, I built a dedicated **Python Microservice** using **Flask** and **PyTorch** specifically for handling image processing.

---

## 3. The Core Workflow (Live Demo Talking Points)
*If you are doing a live demo, walk them through these exact steps:*

1. **Reporting**: Show how a student logs in and reports a lost item (e.g., a Black iPhone). Point out that they can upload photos.
2. **Hidden Details**: Emphasize the "Hidden Verification Details" section (like IMEI or Serial Number). Explain that this is crucial for security—it's never shown publicly, but the system uses it to verify ownership later.
3. **Someone Finds It**: Switch to the "Report Found Item" flow to simulate someone finding that exact phone.
4. **The Magic (AI Matching)**: Go to the "Browse Items" page and click **"Find AI Matches"**. Show how the system instantly finds the corresponding found item and gives it a **Percentage Match Score**.

---

## 4. Explaining the AI Engine (The Most Important Part)
**"Here is how the Machine Learning matching actually works under the hood..."**

1. **The Python Microservice**: When a user clicks 'Find AI Matches', the Node.js backend sends the image over an internal API to my Python Flask server.
2. **Feature Extraction**: Inside Python, I am running **ResNet18** (a Convolutional Neural Network built with PyTorch). I stripped off the final classification layer of the network. Instead of guessing *what* the image is, the model outputs a **512-dimensional mathematical vector** (an embedding) that represents the visual features of the image (shapes, colors, textures).
3. **Cosine Similarity**: The Python server sends that 512-number array back to Node.js. My Node.js backend then calculates the **Cosine Similarity** between the lost item's vector and the found item's vector. 
4. **The Final Algorithm**: The system doesn't rely *only* on the AI image score. I wrote an algorithm that weighs the final score based on:
   - **45%**: Visual Match (The PyTorch AI score)
   - **20%**: Metadata Match (Do the Brand and Color match?)
   - **10%**: Location Proximity
   - **15%**: Base contextual match

---

## 5. Claiming & Verification (Security)
**"Once the AI finds a match, how do we prevent theft?"**

* When the user clicks **Claim**, the item goes into a `Claim Pending` status.
* Because the user provided "Hidden Details" (like an IMEI number) when they first reported it lost, the Admin can cross-reference that hidden detail with the physical device.
* Once the Admin clicks **Approve**, the status changes to `Approved`, and a secure handover is scheduled.

---

## 6. Future Scope (If they ask "What's next?")
* **Real-time Push Notifications**: Alerting a user on their phone the exact second a matching item is found.
* **Geolocation Mapping**: Adding a Google Maps integration to drop pins exactly where items were lost and found.
* **Upgrading the AI**: Fine-tuning a Siamese Neural Network specifically on images of lost belongings to get even higher accuracy than the pre-trained ResNet18 model.
