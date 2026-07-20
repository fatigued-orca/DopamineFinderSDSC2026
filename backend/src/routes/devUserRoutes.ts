import { Router } from 'express';
import { listUsers } from '../controllers/devUserController';

const devUserRoutes = Router();

devUserRoutes.get('/users', listUsers);

export { devUserRoutes };
