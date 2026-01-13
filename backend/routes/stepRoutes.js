const express = require('express');
const router = express.Router();
const db = require('../db');

// Enregistrer/Mettre à jour les pas du jour
router.post('/record', async (req, res) => {
    const { userId, date, nbPas, calories } = req.body;

    if (!userId || !date) {
        return res.status(400).json({ error: "Données manquantes (userId, date)" });
    }

    try {
        // UPSERT (Insert or Update if exists)
        // MySQL specific: INSERT ... ON DUPLICATE KEY UPDATE
        const query = `
            INSERT INTO StepRecord (UserId, Date, NbPas_parJours, Calories_parJours)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            NbPas_parJours = VALUES(NbPas_parJours),
            Calories_parJours = VALUES(Calories_parJours)
        `;

        await db.execute(query, [userId, date, nbPas, calories]);

        res.json({ message: "Enregistrement réussi (MySQL)" });

    } catch (err) {
        console.error("Erreur enregistrement record:", err);
        res.status(500).json({ error: "Erreur lors de l'enregistrement des pas" });
    }
});

// Récupérer l'historique
router.get('/history/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const [rows] = await db.execute(
            'SELECT * FROM StepRecord WHERE UserId = ? ORDER BY Date DESC',
            [userId]
        );
        res.json(rows);
    } catch (err) {
        console.error("Erreur historique:", err);
        res.status(500).json({ error: "Erreur lors de la récupération de l'historique" });
    }
});

// Récupérer les stats du jour
router.get('/today/:userId', async (req, res) => {
    const { userId } = req.params;
    const today = new Date().toISOString().split('T')[0];

    try {
        const [rows] = await db.execute(
            'SELECT * FROM StepRecord WHERE UserId = ? AND Date = ?',
            [userId, today]
        );

        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.json({ NbPas_parJours: 0, Calories_parJours: 0 });
        }
    } catch (err) {
        console.error("Erreur today:", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

module.exports = router;
