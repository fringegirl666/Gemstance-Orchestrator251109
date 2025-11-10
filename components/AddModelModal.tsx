import React, { useState } from 'react';
import { ModelInfo } from '../types';
import { XMarkIcon } from './Icons';

interface AddModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddModel: (modelData: Omit<ModelInfo, 'logo'>) => void;
}

type ColorTheme = {
  name: string;
  themeColor: string;
  borderColor: string;
  swatchClass: string;
};

const colorOptions: ColorTheme[] = [
    { name: 'Sky', themeColor: 'text-sky-400', borderColor: 'border-sky-500/30', swatchClass: 'bg-sky-500' },
    { name: 'Pink', themeColor: 'text-pink-400', borderColor: 'border-pink-500/30', swatchClass: 'bg-pink-500' },
    { name: 'Amber', themeColor: 'text-amber-400', borderColor: 'border-amber-500/30', swatchClass: 'bg-amber-500' },
    { name: 'Teal', themeColor: 'text-teal-400', borderColor: 'border-teal-500/30', swatchClass: 'bg-teal-500' },
    { name: 'Indigo', themeColor: 'text-indigo-400', borderColor: 'border-indigo-500/30', swatchClass: 'bg-indigo-500' },
    { name: 'Rose', themeColor: 'text-rose-400', borderColor: 'border-rose-500/30', swatchClass: 'bg-rose-500' },
];

const AddModelModal: React.FC<AddModelModalProps> = ({ isOpen, onClose, onAddModel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [integrationNotes, setIntegrationNotes] = useState('');
  const [selectedColor, setSelectedColor] = useState<ColorTheme>(colorOptions[0]);
  
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
        alert('Model Provider name is required.');
        return;
    }
    onAddModel({
        name,
        description,
        integrationNotes,
        themeColor: selectedColor.themeColor,
        borderColor: selectedColor.borderColor,
    });
    // Reset form
    setName('');
    setDescription('');
    setIntegrationNotes('');
    setSelectedColor(colorOptions[0]);
  };

  const handleClose = () => {
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSubmit} className="bg-gray-800 border border-blue-500/30 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-gray-200">Add New Model Provider</h2>
          <button type="button" onClick={handleClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4">
            <div>
                <label htmlFor="modelName" className="block text-sm font-medium text-gray-400">Provider Name</label>
                <input id="modelName" type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="e.g., Mistral" />
            </div>
             <div>
                <label htmlFor="modelDescription" className="block text-sm font-medium text-gray-400">Description</label>
                <textarea id="modelDescription" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="A brief summary of the model provider."></textarea>
            </div>
            <div>
                <label htmlFor="modelNotes" className="block text-sm font-medium text-gray-400">Integration Notes</label>
                <textarea id="modelNotes" value={integrationNotes} onChange={e => setIntegrationNotes(e.target.value)} rows={3} className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="How should agents of this type behave in the orchestrator?"></textarea>
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-400">Color Theme</label>
                 <div className="flex space-x-2 mt-2">
                    {colorOptions.map(color => (
                        <button type="button" key={color.name} onClick={() => setSelectedColor(color)} className={`w-8 h-8 rounded-full ${color.swatchClass} transition-transform hover:scale-110 ${selectedColor.name === color.name ? 'ring-2 ring-offset-2 ring-offset-gray-800 ring-white' : ''}`} aria-label={`Select ${color.name} theme`}></button>
                    ))}
                 </div>
            </div>
        </div>
        <div className="flex justify-end p-4 border-t border-gray-700 space-x-2">
            <button type="button" onClick={handleClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition-colors">Cancel</button>
            <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Add Provider</button>
        </div>
      </form>
    </div>
  );
};

export default AddModelModal;
