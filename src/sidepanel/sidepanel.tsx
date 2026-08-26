import React from 'react';
import { createRoot } from 'react-dom/client';
import { OffCanvasPanel } from '../ui/OffCanvasPanel';
import '../ui/styles.css';

const SidePanelApp: React.FC = () => {
  return (
    <div className="w-full h-screen bg-white">
      <OffCanvasPanel isOpen={true} onClose={() => window.close()} />
    </div>
  );
};

const root = createRoot(document.getElementById('sidepanel-root')!);
root.render(<SidePanelApp />);
