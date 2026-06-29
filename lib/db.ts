import { DatabaseSync } from "node:sqlite";
import path from "path";
import crypto from "crypto";

// We dynamically require mysql2 to avoid import crashes in environments that only run SQLite
const mysql = require("mysql2/promise");

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

const isMysql = process.env.DATABASE_TYPE === "mysql";

// SQLite instances
let sqliteDb: DatabaseSync | null = null;

function getSqlite(): DatabaseSync {
  if (!sqliteDb) {
    const DB_PATH = path.join(process.cwd(), "sigma.db");
    sqliteDb = new DatabaseSync(DB_PATH);
    initSqliteDb(sqliteDb);
  }
  return sqliteDb;
}

// MySQL pool instances
let mysqlPool: any = null;

function getMysqlPool() {
  if (!mysqlPool) {
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT) || 3306,
      user: process.env.MYSQL_USER || "root",
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE || "sigma_arena",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    initMysqlDb(mysqlPool);
  }
  return mysqlPool;
}

// Unified Database Access APIs
export async function dbQuery(sql: string, params: any[] = []): Promise<any[]> {
  if (isMysql) {
    const pool = getMysqlPool();
    const [rows] = await pool.execute(sql, params);
    // MySQL rows can have a null prototype or be array. Cast to standard array.
    return Array.isArray(rows) ? rows : [rows];
  } else {
    const db = getSqlite();
    return db.prepare(sql).all(...params);
  }
}

export async function dbQueryOne(sql: string, params: any[] = []): Promise<any | null> {
  if (isMysql) {
    const pool = getMysqlPool();
    const [rows] = await pool.execute(sql, params);
    const arr = rows as any[];
    return arr.length > 0 ? arr[0] : null;
  } else {
    const db = getSqlite();
    return db.prepare(sql).get(...params) || null;
  }
}

export async function dbExecute(sql: string, params: any[] = []): Promise<{ changes: number; lastInsertRowid?: any }> {
  if (isMysql) {
    const pool = getMysqlPool();
    const [res] = await pool.execute(sql, params);
    const header = res as any;
    return {
      changes: header.affectedRows,
      lastInsertRowid: header.insertId,
    };
  } else {
    const db = getSqlite();
    const res = db.prepare(sql).run(...params);
    return {
      changes: Number(res.changes),
      lastInsertRowid: res.lastInsertRowid,
    };
  }
}

