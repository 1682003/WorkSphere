import db from "./db";

db.exec(`
    CREATE TABLE IF NOT EXISTS auth_sessions (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        role TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        revoked_at TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS auth_refresh_tokens (
        token_hash TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        used_at TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id)
            REFERENCES auth_sessions(id)
            ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_auth_refresh_session
    ON auth_refresh_tokens(session_id);

    CREATE INDEX IF NOT EXISTS idx_auth_session_email
    ON auth_sessions(email);
`);

export default db;