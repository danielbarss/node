const express = require('express');
const dbSingleton = require('../dbSingleton');
const { isLoggedIn, isVip } = require('../middleware/auth');

const router = express.Router();
const db = dbSingleton.getConnection();

// פונקציית עזר לחישוב סכום כולל לפי המחירים העדכניים ב-DB
async function calcTotal(cart) {
    let total = 0;
    for (let i = 0; i < cart.length; i++) {
        const [rows] = await db.promise().query(
            'SELECT price FROM products WHERE id = ?',
            [cart[i].productId]
        );
        if (rows.length > 0) {
            total += Number(rows[0].price) * cart[i].quantity;
        }
    }
    return Number(total.toFixed(2));
}

// סעיף 3: הצגת סל הקניות
router.get('/', isLoggedIn, async (req, res) => {
    try {
        const cart = req.session.cart || [];
        const result = [];
        let total = 0;

        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            const [rows] = await db.promise().query(
                'SELECT name, price FROM products WHERE id = ?',
                [item.productId]
            );

            if (rows.length > 0) {
                const price = Number(rows[0].price);
                const lineTotal = price * item.quantity;
                total += lineTotal;

                result.push({
                    productId: item.productId,
                    name: rows[0].name,
                    unitPrice: price,
                    quantity: item.quantity,
                    lineTotal: lineTotal
                });
            }
        }

        res.json({ items: result, total: Number(total.toFixed(2)) });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// סעיף 4: הוספת מוצר לסל (בדיקת מלאי מול הכמות שכבר בסל)
router.post('/add', isLoggedIn, async (req, res) => {
    try {
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);

        if (!productId || !quantity || quantity <= 0) {
            return res.status(400).json({ message: 'נתונים לא תקינים' });
        }

        const [rows] = await db.promise().query(
            'SELECT * FROM products WHERE id = ?',
            [productId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'מוצר לא נמצא' });
        }

        const product = rows[0];
        if (!req.session.cart) req.session.cart = [];

        const found = req.session.cart.find((item) => item.productId === productId);
        const currentQty = found ? found.quantity : 0;

        if (currentQty + quantity > product.stock) {
            return res.status(400).json({ message: 'אין מספיק מלאי' });
        }

        if (found) {
            found.quantity += quantity;
        } else {
            req.session.cart.push({ productId, quantity });
        }

        res.json({ message: 'נוסף לסל', cart: req.session.cart });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// סעיף 5: עדכון כמות של מוצר בסל בהתאם למלאי
router.put('/update', isLoggedIn, async (req, res) => {
    try {
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);

        if (!productId || !quantity || quantity <= 0) {
            return res.status(400).json({ message: 'נתונים לא תקינים' });
        }

        const cart = req.session.cart || [];
        const found = cart.find((item) => item.productId === productId);

        if (!found) {
            return res.status(404).json({ message: 'המוצר לא בסל' });
        }

        const [rows] = await db.promise().query(
            'SELECT stock FROM products WHERE id = ?',
            [productId]
        );

        if (quantity > rows[0].stock) {
            return res.status(400).json({ message: 'אין מספיק מלאי' });
        }

        found.quantity = quantity;
        res.json({ message: 'עודכן בהצלחה', cart });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// סעיף 6: מחיקת מוצר מהסל
router.delete('/remove/:productId', isLoggedIn, (req, res) => {
    const productId = Number(req.params.productId);
    const cart = req.session.cart || [];

    req.session.cart = cart.filter((item) => item.productId !== productId);
    res.json({ message: 'הוסר מהסל', cart: req.session.cart });
});

// סעיף 7: חישוב סכום הקנייה הכולל
router.get('/total', isLoggedIn, async (req, res) => {
    try {
        const total = await calcTotal(req.session.cart || []);
        res.json({ total });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// סעיף 8: הנחת 10% למשתמשי VIP בלבד (באמצעות Middleware isVip)
router.get('/discount', isVip, async (req, res) => {
    try {
        const total = await calcTotal(req.session.cart || []);
        const discount = Number((total * 0.1).toFixed(2));
        res.json({ total, discount, finalTotal: Number((total - discount).toFixed(2)) });
    } catch (err) {
        res.status(500).json({ message: 'שגיאת שרת' });
    }
});

// סעיף 9: ריקון סל הקניות ללא יציאה מהמערכת
router.delete('/clear', isLoggedIn, (req, res) => {
    req.session.cart = [];
    res.json({ message: 'הסל רוקן' });
});

module.exports = router;