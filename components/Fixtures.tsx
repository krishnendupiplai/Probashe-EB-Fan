import React, { useState, useEffect, useCallback } from 'react';
import { geminiService } from '../services/geminiService';
import { FixtureAnalysis } from '../types';
import Spinner from './Spinner';
import { Icon } from './Icons';

const Fixtures: React.FC = () => {
  const [fixture, setFixture] = useState<FixtureAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [generatedPoster, setGeneratedPoster] = useState<string | null>(null);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);
  const [posterError, setPosterError] = useState<string | null>(null);

  const fetchFixture = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await geminiService.getFixtureAnalysis();
      setFixture(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch fixture analysis.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFixture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGeneratePoster = async () => {
    if (!fixture) return;

    setIsGeneratingPoster(true);
    setPosterError(null);
    setGeneratedPoster(null);
    try {
        const result = await geminiService.generateFixturePoster(fixture);
        if (result) {
            setGeneratedPoster(result);
        } else {
            setPosterError('Failed to generate the poster. The model did not return an image.');
        }
    } catch (err: any) {
        console.error(err);
        setPosterError(err.message || 'An error occurred while generating the poster.');
    } finally {
        setIsGeneratingPoster(false);
    }
  };


  const renderAnalysis = (content: string) => {
    return content.split('\n').map((paragraph, index) => (
      <p key={index} className="mb-4 text-yellow-100/90">{paragraph}</p>
    ));
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, team: 'eb' | 'opponent') => {
    const opponentSeed = fixture?.opponent.replace(/\s/g, '') || 'opponent';
    e.currentTarget.src = team === 'eb' ? `https://picsum.photos/seed/eastbengal/80/80` : `https://picsum.photos/seed/${opponentSeed}/80/80`;
  };

  return (
    <div className="bg-red-900/50 p-6 rounded-lg shadow-2xl animate-fade-in">
      <div className="flex justify-between items-center mb-4 border-b-2 border-yellow-500/50 pb-2">
        <h2 className="text-3xl font-bold text-yellow-400">
          Upcoming Fixture & Analysis
        </h2>
        <button 
          onClick={fetchFixture} 
          disabled={loading}
          className="flex items-center gap-2 bg-red-800 text-yellow-300 font-semibold py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-wait transition-colors"
          aria-label="Refresh fixture analysis"
        >
          <Icon name="refresh" className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center h-96">
            <Spinner size="lg" />
            <p className="mt-4 text-yellow-200">Finding the next match and analyzing...</p>
        </div>
      )}
      {error && <p className="text-red-300 bg-red-800/50 p-3 rounded-md text-center">{error}</p>}
      
      {!loading && fixture && (
        <div className="space-y-6">
          {/* Match Info Header */}
          <div className="bg-red-800/50 p-6 rounded-lg text-center shadow-inner">
             <p className="text-lg text-yellow-300 font-semibold">{fixture.competition}</p>
             <div className="flex items-center justify-center gap-4 md:gap-8 my-4">
                <div className="flex flex-col items-center gap-2 w-28">
                    <img 
                      src={fixture.eastBengalLogoUrl || `https://picsum.photos/seed/eastbengal/80/80`} 
                      onError={(e) => handleImageError(e, 'eb')}
                      alt="East Bengal Logo" 
                      className="h-20 w-20 object-contain"/>
                    <span className="font-bold text-xl text-white">East Bengal FC</span>
                </div>
                <span className="text-4xl font-bold text-yellow-400">vs</span>
                <div className="flex flex-col items-center gap-2 w-28">
                    <img 
                      src={fixture.opponentLogoUrl || `https://picsum.photos/seed/${fixture.opponent.replace(/\s/g, '')}/80/80`} 
                      onError={(e) => handleImageError(e, 'opponent')}
                      alt={`${fixture.opponent} Logo`} 
                      className="h-20 w-20 object-contain"/>
                    <span className="font-bold text-xl text-white">{fixture.opponent}</span>
                </div>
             </div>
             <p className="text-xl font-bold text-yellow-200">{fixture.date} at {fixture.time}</p>
             <p className="text-md text-yellow-300/80">{fixture.venue}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Analysis Section */}
            <div className="md:col-span-2 bg-red-800/40 p-5 rounded-lg">
                <h3 className="text-2xl font-bold text-yellow-400 mb-3">AI Match Preview</h3>
                <div className="prose prose-invert max-w-none text-lg leading-relaxed">
                    {renderAnalysis(fixture.analysis)}
                </div>
            </div>

            {/* Key Players & Prediction */}
            <div className="space-y-6">
                <div className="bg-red-800/40 p-5 rounded-lg">
                    <h3 className="text-2xl font-bold text-yellow-400 mb-3">Players to Watch</h3>
                    <ul className="list-disc list-inside space-y-2 text-yellow-100/90 text-lg">
                        {fixture.keyPlayers.map((player, i) => <li key={i}>{player}</li>)}
                    </ul>
                </div>
                 <div className="bg-red-800/40 p-5 rounded-lg text-center">
                    <h3 className="text-2xl font-bold text-yellow-400 mb-2">AI Prediction</h3>
                    <p className="text-3xl font-bold text-white tracking-wider">{fixture.prediction}</p>
                </div>
            </div>
          </div>
          
          {/* Hype Poster Generator Section */}
          <div className="mt-8 bg-red-800/50 p-6 rounded-lg text-center shadow-inner">
              <h3 className="text-3xl font-bold text-yellow-400 mb-4">Create a Hype Poster!</h3>
              <p className="text-yellow-200/90 mb-6 text-lg max-w-2xl mx-auto">
                  Want to share the excitement? Generate a unique AI-powered hype poster for this match to share with fellow fans.
              </p>
              
              <div className="mt-6 flex flex-col items-center justify-center">
                {isGeneratingPoster ? (
                    <div className="flex flex-col items-center justify-center h-64">
                      <Spinner size="lg"/>
                      <p className="text-yellow-200 mt-4 animate-pulse">The AI is warming up... This might take a moment.</p>
                    </div>
                ) : generatedPoster ? (
                    <div className="flex flex-col items-center gap-4 animate-fade-in">
                      <img src={generatedPoster} alt="Generated Hype Poster" className="max-w-sm w-full rounded-lg shadow-2xl border-4 border-yellow-400" />
                      <a href={generatedPoster} download={`east-bengal-vs-${fixture.opponent}-poster.jpg`} className="block w-full max-w-sm mt-2 bg-red-900 text-yellow-300 font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors text-lg">
                          Download Poster
                      </a>
                      <button onClick={handleGeneratePoster} className="text-yellow-200 hover:underline">
                          Regenerate
                      </button>
                    </div>
                ) : (
                   <button
                        onClick={handleGeneratePoster}
                        disabled={isGeneratingPoster}
                        className="w-full max-w-sm mx-auto flex justify-center items-center gap-3 bg-yellow-400 text-red-900 font-bold py-4 px-6 rounded-lg hover:bg-yellow-300 disabled:bg-yellow-600/50 disabled:cursor-not-allowed transition-colors text-xl"
                    >
                       <Icon name="poster" className="w-7 h-7" /> Generate Match Poster
                    </button>
                )}

                 {posterError && <p className="mt-6 text-red-300 bg-red-800/50 p-3 rounded-md">{posterError}</p>}
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fixtures;