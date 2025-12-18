
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface IconButtonProps {
  icon: LucideIcon;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  title?: string;
  size?: number;
  danger?: boolean;
}

const IconButton: React.FC<IconButtonProps> = ({ 
  icon: Icon, 
  onClick, 
  className = '', 
  title, 
  size = 18,
  danger = false
}) => {
  const handleClick = (e: React.MouseEvent) => {
    console.group(`[IconButton] Click: ${title || 'Unnamed'}`);
    console.log("[IconButton] hasOnClick:", !!onClick);
    
    if (onClick) {
      console.log("[IconButton] calling onClick...");
      onClick(e);
      console.log("[IconButton] onClick returned");
    } else {
      console.warn("[IconButton] No onClick handler provided!");
    }
    console.groupEnd();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={title}
      className={`p-2 rounded-xl transition-all duration-200 flex items-center justify-center relative z-50 pointer-events-auto ${
        danger 
          ? 'text-slate-300 hover:text-red-500 hover:bg-red-50' 
          : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
      } ${className}`}
    >
      <Icon size={size} className="pointer-events-none" />
    </button>
  );
};

export default IconButton;
