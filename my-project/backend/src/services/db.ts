import path from 'path';
import Database from 'better-sqlite3';
import { ProposalSubmission } from '../types/proposal';
import { User } from '../types/user';

// Database file in backend root (../.. from src/services)
const dbPath = path.join(__dirname, '..', '..', 'fyp-data.db');

const db = new Database(dbPath);

// Initialize tables if they don't exist
db.exec(`
CREATE TABLE IF NOT EXISTS proposals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    studentName TEXT NOT NULL,
    proposalTitle TEXT NOT NULL,
    notes TEXT,
    coordinatorName TEXT NOT NULL,
    fileName TEXT NOT NULL,
    originalFileName TEXT NOT NULL,
    submittedAt TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    coordinatorComment TEXT,
    reviewedAt TEXT,
    supervisorMarks REAL,
    supervisorNotes TEXT,
    supervisorName TEXT
);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL
);
`);

// Simple migrations for older DBs that might not have new columns yet
try {
    db.exec(`ALTER TABLE proposals ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';`);
} catch {
    // Column already exists - ignore
}

try {
    db.exec(`ALTER TABLE proposals ADD COLUMN coordinatorComment TEXT;`);
} catch {
    // Column already exists - ignore
}

try {
    db.exec(`ALTER TABLE proposals ADD COLUMN reviewedAt TEXT;`);
} catch {
    // Column already exists - ignore
}

try {
    db.exec(`ALTER TABLE proposals ADD COLUMN supervisorMarks REAL;`);
} catch {
    // Column already exists - ignore
}

try {
    db.exec(`ALTER TABLE proposals ADD COLUMN supervisorNotes TEXT;`);
} catch {
    // Column already exists - ignore
}

try {
    db.exec(`ALTER TABLE proposals ADD COLUMN supervisorName TEXT;`);
} catch {
    // Column already exists - ignore
}

// Seed default users (for demo) if users table is empty
const userCountRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (!userCountRow || userCountRow.count === 0) {
    const seedUsers: Array<Omit<User, 'id'>> = [
        {
            name: 'Current Student',
            email: 'student@example.com',
            password: 'student123',
            role: 'student'
        },
        {
            name: 'Dr. Sarah Supervisor',
            email: 'supervisor@example.com',
            password: 'supervisor123',
            role: 'supervisor'
        },
        {
            name: 'Prof. Michael Coordinator',
            email: 'coordinator@example.com',
            password: 'coordinator123',
            role: 'coordinator'
        },
        {
            name: 'Panel Head User',
            email: 'panel@example.com',
            password: 'panel123',
            role: 'panel'
        }
    ];

    const insertUser = db.prepare(`
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    `);

    const insertMany = db.transaction((users: Array<Omit<User, 'id'>>) => {
        for (const u of users) {
            insertUser.run(u.name, u.email, u.password, u.role);
        }
    });

    insertMany(seedUsers);
}

export function saveProposal(submission: Omit<ProposalSubmission, 'id'>): ProposalSubmission {
    const stmt = db.prepare(`
        INSERT INTO proposals (
            studentName,
            proposalTitle,
            notes,
            coordinatorName,
            fileName,
            originalFileName,
            submittedAt,
            status,
        coordinatorComment,
        reviewedAt,
        supervisorMarks,
        supervisorNotes,
        supervisorName
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
        submission.studentName,
        submission.proposalTitle,
        submission.notes ?? null,
        submission.coordinatorName,
        submission.fileName,
        submission.originalFileName,
        submission.submittedAt,
        submission.status,
        submission.coordinatorComment ?? null,
        submission.reviewedAt ?? null,
        submission.supervisorMarks ?? null,
        submission.supervisorNotes ?? null,
        submission.supervisorName ?? null
    );

    return {
        id: Number(info.lastInsertRowid),
        ...submission
    };
}

export function getProposals(studentName?: string): ProposalSubmission[] {
    if (studentName) {
        const rows = db
            .prepare('SELECT * FROM proposals WHERE studentName = ? ORDER BY submittedAt DESC')
            .all(studentName);
        return rows as ProposalSubmission[];
    }

    const rows = db.prepare('SELECT * FROM proposals ORDER BY submittedAt DESC').all();
    return rows as ProposalSubmission[];
}

export function updateProposalStatus(
    id: number,
    status: 'approved' | 'rejected',
    coordinatorComment?: string
): ProposalSubmission | null {
    const reviewedAt = new Date().toISOString();

    const stmt = db.prepare(`
        UPDATE proposals
        SET status = ?,
            coordinatorComment = ?,
            reviewedAt = ?
        WHERE id = ?
    `);

    const info = stmt.run(status, coordinatorComment ?? null, reviewedAt, id);

    if (info.changes === 0) {
        return null;
    }

    const row = db.prepare('SELECT * FROM proposals WHERE id = ?').get(id);
    return row as ProposalSubmission;
}

export function updateSupervisorEvaluation(
    id: number,
    marks: number | null,
    notes?: string
): ProposalSubmission | null {
    const stmt = db.prepare(`
        UPDATE proposals
        SET supervisorMarks = ?,
            supervisorNotes = ?
        WHERE id = ?
    `);

    const info = stmt.run(marks, notes ?? null, id);

    if (info.changes === 0) {
        return null;
    }

    const row = db.prepare('SELECT * FROM proposals WHERE id = ?').get(id);
    return row as ProposalSubmission;
}

export function updateSupervisorAssignment(
    id: number,
    supervisorName: string | null
): ProposalSubmission | null {
    const stmt = db.prepare(`
        UPDATE proposals
        SET supervisorName = ?
        WHERE id = ?
    `);

    const info = stmt.run(supervisorName, id);

    if (info.changes === 0) {
        return null;
    }

    const row = db.prepare('SELECT * FROM proposals WHERE id = ?').get(id);
    return row as ProposalSubmission;
}

// ---- Users / authentication helpers ----

export function getUserByEmail(email: string): User | null {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    return (row as User) || null;
}



