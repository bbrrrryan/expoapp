# SmartPOS Lite ⚡ (F&B Restaurant POS System)

SmartPOS Lite is a responsive, production-quality Point of Sale (POS) system designed for small restaurants, cafés, and food stalls. It is built as a complete, end-to-end full-stack application supporting:
1. **Dining Table Layouts**: Occupancy indicator status maps (Available, Occupied, Reserved).
2. **Menu Catalog**: Quick search and category filters (Food, Beverage, Dessert).
3. **Cart & Ordering Flow**: Quantity adjustments, item delete triggers, and kitchen remarks (e.g. *"Less spicy"*).
4. **Kitchen Queue Pipeline**: State trackers (NEW, PREPARING, READY) for chefs.
5. **Billing & Receipts Checkout**: CASH, CARD, or QR tender checkout logs, with printable ticket layouts.
6. **OpenAI Sales Insights**: Dynamic consulting advisor aggregating finished sales metrics directly to GPT.

---

## 🏗️ Project Architecture

```
   ┌─────────────────────────────────────────────────────────┐
   │                  Expo Frontend (App)                    │
   │    (Zustand Store / React Native Paper / Axios / Web)   │
   └────────────────────────────┬────────────────────────────┘
                                │ JWT Authorized REST Request
                                ▼
   ┌─────────────────────────────────────────────────────────┐
   │                Spring Boot API Backend                  │
   │     (Java 17 / JPA Hibernate / Spring Security / JWT)    │
   └──────────────┬─────────────────────────────┬────────────┘
                  │ SQL Query                   │ GPT Report
                  ▼                             ▼
   ┌────────────────────────────┐        ┌───────────────────┐
   │       MySQL Database       │        │    OpenAI API     │
   │    (Docker / Port 3306)    │        │ (Sales Analyzer)  │
   └────────────────────────────┘        └───────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18+ or v20+ (with npm)
- **Java**: JDK 17 (or newer)
- **Docker** (Optional, to run MySQL) or a local running MySQL database instance

---

### Step 1: Database Setup (MySQL)

If you have Docker installed, start the MySQL container from the root directory:
```powershell
docker compose up -d
```

If you do not have Docker, ensure a local MySQL instance is running on port `3306` with the credentials matching [application.properties](file:///c:/Users/User/.gemini/antigravity-ide/scratch/expo-spring-mysql/backend/src/main/resources/application.properties):
- **Database Name**: `expodb`
- **Username**: `expo_user`
- **Password**: `expopassword`
- **Port**: `3306`

*Note: The MySQL schema will automatically initialize and seed tables and menu items from [init.sql](file:///c:/Users/User/.gemini/antigravity-ide/scratch/expo-spring-mysql/database/init.sql) and the Java data initializer.*

---

### Step 2: Backend Setup (Spring Boot)

1. Navigate to the `backend` directory:
   ```powershell
   cd backend
   ```
2. Configure your **OpenAI API Key** (optional, fallback diagnostic report is enabled by default if omitted). Open [application.properties](file:///c:/Users/User/.gemini/antigravity-ide/scratch/expo-spring-mysql/backend/src/main/resources/application.properties) and append:
   ```properties
   openai.api.key=YOUR_OPENAI_API_KEY
   ```
3. Compile and launch the Spring Boot REST API:
   ```powershell
   # If you have Maven globally in path
   mvn spring-boot:run
   ```
   The backend will start and listen on port `8080` (e.g. `http://localhost:8080`).

---

### Step 3: Frontend Setup (Expo Mobile & Web)

1. Navigate to the `frontend` directory:
   ```powershell
   cd frontend
   ```
2. Run the React Native Web compilation server:
   ```powershell
   npm.cmd run web
   ```
   This compiles the app for your desktop web browser (typically launching on `http://localhost:8081`).
3. To test on a **mobile device** (using the Expo Go sandbox app):
   - Make sure your mobile phone is connected to the same Wi-Fi network as your computer.
   - Run `npm.cmd start` to generate the Expo QR code. Scan the code using your mobile camera or the Expo Go application.

---

## 🔑 Demo Account Credentials

Use these preset logins to test role-based UI restriction paths:

| Role | Email Address | Password | Visible Features |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@smartpos.com` | `adminpassword` | Dashboard stats, Table map, Kitchen queue, Checkout, AI Insights |
| **STAFF** (Waiter) | `staff@smartpos.com` | `staffpassword` | Dashboard stats, Table map, Checkout, Cart ordering |
| **KITCHEN** (Chef) | `kitchen@smartpos.com` | `kitchenpassword` | Dashboard stats, Kitchen queue status toggler |

*Tip: Quick-connect buttons are provided on the Login Screen to auto-populate credentials for convenience!*

---

## 📝 API Endpoints Summary

All APIs are secured with JWT and expect a header: `Authorization: Bearer <token>` (except authentication paths).

| HTTP Method | Path | Role Authorization | Purpose |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Public | Generates JWT credentials |
| **POST** | `/api/auth/register` | Public | Registers a user account |
| **GET** | `/api/tables` | STAFF, ADMIN | Lists dining tables with statuses |
| **PUT** | `/api/tables/{id}/status` | STAFF, ADMIN | Updates table occupancy states |
| **GET** | `/api/menu` | STAFF, ADMIN | Lists or searches menu items |
| **GET** | `/api/menu/category/{category}` | STAFF, ADMIN | Filters menu items by category |
| **POST** | `/api/orders` | STAFF, ADMIN | Creates a new order |
| **GET** | `/api/orders` | STAFF, KITCHEN, ADMIN | Lists active cooking/billing orders |
| **GET** | `/api/orders/{id}` | STAFF, KITCHEN, ADMIN | Returns single order details |
| **PUT** | `/api/orders/{id}/status` | STAFF, KITCHEN, ADMIN | Updates active order statuses |
| **POST** | `/api/payments` | STAFF, ADMIN | Settles checkout billing balances |
| **POST** | `/api/ai/sales-insights` | ADMIN | Queries OpenAI for sales analysis reports |
