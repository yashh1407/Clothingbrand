import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from "./src/data";
import { Product, Order, OrderItem } from "./src/types";

// Load environment variables
dotenv.config({ path: ".env.local" });

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "research",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Serve uploaded files statically
  app.use("/uploads", express.static(uploadsDir));

  // Configure Multer Disk Storage
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, "image-" + uniqueSuffix + ext);
    },
  });
  const upload = multer({ storage });

  // Middleware
  app.use(express.json());

  // Create tables in MySQL
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      originalPrice DECIMAL(10, 2),
      imageUrl VARCHAR(1000) NOT NULL,
      gallery TEXT NOT NULL,
      category VARCHAR(255) NOT NULL,
      rating DECIMAL(3, 2) NOT NULL,
      reviewsCount INT NOT NULL,
      colors TEXT NOT NULL,
      colorNames TEXT NOT NULL,
      sizes TEXT NOT NULL,
      description TEXT NOT NULL,
      isBestSeller TINYINT(1) NOT NULL DEFAULT 0,
      isFeatured TINYINT(1) NOT NULL DEFAULT 0,
      isNew TINYINT(1) NOT NULL DEFAULT 0,
      stock INT NOT NULL,
      sku VARCHAR(255) NOT NULL,
      brand VARCHAR(255) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(255) PRIMARY KEY,
      date VARCHAR(255) NOT NULL,
      status VARCHAR(255) NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      email VARCHAR(255) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderId VARCHAR(255) NOT NULL,
      productId VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      quantity INT NOT NULL,
      color VARCHAR(255) NOT NULL,
      size VARCHAR(255) NOT NULL,
      FOREIGN KEY(orderId) REFERENCES orders(id) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS color_presets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      hex VARCHAR(10) NOT NULL
    )
  `);

  // Auto-seed tables on fresh launch
  const [countRows]: any = await pool.query("SELECT count(*) as count FROM products");
  if (countRows[0].count === 0) {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    try {
      for (const p of INITIAL_PRODUCTS) {
        await connection.execute(`
          INSERT INTO products (
            id, name, price, originalPrice, imageUrl, gallery, category, rating, reviewsCount,
            colors, colorNames, sizes, description, isBestSeller, isFeatured, isNew, stock, sku, brand
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          p.id, p.name, p.price, p.originalPrice !== undefined ? p.originalPrice : null, p.imageUrl,
          JSON.stringify(p.gallery || []), p.category, p.rating || 4.5, p.reviewsCount || 0,
          JSON.stringify(p.colors || []), JSON.stringify(p.colorNames || []), JSON.stringify(p.sizes || []),
          p.description || "", p.isBestSeller ? 1 : 0, p.isFeatured ? 1 : 0, p.isNew ? 1 : 0, p.stock, p.sku, p.brand
        ]);
      }

      for (const o of INITIAL_ORDERS) {
        await connection.execute(`
          INSERT INTO orders (id, date, status, amount, email) VALUES (?, ?, ?, ?, ?)
        `, [o.id, o.date, o.status, o.amount, o.email]);

        for (const item of o.items) {
          await connection.execute(`
            INSERT INTO order_items (orderId, productId, name, price, quantity, color, size)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [o.id, item.productId, item.name, item.price, item.quantity, item.color, item.size]);
        }
      }

      await connection.commit();
      console.log("Database successfully populated with fallback pre-seeded models.");
    } catch (err) {
      await connection.rollback();
      console.error("Failed to seed local MySQL database:", err);
    } finally {
      connection.release();
    }
  }

  // Auto-seed color presets if empty
  const [colorRows]: any = await pool.query("SELECT count(*) as count FROM color_presets");
  if (colorRows[0].count === 0) {
    const INITIAL_COLORS = [
      { name: 'Slate Gray', hex: '#0a0d10' },
      { name: 'Pure White', hex: '#ffffff' },
      { name: 'Warm Sand', hex: '#cfc9bc' },
      { name: 'Clay Rust', hex: '#8b4b32' },
      { name: 'Forest Moss', hex: '#2f3d32' },
      { name: 'Soft Charcoal', hex: '#4b5563' }
    ];
    for (const c of INITIAL_COLORS) {
      await pool.execute("INSERT INTO color_presets (name, hex) VALUES (?, ?)", [c.name, c.hex]);
    }
  }

  // API - Real Image File Upload
  app.post("/api/upload", upload.single("image"), (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file provided" });
        return;
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ success: true, url: fileUrl });
    } catch (error: any) {
      console.error("API Upload error:", error);
      res.status(500).json({ error: "E-commerce file vault error saving asset image", details: error?.message });
    }
  });

  // API - Get Products
  app.get("/api/products", async (req, res) => {
    try {
      const [rows]: any = await pool.query("SELECT * FROM products ORDER BY isFeatured DESC, id ASC");
      const products: Product[] = rows.map((row: any) => ({
        id: row.id,
        name: row.name,
        price: Number(row.price),
        originalPrice: row.originalPrice !== null ? Number(row.originalPrice) : undefined,
        imageUrl: row.imageUrl,
        gallery: typeof row.gallery === 'string' ? JSON.parse(row.gallery) : row.gallery,
        category: row.category,
        rating: Number(row.rating),
        reviewsCount: Number(row.reviewsCount),
        colors: typeof row.colors === 'string' ? JSON.parse(row.colors) : row.colors,
        colorNames: typeof row.colorNames === 'string' ? JSON.parse(row.colorNames) : row.colorNames,
        sizes: typeof row.sizes === 'string' ? JSON.parse(row.sizes) : row.sizes,
        description: row.description,
        isBestSeller: Boolean(row.isBestSeller),
        isFeatured: Boolean(row.isFeatured),
        isNew: Boolean(row.isNew),
        stock: Number(row.stock),
        sku: row.sku,
        brand: row.brand,
      }));
      res.json(products);
    } catch (err: any) {
      console.error("GET /api/products error:", err);
      res.status(500).json({ error: "Could not fetch products", details: err?.message });
    }
  });

  // API - Add Product
  app.post("/api/products", async (req, res) => {
    try {
      const p: Product = req.body;
      if (!p.id || !p.name || !p.price || !p.imageUrl) {
        res.status(400).json({ error: "Missing required product configurations" });
        return;
      }

      await pool.execute(`
        INSERT INTO products (
          id, name, price, originalPrice, imageUrl, gallery, category, rating, reviewsCount,
          colors, colorNames, sizes, description, isBestSeller, isFeatured, isNew, stock, sku, brand
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        p.id, p.name, Number(p.price), p.originalPrice !== undefined ? Number(p.originalPrice) : null,
        p.imageUrl, JSON.stringify(p.gallery || []), p.category, p.rating || 5.0, p.reviewsCount || 0,
        JSON.stringify(p.colors || []), JSON.stringify(p.colorNames || []), JSON.stringify(p.sizes || []),
        p.description || "", p.isBestSeller ? 1 : 0, p.isFeatured ? 1 : 0, p.isNew ? 1 : 0,
        Number(p.stock || 0), p.sku, p.brand
      ]);

      res.status(201).json({ ...p, stock: Number(p.stock), price: Number(p.price) });
    } catch (err: any) {
      console.error("POST /api/products error:", err);
      res.status(500).json({ error: "Could not create product", details: err?.message });
    }
  });

  // API - Update Entire Product Details
  app.put("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const p: Product = req.body;
      if (!p.name || p.price === undefined || !p.imageUrl) {
        res.status(400).json({ error: "Missing required product configurations for update" });
        return;
      }

      const [result]: any = await pool.execute(`
        UPDATE products SET
          name = ?, price = ?, originalPrice = ?, imageUrl = ?, gallery = ?, category = ?,
          rating = ?, reviewsCount = ?, colors = ?, colorNames = ?, sizes = ?, description = ?,
          isBestSeller = ?, isFeatured = ?, isNew = ?, stock = ?, sku = ?, brand = ?
        WHERE id = ?
      `, [
        p.name, Number(p.price), p.originalPrice !== undefined && p.originalPrice !== null ? Number(p.originalPrice) : null,
        p.imageUrl, JSON.stringify(p.gallery || []), p.category, p.rating || 5.0, p.reviewsCount || 0,
        JSON.stringify(p.colors || []), JSON.stringify(p.colorNames || []), JSON.stringify(p.sizes || []),
        p.description || "", p.isBestSeller ? 1 : 0, p.isFeatured ? 1 : 0, p.isNew ? 1 : 0,
        Number(p.stock !== undefined ? p.stock : 0), p.sku, p.brand, id
      ]);

      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Product not located" });
      } else {
        res.json({ success: true, product: { ...p, id } });
      }
    } catch (err: any) {
      console.error("PUT /api/products/:id error:", err);
      res.status(500).json({ error: "Could not update product schema completely", details: err?.message });
    }
  });

  // API - Update Product Stock
  app.put("/api/products/:id/stock", async (req, res) => {
    try {
      const { id } = req.params;
      const { stock } = req.body;

      if (stock === undefined || isNaN(stock)) {
        res.status(400).json({ error: "Missing stock value" });
        return;
      }

      const [result]: any = await pool.execute("UPDATE products SET stock = ? WHERE id = ?", [Math.max(0, Number(stock)), id]);

      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Product not located" });
      } else {
        res.json({ success: true, id, stock: Math.max(0, Number(stock)) });
      }
    } catch (err: any) {
      console.error("PUT /api/products/:id/stock error:", err);
      res.status(500).json({ error: "Could not update stock", details: err?.message });
    }
  });

  // API - Update Product Price
  app.put("/api/products/:id/price", async (req, res) => {
    try {
      const { id } = req.params;
      const { price } = req.body;

      if (price === undefined || isNaN(price)) {
        res.status(400).json({ error: "Missing valid price numerical input" });
        return;
      }

      const [result]: any = await pool.execute("UPDATE products SET price = ? WHERE id = ?", [Math.max(0.1, Number(price)), id]);

      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Product not located" });
      } else {
        res.json({ success: true, id, price: Math.max(0.1, Number(price)) });
      }
    } catch (err: any) {
      console.error("PUT /api/products/:id/price error:", err);
      res.status(500).json({ error: "Could not update price", details: err?.message });
    }
  });

  // API - Delete Product
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result]: any = await pool.execute("DELETE FROM products WHERE id = ?", [id]);

      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Product not located" });
      } else {
        res.json({ success: true, id });
      }
    } catch (err: any) {
      console.error("DELETE /api/products/:id error:", err);
      res.status(500).json({ error: "Could not delete product", details: err?.message });
    }
  });

  // API - Get Orders
  app.get("/api/orders", async (req, res) => {
    try {
      const [ordersRows]: any = await pool.query("SELECT * FROM orders ORDER BY id DESC");
      const orders: Order[] = [];

      for (const oRow of ordersRows) {
        const [itemRows]: any = await pool.execute("SELECT * FROM order_items WHERE orderId = ?", [oRow.id]);
        const items: OrderItem[] = itemRows.map((iRow: any) => ({
          productId: iRow.productId,
          name: iRow.name,
          price: Number(iRow.price),
          quantity: Number(iRow.quantity),
          color: iRow.color,
          size: iRow.size,
        }));

        orders.push({
          id: oRow.id,
          date: oRow.date,
          status: oRow.status,
          amount: Number(oRow.amount),
          email: oRow.email,
          items,
        });
      }

      res.json(orders);
    } catch (err: any) {
      console.error("GET /api/orders error:", err);
      res.status(500).json({ error: "Could not retrieve system orders", details: err?.message });
    }
  });

  // API - Place Order
  app.post("/api/orders", async (req, res) => {
    const o: Order = req.body;
    if (!o.id || !o.items || o.items.length === 0) {
      res.status(400).json({ error: "Invalid order schema payload." });
      return;
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      await connection.execute(`
        INSERT INTO orders (id, date, status, amount, email) VALUES (?, ?, ?, ?, ?)
      `, [o.id, o.date, o.status, o.amount, o.email]);

      for (const item of o.items) {
        await connection.execute(`
          INSERT INTO order_items (orderId, productId, name, price, quantity, color, size)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [o.id, item.productId, item.name, item.price, item.quantity, item.color, item.size]);

        await connection.execute(`
          UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?
        `, [item.quantity, item.productId]);
      }

      await connection.commit();
      res.status(201).json({ success: true, orderId: o.id });
    } catch (err: any) {
      await connection.rollback();
      console.error("POST /api/orders transactional error:", err);
      res.status(500).json({ error: "Could not record e-commerce order transaction", details: err?.message });
    } finally {
      connection.release();
    }
  });

  // API - Update Order Status
  app.put("/api/orders/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        res.status(400).json({ error: "Missing target status configuration" });
        return;
      }

      const [result]: any = await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Order not found" });
      } else {
        res.json({ success: true, id, status });
      }
    } catch (err: any) {
      console.error("PUT /api/orders/:id/status error:", err);
      res.status(500).json({ error: "Could not update status", details: err?.message });
    }
  });

  // API - Admin Login Verification
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    
    // Check against .env file variables securely on the server
    const validUser = process.env.ADMIN_USER;
    const validPass = process.env.ADMIN_PASS;
    
    if (validUser && validPass && username === validUser && password === validPass) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Access Denied. Invalid admin credentials." });
    }
  });

  // API - Get Color Presets
  app.get("/api/colors", async (req, res) => {
    try {
      const [rows]: any = await pool.query("SELECT id, name, hex FROM color_presets ORDER BY id ASC");
      res.json(rows);
    } catch (err: any) {
      console.error("GET /api/colors error:", err);
      res.status(500).json({ error: "Could not fetch color presets" });
    }
  });

  // API - Add Color Preset
  app.post("/api/colors", async (req, res) => {
    try {
      const { name, hex } = req.body;
      if (!name || !hex) {
        res.status(400).json({ error: "Missing name or hex" });
        return;
      }
      
      const [existing]: any = await pool.query("SELECT id FROM color_presets WHERE hex = ?", [hex]);
      if (existing.length > 0) {
        res.json({ success: true, message: "Already exists", id: existing[0].id, name, hex });
        return;
      }
      
      const [result]: any = await pool.execute("INSERT INTO color_presets (name, hex) VALUES (?, ?)", [name, hex]);
      res.status(201).json({ id: result.insertId, name, hex });
    } catch (err: any) {
      console.error("POST /api/colors error:", err);
      res.status(500).json({ error: "Could not create color preset" });
    }
  });

  // API - Delete Color Preset
  app.delete("/api/colors/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result]: any = await pool.execute("DELETE FROM color_presets WHERE id = ?", [id]);
      
      if (result.affectedRows === 0) {
        res.status(404).json({ error: "Preset not located" });
      } else {
        res.json({ success: true, id });
      }
    } catch (err: any) {
      console.error("DELETE /api/colors/:id error:", err);
      res.status(500).json({ error: "Could not delete color preset" });
    }
  });

  // Vite Integration for Assets and SPA Client fallback
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULLSTACK CONTAINER] Running on http://localhost:${PORT}`);
  });
}

startServer();
