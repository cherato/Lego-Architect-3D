import React, { useMemo } from 'react';
import { PlacedBrick } from '../types';
import { AVAILABLE_BRICKS } from '../constants';
import { ScrollText, Box } from 'lucide-react';

interface InventoryPanelProps {
  bricks: PlacedBrick[];
}

const InventoryPanel: React.FC<InventoryPanelProps> = ({ bricks }) => {
  
  const inventory = useMemo(() => {
    const inv: Record<string, { name: string, color: string, count: number }> = {};
    
    bricks.forEach(brick => {
      const key = `${brick.typeId}-${brick.color}`;
      if (!inv[key]) {
        const brickDef = AVAILABLE_BRICKS.find(b => b.id === brick.typeId);
        inv[key] = {
          name: brickDef ? brickDef.name : brick.typeId,
          color: brick.color,
          count: 0
        };
      }
      inv[key].count++;
    });
    
    return Object.values(inv);
  }, [bricks]);

  return (
    <div className="absolute left-2 sm:left-4 top-2 sm:top-4 bottom-24 sm:bottom-24 w-44 sm:w-64 bg-white/90 backdrop-blur-md rounded-xl shadow-xl overflow-hidden flex flex-col border border-white/50 z-10 transition-all duration-300">
      <div className="p-3 sm:p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white">
        <div className="flex items-center gap-2 text-indigo-900 font-bold text-base sm:text-lg">
          <ScrollText className="w-4 h-4 sm:w-5 sm:h-5" />
          <h2>Projeto</h2>
        </div>
        <p className="text-[10px] sm:text-xs text-gray-500 mt-1">
          {bricks.length} peças no total
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 sm:space-y-2 custom-scrollbar">
        {inventory.length === 0 ? (
          <div className="text-center text-gray-400 mt-10 flex flex-col items-center">
            <Box className="mb-2 opacity-50 w-8 h-8 sm:w-10 sm:h-10" />
            <p className="text-xs sm:text-sm">Nenhuma peça.</p>
          </div>
        ) : (
          inventory.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-1.5 sm:p-2 bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 sm:gap-3 overflow-hidden">
                <div 
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full shadow-inner border border-black/10 flex-shrink-0" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">{item.name}</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-indigo-600 bg-indigo-50 px-1.5 sm:px-2 py-0.5 rounded-full ml-1">
                x{item.count}
              </span>
            </div>
          ))
        )}
      </div>
      
      <div className="hidden sm:block p-3 bg-gray-50 text-xs text-gray-400 text-center border-t border-gray-100">
        Botão Direito: remover
        <br/>
        'R': rotacionar
      </div>
    </div>
  );
};

export default InventoryPanel;