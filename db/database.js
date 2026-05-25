import { Platform } from 'react-native';

let db = null;

export function initDatabase() {
  if (Platform.OS === 'web') return;
  const SQLite = require('expo-sqlite');
  db = SQLite.openDatabaseSync('mealplanner.db');
  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      servings INTEGER NOT NULL DEFAULT 1,
      is_flexible INTEGER NOT NULL DEFAULT 0,
      tags TEXT DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      quantity TEXT NOT NULL,
      unit TEXT DEFAULT '',
      is_optional INTEGER NOT NULL DEFAULT 0,
      aisle_id INTEGER DEFAULT NULL,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS aisles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS weeks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_date TEXT NOT NULL,
      is_current INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS menu_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_id INTEGER NOT NULL,
      day INTEGER NOT NULL,
      meal TEXT NOT NULL CHECK(meal IN ('midi', 'soir')),
      recipe_id INTEGER DEFAULT NULL,
      is_leftover INTEGER NOT NULL DEFAULT 0,
      is_free_slot INTEGER NOT NULL DEFAULT 0,
      leftover_of_slot_id INTEGER DEFAULT NULL,
      FOREIGN KEY (week_id) REFERENCES weeks(id) ON DELETE CASCADE,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS slot_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slot_id INTEGER NOT NULL,
      ingredient_id INTEGER NOT NULL,
      included INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (slot_id) REFERENCES menu_slots(id) ON DELETE CASCADE,
      FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shopping_list (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_id INTEGER NOT NULL,
      ingredient_id INTEGER DEFAULT NULL,
      name TEXT NOT NULL,
      quantity TEXT DEFAULT '',
      unit TEXT DEFAULT '',
      aisle_id INTEGER DEFAULT NULL,
      is_checked INTEGER NOT NULL DEFAULT 0,
      is_manual INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (week_id) REFERENCES weeks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS extra_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS extras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      default_quantity TEXT DEFAULT '',
      default_unit TEXT DEFAULT '',
      FOREIGN KEY (category_id) REFERENCES extra_categories(id) ON DELETE CASCADE
    );
  `);
}

export function getDb() {
  return db;
}