// SQLite Database Setup
function initSqliteDb(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id TEXT PRIMARY KEY,
      name TEXT,
      membership TEXT,
      bio TEXT,
      avatar TEXT,
      matchesPlayed INTEGER,
      winRate INTEGER,
      speed INTEGER,
      stamina INTEGER,
      accuracy INTEGER,
      agility INTEGER
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT,
      profileId TEXT,
      FOREIGN KEY (profileId) REFERENCES profile(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      playerName TEXT,
      courtId TEXT,
      courtName TEXT,
      startTime TEXT,
      duration TEXT,
      type TEXT,
      status TEXT,
      bookingDate TEXT
    );
  `);

  try {
    db.exec("ALTER TABLE bookings ADD COLUMN bookingDate TEXT;");
  } catch (e) {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY,
      name TEXT,
      category TEXT,
      stockLevel INTEGER,
      sku TEXT,
      status TEXT
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS courts (
      id TEXT PRIMARY KEY,
      name TEXT,
      isPremium INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Available'
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      description TEXT,
      icon TEXT,
      createdAt INTEGER
    );
  `);

  // Pre-seed profiles
  const profileCountResult = db.prepare("SELECT COUNT(*) as count FROM profile").get() as any;
  if (!profileCountResult || profileCountResult.count === 0) {
    const insertProfile = db.prepare(`
      INSERT INTO profile (id, name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    // Player
    insertProfile.run(
      "default",
      "Alex Mercer",
      "Pro Member",
      "Aggressive baseline player. Focus on stamina and shot accuracy. Managing team 'Sigma Strikers'.",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
      142,
      68,
      85,
      90,
      75,
      80
    );

    // Admin
    insertProfile.run(
      "admin",
      "Arena Admin",
      "Staff Admin",
      "Chief administrator for Sigma Arena. Oversees bookings, equipment inventory, and player membership status.",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
      0,
      0,
      95,
      95,
      95,
      95
    );
  }

  // Pre-seed users
  const userCountResult = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
  if (!userCountResult || userCountResult.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)
    `);
    insertUser.run("u-1", "admin", hashPassword("admin123"), "admin", "admin");
    insertUser.run("u-2", "player", hashPassword("player123"), "user", "default");
  }

  // Pre-seed bookings
  const bookingCountResult = db.prepare("SELECT COUNT(*) as count FROM bookings").get() as any;
  if (!bookingCountResult || bookingCountResult.count === 0) {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const todayStr = new Date().toISOString().split("T")[0];
    insertBooking.run("b-1", "Team Alpha", "C1", "Court 1 (Premium)", "14:00", "2 Hours", "Team Training", "Confirmed", todayStr);
    insertBooking.run("b-2", "Local Tourney", "C2", "Court 2", "15:00", "3 Hours", "Tournament Match", "Confirmed", todayStr);
    insertBooking.run("b-3", "Alex Mercer", "C4", "Court 4 (Premium)", "18:00", "1.5 Hours", "Doubles Practice", "Confirmed", todayStr);
  }

  // Pre-seed inventory
  const inventoryCountResult = db.prepare("SELECT COUNT(*) as count FROM inventory").get() as any;
  if (!inventoryCountResult || inventoryCountResult.count === 0) {
    const insertInventory = db.prepare(`
      INSERT INTO inventory (id, name, category, stockLevel, sku, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertInventory.run("i-1", "Pro Racket V2", "Rackets", 24, "RC-001", "In Stock");
    insertInventory.run("i-2", "Shuttlecocks (Tubes)", "Consumables", 3, "SC-T77", "Low Stock");
    insertInventory.run("i-3", "Overgrips (Pack of 3)", "Grips", 56, "GR-003", "In Stock");
  }

  // Pre-seed courts
  const courtsCountResult = db.prepare("SELECT COUNT(*) as count FROM courts").get() as any;
  if (!courtsCountResult || courtsCountResult.count === 0) {
    const insertCourt = db.prepare(`
      INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)
    `);
    insertCourt.run("C1", "Court 1", 1, "Available");
    insertCourt.run("C2", "Court 2", 0, "Available");
    insertCourt.run("C3", "Court 3", 0, "Available");
    insertCourt.run("C4", "Court 4", 1, "Available");
    insertCourt.run("C5", "Court 5", 0, "Available");
    insertCourt.run("C6", "Court 6", 0, "Available");
  }

  // Pre-seed activities
  const activityCountResult = db.prepare("SELECT COUNT(*) as count FROM activities").get() as any;
  if (!activityCountResult || activityCountResult.count === 0) {
    const insertActivity = db.prepare(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `);
    const now = Date.now();
    insertActivity.run("a-1", "Won a match against David K. (21-18, 21-15)", "emoji_events", now - 2 * 60 * 60 * 1000);
    insertActivity.run("a-2", "Booked a session for Thursday evening on Court 4.", "bookmark_added", now - 24 * 60 * 60 * 1000);
    insertActivity.run("a-3", "Renewed Pro Membership for 3 months.", "payments", now - 3 * 24 * 60 * 60 * 1000);
  }
}

