import React from 'react';
import { Package } from 'lucide-react';

const EmptyState = ({ 
  title = 'No records found', 
  description = 'There is currently no data to display.', 
  icon = Package, 
  actionText, 
  onAction,
  className = '' 
}) => {
  const IconComponent = icon;

  return (
    <div className={`glass p-16 text-center flex flex-col items-center rounded-3xl border border-dashed border-(--border) max-w-2xl mx-auto w-full ${className}`}>
      <div 
        className="w-20 h-20 bg-[rgba(232,84,78,0.08)] text-(--primary) rounded-full flex items-center justify-center mb-6 shadow-inner"
        aria-hidden="true"
      >
        <IconComponent size={40} />
      </div>
      <h3 className="text-xl font-bold text-(--text) mb-2">{title}</h3>
      <p className="text-(--text-muted) max-w-sm mb-8 text-sm md:text-base leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <button 
          onClick={onAction}
          className="btn btn-primary shadow-md hover:shadow-lg transition-all duration-300 font-bold"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
