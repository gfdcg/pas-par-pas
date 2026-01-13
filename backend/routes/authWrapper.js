const express = require('express');
const router = express.Router();
const db = require('../db'); // connection pool mysql2
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {
    console.log("Tentative inscription reçue:", req.body);
    const { nom, email, password, age, poids, taille } = req.body;

    if (!nom || !email || !password) {
        return res.status(400).json({ error: "Champs obligatoires manquants" });
    }

    try {
        // 1. Check if user exists
        const [existingUsers] = await db.execute('SELECT * FROM Users WHERE Email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ error: "Cet email est déjà utilisé." });
        }

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Insert user
        const [result] = await db.execute(
            'INSERT INTO Users (Nom, Email, PasswordHash, Age, Poids, Taille) VALUES (?, ?, ?, ?, ?, ?)',
            [nom, email, hashedPassword, age || null, poids || null, taille || null]
        );

        res.status(201).json({ message: "Utilisateur créé", userId: result.insertId });

    } catch (err) {
        console.error("Erreur inscription:", err);
        res.status(500).json({ error: "Erreur serveur lors de l'inscription" });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const [rows] = await db.execute('SELECT * FROM Users WHERE Email = ?', [email]);

        if (rows.length === 0) {
            return res.status(400).json({ error: "Utilisateur non trouvé" });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.PasswordHash);

        if (!isMatch) {
            return res.status(400).json({ error: "Mot de passe incorrect" });
        }

        const token = jwt.sign(
            { id: user.Id, email: user.Email },
            process.env.JWT_SECRET || 'secret_dev',
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user.Id,
                nom: user.Nom,
                email: user.Email,
                poids: user.Poids,
                taille: user.Taille
            }
        });

    } catch (err) {
        console.error("Erreur login:", err);
        res.status(500).json({ error: "Erreur serveur lors de la connexion" });
    }
});

module.exports = router;
