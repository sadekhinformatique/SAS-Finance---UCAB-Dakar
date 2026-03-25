import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from '@supabase/supabase-js';
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || "https://ehmmolimyozrpvevlewe.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVobW1vbGlteW96cnB2ZXZsZXdlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDQ1NjA5NiwiZXhwIjoyMDkwMDMyMDk2fQ.9TDsH-zaRXk6bshCTUKVFjSOb_3B5_IrVOsu4Bi2Uw4";
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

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

  app.get("/api/admin/seed", async (req, res) => {
    try {
      // Seed Roles
      const roles = ["Administrateur", "Trésorier", "Président", "Membre", "Commissaire aux comptes"];
      for (const role of roles) {
        await supabase.from('roles').upsert({ name: role }, { onConflict: 'name' });
      }

      // Seed Categories
      const categories = ["Logistique", "Alimentation", "Communication", "Transport", "Divers"];
      for (const cat of categories) {
        await supabase.from('categories').upsert({ name: cat }, { onConflict: 'name' });
      }

      // Seed Default Admin
      const { data: adminRole } = await supabase.from('roles').select('id').eq('name', 'Administrateur').single();
      if (adminRole) {
        const hashedPassword = bcrypt.hashSync("admin123", 10);
        await supabase.from('users').upsert({
          card_number: "12345",
          password: hashedPassword,
          name: "Admin SAS",
          role_id: adminRole.id
        }, { onConflict: 'card_number' });
      }

      res.json({ message: "Seeding completed successfully" });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { card_number, password } = req.body;
    
    const { data: user, error } = await supabase
      .from('users')
      .select('*, roles(name)')
      .eq('card_number', card_number)
      .single();

    if (error || !user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Identifiants incorrects" });
    }

    const roleName = user.roles?.name || 'Membre';
    const token = jwt.sign({ id: user.id, role: roleName, name: user.name }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ token, user: { id: user.id, name: user.name, role: roleName, card_number: user.card_number } });
  });

  // Dashboard Stats
  app.get("/api/stats", authenticate, async (req, res) => {
    const { data: incomeData } = await supabase.from('income').select('amount').eq('validated', 1);
    const { data: expenseData } = await supabase.from('expenses').select('amount').eq('approved_treasurer', 1).eq('validated_president', 1);
    const { count: memberCount } = await supabase.from('members').select('*', { count: 'exact', head: true });

    const totalIncome = incomeData?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
    const totalExpenses = expenseData?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
    const balance = totalIncome - totalExpenses;
    
    res.json({
      totalIncome,
      totalExpenses,
      balance,
      memberCount: memberCount || 0
    });
  });

  // Members
  app.get("/api/members", authenticate, async (req, res) => {
    const { data: members } = await supabase.from('members').select('*');
    res.json(members || []);
  });

  app.post("/api/members", authenticate, async (req, res) => {
    const { data, error } = await supabase.from('members').insert([req.body]).select();
    if (error) return res.status(400).json({ error: error.message });
    res.json(data[0]);
  });

  // Income
  app.get("/api/income", authenticate, async (req, res) => {
    const { data: income } = await supabase
      .from('income')
      .select('*, users(name)')
      .order('date', { ascending: false });
    
    const formattedIncome = income?.map(i => ({
      ...i,
      responsible_name: i.users?.name || 'Inconnu'
    }));
    res.json(formattedIncome || []);
  });

  app.post("/api/income", authenticate, async (req: any, res) => {
    const { date, type, description, amount } = req.body;
    const { data, error } = await supabase.from('income').insert([{
      date, type, description, amount, responsible_id: req.user.id
    }]).select();

    if (error) return res.status(400).json({ error: error.message });

    await supabase.from('logs').insert([{ user_id: req.user.id, action: `Ajout d'une entrée: ${description} (${amount} FCFA)` }]);
    res.json(data[0]);
  });

  // Expenses
  app.get("/api/expenses", authenticate, async (req, res) => {
    const { data: expenses } = await supabase
      .from('expenses')
      .select('*, users(name), categories(name)')
      .order('date', { ascending: false });

    const formattedExpenses = expenses?.map(e => ({
      ...e,
      requester_name: e.users?.name || 'Inconnu',
      category_name: e.categories?.name || 'Inconnu'
    }));
    res.json(formattedExpenses || []);
  });

  app.post("/api/expenses", authenticate, async (req: any, res) => {
    const { date, category_id, description, amount } = req.body;
    const { data, error } = await supabase.from('expenses').insert([{
      date, requester_id: req.user.id, category_id, description, amount
    }]).select();

    if (error) return res.status(400).json({ error: error.message });

    await supabase.from('logs').insert([{ user_id: req.user.id, action: `Demande de dépense: ${description} (${amount} FCFA)` }]);
    res.json(data[0]);
  });

  app.patch("/api/expenses/:id/approve", authenticate, async (req: any, res) => {
    const { id } = req.params;
    const { role } = req.user;
    
    let update = {};
    if (role === "Trésorier") update = { approved_treasurer: 1 };
    else if (role === "Président") update = { validated_president: 1 };
    else return res.status(403).json({ error: "Non autorisé" });
    
    const { error } = await supabase.from('expenses').update(update).eq('id', id);
    if (error) return res.status(400).json({ error: error.message });

    await supabase.from('logs').insert([{ user_id: req.user.id, action: `Approbation dépense ID ${id}` }]);
    res.json({ success: true });
  });

  // Logs
  app.get("/api/logs", authenticate, async (req, res) => {
    const { data: logs } = await supabase
      .from('logs')
      .select('*, users(name)')
      .order('timestamp', { ascending: false });

    const formattedLogs = logs?.map(l => ({
      ...l,
      user_name: l.users?.name || 'Inconnu'
    }));
    res.json(formattedLogs || []);
  });

  // Categories
  app.get("/api/categories", authenticate, async (req, res) => {
    const { data: categories } = await supabase.from('categories').select('*');
    res.json(categories || []);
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
