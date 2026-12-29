//פונרציה בודקת אם המשתמש מחובר למערכת או לא
function isLoggedIn(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ message:'יש להתחבר למערכת'})
    }
    next();
}

//בודקת אם הוא מחובר למערכת אם לא שולח הודעת שגיאה ואם הוא מתחבר בודקת אם משתמש VIP
function isVip(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({message:'יש להתחבר למערכת'})
    }

    if(req.session.user.role !== 'VIP') {
        return res.status(403).json({message:'מותר למשתמשי VIP בלבד'});
    }

    next();
}

module.exports = { isLoggedIn, isVip };