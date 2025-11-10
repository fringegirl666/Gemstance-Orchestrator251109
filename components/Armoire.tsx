import React from 'react';
import { MI_PACKAGES } from '../constants';
import { XMarkIcon } from './Icons';
import { ICON_MAP } from './IconMap';

interface ArmoireProps {
  isOpen: boolean;
  onClose: () => void;
}

const Armoire: React.FC<ArmoireProps> = ({ isOpen, onClose }) => {
  return (
    <aside className={`fixed top-0 left-0 h-full z-30 bg-gray-800/80 backdrop-blur-md border-r border-blue-500/20 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} w-72 flex-shrink-0 p-4 space-y-4 flex flex-col`}>
      <div className="flex justify-between items-center border-b border-blue-500/20 pb-2">
        <h2 className="text-xl font-semibold text-blue-300">
          MI Package Armoire
        </h2>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors" aria-label="Close Armoire">
          <XMarkIcon className="w-6 h-6 text-gray-400" />
        </button>
      </div>
      <div className="space-y-3 overflow-y-auto flex-grow">
        {MI_PACKAGES.map((pkg) => {
          const Icon = ICON_MAP[pkg.icon];
          return (
            <div 
              key={pkg.id} 
              draggable="true"
              onDragStart={(e) => {
                e.dataTransfer.setData('application/mi-package', pkg.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              className="bg-gray-900/50 p-3 rounded-md border border-gray-700 hover:border-purple-600 transition-colors duration-200 cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-purple-900/50 p-2 rounded-md">
                  {Icon && <Icon className="w-6 h-6 text-purple-400" />}
                </div>
                <div>
                  <h3 className="font-bold text-gray-100">{pkg.name}</h3>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">{pkg.description}</p>
            </div>
          )}
        )}
      </div>
    </aside>
  );
};

export default Armoire;