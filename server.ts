import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("sas_finance.db");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_number TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role_id INTEGER,
    FOREIGN KEY (role_id) REFERENCES roles(id)
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    last_name TEXT,
    first_name TEXT,
    birth_date TEXT,
    major TEXT,
    level TEXT,
    card_number TEXT UNIQUE,
    phone TEXT,
    email TEXT
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS income (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    type TEXT,
    description TEXT,
    amount REAL,
    responsible_id INTEGER,
    validated INTEGER DEFAULT 1,
    FOREIGN KEY (responsible_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    requester_id INTEGER,
    category_id INTEGER,
    description TEXT,
    amount REAL,
    approved_treasurer INTEGER DEFAULT 0,
    validated_president INTEGER DEFAULT 0,
    attachment_url TEXT,
    FOREIGN KEY (requester_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    type TEXT, -- 'INCOME' or 'EXPENSE'
    reference_id INTEGER,
    amount REAL,
    balance_after REAL
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed Initial Data
const seed = () => {
  const roles = ["Administrateur", "Trésorier", "Président", "Membre", "Commissaire aux comptes"];
  const insertRole = db.prepare("INSERT OR IGNORE INTO roles (name) VALUES (?)");
  roles.forEach(r => insertRole.run(r));

  const categories = ["Logistique", "Alimentation", "Communication", "Transport", "Divers"];
  const insertCat = db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)");
  categories.forEach(c => insertCat.run(c));

  const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  insertSetting.run("SeuilValidation", "100000");
  insertSetting.run("SoldeCritique", "50000");

  // Default Admin: card 12345, pass: admin123
  const adminRole = db.prepare("SELECT id FROM roles WHERE name = 'Administrateur'").get() as any;
  if (adminRole) {
    const hashedPassword = bcrypt.hashSync("admin123", 10);
    db.prepare("INSERT OR IGNORE INTO users (card_number, password, name, role_id) VALUES (?, ?, ?, ?)").run(
      "12345", hashedPassword, "Admin SAS", adminRole.id
    );
  }
};
seed();

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- API ROUTES ---

  app.post("/api/auth/login", (req, res) => {
    const { card_number, password } = req.body;
    const user = db.prepare(`
      SELECT u.*, r.name as role 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      WHERE u.card_number = ?
    `).get(card_number) as any;

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Identifiants incorrects" });
    }

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, card_number: user.card_number } });
  });

  // Dashboard Stats
  app.get("/api/stats", authenticate, (req, res) => {
    const totalIncome = db.prepare("SELECT SUM(amount) as total FROM income WHERE validated = 1").get() as any;
    const totalExpenses = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE approved_treasurer = 1 AND validated_president = 1").get() as any;
    const memberCount = db.prepare("SELECT COUNT(*) as count FROM members").get() as any;
    
    const balance = (totalIncome.total || 0) - (totalExpenses.total || 0);
    
    res.json({
      totalIncome: totalIncome.total || 0,
      totalExpenses: totalExpenses.total || 0,
      balance,
      memberCount: memberCount.count || 0
    });
  });

  // Members
  app.get("/api/members", authenticate, (req, res) => {
    const members = db.prepare("SELECT * FROM members").all();
    res.json(members);
  });

  app.post("/api/members", authenticate, (req, res) => {
    const { last_name, first_name, birth_date, major, level, card_number, phone, email } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO members (last_name, first_name, birth_date, major, level, card_number, phone, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(last_name, first_name, birth_date, major, level, card_number, phone, email);
      res.json({ id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // Income
  app.get("/api/income", authenticate, (req, res) => {
    const income = db.prepare(`
      SELECT i.*, u.name as responsible_name 
      FROM income i 
      JOIN users u ON i.responsible_id = u.id
    `).all();
    res.json(income);
  });

  app.post("/api/income", authenticate, (req: any, res) => {
    const { date, type, description, amount } = req.body;
    const result = db.prepare(`
      INSERT INTO income (date, type, description, amount, responsible_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(date, type, description, amount, req.user.id);
    
    // Log action
    db.prepare("INSERT INTO logs (user_id, action) VALUES (?, ?)").run(req.user.id, `Ajout d'une entrée: ${description} (${amount} FCFA)`);
    
    res.json({ id: result.lastInsertRowid });
  });

  // Expenses
  app.get("/api/expenses", authenticate, (req, res) => {
    const expenses = db.prepare(`
      SELECT e.*, u.name as requester_name, c.name as category_name 
      FROM expenses e 
      JOIN users u ON e.requester_id = u.id
      JOIN categories c ON e.category_id = c.id
    `).all();
    res.json(expenses);
  });

  app.post("/api/expenses", authenticate, (req: any, res) => {
    const { date, category_id, description, amount } = req.body;
    const result = db.prepare(`
      INSERT INTO expenses (date, requester_id, category_id, description, amount)
      VALUES (?, ?, ?, ?, ?)
    `).run(date, req.user.id, category_id, description, amount);
    
    db.prepare("INSERT INTO logs (user_id, action) VALUES (?, ?)").run(req.user.id, `Demande de dépense: ${description} (${amount} FCFA)`);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/expenses/:id/approve", authenticate, (req: any, res) => {
    const { id } = req.params;
    const { role } = req.user;
    
    if (role === "Trésorier") {
      db.prepare("UPDATE expenses SET approved_treasurer = 1 WHERE id = ?").run(id);
    } else if (role === "Président") {
      db.prepare("UPDATE expenses SET validated_president = 1 WHERE id = ?").run(id);
    } else {
      return res.status(403).json({ error: "Non autorisé" });
    }
    
    db.prepare("INSERT INTO logs (user_id, action) VALUES (?, ?)").run(req.user.id, `Approbation dépense ID ${id}`);
    res.json({ success: true });
  });

  // Logs
  app.get("/api/logs", authenticate, (req, res) => {
    const logs = db.prepare(`
      SELECT l.*, u.name as user_name 
      FROM logs l 
      JOIN users u ON l.user_id = u.id 
      ORDER BY l.timestamp DESC
    `).all();
    res.json(logs);
  });

  // Categories
  app.get("/api/categories", authenticate, (req, res) => {
    res.json(db.prepare("SELECT * FROM categories").all());
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
