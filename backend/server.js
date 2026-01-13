const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');
const fs = require('fs');
const path = require('path');

const authRoutes = require('./routes/authWrapper');
const stepRoutes = require('./routes/stepRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Middleware de log pour débugger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log("Body:", JSON.stringify(req.body, null, 2));
  }
  next();
});

app.get('/', (req, res) => {
  res.send("API StepCalorieApp (MySQL/XAMPP) en ligne");
});

// Routes
app.use('/auth', authRoutes);
app.use('/api', stepRoutes);

app.get('/', (req, res) => {
  res.send("API StepCalorieApp (MySQL/XAMPP) en ligne");
});

// Init Database & Start Server
async function startServer() {
  try {
    // Test connection
    await db.query('SELECT 1');
    console.log("✅ Connecté à MySQL (XAMPP)");

    // Run Schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      const queries = schema.split(';').filter(q => q.trim());

      for (const query of queries) {
        await db.query(query);
      }
      console.log("✅ Tables vérifiées/créées");
    }

    app.listen(PORT, () => {
      console.log(`Serveur démarré sur le port ${PORT}`);
    });

  } catch (err) {
    console.error("❌ Erreur de démarrage:", err);
  }
}

startServer();
