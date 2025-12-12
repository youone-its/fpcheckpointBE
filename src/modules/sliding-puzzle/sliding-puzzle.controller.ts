import { type NextFunction, type Request, type Response } from 'express';

import { SlidingPuzzleService } from './sliding-puzzle.service.js';
import { type ISubmitScore } from './sliding-puzzle.validation.js';

export class SlidingPuzzleController {
  static async getAllPuzzles(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const puzzles = await SlidingPuzzleService.getAllPuzzles();
      response.json({ success: true, data: puzzles });
    } catch (error) {
      next(error);
    }
  }

  static async getPuzzleById(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const puzzle = await SlidingPuzzleService.getPuzzleById(
        request.params.id,
      );
      response.json({ success: true, data: puzzle });
    } catch (error) {
      next(error);
    }
  }

  static async submitScore(
    request: Request<{ id: string }, unknown, ISubmitScore>,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const score = await SlidingPuzzleService.submitScore(
        request.params.id,
        request.body,
      );
      response.json({ success: true, data: score });
    } catch (error) {
      next(error);
    }
  }

  static async getLeaderboard(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    try {
      const limit = Number.parseInt(request.query.limit as string) || 10;
      const leaderboard = await SlidingPuzzleService.getLeaderboard(
        request.params.id,
        limit,
      );
      response.json({ success: true, data: leaderboard });
    } catch (error) {
      next(error);
    }
  }
}
