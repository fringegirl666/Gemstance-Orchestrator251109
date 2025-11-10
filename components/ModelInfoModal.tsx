import React from 'react';
import { ModelInfo } from '../types';
import { XMarkIcon, CpuChipIcon } from './Icons';
import { ICON_MAP } from './IconMap';

interface ModelInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  modelInfo: ModelInfo | null;
}

const ModelInfoModal: React.FC<ModelInfoModalProps> = ({ isOpen, onClose, modelInfo }) => {
  if (!isOpen || !modelInfo) return null;

  const handleClose = () => {
    onClose();
  }
  
  const LogoComponent = modelInfo.logo ? ICON_MAP[modelInfo.logo] : CpuChipIcon;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`bg-gray-800 border ${modelInfo.borderColor} rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col`}>
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <LogoComponent className={`w-8 h-8 ${modelInfo.themeColor}`} />
            <h2 className={`text-2xl font-bold ${modelInfo.themeColor}`}>{modelInfo.name} Integration</h2>
          </div>
          <button onClick={handleClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6 text-gray-300" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-200">About the Model</h3>
            <p className="text-gray-400 mt-1 text-sm">{modelInfo.description}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-200">Orchestrator Integration Notes</h3>
            <p className="text-gray-400 mt-1 text-sm">{modelInfo.integrationNotes}</p>
          </div>
        </div>
         <div className="p-4 border-t border-gray-700 text-right">
           <button onClick={handleClose} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Close</button>
        </div>
      </div>
    </div>
  );
};

export default ModelInfoModal;