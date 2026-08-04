import { Router } from 'express';
import { listUsers } from '../controllers/devUserController';
import { deleteScavengerHuntCompletion } from '../controllers/scavengerHuntCompletionController';

const devUserRoutes = Router();

devUserRoutes.get('/users', listUsers);
devUserRoutes.delete('/scavenger-hunt/completions/:id', deleteScavengerHuntCompletion);

export { devUserRoutes };
