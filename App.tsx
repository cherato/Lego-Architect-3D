import React, { useState, useEffect, useRef } from 'react';
import LegoScene from './components/LegoScene';
import InventoryPanel from './components/InventoryPanel';
import Toolbar from './components/Toolbar';
import { AVAILABLE_BRICKS, PALETTE } from './constants';
import { PlacedBrick } from './types';
import { Sparkles, Loader2, Save, FolderOpen, Trash2 } from 'lucide-react';
import { generateConstructionAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [bricks, setBricks] = useState<PlacedBrick[]>([]);
  const [selectedBrickId, setSelectedBrickId] = useState<string>(AVAILABLE_BRICKS[0].id);
  const [selectedColor, setSelectedColor] = useState<string>(PALETTE[0].value);
  
  // AI Assistant State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mouse Wheel handler for Height Toggle (Brick vs Plate)
  // Added non-passive listener to correctly prevent browser zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      
      e.preventDefault(); // Stops browser zoom

      const isDown = e.deltaY > 0;
      
      // We use a functional update pattern or ref to access current state inside listener
      // but since we need to read *and* write, let's use the captured state from closure
      // Note: In a production app, this might need a ref for selectedBrickId to be always fresh
      // without re-binding the listener constantly. However, re-binding on change is acceptable here.
      
      let targetId = selectedBrickId;
      
      if (isDown) {
        // Scroll Down -> Suggest Plate (Flatter)
        if (!selectedBrickId.startsWith('plate_')) {
           targetId = `plate_${selectedBrickId}`;
        }
      } else {
        // Scroll Up -> Suggest Brick (Taller)
        if (selectedBrickId.startsWith('plate_')) {
           targetId = selectedBrickId.replace('plate_', '');
        }
      }

      // Only switch if the target exists in our library and is different
      if (targetId !== selectedBrickId && AVAILABLE_BRICKS.some(b => b.id === targetId)) {
        setSelectedBrickId(targetId);
      }
    };

    // { passive: false } is crucial for e.preventDefault() to work on wheel events
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [selectedBrickId]);

  const handlePlaceBrick = (brick: PlacedBrick) => {
    setBricks([...bricks, brick]);
  };

  const handleRemoveBrick = (brickId: string) => {
    setBricks(bricks.filter(b => b.id !== brickId));
  };

  const handleSaveProject = () => {
    const projectData = JSON.stringify(bricks, null, 2);
    const blob = new Blob([projectData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lego-projeto-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadProjectClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const loadedBricks = JSON.parse(json);
        if (Array.isArray(loadedBricks)) {
          setBricks(loadedBricks);
        } else {
          alert("Formato de arquivo inválido.");
        }
      } catch (err) {
        alert("Erro ao ler o arquivo.");
      }
    };
    reader.readAsText(file);
    event.target.value = ''; 
  };

  const handleClearProject = () => {
    if (bricks.length === 0) return;
    if (window.confirm('Tem certeza que deseja limpar todo o projeto? Esta ação não pode ser desfeita.')) {
        setBricks([]);
    }
  };

  const handleAiConsult = async () => {
    setShowAiModal(true);
    setIsAiLoading(true);
    setAiResponse(null);
    
    const advice = await generateConstructionAdvice(bricks);
    
    setAiResponse(advice);
    setIsAiLoading(false);
  };

  return (
    <div className="relative w-full h-full bg-gray-100 overflow-hidden font-sans">
      
      {/* Hidden File Input for Loading */}
      <input 
        type="file" 
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".json"
        onChange={handleFileChange}
      />

      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <LegoScene 
          bricks={bricks}
          selectedBrickId={selectedBrickId}
          selectedColor={selectedColor}
          onPlaceBrick={handlePlaceBrick}
          onRemoveBrick={handleRemoveBrick}
        />
      </div>

      {/* UI Overlays */}
      <InventoryPanel bricks={bricks} />
      
      <div className="absolute top-4 left-72 text-xs text-gray-500 bg-white/50 p-2 rounded backdrop-blur-sm pointer-events-none select-none z-0">
         <p className="font-bold mb-1">Controles:</p>
         <ul className="list-disc pl-4 space-y-0.5">
           <li>Botão Esquerdo: Colocar peça</li>
           <li>Botão Direito: Remover peça</li>
           <li>CTRL + Scroll: Alternar Altura (Placa/Bloco)</li>
           <li>R: Girar peça</li>
           <li>+ / - : Ajustar nível de altura manual</li>
         </ul>
      </div>

      <Toolbar 
        selectedBrickId={selectedBrickId}
        selectedColor={selectedColor}
        onSelectBrick={setSelectedBrickId}
        onSelectColor={setSelectedColor}
      />

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-3">
        <button
          onClick={handleClearProject}
          className="flex items-center gap-2 bg-white/90 backdrop-blur-md text-red-600 px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:bg-red-50 transition-all duration-200 font-semibold border border-white/50"
          title="Limpar Projeto"
        >
          <Trash2 size={18} />
          <span className="hidden sm:inline">Limpar</span>
        </button>

        <button
          onClick={handleLoadProjectClick}
          className="flex items-center gap-2 bg-white/90 backdrop-blur-md text-gray-700 px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:bg-white transition-all duration-200 font-semibold border border-white/50"
          title="Ler Projeto"
        >
          <FolderOpen size={18} />
          <span className="hidden sm:inline">Abrir</span>
        </button>

        <button
          onClick={handleSaveProject}
          className="flex items-center gap-2 bg-white/90 backdrop-blur-md text-gray-700 px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:bg-white transition-all duration-200 font-semibold border border-white/50"
          title="Salvar Projeto"
        >
          <Save size={18} />
          <span className="hidden sm:inline">Salvar</span>
        </button>

        <button
          onClick={handleAiConsult}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 font-semibold"
        >
          <Sparkles size={18} />
          <span className="hidden sm:inline">Mestre IA</span>
        </button>
      </div>

      {/* AI Modal */}
      {showAiModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <Sparkles size={20} className="text-yellow-300"/>
                Análise do Mestre
              </h3>
              <button 
                onClick={() => setShowAiModal(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 min-h-[200px] flex flex-col justify-center">
              {isAiLoading ? (
                <div className="flex flex-col items-center text-indigo-600 gap-3">
                  <Loader2 className="animate-spin" size={32} />
                  <p className="text-sm font-medium animate-pulse">Analisando sua obra-prima...</p>
                </div>
              ) : (
                <div className="prose prose-indigo prose-sm">
                  <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                    {aiResponse}
                  </p>
                </div>
              )}
            </div>
            
            {!isAiLoading && (
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button 
                  onClick={() => setShowAiModal(false)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
                >
                  Legal!
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default App;