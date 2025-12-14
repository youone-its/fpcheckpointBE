/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable import/no-default-export */
import { Router } from 'express';

import { QuizController } from './quiz/quiz.controller';
import RankOrderRouter from './rank-order';

const GameListRouter = Router();

GameListRouter.use('/quiz', QuizController);
GameListRouter.use('/rank-order', RankOrderRouter);

export default GameListRouter;
