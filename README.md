
![alt text](1.png)

# 🧟 Resident Evil Analytical Insight

A data-driven web application inspired by the **Resident Evil universe**. This project takes raw lore data and transforms it into an interactive, immersive investigation corkboard. By leveraging **data science, network analysis, and D3 visualizations**, we can extract meaningful insights into character connections, factions, and storylines across the game series.

---

## 📌 Project Overview

This project blends **survival horror lore + analytical thinking**. We process a large dataset of Resident Evil scenes, character interactions, and game appearances to:
* 🕸️ Render an interactive **Investigation Corkboard** using D3.js force simulations.
* 📈 Rank character importance using **PageRank algorithms** (identifying major players like Leon and Chris).
* 📊 Visualize game timelines, role distributions, and Machine Learning feature importances.
* 🗄️ Provide a rich, immersive dashboard using modern web aesthetics (Cinzel fonts, torch/grime palettes).

---

## 🚀 Key Features

* **Interactive Case Board:** A drag-and-drop network graph mapping out character interactions, weighted by shared scenes.
* **Algorithmic Sizing:** Character polaroids scale dynamically based on their calculated PageRank centrality.
* **Data Dashboards:** Visualized analytics breaking down character classifications (Heroes, Villains, BOWs), game timelines, and survival metrics.
* **Full-Stack Architecture:** Backed by a PostgreSQL database holding complex character relationships, synced to a Node.js backend.
* **Immersive UI:** A highly stylized frontend leveraging React frontend with CSS animations, polaroid cards, scanline and vignette effects.

---

![alt text](2.png)
![alt text](3.png)
![alt text](4.png)
![alt text](5.png)
![alt text](6.png)
![alt text](7.png)
![alt text](8.png)


## 🛠️ Tech Stack

**Frontend:**
* **React 18** (Vite)
* **TypeScript**
* **Plain CSS** (custom horror theme, CSS-only charts)

**Backend & Data:**
* **Node.js** + **Express**
* **Prisma ORM**
* **PostgreSQL**
* **Python** with **uv** (Pandas/Scikit-Learn for initial data generation & ML pipelines)

---

## 📂 Project Structure

```text
Resident-evil-analytical-insight/
├── src/                 # React Frontend (Pages, Components)
├── server/              # Node.js Express Backend API
├── prisma/              # Database schema and seed scripts
├── public/              # Static assets and exported JSON data
├── dist/                # Production build output
├── scripts/             # Python data processing scripts
├── *.csv                # Raw and processed datasets
└── *.ipynb              # Exploration notebooks
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/----/----.git
cd ----
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

Ensure you have a PostgreSQL instance running. Create a `.env` file in the root directory and add your connection string:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/re_analytics?schema=public"
```

Initialize the database schema and seed the initial data:

```bash
# Generate the Prisma client
npx prisma generate

# Push the schema to your database
npx prisma db push

# Seed the database with characters and connections

npx prisma db seed

OR

# npm run seed

```

### 4. Run the Application

Start both the Vite frontend and the Express backend concurrently:

```bash
npm run dev
```

- Frontend will be available at `http://localhost:5173` (or the next available port).
- Backend API will run on `http://localhost:3001`.

or

in seperate terminal

```bash
npm run server   # Backend API
npm run dev:ui   # Frontend
```

---

## 🧠 Data Science & Analytics

The data powering this application was processed using Python data science libraries.
* **Community Detection (Louvain):** Grouping characters into interconnected communities.
* **Centrality Analysis:** Calculating node degree and betweenness to identify key entities.
* **Machine Learning:** Analyzing feature importance to determine what traits affect a character's "status" (Alive/Deceased).

The raw analysis notebooks and CSV files are available in the root repository. To run the Python scripts, you can set up a virtual environment and.

```bash
uv sync
uv run scripts/data_pipeline.py
uv run scripts/extract_models.py
```

---

## 🤝 Contributing

Contributions are welcome!
1. Fork the repository
2. Create a new branch (`git checkout -b feature-name`)
3. Submit a pull request

---

## 📜 License


---

## ⭐ If you like this project

Give it a ⭐ on GitHub and share your feedback!
