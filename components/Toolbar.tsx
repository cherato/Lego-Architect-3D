import React from 'react';
import { AVAILABLE_BRICKS, PALETTE } from '../constants';

interface ToolbarProps {
  selectedBrickId: string;
  selectedColor: string;
  onSelectBrick: (id: string) => void;
  onSelectColor: (color: string) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  selectedBrickId, 
  selectedColor, 
  onSelectBrick, 
  onSelectColor 
}) => {
  return (
    <div className="absolute bottom-2 sm:bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-2xl p-2 sm:p-4 flex flex-col gap-2 sm:gap-4 w-[96%] sm:w-[90%] max-w-3xl border border-white/50 z-10">
      
      {/* Bricks Row */}
      <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-2 custom-scrollbar">
        {AVAILABLE_BRICKS.map((brick) => (
          <button
            key={brick.id}
            onClick={() => onSelectBrick(brick.id)}
            className={`
              flex flex-col items-center justify-center min-w-[3.5rem] sm:min-w-[4.5rem] p-1.5 sm:p-2 rounded-lg sm:rounded-xl border-2 transition-all duration-200 flex-shrink-0
              ${selectedBrickId === brick.id 
                ? 'border-indigo-500 bg-indigo-50 scale-105 shadow-md' 
                : 'border-transparent hover:bg-gray-50 hover:border-gray-200'}
            `}
          >
            {/* Simple SVG representation of brick shape */}
            <div className="w-6 h-4 sm:w-8 sm:h-6 mb-1 bg-gray-200 rounded-[2px] relative shadow-inner overflow-hidden">
               <div 
                  className="absolute inset-0 opacity-50"
                  style={{ 
                    backgroundColor: selectedColor,
                    width: `${brick.width * 8}px`, // visual approximation
                  }}
               />
               <div className="absolute top-0 left-0 flex gap-[2px] p-[2px]">
                 {Array.from({ length: Math.min(brick.width, 3) }).map((_, i) => (
                   <div key={i} className="w-1 h-0.5 sm:w-1.5 sm:h-0.5 bg-black/20 rounded-full"></div>
                 ))}
               </div>
            </div>
            <span className="text-[9px] sm:text-[10px] font-semibold text-gray-600 whitespace-nowrap">{brick.name}</span>
          </button>
        ))}
      </div>

      {/* Colors Row */}
      <div className="flex gap-1.5 sm:gap-2 justify-center flex-wrap">
        {PALETTE.map((color) => (
          <button
            key={color.name}
            onClick={() => onSelectColor(color.value)}
            className={`
              w-6 h-6 sm:w-8 sm:h-8 rounded-full shadow-sm border-2 transition-all duration-200
              ${selectedColor === color.value 
                ? 'border-indigo-600 scale-110 ring-2 ring-indigo-200' 
                : 'border-white hover:scale-105'}
            `}
            style={{ backgroundColor: color.value }}
            title={color.name}
          />
        ))}
      </div>
    </div>
  );
};

export default Toolbar;