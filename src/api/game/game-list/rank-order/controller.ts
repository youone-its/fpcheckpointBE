// FILE LOCATION: src/api/game/game-list/rank-order/controller.ts
// PURPOSE: Business logic and request handlers for Rank Order game

import { type Prisma } from '@prisma/client';
import { type Request, type Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { ErrorResponse, prisma } from '../../../../common';
import {
  type RankOrderGameData,
  type RankOrderGameplay,
  type RankOrderResult,
  type RankOrderSubmission,
} from '../../../../common/interface/games/rank-order.interface';
import { CreateRankOrderSchema, SubmitRankOrderSchema } from './validation';

export class RankOrderController {
  // Validate game data when creating
  static validateCreate(request: Request, response: Response) {
    try {
      const validated = CreateRankOrderSchema.parse(request.body);

      return response.status(200).json({
        success: true,
        message: 'Rank Order game data is valid',
        data: validated,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : JSON.stringify(error);

      return response.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: message,
      });
    }
  }

  // Transform game data for gameplay (hide correct answers)
  static getGameplay(gameData: RankOrderGameData): RankOrderGameplay {
    const shuffledItems = [...gameData.items]
      .map(item => {
        const copy = { ...item } as Record<string, unknown>;
        // remove internal correctOrder before sending to player
        // using delete avoids declaring an unused variable
        delete copy.correctOrder;

        return copy as unknown as typeof item;
      })
      .sort(() => Math.random() - 0.5); // Shuffle items

    return {
      items: shuffledItems,
      timeLimit: gameData.timeLimit,
    };
  }

  // Calculate score and check answers
  static checkAnswers(
    gameData: RankOrderGameData,
    submission: RankOrderSubmission,
  ): RankOrderResult {
    const { orderedItems } = submission;
    const correctOrder = [...gameData.items].sort(
      (a, b) => a.correctOrder - b.correctOrder,
    );

    let correctCount = 0;
    let score = 0;

    // Check each position
    for (
      let index = 0;
      index < Math.min(orderedItems.length, correctOrder.length);
      index++
    ) {
      if (orderedItems[index] === correctOrder[index].id) {
        correctCount++;
      }
    }

    // Calculate score (percentage)
    const maxScore = gameData.items.length;
    score = correctCount;

    // Bonus for speed if time limit exists
    if (gameData.timeLimit && submission.timeTaken) {
      const timeBonus = Math.max(
        0,
        Math.floor((gameData.timeLimit - submission.timeTaken) / 10),
      );
      score += timeBonus;
    }

    return {
      score,
      maxScore,
      correctOrder,
      userOrder: orderedItems,
      isCorrect: correctCount === maxScore,
      correctCount,
    };
  }

  // Submit answer endpoint
  static submitAnswer(request: Request, response: Response) {
    try {
      const submission = SubmitRankOrderSchema.parse(request.body);

      // For demonstration, return validation success
      return response.status(200).json({
        success: true,
        message: 'Answer submitted successfully',
        data: submission,
      });
    } catch (error: unknown) {
      console.error('Submit answer error:', error);
      const message =
        error instanceof Error ? error.message : JSON.stringify(error);

      return response.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: message,
      });
    }
  }

  // Get game by ID (example endpoint)
  static async getGameById(request: Request, response: Response) {
    try {
      const { gameId } = request.params;

      // Fetch game from database
      const game = await prisma.games.findUnique({
        where: { id: gameId },
        select: {
          id: true,
          name: true,
          description: true,
          game_json: true,
          game_template: { select: { slug: true } },
          is_published: true,
        },
      });

      if (!game || game.game_template.slug !== 'rank-order') {
        return response
          .status(404)
          .json({ success: false, message: 'Game not found' });
      }

      const gameJson = game.game_json as unknown as RankOrderGameData | null;

      if (!gameJson) {
        return response
          .status(404)
          .json({ success: false, message: 'Game data not found' });
      }

      // normalize response: include title/description from DB if available
      const responseData: RankOrderGameData = {
        title: gameJson.title ?? game.name,
        description: (gameJson.description ?? game.description) as string,
        items: gameJson.items ?? [],
        timeLimit: gameJson.timeLimit,
        showImages: gameJson.showImages ?? false,
      };

      return response.status(200).json({
        success: true,
        message: 'Game retrieved successfully',
        data: responseData,
      });
    } catch (error: unknown) {
      console.error('Get game error:', error);
      const message =
        error instanceof Error ? error.message : JSON.stringify(error);

      return response.status(500).json({
        success: false,
        message: 'Failed to retrieve game',
        errors: message,
      });
    }
  }

  // Create and persist a new Rank Order game
  static async create(request: Request, response: Response) {
    try {
      const validated = CreateRankOrderSchema.parse(
        request.body,
      ) as RankOrderGameData;

      // require authentication: ensure creator id is available from request
      // Note: validateAuth middleware should set request.user
      const anyRequest = request as unknown as { user?: { user_id?: string } };
      const creatorId = anyRequest.user?.user_id;

      if (!creatorId) {
        return response
          .status(401)
          .json({ success: false, message: 'Authentication required' });
      }

      // find rank-order game template
      const template = await prisma.gameTemplates.findUnique({
        where: { slug: 'rank-order' },
      });
      if (!template)
        throw new ErrorResponse(
          StatusCodes.NOT_FOUND,
          'Game template not found',
        );

      const created = await prisma.games.create({
        data: {
          name: validated.title,
          description: validated.description || undefined,
          thumbnail_image: '',
          game_template_id: template.id,
          creator_id: creatorId,
          is_published: false,
          game_json: validated as unknown as Prisma.InputJsonValue,
        },
        select: { id: true, name: true },
      });

      return response
        .status(201)
        .json({ success: true, message: 'Game created', data: created });
    } catch (error: unknown) {
      console.error('Create game error:', error);

      if (error instanceof ErrorResponse) {
        return response
          .status(error.code)
          .json({ success: false, message: error.message });
      }

      const message =
        error instanceof Error ? error.message : JSON.stringify(error);

      return response
        .status(400)
        .json({ success: false, message: message || 'Failed to create game' });
    }
  }
}
