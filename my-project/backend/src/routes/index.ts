import { Router, Express, Request, Response } from 'express';
import { IndexController } from '../controllers/index';
import path from 'path';

const router = Router();
const indexController = new IndexController();

export const setRoutes = (app: Express) => {
    // API routes
    app.use('/api', router);
    router.get('/', indexController.getIndex.bind(indexController));

    // Resolve frontend pages directory relative to this source file
    // __dirname is `.../backend/src/routes` so go up three levels to reach project root then `frontend/pages`
    const frontendPath = path.join(__dirname, '..', '..', '..', 'frontend', 'pages');

    // Page routes - serve individual pages
    app.get('/student', (req: Request, res: Response) => {
        res.sendFile(path.join(frontendPath, 'student.html'));
    });
    app.get('/faculty', (req: Request, res: Response) => {
        res.sendFile(path.join(frontendPath, 'faculty.html'));
    });
    app.get('/coordinator', (req: Request, res: Response) => {
        res.sendFile(path.join(frontendPath, 'coordinator.html'));
    });
    app.get('/panel', (req: Request, res: Response) => {
        res.sendFile(path.join(frontendPath, 'panel.html'));
    });
};