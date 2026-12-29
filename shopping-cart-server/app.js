const express = require('express');
const session = require('express-session');

const usersRouter = require('./routes/users');
const productsRouter = require('./routes/products');
const basketRouter = require('./routes/shoppingBasket');

const app = express();
app.use(express.json());

app.use(session({
    secret: 'my-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 5 * 60 * 1000 } // 5 דקות
}));

app.use('/users', usersRouter);
app.use('/products', productsRouter);
app.use('/basket', basketRouter);

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});