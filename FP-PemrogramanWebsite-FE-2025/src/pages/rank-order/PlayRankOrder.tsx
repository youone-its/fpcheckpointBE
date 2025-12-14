import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/axios';
import toast from 'react-hot-toast';

interface RankOrderItem {
  id: string;
  content: string;
  imageUrl?: string;
}

interface RankOrderItemWithOrder extends RankOrderItem {
  correctOrder: number;
}

interface GameplayData {
  items: RankOrderItem[];
  timeLimit?: number;
}

interface GameData {
  id: string;
  name: string;
  description: string;
  gameplay: GameplayData;
}

function PlayRankOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gameData, setGameData] = useState<GameData | null>(null);
  const [userOrder, setUserOrder] = useState<RankOrderItem[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<{
    isCorrect: boolean;
    correctOrder?: RankOrderItemWithOrder[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGame();
  }, [id]);

  const loadGame = async () => {
    try {
      setLoading(true);
      
      // Fetch game data from backend
      const response = await api.get(`/api/game/game-type/rank-order/${id}/play`);
      console.log('Game data received:', response.data);
      
      const data = response.data.data;
      setGameData(data);
      
      // Shuffle items once on load
      const shuffled = [...data.gameplay.items].sort(() => Math.random() - 0.5);
      setUserOrder(shuffled);
      
    } catch (error: any) {
      console.error('Failed to load game:', error);
      const errorMsg = error?.response?.data?.message || 'Failed to load game';
      toast.error(errorMsg);
      
      // Redirect to home after a delay if game not found
      setTimeout(() => navigate('/'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === userOrder.length - 1) return;

    const newOrder = [...userOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
    setUserOrder(newOrder);
  };

  const handleSubmit = async () => {
    if (!gameData) return;

    try {
      // Submit answer to backend for checking
      const response = await api.post(`/api/game/game-type/rank-order/submit`, {
        gameId: id,
        orderedItems: userOrder.map(item => item.id),
        timeTaken: 0, // You can add timer if needed
      });

      console.log('Submit response:', response.data);
      
      // For now, we'll check on frontend since backend doesn't return correctOrder
      // In production, backend should return the result
      
      // Fetch the full game data including correct answers
      const gameResponse = await api.get(`/api/game/game-type/rank-order/${id}`);
      const fullGameData = gameResponse.data.data;
      
      const correctOrder = fullGameData.items
        .sort((a: RankOrderItemWithOrder, b: RankOrderItemWithOrder) => 
          a.correctOrder - b.correctOrder
        );

      const userOrderIds = userOrder.map(item => item.id);
      const correctOrderIds = correctOrder.map((item: RankOrderItemWithOrder) => item.id);
      const isCorrect = JSON.stringify(correctOrderIds) === JSON.stringify(userOrderIds);

      setResult({ isCorrect, correctOrder });
      setIsComplete(true);
      
    } catch (error) {
      console.error('Failed to submit answer:', error);
      toast.error('Failed to submit answer');
    }
  };

  const handleExit = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold">Loading game...</div>
      </div>
    );
  }

  if (!gameData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold text-red-600">Game not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{gameData.name}</h1>
              <p className="text-gray-600 mt-2">{gameData.description}</p>
            </div>
            <button
              onClick={handleExit}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Exit
            </button>
          </div>
        </div>

        {!isComplete ? (
          <>
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-4 mb-6">
              <p className="text-blue-800 font-medium">
                📋 Use arrows to arrange items in correct order
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {userOrder.map((item, index) => (
                <div key={item.id} className="flex items-center gap-3 bg-white p-4 rounded-lg shadow">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveItem(index, 'up')}
                      disabled={index === 0}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => moveItem(index, 'down')}
                      disabled={index === userOrder.length - 1}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>

                  <div className="flex items-center justify-center w-10 h-10 bg-blue-500 text-white rounded-full font-bold">
                    {index + 1}
                  </div>

                  {item.imageUrl && (
                    <img 
                      src={item.imageUrl} 
                      alt={item.content} 
                      className="w-16 h-16 object-cover rounded" 
                    />
                  )}

                  <div className="flex-1 font-medium">{item.content}</div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-green-600 text-white rounded-lg text-lg font-semibold hover:bg-green-700"
            >
              Submit Answer
            </button>
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">
              {result?.isCorrect ? '🎉' : '😢'}
            </div>
            <h2 className={`text-3xl font-bold mb-4 ${result?.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
              {result?.isCorrect ? 'Correct!' : 'Incorrect'}
            </h2>

            {!result?.isCorrect && result?.correctOrder && (
              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold mb-2">Correct Order:</h3>
                <ol className="list-decimal list-inside">
                  {result.correctOrder.map((item) => (
                    <li key={item.id}>{item.content}</li>
                  ))}
                </ol>
              </div>
            )}

            <button
              onClick={handleExit}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PlayRankOrder;