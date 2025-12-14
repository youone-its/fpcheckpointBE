// FILE LOCATION: src/api/game/game-list/rank-order/index.ts
// PURPOSE: API routes for Rank Order game

import { Router } from 'express';
import { validateAuth } from '../../../../common/middleware';
import { RankOrderController } from './controller';

const router = Router();

// POST /api/game/rank-order/validate
router.post('/validate', RankOrderController.validateCreate);

// POST /api/game/rank-order/create (create new game)
router.post('/create', validateAuth({}), RankOrderController.create);
router.put('/:gameId', validateAuth({}), RankOrderController.update);

// PATCH /api/game/rank-order/:gameId/publish (publish game)
router.patch('/:gameId/publish', validateAuth({}), RankOrderController.publish);

// GET /api/game/rank-order/:gameId/play (play game - no auth required)
router.get('/:gameId/play', RankOrderController.play);

// GET /api/game/rank-order/:gameId (get game details)
router.get('/:gameId', RankOrderController.getGameById);

// POST /api/game/rank-order/submit (submit answers)
router.post('/submit', RankOrderController.submitAnswer);

export default router;