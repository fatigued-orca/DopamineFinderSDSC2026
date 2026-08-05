import { Router } from 'express';
import {
  getAllChallenges,
  getHint,
  createChallenge,
  getAllCompletions,
  getCompletionCountByUser,
  getActiveCompletionForUser,
  getCurrentChallengeDetails,
  isScavengerHuntStarted,
  startScavengerHuntSession
} from '../controllers/scavengerHuntController';
import { requireAuth } from '../middleware/requireAuth';

const scavengerHuntRoutes = Router();

// GET route to get all current ScavengerHunt documents
scavengerHuntRoutes.get('/', getAllChallenges);
// GET route to fetch the hint and time remaining of the current scavenger hunt
scavengerHuntRoutes.get('/hint', getHint);
// POST route to create a new scavenger hunt challenge
scavengerHuntRoutes.post('/', createChallenge);
// POST route to start a new scavenger hunt session for a user (requires authentication)
scavengerHuntRoutes.post('/start', requireAuth, startScavengerHuntSession);
// GET /scavenger-hunt/started - Check if user has started the current scavenger hunt challenge (requires authentication)
scavengerHuntRoutes.get('/started', requireAuth, isScavengerHuntStarted);
// GET /scavenger-hunt/current - Fetch the current scavenger hunt challenge (requires authentication)
scavengerHuntRoutes.get('/current', requireAuth, getCurrentChallengeDetails);
// GET /scavenger-hunt/completions - Fetch all scavenger hunt completions
scavengerHuntRoutes.get('/completions', getAllCompletions);
// GET /scavenger-hunt/completions/count - Fetch total completion count for a particular user (requires authentication)
scavengerHuntRoutes.get('/completions/count', requireAuth, getCompletionCountByUser);
// GET /scavenger-hunt/completions/active - Fetch scavenger hunt completion for a particular user for currently active scavenger hunt (requires authentication)
scavengerHuntRoutes.get('/completions/active', requireAuth, getActiveCompletionForUser);

export { scavengerHuntRoutes };