// MySQL Database Setup
async function initMysqlDb(pool: any) {
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS profile (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        membership VARCHAR(255),
        bio TEXT,
        avatar TEXT,
        matchesPlayed INT,
        winRate INT,
        speed INT,
        stamina INT,
        accuracy INT,
        agility INT
      );
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) UNIQUE,
        password VARCHAR(255),
        role VARCHAR(50),
        profileId VARCHAR(255),
        FOREIGN KEY (profileId) REFERENCES profile(id)
      );
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(255) PRIMARY KEY,
        playerName VARCHAR(255),
        courtId VARCHAR(50),
        courtName VARCHAR(255),
        startTime VARCHAR(50),
        duration VARCHAR(50),
        type VARCHAR(255),
        status VARCHAR(50),
        bookingDate VARCHAR(50)
      );
    `);

    try {
      await pool.execute("ALTER TABLE bookings ADD COLUMN bookingDate VARCHAR(50);");
    } catch (e) {}

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        category VARCHAR(255),
        stockLevel INT,
        sku VARCHAR(255),
        status VARCHAR(50)
      );
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS courts (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255),
        isPremium TINYINT(1) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Available'
      );
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS activities (
        id VARCHAR(255) PRIMARY KEY,
        description TEXT,
        icon VARCHAR(255),
        createdAt BIGINT
      );
    `);

    // Pre-seed profiles
    const [profileRows] = await pool.execute("SELECT COUNT(*) as count FROM profile");
    const profileCount = (profileRows as any)[0]?.count || 0;
    if (profileCount === 0) {
      await pool.execute(
        `INSERT INTO profile (id, name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          "default",
          "Alex Mercer",
          "Pro Member",
          "Aggressive baseline player. Focus on stamina and shot accuracy. Managing team 'Sigma Strikers'.",
          "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
          142,
          68,
          85,
          90,
          75,
          80,
        ]
      );

      await pool.execute(
        `INSERT INTO profile (id, name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          "admin",
          "Arena Admin",
          "Staff Admin",
          "Chief administrator for Sigma Arena. Oversees bookings, equipment inventory, and player membership status.",
          "https://lh3.googleusercontent.com/aida-public/AB6AXuD2a4tJyQghEBhkZ2w6e4ON4qH4CPxEV_7QmH-KPzGkrykXp1yeKfNZ6LEUB-zlDasYXRSrDNeKzWC9fo3P5IcrNyZxLqz8RbHx_lSb9OVNe32oc8VBmPZ0TQfi0stYdz6YroA2zv5dAUHt_52ElaYmbYzNwVfweZimXGjr46swSNmzgWGcp-53UsaMjgxTGIC-98gSdiBU-iHWRscDsAc8FI0hEtBXsbbTIoUu5K2CTSlCzCY4dR6BVyRhyTuR8nBw-NJPuxAtwYrN",
          0,
          0,
          95,
          95,
          95,
          95,
        ]
      );
    }

    // Pre-seed users
    const [userRows] = await pool.execute("SELECT COUNT(*) as count FROM users");
    const userCount = (userRows as any)[0]?.count || 0;
    if (userCount === 0) {
      await pool.execute(
        `INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)`,
        ["u-1", "admin", hashPassword("admin123"), "admin", "admin"]
      );
      await pool.execute(
        `INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)`,
        ["u-2", "player", hashPassword("player123"), "user", "default"]
      );
    }

    // Pre-seed bookings
    const [bookingRows] = await pool.execute("SELECT COUNT(*) as count FROM bookings");
    const bookingCount = (bookingRows as any)[0]?.count || 0;
    if (bookingCount === 0) {
      const todayStr = new Date().toISOString().split("T")[0];
      await pool.execute(
        `INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ["b-1", "Team Alpha", "C1", "Court 1 (Premium)", "14:00", "2 Hours", "Team Training", "Confirmed", todayStr]
      );
      await pool.execute(
        `INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ["b-2", "Local Tourney", "C2", "Court 2", "15:00", "3 Hours", "Tournament Match", "Confirmed", todayStr]
      );
      await pool.execute(
        `INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ["b-3", "Alex Mercer", "C4", "Court 4 (Premium)", "18:00", "1.5 Hours", "Doubles Practice", "Confirmed", todayStr]
      );
    }

    // Pre-seed inventory
    const [inventoryRows] = await pool.execute("SELECT COUNT(*) as count FROM inventory");
    const inventoryCount = (inventoryRows as any)[0]?.count || 0;
    if (inventoryCount === 0) {
      await pool.execute(
        `INSERT INTO inventory (id, name, category, stockLevel, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
        ["i-1", "Pro Racket V2", "Rackets", 24, "RC-001", "In Stock"]
      );
      await pool.execute(
        `INSERT INTO inventory (id, name, category, stockLevel, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
        ["i-2", "Shuttlecocks (Tubes)", "Consumables", 3, "SC-T77", "Low Stock"]
      );
      await pool.execute(
        `INSERT INTO inventory (id, name, category, stockLevel, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
        ["i-3", "Overgrips (Pack of 3)", "Grips", 56, "GR-003", "In Stock"]
      );
    }

    // Pre-seed courts
    const [courtRows] = await pool.execute("SELECT COUNT(*) as count FROM courts");
    const courtCount = (courtRows as any)[0]?.count || 0;
    if (courtCount === 0) {
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C1", "Court 1", 1, "Available"]);
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C2", "Court 2", 0, "Available"]);
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C3", "Court 3", 0, "Available"]);
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C4", "Court 4", 1, "Available"]);
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C5", "Court 5", 0, "Available"]);
      await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", ["C6", "Court 6", 0, "Available"]);
    }

    // Pre-seed activities
    const [activityRows] = await pool.execute("SELECT COUNT(*) as count FROM activities");
    const activityCount = (activityRows as any)[0]?.count || 0;
    if (activityCount === 0) {
      const now = Date.now();
      await pool.execute(
        `INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)`,
        ["a-1", "Won a match against David K. (21-18, 21-15)", "emoji_events", now - 2 * 60 * 60 * 1000]
      );
      await pool.execute(
        `INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)`,
        ["a-2", "Booked a session for Thursday evening on Court 4.", "bookmark_added", now - 24 * 60 * 60 * 1000]
      );
      await pool.execute(
        `INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)`,
        ["a-3", "Renewed Pro Membership for 3 months.", "payments", now - 3 * 24 * 60 * 60 * 1000]
      );
    }
  } catch (err) {
    console.error("Failed to initialize MySQL database tables/data:", err);
  }
}
