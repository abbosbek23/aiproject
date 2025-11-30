import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import VisionView from './components/VisionView';
import DataView from './components/DataView';
import { AppMode } from './types';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.CHAT);

  const renderContent = () => {
    switch (currentMode) {
      case AppMode.CHAT:
        return <ChatView />;
      case AppMode.VISION:
        return <VisionView />;
      case AppMode.ANALYTICS:
        return <DataView />;
      default:
        return <ChatView />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background text-white selection:bg-primary/30">
      <Sidebar currentMode={currentMode} setMode={setCurrentMode} />
      <main className="flex-1 h-full overflow-hidden relative">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;