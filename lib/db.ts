import { DatabaseSync } from "node:sqlite";
import path from "path";
import crypto from "crypto";
import { ProfileSeeder } from "./seeders/ProfileSeeder";
import { AdminSeeder } from "./seeders/AdminSeeder";
import { BookingSeeder } from "./seeders/BookingSeeder";
import { InventorySeeder } from "./seeders/InventorySeeder";
import { CourtSeeder } from "./seeders/CourtSeeder";
import { ActivitySeeder } from "./seeders/ActivitySeeder";

// We dynamically require mysql2 to avoid import crashes in environments that only run SQLite
const mysql = require("mysql2/promise");

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

const profileSeeder = new ProfileSeeder();
const adminSeeder = new AdminSeeder();
const bookingSeeder = new BookingSeeder();
const inventorySeeder = new InventorySeeder();
const courtSeeder = new CourtSeeder();
const activitySeeder = new ActivitySeeder();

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

  const profileSeeds = profileSeeder.seed();
  const userSeeds = adminSeeder.seed();
  const bookingSeeds = bookingSeeder.seed();
  const inventorySeeds = inventorySeeder.seed();
  const courtSeeds = courtSeeder.seed();
  const activitySeeds = activitySeeder.seed();

  // Pre-seed profiles
  const profileCountResult = db.prepare("SELECT COUNT(*) as count FROM profile").get() as any;
  if (!profileCountResult || profileCountResult.count === 0) {
    const insertProfile = db.prepare(`
      INSERT INTO profile (id, name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    profileSeeds.forEach((profile) => {
      insertProfile.run(
        profile.id,
        profile.name,
        profile.membership,
        profile.bio,
        profile.avatar,
        profile.matchesPlayed,
        profile.winRate,
        profile.speed,
        profile.stamina,
        profile.accuracy,
        profile.agility
      );
    });
  }

  // Pre-seed users
  const userCountResult = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
  if (!userCountResult || userCountResult.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)
    `);
    userSeeds.forEach((user) => {
      insertUser.run(user.id, user.username, hashPassword(user.password), user.role, user.profileId);
    });
  }

  // Pre-seed bookings
  const bookingCountResult = db.prepare("SELECT COUNT(*) as count FROM bookings").get() as any;
  if (!bookingCountResult || bookingCountResult.count === 0) {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    bookingSeeds.forEach((booking) => {
      const bookingDate = booking.bookingDate || new Date().toISOString().split("T")[0];
      insertBooking.run(
        booking.id,
        booking.playerName,
        booking.courtId,
        booking.courtName,
        booking.startTime,
        booking.duration,
        booking.type,
        booking.status,
        bookingDate
      );
    });
  }

  // Pre-seed inventory
  const inventoryCountResult = db.prepare("SELECT COUNT(*) as count FROM inventory").get() as any;
  if (!inventoryCountResult || inventoryCountResult.count === 0) {
    const insertInventory = db.prepare(`
      INSERT INTO inventory (id, name, category, stockLevel, sku, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    inventorySeeds.forEach((item) => {
      insertInventory.run(item.id, item.name, item.category, item.stockLevel, item.sku, item.status);
    });
  }

  // Pre-seed courts
  const courtsCountResult = db.prepare("SELECT COUNT(*) as count FROM courts").get() as any;
  if (!courtsCountResult || courtsCountResult.count === 0) {
    const insertCourt = db.prepare(`
      INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)
    `);
    courtSeeds.forEach((court) => {
      insertCourt.run(court.id, court.name, court.isPremium, court.status);
    });
  }

  // Pre-seed activities
  const activityCountResult = db.prepare("SELECT COUNT(*) as count FROM activities").get() as any;
  if (!activityCountResult || activityCountResult.count === 0) {
    const insertActivity = db.prepare(`
      INSERT INTO activities (id, description, icon, createdAt)
      VALUES (?, ?, ?, ?)
    `);
    activitySeeds.forEach((activity) => {
      insertActivity.run(activity.id, activity.description, activity.icon, activity.createdAt);
    });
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

    const profileSeeds = profileSeeder.seed();
    const userSeeds = adminSeeder.seed();
    const bookingSeeds = bookingSeeder.seed();
    const inventorySeeds = inventorySeeder.seed();
    const courtSeeds = courtSeeder.seed();
    const activitySeeds = activitySeeder.seed();

    // Pre-seed profiles
    const [profileRows] = await pool.execute("SELECT COUNT(*) as count FROM profile");
    const profileCount = (profileRows as any)[0]?.count || 0;
    if (profileCount === 0) {
      for (const profile of profileSeeds) {
        await pool.execute(
          `INSERT INTO profile (id, name, membership, bio, avatar, matchesPlayed, winRate, speed, stamina, accuracy, agility)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            profile.id,
            profile.name,
            profile.membership,
            profile.bio,
            profile.avatar,
            profile.matchesPlayed,
            profile.winRate,
            profile.speed,
            profile.stamina,
            profile.accuracy,
            profile.agility,
          ]
        );
      }
    }

    // Pre-seed users
    const [userRows] = await pool.execute("SELECT COUNT(*) as count FROM users");
    const userCount = (userRows as any)[0]?.count || 0;
    if (userCount === 0) {
      for (const user of userSeeds) {
        await pool.execute(
          `INSERT INTO users (id, username, password, role, profileId) VALUES (?, ?, ?, ?, ?)`,
          [user.id, user.username, hashPassword(user.password), user.role, user.profileId]
        );
      }
    }

    // Pre-seed bookings
    const [bookingRows] = await pool.execute("SELECT COUNT(*) as count FROM bookings");
    const bookingCount = (bookingRows as any)[0]?.count || 0;
    if (bookingCount === 0) {
      for (const booking of bookingSeeds) {
        const bookingDate = booking.bookingDate || new Date().toISOString().split("T")[0];
        await pool.execute(
          `INSERT INTO bookings (id, playerName, courtId, courtName, startTime, duration, type, status, bookingDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [booking.id, booking.playerName, booking.courtId, booking.courtName, booking.startTime, booking.duration, booking.type, booking.status, bookingDate]
        );
      }
    }

    // Pre-seed inventory
    const [inventoryRows] = await pool.execute("SELECT COUNT(*) as count FROM inventory");
    const inventoryCount = (inventoryRows as any)[0]?.count || 0;
    if (inventoryCount === 0) {
      for (const item of inventorySeeds) {
        await pool.execute(
          `INSERT INTO inventory (id, name, category, stockLevel, sku, status) VALUES (?, ?, ?, ?, ?, ?)`,
          [item.id, item.name, item.category, item.stockLevel, item.sku, item.status]
        );
      }
    }

    // Pre-seed courts
    const [courtRows] = await pool.execute("SELECT COUNT(*) as count FROM courts");
    const courtCount = (courtRows as any)[0]?.count || 0;
    if (courtCount === 0) {
      for (const court of courtSeeds) {
        await pool.execute("INSERT INTO courts (id, name, isPremium, status) VALUES (?, ?, ?, ?)", [court.id, court.name, court.isPremium, court.status]);
      }
    }

    // Pre-seed activities
    const [activityRows] = await pool.execute("SELECT COUNT(*) as count FROM activities");
    const activityCount = (activityRows as any)[0]?.count || 0;
    if (activityCount === 0) {
      for (const activity of activitySeeds) {
        await pool.execute(
          `INSERT INTO activities (id, description, icon, createdAt) VALUES (?, ?, ?, ?)`,
          [activity.id, activity.description, activity.icon, activity.createdAt]
        );
      }
    }
  } catch (err) {
    console.error("Failed to initialize MySQL database tables/data:", err);
  }
}
