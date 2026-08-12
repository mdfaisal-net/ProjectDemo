const express = require('express');
const session = require('express-session');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'local-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 // 1 hour
  }
}));

function requireLogin(req, res, next) {
  if (req.session.user) return next();
  return res.redirect('/login');
}

app.get('/', (req, res) => {
  res.redirect(req.session.user ? '/products' : '/login');
});

app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/products');
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('login', { error: 'Username and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  const isValid = user && bcrypt.compareSync(password, user.password_hash);

  if (!isValid) {
    return res.render('login', { error: 'Invalid username or password.' });
  }

  req.session.regenerate((err) => {
    if (err) return res.render('login', { error: 'Something went wrong. Please try again.' });
    req.session.user = { id: user.id, username: user.username };
    res.redirect('/products');
  });
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

const SORT_OPTIONS = {
  default: { param: '', label: 'Default', orderBy: 'id ASC' },
  name_asc: { param: 'name_asc', label: 'Name (A–Z)', orderBy: 'name ASC, id ASC' },
  name_desc: { param: 'name_desc', label: 'Name (Z–A)', orderBy: 'name DESC, id ASC' },
  price_asc: { param: 'price_asc', label: 'Price (Low to High)', orderBy: 'price ASC, id ASC' },
  price_desc: { param: 'price_desc', label: 'Price (High to Low)', orderBy: 'price DESC, id ASC' }
};

function normalizeSortParam(sortParam) {
  const normalized = typeof sortParam === 'string' ? sortParam.trim() : '';
  return Object.prototype.hasOwnProperty.call(SORT_OPTIONS, normalized) ? normalized : 'default';
}

app.get('/products', requireLogin, (req, res) => {
  const sortKey = normalizeSortParam(req.query.sort);
  const orderBy = SORT_OPTIONS[sortKey].orderBy;

  const products = db.prepare(`SELECT * FROM products ORDER BY ${orderBy}`).all();

  res.render('products', {
    products,
    username: req.session.user.username,
    sort: SORT_OPTIONS[sortKey].param
  });
});

app.listen(PORT, () => {
  console.log(`App running at http://localhost:${PORT}`);
});
