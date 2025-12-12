// FILE LOCATION: src/api/game/game-list/rank-order/index.ts
// PURPOSE: API routes for Rank Order game

import { Router } from 'express';

import { validateAuth } from '@/common';

import { RankOrderController } from './controller';

const router = Router();

// POST /api/game/rank-order/validate
// Validate game creation data
router.post('/validate', (request, response) =>
  RankOrderController.validateCreate(request, response),
);

// POST /api/game/rank-order/create
// Create and persist a new rank order game (requires auth)
router.post('/create', validateAuth({}), (request, response) =>
  RankOrderController.create(request, response),
);

// POST /api/game/rank-order/submit
// Submit answer and get score
router.post('/submit', (request, response) =>
  RankOrderController.submitAnswer(request, response),
);

// GET /api/game/rank-order/:gameId
// Get game data by ID (for testing)
router.get('/:gameId', (request, response) =>
  RankOrderController.getGameById(request, response),
);

// eslint-disable-next-line import/no-default-export
export default router;
