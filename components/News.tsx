
import React, { useState, useEffect, useCallback } from 'react';
import { geminiService } from '../services/geminiService';
import { GroundingChunk } from '../types';
import Spinner from './Spinner';

const News: React.FC = () => {
  const [news, setNews] = useState('');
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { text, sources } = await geminiService.getLatestNews();
      setNews(text);
      setSources(sources);
    } catch (err) {
      setError('Failed to fetch news. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderContent = (content: string) => {
    return content.split('\n').map((paragraph, index) => (
      <p key={index} className="mb-4 text-yellow-100/90">{paragraph}</p>
    ));
  };
  
  return (
    <div className="bg-red-900/50 p-6 rounded-lg shadow-2xl animate-fade-in">
      <h2 className="text-3xl font-bold text-yellow-400 mb-4 border-b-2 border-yellow-500/50 pb-2">
        Latest News & Updates
      </h2>
      {loading && <Spinner />}
      {error && <p className="text-red-400 bg-red-900 p-3 rounded">{error}</p>}
      {!loading && !error && (
        <>
          <div className="prose prose-invert max-w-none text-lg leading-relaxed">
             {renderContent(news)}
          </div>
          {sources.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-yellow-400 mb-3">Sources:</h3>
              <ul className="list-disc list-inside space-y-2">
                {sources.map((source, index) =>
                  source.web ? (
                    <li key={index}>
                      <a
                        href={source.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-yellow-200 hover:text-white hover:underline transition-colors"
                      >
                        {source.web.title}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default News;
