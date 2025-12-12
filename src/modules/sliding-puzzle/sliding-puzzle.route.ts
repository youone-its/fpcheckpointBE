import { Router } from 'express';

import { SlidingPuzzleController } from './sliding-puzzle.controller.js';

const router = Router();

router.get('/', (request, response, next) =>
  SlidingPuzzleController.getAllPuzzles(request, response, next),
);
router.get('/:id', (request, response, next) =>
  SlidingPuzzleController.getPuzzleById(request, response, next),
);
router.post('/:id/score', (request, response, next) =>
  SlidingPuzzleController.submitScore(request, response, next),
);
router.get('/:id/leaderboard', (request, response, next) =>
  SlidingPuzzleController.getLeaderboard(request, response, next),
);

// eslint-disable-next-line import/no-default-export
export default router;
