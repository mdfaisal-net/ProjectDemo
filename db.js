const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'data.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    image TEXT NOT NULL
  );
`);

// Seed a demo user on first run only.
const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
if (userCount === 0) {
  const passwordHash = bcrypt.hashSync('demo123', 10);
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('demo', passwordHash);
  console.log('Seeded demo user -> username: demo / password: demo123');
}

// Seed sample products on first run only.
const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
if (productCount === 0) {
  const insert = db.prepare(
    'INSERT INTO products (name, description, price, image) VALUES (@name, @description, @price, @image)'
  );
  const products = [
    { name: 'Wireless Headphones', description: 'Over-ear Bluetooth headphones with noise cancellation.', price: 59.99, image: 'https://placehold.co/300x200?text=Headphones' },
    { name: 'Smart Watch', description: 'Fitness tracking smart watch with heart-rate monitor.', price: 89.99, image: 'https://placehold.co/300x200?text=Smart+Watch' },
    { name: 'Backpack', description: 'Water-resistant laptop backpack with USB charging port.', price: 34.5, image: 'https://placehold.co/300x200?text=Backpack' },
    { name: 'Coffee Maker', description: 'Programmable drip coffee maker, 12-cup capacity.', price: 45.0, image: 'https://placehold.co/300x200?text=Coffee+Maker' },
    { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness and USB port.', price: 22.99, image: 'https://placehold.co/300x200?text=Desk+Lamp' },
    { name: 'Running Shoes', description: 'Lightweight running shoes with breathable mesh upper.', price: 74.99, image: 'https://placehold.co/300x200?text=Running+Shoes' },
    { name: 'Bluetooth Speaker', description: 'Portable waterproof speaker with 12-hour battery life.', price: 39.99, image: 'https://placehold.co/300x200?text=Speaker' },
    { name: 'Yoga Mat', description: 'Non-slip yoga mat with carrying strap.', price: 19.99, image: 'https://placehold.co/300x200?text=Yoga+Mat' }
  ];
  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  insertMany(products);
}

module.exports = db;
