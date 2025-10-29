import React from 'react';

interface SentimentGaugeProps {
  score: number; // 0-100
}

const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score }) => {
  const rotation = (score / 100) * 180; // Map score to 0-180 degrees

  const getLabel = (score: number) => {
    if (score <= 15) return 'Enraged';
    if (score <= 35) return 'Unhappy';
    if (score <= 65) return 'Neutral';
    if (score <= 85) return 'Pleased';
    return 'Ecstatic';
  };

  const label = getLabel(score);

  return (
    <div className="relative w-full max-w-sm mx-auto flex flex-col items-center">
      <div className="w-full aspect-[2/1] overflow-hidden">
        <div className="relative w-full h-full">
          {/* Gauge Background */}
          <div className="absolute top-0 left-0 w-full h-[200%] rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,#DC143C_0%,#FFD700_50%,#22C55E_100%)]"></div>
          {/* Inner Mask */}
          <div className="absolute top-[10%] left-[5%] w-[90%] h-[180%] bg-red-900/80 rounded-full"></div>
          {/* Needle */}
          <div
            className="absolute bottom-0 left-1/2 w-1 h-1/2 origin-bottom transition-transform duration-1000 ease-out"
            style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
          >
            <div className="w-full h-full bg-yellow-300 rounded-t-full shadow-lg"></div>
          </div>
           {/* Needle Center */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-6 h-6 bg-red-800 rounded-full border-2 border-yellow-400"></div>
        </div>
      </div>
      <div className="w-full flex justify-between px-2 -mt-4 text-xs font-bold text-yellow-200/80">
        <span>Enraged</span>
        <span>Ecstatic</span>
      </div>
       <div className="mt-4 text-center">
        <div className="text-5xl font-bold text-yellow-400">{score}</div>
        <div className="text-2xl font-semibold text-white tracking-wider">{label}</div>
      </div>
    </div>
  );
};

export default SentimentGauge;