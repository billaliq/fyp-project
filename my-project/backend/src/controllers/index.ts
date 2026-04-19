import { Request, Response } from 'express';

export class IndexController {
    getIndex(req: Request, res: Response) {
        res.json({ message: 'Welcome to the FYP Management System API!' });
    }
}