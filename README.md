# SOC Operations Platform

A demonstration Security Operations Center (SOC) system with a vulnerable web application and a monitoring dashboard.

## 🚀 Quick Start

### SOC Dashboard (Phase 1)
The dashboard is built with Next.js.

1.  Open a terminal.
2.  Navigate to the dashboard directory:
    ```powershell
    cd soc-dashboard
    ```
3.  Install dependencies (first time only):
    ```powershell
    npm install
    ```
4.  Run the development server:
    ```powershell
    npm run dev
    ```
5.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure
- `/soc-dashboard`: The Next.js monitoring interface.
- `/vulnerable-app`: The target application (Port 4000).

### Vulnerable Web App (Phase 2)
The target website simulation.

1.  Open a **new** terminal.
2.  Navigate to the app directory:
    ```powershell
    cd vulnerable-app
    ```
3.  Install dependencies:
    ```powershell
    npm install
    ```
4.  Run the server:
    ```powershell
    node server.js
    ```
5.  Open [http://localhost:4000](http://localhost:4000) to see the login page.

