import React from 'react';
import { RectangleStackIcon, CpuChipIcon, PlusCircleIcon } from './Icons';
import { ModelInfo } from '../types';
import { ICON_MAP } from './IconMap';

interface HeaderProps {
  modelInfos: ModelInfo[];
  onToggleArmoire: () => void;
  onOpenModelInfo: (modelName: string) => void;
  onAddModel: () => void;
}

const Header: React.FC<HeaderProps> = ({ modelInfos, onToggleArmoire, onOpenModelInfo, onAddModel }) => {
  return (
    <header className="bg-gray-900/50 backdrop-blur-sm sticky top-0 z-20 border-b border-blue-500/20 p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button onClick={onToggleArmoire} className="p-2 rounded-md hover:bg-gray-700 transition-colors" aria-label="Toggle MI Package Armoire">
            <RectangleStackIcon className="h-6 w-6 text-blue-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-blue-300 tracking-wider">
              Gemstance Orchestrator
            </h1>
            <p className="text-sm text-gray-400">
              A Multi-MI Symbiosis Platform
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-gray-500 text-xs hidden sm:block">Powered by</span>
          {modelInfos.map(model => {
            const LogoComponent = model.logo ? ICON_MAP[model.logo] : CpuChipIcon;
            return (
              <button key={model.name} onClick={() => onOpenModelInfo(model.name)} aria-label={`About ${model.name} Models`}>
                  <LogoComponent className={`h-5 w-5 ${model.themeColor} hover:scale-125 transition-transform`} />
              </button>
            )
          })}
          <button onClick={onAddModel} aria-label="Add new model provider">
            <PlusCircleIcon className="h-6 w-6 text-gray-500 hover:text-purple-400 transition-colors" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;