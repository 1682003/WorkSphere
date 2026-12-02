import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

const dataDirectory = path.join(process.cwd(), ".data");

if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
}

const databasePath = path.join(dataDirectory, "worksphere.db");

const globalForDatabase = globalThis as typeof globalThis & {
    worksphereDb?: Database.Database;
};

const db =
    globalForDatabase.worksphereDb ??
    new Database(databasePath);

globalForDatabase.worksphereDb = db;

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Not Started',
        priority TEXT NOT NULL DEFAULT 'Medium',
        progress INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        project TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'Medium',
        status TEXT NOT NULL DEFAULT 'Pending',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`);
const projectColumns = db
    .prepare("PRAGMA table_info(projects)")
    .all() as Array<{ name: string }>;

if (!projectColumns.some((column) => column.name === "version")) {
    db.exec("ALTER TABLE projects ADD COLUMN version INTEGER NOT NULL DEFAULT 1");
}

// Safely add assignment support to existing databases.
const taskColumns = db
    .prepare("PRAGMA table_info(tasks)")
    .all() as Array<{ name: string }>;

if (!taskColumns.some((column) => column.name === "assigned_to")) {
    db.exec(`
        ALTER TABLE tasks
        ADD COLUMN assigned_to TEXT DEFAULT NULL
    `);
}
// Add optimistic concurrency support to existing tasks.
const refreshedTaskColumns = db
    .prepare("PRAGMA table_info(tasks)")
    .all() as Array<{ name: string }>;

if (!refreshedTaskColumns.some((column) => column.name === "version")) {
    db.exec(
        "ALTER TABLE tasks ADD COLUMN version INTEGER NOT NULL DEFAULT 1"
    );
}

// Maintain an audit trail for task changes.
db.exec(`
    CREATE TABLE IF NOT EXISTS task_activity (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        actor_email TEXT NOT NULL,
        action TEXT NOT NULL,
        old_value TEXT,
        new_value TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_task_activity_task_id
    ON task_activity(task_id);
`);

const projectCount = db
    .prepare("SELECT COUNT(*) AS count FROM projects")
    .get() as { count: number };

if (projectCount.count === 0) {
    const insertProject = db.prepare(`
        INSERT INTO projects (name, description, status, priority, progress)
        VALUES (?, ?, ?, ?, ?)
    `);

    const seedProjects = db.transaction(() => {
        insertProject.run(
            "Website Redesign",
            "Redesign the company website and improve user experience.",
            "In Progress",
            "High",
            75
        );

        insertProject.run(
            "Mobile Application",
            "Develop a new mobile application for customers.",
            "In Progress",
            "Medium",
            45
        );

        insertProject.run(
            "Marketing Campaign",
            "Plan and execute the upcoming marketing campaign.",
            "Completed",
            "Low",
            100
        );
    });

    seedProjects();
}

const taskCount = db
    .prepare("SELECT COUNT(*) AS count FROM tasks")
    .get() as { count: number };

if (taskCount.count === 0) {
    const insertTask = db.prepare(`
        INSERT INTO tasks (title, project, priority, status)
        VALUES (?, ?, ?, ?)
    `);

    const seedTasks = db.transaction(() => {
        insertTask.run(
            "Complete homepage design",
            "Website Redesign",
            "High",
            "In Progress"
        );

        insertTask.run(
            "Fix authentication issues",
            "Mobile Application",
            "High",
            "Pending"
        );

        insertTask.run(
            "Review marketing strategy",
            "Marketing Campaign",
            "Medium",
            "Completed"
        );

        insertTask.run(
            "Update dashboard components",
            "Website Redesign",
            "Medium",
            "In Progress"
        );
    });

    seedTasks();
}

export default db;