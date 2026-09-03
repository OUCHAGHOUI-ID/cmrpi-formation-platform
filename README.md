# CMRPI Formation Platform

\# CMRPI Formation Platform



Plateforme de gestion de formation pour le CMRPI.



\## 📋 Prérequis



\- Node.js (v18 ou supérieur)

\- PostgreSQL (v14 ou supérieur)

\- npm



\## 🛠️ Installation



\### 1. Cloner le dépôt



```bash

git clone https://github.com/OUCHAGHOUI-ID/cmrpi-formation-platform.git

cd cmrpi-formation-platform                                               

2\. Base de données

Créer la base de données :



sql

CREATE DATABASE cmrpi\_db;

Restaurer le dump :



bash

psql -U postgres -d cmrpi\_db -f database/cmrpi\_database.sql

3\. Backend

bash

cd backend

npm install

cp .env.example .env

npm run dev

4\. Frontend

bash

cd frontend

npm install

cp .env.example .env

npm run dev

🚀 Lancement

Backend : http://localhost:5000



Frontend : http://localhost:5173



📁 Structure

text

backend/     - API Express

frontend/    - Interface React/Vite

database/    - Dump SQL



