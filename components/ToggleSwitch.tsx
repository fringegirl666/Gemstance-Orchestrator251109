import React from 'react';

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ enabled, onChange, label }) => {
  const handleChange = () => {
    onChange(!enabled);
  };

  return (
    <label className="flex items-center cursor-pointer">
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={enabled}
          onChange={handleChange}
        />
        <div className={`block w-12 h-6 rounded-full transition-colors duration-200 ${enabled ? 'bg-purple-600' : 'bg-gray-600'}`}></div>
        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ${enabled ? 'transform translate-x-6' : ''}`}></div>
      </div>
      {label && <span className="ml-3 text-gray-300 text-sm">{label}</span>}
    </label>
  );
};

export default ToggleSwitch;
