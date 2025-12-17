# Deployment Guide

This guide will walk you through deploying **AbleSpace**.
We will deploy the **Client** to **Vercel** and the **Server** to **Render**.

## Prerequisites
- A **GitHub** account.
- A **Vercel** account (for frontend).
- A **Render** account (for backend & database).
- Git installed locally.

---

## Part 1: Push Code to GitHub

1.  Create a new **public** or **private** repository on GitHub named `ablespace`.
2.  Push your code:
    ```bash
    git add .
    git commit -m "Ready for deployment"
    git branch -M main
    git remote add origin https://github.com/<YOUR_USERNAME>/ablespace.git
    git push -u origin main
    ```

---

## Part 2: Deploy Backend (Render)

1.  Log in to [dashboard.render.com](https://dashboard.render.com/).
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repo `ablespace`.
4.  **Configuration**:
    - **Name**: `ablespace-server`
    - **Root Directory**: `server`
    - **Environment**: `Node`
    - **Build Command**: `npm install && npm run build`
    - **Start Command**: `npm start`
5.  **Environment Variables** (Scroll down to "Advanced"):
    - `DATABASE_URL`: *See Part 3 below to get this*.
    - `JWT_SECRET`: (Enter a random long string).
    - `CLIENT_URL`: `https://ablespace-client.vercel.app` (You'll update this after deploying frontend).
6.  Click **Create Web Service**.

---

## Part 3: Database (Render PostgreSQL)

1.  On Render, Click **New +** -> **PostgreSQL**.
2.  **Name**: `ablespace-db`.
3.  Click **Create Database**.
4.  Once created, copy the **Internal Database URL** (if backend is on Render) or **External Database URL**.
5.  Go back to your **Web Service** -> **Environment** and add/update `DATABASE_URL` with this value.
6.  **Important**: The service needs to migrate the DB.
    - In your local terminal, run: `DATABASE_URL="<External_Render_URL>" npx prisma migrate deploy` inside the `server` folder.
    - OR add a Build Command in Render: `npm install && npx prisma migrate deploy && npm run build`.

---

## Part 4: Deploy Frontend (Vercel)

1.  Log in to [vercel.com](https://vercel.com/).
2.  Click **Add New...** -> **Project**.
3.  Import `ablespace` from GitHub.
4.  **Project Name**: `ablespace-client`.
5.  **Root Directory**: Click "Edit" and select `client`.
6.  **Framework Preset**: Select **Vite**.
7.  **Environment Variables**:
    - `VITE_API_URL`: The URL of your Render Web Service (e.g., `https://ablespace-server.onrender.com`).
    - *Note*: Ensure no trailing slash `/` at the end of the URL.
8.  Click **Deploy**.

---

## Part 5: Final Wiring

1.  Once Vercel deploys, copy the domain (e.g., `https://ablespace-client.vercel.app`).
2.  Go back to **Render Web Service** -> **Environment**.
3.  Update `CLIENT_URL` to match this Vercel domain.
4.  **Save Changes** (Render will redeploy).

**Done! Your app is live.**
