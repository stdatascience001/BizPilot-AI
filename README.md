<div align="center">
  <img src="../assets/logo.png" alt="MarketFlow Logo" width="150" height="150" />

  <h1>MarketFlow Frontend</h1>
  <p><strong>Real-Time Financial Market Intelligence Dashboard - Client</strong></p>

  <p>
    <a href="https://github.com/your-org/marketflow-frontend/releases"><img src="https://img.shields.io/badge/version-0.1.0-blue.svg?style=for-the-badge" alt="Version"/></a>
    <img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  </p>
</div>

---

## 📸 Project Preview

> [!NOTE]  
> MarketFlow provides an ultra-low latency interface for tracking market movements, news, and portfolio analytics in real time.

<details>
<summary><b>Click to expand Project Screenshots</b></summary>
<br>

| 🖥️ Dashboard View | 📱 Mobile View | 📊 Asset Detail View |
|:---:|:---:|:---:|
| <img src="../assets/dashboard.png" alt="Dashboard" width="100%"/> | <img src="../assets/mobile.png" alt="Mobile" width="100%"/> | <img src="https://via.placeholder.com/600x350?text=Asset+Details" alt="Detail" width="100%"/> |

</details>

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Getting Started](#-getting-started)
- [Demo Video](#-demo-video)
- [Screenshots](#-screenshots)

---

## 📖 About the Project

The frontend client for **MarketFlow**, an enterprise-grade financial intelligence platform. Designed to deliver low-latency market data, breaking financial news, and advanced portfolio analytics through a blazing-fast, responsive UI.

---

## ✨ Features

- **Dynamic Dashboards:** Real-time data visualization via Recharts & Lightweight Charts.
- **Market Views:** Dedicated pages for Dashboard, News, Portfolio, Stock Details, and Watchlist.
- **Modern Styling:** Built with Tailwind CSS v4 for a highly responsive, modern UI.
- **Real-time Updates:** WebSocket integration streaming live price updates via Zustand store.

---

## 🛠️ Tech Stack

| Category | Technology | Purpose |
|:---|:---|:---|
| **Frontend Framework** | React 19 | View layer rendering and component orchestration |
| **Styling** | Tailwind CSS v4 | Utility-first CSS framework for rapid UI development |
| **State Management** | Zustand | Global client state and WebSocket data buffering |
| **Charting** | Lightweight Charts | High-performance financial charts (TradingView) |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    App["App.tsx"] --> Router["React Router"]
    Router --> Layout["Main Layout"]
    Layout --> Dashboard["Dashboard Page"]
    Layout --> Portfolio["Portfolio Page"]
    Layout --> Watchlist["Watchlist Page"]
    Layout --> Details["Stock Details Page"]
    
    Dashboard --> ZustandStore[("Zustand State")]
    Portfolio --> ZustandStore
    Watchlist --> ZustandStore
    Details --> ZustandStore
    
    Dashboard -.->|Subscribes via globalSocket| WSClient["WebSocket Client"]
    WSClient -->|Updates Prices| ZustandStore
    ZustandStore <--> APIClient["API Client"]
```

---

## 📁 Folder Structure

```text
MarketFlow-frontend/
├── public/                # Static assets
├── src/
│   ├── components/        # Reusable UI components
│   ├── layouts/           # Application layouts
│   ├── pages/             # Dashboard, News, Portfolio, etc.
│   ├── routing/           # Route configuration
│   ├── services/          # API & WS client configuration
│   ├── store/             # Zustand stores
│   ├── types/             # TypeScript interfaces/types
│   └── utils/             # Helpers
├── package.json           
└── vite.config.ts         
```

---

## 🚀 Getting Started

### Local Development

**1. Install Dependencies:**
```bash
npm install
```

**2. Start Development Server:**
```bash
npm run dev
```

> **Note:** Make sure the MarketFlow Backend is running to fetch live data and authenticate via WebSocket.

---

## 🎥 Demo Video stock market
[https://drive.google.com/file/d/1eIPQgv9g_m-FfjnHOMBqDMhqDX0lnFot/view?usp=sharing]

## 🎥 Demo Video crypto market
[https://drive.google.com/file/d/1129D71xsQ7H-xifuoc-zx9bS4_PU4-Vv/view?usp=sharing]

---

## 📸 Screenshots

### Public Pages (Dashboard)

<img src="src/assets/stock.png" alt="Dashboard Overview" width="100%" />
<img src="src/assets/crypto.png" alt="Dashboard Overview" width="100%" />


---

<!-- <div align="center">
  <p>Built with ❤️ for the open-source community.</p>
</div> -->
