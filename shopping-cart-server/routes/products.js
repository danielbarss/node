const express = require('express');
const dbSingleton = require('../dbSingleton');
const { isLoggedIn } = require('../middleware/auth');

const router = express.Router();
const db = dbSingleton.getConnection();

// הצגת כל המוצרים
router.get('/', isLoggedIn, async (req, res) => {
    try {
        const [products] = await db.promise().query('SELECT * FROM products');
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

module.exports = router;