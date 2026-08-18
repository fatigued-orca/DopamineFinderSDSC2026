import { Router } from 'express';
import { listUsers } from '../controllers/devUserController';
import { deleteScavengerHuntCompletion } from '../controllers/scavengerHuntController';
import { getAllLeaderboardCohorts } from '../controllers/leaderboardCohortController';

const devUserRoutes = Router();

devUserRoutes.get('/users', listUsers);
devUserRoutes.delete('/scavenger-hunt/completions/:id', deleteScavengerHuntCompletion);
devUserRoutes.get('/cohorts', getAllLeaderboardCohorts);

export { devUserRoutes };
