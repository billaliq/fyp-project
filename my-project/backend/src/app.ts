import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { setRoutes } from './routes/index';
import { errorHandler } from './middleware/index';
import { ProposalSubmission } from './types/proposal';
import { User } from './types/user';
import { saveProposal, getProposals, updateProposalStatus, updateSupervisorEvaluation, updateSupervisorAssignment, getUserByEmail } from './services/db';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- File upload setup for student → coordinator submissions ---

// Define where uploaded proposal files will be stored
const uploadsRoot = path.join(__dirname, '..', 'uploads');
const proposalsUploadPath = path.join(uploadsRoot, 'proposals');

// Ensure the upload directory exists
fs.mkdirSync(proposalsUploadPath, { recursive: true });

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, proposalsUploadPath);
    },
    filename: (_req, file, cb) => {
        const timestamp = Date.now();
        const safeOriginalName = file.originalname.replace(/\s+/g, '_');
        cb(null, `${timestamp}-${safeOriginalName}`);
    }
});

const upload = multer({ storage });

// Endpoint for students to submit proposal files to the coordinator
app.post('/api/proposals', upload.single('proposalFile'), (req, res) => {
    try {
        const { proposalTitle, proposalNotes, studentName, coordinatorName } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Proposal file is required' });
        }

        if (!proposalTitle) {
            return res.status(400).json({ error: 'Proposal title is required' });
        }

        const baseSubmission: Omit<ProposalSubmission, 'id'> = {
            studentName: studentName || 'Unknown Student',
            proposalTitle,
            notes: proposalNotes,
            coordinatorName: coordinatorName || 'Prof. Michael Chen',
            fileName: req.file.filename,
            originalFileName: req.file.originalname,
            submittedAt: new Date().toISOString(),
            status: 'pending',
            coordinatorComment: null,
            reviewedAt: null,
            supervisorMarks: null,
            supervisorNotes: null,
            supervisorName: null
        };

        const saved = saveProposal(baseSubmission);

        return res.status(201).json({
            message: 'Proposal submitted successfully and sent to coordinator',
            data: saved
        });
    } catch (error) {
        console.error('Error handling proposal submission:', error);
        return res.status(500).json({ error: 'Failed to submit proposal' });
    }
});

// Endpoint for coordinators to fetch submitted proposals
app.get('/api/proposals', (req, res) => {
    const { studentName } = req.query;
    const proposals = getProposals(typeof studentName === 'string' ? studentName : undefined);
    return res.json({ data: proposals });
});

// Endpoint for coordinators to approve/decline a proposal
app.put('/api/proposals/:id/review', (req, res) => {
    const { id } = req.params;
    const { status, coordinatorComment } = req.body;

    if (status !== 'approved' && status !== 'rejected') {
        return res.status(400).json({ error: 'Invalid status. Use \"approved\" or \"rejected\".' });
    }

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
        return res.status(400).json({ error: 'Invalid proposal id' });
    }

    const updated = updateProposalStatus(numericId, status, coordinatorComment);
    if (!updated) {
        return res.status(404).json({ error: 'Proposal not found' });
    }

    return res.json({
        message: `Proposal ${status} successfully`,
        data: updated
    });
});

// Endpoint for supervisors to assign marks / notes
app.put('/api/proposals/:id/supervisor', (req, res) => {
    const { id } = req.params;
    const { marks, notes } = req.body;

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
        return res.status(400).json({ error: 'Invalid proposal id' });
    }

    const numericMarks =
        marks === null || marks === undefined || marks === ''
            ? null
            : Number(marks);

    if (numericMarks !== null && (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > 100)) {
        return res.status(400).json({ error: 'Marks must be between 0 and 100.' });
    }

    const updated = updateSupervisorEvaluation(numericId, numericMarks, notes);
    if (!updated) {
        return res.status(404).json({ error: 'Proposal not found' });
    }

    return res.json({
        message: 'Supervisor evaluation saved successfully',
        data: updated
    });
});

// Endpoint for coordinator to assign a supervisor to a proposal
app.put('/api/proposals/:id/supervisor-assign', (req, res) => {
    const { id } = req.params;
    const { supervisorName } = req.body;

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
        return res.status(400).json({ error: 'Invalid proposal id' });
    }

    const name =
        typeof supervisorName === 'string' && supervisorName.trim().length > 0
            ? supervisorName.trim()
            : null;

    const updated = updateSupervisorAssignment(numericId, name);
    if (!updated) {
        return res.status(404).json({ error: 'Proposal not found' });
    }

    return res.json({
        message: name ? 'Supervisor assigned successfully' : 'Supervisor cleared successfully',
        data: updated
    });
});

// Simple login endpoint for all roles
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = getUserByEmail(email);
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password: _pwd, ...safeUser } = user as User;

    return res.json({
        message: 'Login successful',
        user: safeUser
    });
});

// Serve static files (CSS, JS, images, etc.) from frontend (two levels up)
// __dirname is `.../backend/src` so go up two levels to project root, then to `frontend`
const frontendStatic = path.join(__dirname, '..', '..', 'frontend');
app.use(express.static(frontendStatic));

// Serve uploaded proposal files so coordinators can download/review them
app.use('/uploads', express.static(uploadsRoot));

// Set views to frontend pages folder (useful if rendering or for explicit view path)
app.set('views', path.join(__dirname, '..', '..', 'frontend', 'pages'));

// Set up API routes under /api
setRoutes(app);

// Error handling middleware
app.use(errorHandler);

// Serve index.html for all unmatched routes (SPA support)
app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', '..', 'frontend', 'pages', 'index.html'));
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Proposal uploads directory: ${proposalsUploadPath}`);
});

export default app;