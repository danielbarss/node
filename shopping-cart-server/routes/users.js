const express = require('express');
const bcrypt = require('bcrypt');
const dbSingleton = require('../dbSingleton');

const router = express.Router();
const db = dbSingleton.getConnection();


//שאלה1 - התחברות משתמשים
// התחברות
router.post('/login', async (req, res) => {
    try {
        const username = req.body.username;
        const password = req.body.password;

        if (!username || !password) {
            return res.status(400).json({ message: 'חסר שם משתמש או סיסמה' });
        }

        const [rows] = await db.promise().query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'משתמש לא נמצא' });
        }

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({ message: 'סיסמה שגויה' });
        }

        req.session.user = {
            id: user.id,
            username: user.username,
            role: user.role
        };
        req.session.cart = [];

        res.json({ message: 'התחברת בהצלחה', user: req.session.user });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// התנתקות
router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.json({ message: 'התנתקת בהצלחה' });
    });
});

module.exports = router;