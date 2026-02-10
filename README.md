<div align="center">
  <img src="apps/front-end/multicardiox-fe/src/assets/logo.png" alt="MultiCardioX Logo" width="200"/>

# MultiCardioX

### Explainable Ensemble Deep Learning for Cardiovascular Disease Prediction

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot)](https://spring.io/projects/spring-boot)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://multi-cardiox-frontend.vercel.app/)

  <p align="center">
    <b>Final Year Project (FYP)</b><br>
    A unified ecosystem integrating advanced ML, a robust backend, and an intuitive frontend<br>
    to predict and explain cardiovascular comorbidities.
    <br><br>
    <a href="https://multi-cardiox-frontend.vercel.app/"><strong>View Live Demo »</strong></a>
    <br>
    <a href="#-getting-started">Getting Started</a>
    ·
    <a href="#-key-features">Key Features</a>
    ·
    <a href="#-tech-stack">Tech Stack</a>
  </p>
</div>

---

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)

---

## 🚀 Project Overview

**MultiCardioX** addresses the critical need for early and accurate detection of cardiovascular diseases (CVDs). Unlike traditional models that predict single outcomes, our framework leverages **Ensemble Deep Learning** to classify the risk of **6 distinct comorbidities** simultaneously:

1.  🔴 Hypertension
2.  🟠 Diabetes
3.  🟡 Coronary Artery Disease (CAD)
4.  🟢 Heart Failure
5.  🔵 Chronic Kidney Disease (CKD)
6.  🟣 Hyperlipidemia

### Why It Matters

- **Explainable AI (XAI):** We utilize **SHAP (SHapley Additive exPlanations)** to demystify "black box" predictions, showing clinicians exactly which vital signs (e.g., Age, Cholesterol, BP) influenced the risk score.
- **Holistic Health View:** Recognizes that cardiovascular conditions rarely occur in isolation.

---

## ⚡ Key Features

| Feature                    | Description                                                                             |
| :------------------------- | :-------------------------------------------------------------------------------------- |
| **Multi-Label Prediction** | Simultaneous risk assessment for 6 interconnected diseases.                             |
| **XAI Visualizations**     | Visual breakdowns of risk factors used for each prediction.                             |
| **Interactive Dashboard**  | Real-time visualization of patient vitals and health trends using Recharts.             |
| **Automated Reporting**    | One-click generation of comprehensive PDF health reports.                               |
| **Role-Based Access**      | Secure portals for **Doctors** (patient management) and **Patients** (self-monitoring). |

---

## 🏗 System Architecture

The project follows a scalable **Microservices-adjacent Architecture** within a monorepo:

```mermaid
graph TD
  Client[React Frontend] -->|REST API| API[Spring Boot Backend]
  API -->|JSON Data| ML[Flask ML Service]
  ML -->|Predictions + SHAP Values| API
  API -->|Persist Data| DB[(MySQL Database)]
```

- **`apps/front-end`**: The User Interface built with React & Vite.
- **`apps/back-end`**: The Logic Layer handling auth, data persistence, and API orchestration.
- **`apps/ml`**: The Intelligence Layer hosting the trained ensemble models and XAI logic.

---

## 🛠 Tech Stack

### **Frontend**

- **Core:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS, PostCSS
- **State/Routing:** React Router DOM
- **Charts:** Recharts

### **Backend**

- **Core:** Java 21, Spring Boot 3.x
- **Database:** MySQL, JPA/Hibernate
- **Security:** Spring Security (implied)

### **Machine Learning**

- **Core:** Python 3.9+
- **Framework:** Flask (API), PyTorch (TabNet)
- **Libraries:** Scikit-learn, XGBoost, SHAP, NumPy, Pandas

---

## 🏁 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

- Node.js & npm
- Java JDK 21+
- Python 3.9+
- MySQL Server

### 1. Clone the Repository

```bash
git clone https://github.com/TashiniRebeca/MultiCardioX.git
cd MultiCardioX
```

### 2. Frontend Setup

```bash
cd apps/front-end/multicardiox-fe
npm install
npm run dev
```

### 3. Backend Setup

```bash
cd apps/back-end
# Ensure MySQL is running and configured in application.properties
./mvnw spring-boot:run
```

### 4. Machine Learning Service

```bash
cd apps/ml/multi-cardiox-ml1
pip install -r requirements.txt
python app.py
```

---

**Tashini Rebeca**  
_Final Year Project Student_

If you have any questions or feedback, please feel free to reach out!

---
