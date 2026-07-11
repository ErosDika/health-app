import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import { initDatabase } from "./schema";
import { DatabaseLike } from "./types";

const STORAGE_KEY = "fitness_tracker_sqlite_v1";
const WASM_CDN = "https://sql.js.org/dist/sql-wasm.wasm";

let sqlPromise: Promise<SqlJsStatic> | null = null;

const loadSqlJs = () => {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({ locateFile: () => WASM_CDN });
  }
  return sqlPromise;
};

const persistDatabase = (db: Database) => {
  const data = db.export();
  const binary = Array.from(data, (byte) => String.fromCharCode(byte)).join("");
  localStorage.setItem(STORAGE_KEY, btoa(binary));
};

const loadPersistedDatabase = async (SQL: SqlJsStatic) => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return new SQL.Database();
  const binary = Uint8Array.from(atob(saved), (char) => char.charCodeAt(0));
  return new SQL.Database(binary);
};

const createWebDatabase = (db: Database): DatabaseLike => ({
  async execAsync(source: string) {
    db.exec(source);
    persistDatabase(db);
  },

  async runAsync(source: string, ...params: unknown[]) {
    db.run(source, params as (string | number | null)[]);
    const idResult = db.exec("SELECT last_insert_rowid() AS id");
    const lastInsertRowId = Number(idResult[0]?.values?.[0]?.[0] ?? 0);
    persistDatabase(db);
    return { lastInsertRowId, changes: db.getRowsModified() };
  },

  async getFirstAsync<T>(source: string, ...params: unknown[]) {
    const stmt = db.prepare(source);
    try {
      if (params.length) {
        stmt.bind(params as (string | number | null)[]);
      }
      if (!stmt.step()) return null;
      return stmt.getAsObject() as T;
    } finally {
      stmt.free();
    }
  },

  async getAllAsync<T>(source: string, ...params: unknown[]) {
    const stmt = db.prepare(source);
    try {
      if (params.length) {
        stmt.bind(params as (string | number | null)[]);
      }
      const rows: T[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as T);
      }
      return rows;
    } finally {
      stmt.free();
    }
  },
});

const WebDatabaseContext = createContext<DatabaseLike | null>(null);

export const useWebDatabaseContext = () => {
  const context = useContext(WebDatabaseContext);
  if (!context) {
    throw new Error("useWebDatabaseContext must be used within WebDatabaseProvider");
  }
  return context;
};

export const WebDatabaseProvider = ({ children }: { children: ReactNode }) => {
  const [database, setDatabase] = useState<DatabaseLike | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let rawDb: Database | null = null;

    const setup = async () => {
      try {
        const SQL = await loadSqlJs();
        rawDb = await loadPersistedDatabase(SQL);
        const adapter = createWebDatabase(rawDb);
        await initDatabase(adapter);
        if (active) setDatabase(adapter);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to initialize web database");
      }
    };

    setup();

    return () => {
      active = false;
      rawDb?.close();
    };
  }, []);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Database error</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!database) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading your data...</Text>
      </View>
    );
  }

  return <WebDatabaseContext.Provider value={database}>{children}</WebDatabaseContext.Provider>;
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb", padding: 24 },
  loadingText: { marginTop: 12, color: "#6b7280" },
  errorTitle: { fontSize: 18, fontWeight: "700", color: "#111827", marginBottom: 8 },
  errorText: { color: "#6b7280", textAlign: "center" },
});
