import React from 'react';

interface ToggleSwitchProps {
  label: string;
  description?: string;
  isChecked: boolean;
  onChange: () => void;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ 
  label, 
  description, 
  isChecked, 
  onChange 
}) => {
  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-slate-50 transition-colors">
      <div className="flex flex-col pr-4">
        <span className="text-sm font-medium text-slate-800">{label}</span>
        {description && (
          <span className="text-xs text-slate-500 mt-0.5">{description}</span>
        )}
      </div>
      
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
          isChecked ? 'bg-blue-600' : 'bg-slate-300'
        }`}
        role="switch"
        aria-checked={isChecked}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            isChecked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
};