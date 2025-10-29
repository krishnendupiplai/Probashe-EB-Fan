import React, { useState, useEffect, useCallback } from 'react';
import { geminiService } from '../services/geminiService';
import Spinner from './Spinner';
import SentimentGauge from './SentimentGauge';
import { Icon } from './Icons';

const FanZone: React.FC = () => {
  const [summary, setSummary] = useState('');
  const [score, setScore] = useState(50); // Default to neutral
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSentiment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { summary, score } = await geminiService.getFanSentiment();
      setSummary(summary);
      setScore(score);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch fan sentiment.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSentiment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderSummary = (content: string) => {
    return content.split('\n').map((paragraph, index) => (
      <p key={index} className="mb-4 text-yellow-100/90">{paragraph}</p>
    ));
  };
  
  return (
    <div className="bg-red-900/50 p-6 rounded-lg shadow-2xl animate-fade-in">
      <div className="flex justify-between items-center mb-4 border-b-2 border-yellow-500/50 pb-2">
        <h2 className="text-3xl font-bold text-yellow-400">
          Probashe Fan Sentiment
        </h2>
        <button 
          onClick={fetchSentiment} 
          disabled={loading}
          className="flex items-center gap-2 bg-red-800 text-yellow-300 font-semibold py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-wait transition-colors"
          aria-label="Refresh fan sentiment"
        >
          <Icon name="refresh" className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center h-96">
            <Spinner size="lg" />
            <p className="mt-4 text-yellow-200">Analyzing fan vibes...</p>
        </div>
      )}
      {error && <p className="text-red-300 bg-red-800/50 p-3 rounded-md text-center">{error}</p>}
      
      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="lg:order-2">
                <SentimentGauge score={score} />
            </div>
            <div className="lg:order-1">
                 <h3 className="text-2xl font-bold text-yellow-400 mb-3">Community Talking Points</h3>
                <div className="prose prose-invert max-w-none text-lg leading-relaxed bg-red-800/40 p-4 rounded-md">
                    {renderSummary(summary)}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default FanZone;