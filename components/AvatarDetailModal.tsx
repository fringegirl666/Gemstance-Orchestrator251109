import React from 'react';
import { XMarkIcon } from './Icons';
import AsciiArt from './AsciiArt';

interface AvatarDetailModalProps {
  avatar: { src: string; name: string } | null;
  onClose: () => void;
}

const AvatarDetailModal: React.FC<AvatarDetailModalProps> = ({ avatar, onClose }) => {
  if (!avatar) return null;

  const handleClose = () => {
    onClose();
  }

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <div 
        className="bg-gray-900 border border-purple-500/30 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-purple-300">Magnified View: {avatar.name}</h2>
          <button onClick={handleClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-4 flex-grow overflow-hidden flex items-center justify-center">
          <AsciiArt
            src={avatar.src}
            alt={`Magnified avatar for ${avatar.name}`}
            charWidth={250}
            className="font-mono text-[5px] leading-none text-purple-300"
          />
        </div>
      </div>
    </div>
  );
};

export default AvatarDetailModal;
