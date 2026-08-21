import { Router } from 'express';
import { listUsers } from '../controllers/devUserController';
import {
  deleteScavengerHuntCompletion,
  getAllChallenges,
  getAllCompletions,
} from '../controllers/scavengerHuntController';
import { getAllLeaderboardCohorts } from '../controllers/leaderboardCohortController';
import { listAllShipmentsHandler } from '../controllers/shipmentController';
import { trainingNoteRoutes } from './trainingNoteRoutes';

const devUserRoutes = Router();

devUserRoutes.get('/users', listUsers);
devUserRoutes.get('/cohorts', getAllLeaderboardCohorts);

// Dev convenience — lists every shipment in the DB, for spot-checking seeded
// data without knowing a tracking number up front.
devUserRoutes.get('/shipments', listAllShipmentsHandler);

// Dumps all ScavengerHunt documents, including the current challenge's
// answer/product — development use only, not for production.
devUserRoutes.get('/scavenger-hunt/challenges', getAllChallenges);
devUserRoutes.get('/scavenger-hunt/completions', getAllCompletions);
devUserRoutes.delete('/scavenger-hunt/completions/:id', deleteScavengerHuntCompletion);

// Sample training-notes pathway (see backend/README.md) — scaffold code, not
// part of the actual app.
devUserRoutes.use('/training-notes', trainingNoteRoutes);

export { devUserRoutes };
