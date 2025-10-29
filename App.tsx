import React, { useState } from 'react';
import News from './components/News';
import Chatbot from './components/Chatbot';
import FanZone from './components/FanZone';
import Fixtures from './components/Fixtures';
import { Icon } from './components/Icons';

type Section = 'news' | 'chat' | 'fan-zone' | 'fixtures';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section>('news');

  const navItems: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: 'news', label: 'News', icon: <Icon name="news" className="w-6 h-6" /> },
    { id: 'chat', label: 'AI Chat', icon: <Icon name="chat" className="w-6 h-6" /> },
    { id: 'fan-zone', label: 'Fan Zone', icon: <Icon name="fan-zone" className="w-6 h-6" /> },
    { id: 'fixtures', label: 'Fixtures', icon: <Icon name="fixtures" className="w-6 h-6" /> },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'news':
        return <News />;
      case 'chat':
        return <Chatbot />;
      case 'fan-zone':
        return <FanZone />;
      case 'fixtures':
        return <Fixtures />;
      default:
        return <News />;
    }
  };

  return (
    <div className="min-h-screen bg-red-900 text-white font-sans">
      <header className="bg-black/20 backdrop-blur-sm sticky top-0 z-10 p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="https://picsum.photos/seed/eastbengal/50/50" alt="Club Logo" className="h-12 w-12 rounded-full border-2 border-yellow-400"/>
            <h1 className="text-2xl md:text-3xl font-bold text-yellow-400 tracking-wider" style={{ textShadow: '2px 2px 4px #000' }}>
              Probashe East Bengal AI Fan Zone
            </h1>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-2">
          <nav className="bg-red-800/50 p-4 rounded-lg shadow-xl">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left text-lg font-semibold transition-all duration-200 ${
                      activeSection === item.id
                        ? 'bg-yellow-400 text-red-900 shadow-md'
                        : 'text-yellow-200 hover:bg-red-700/50 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main className="lg:col-span-10">
          {renderSection()}
        </main>
      </div>

       <footer className="text-center p-4 mt-8 text-yellow-200/60 text-sm">
        <p>Powered by Google Gemini. For the fans, by a fan.</p>
      </footer>
    </div>
  );
};

export default App;