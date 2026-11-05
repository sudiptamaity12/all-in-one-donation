import React from 'react';

const Loader = ({ size = 'medium', className = '' }) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-10 h-10 border-3',
    large: 'w-16 h-16 border-4',
  };

  return (
    <div className={`flex items-center justify-center p-4 ${className}`}>
      <div 
        className={`${sizeClasses[size]} border-t-transparent rounded-full animate-spin`}
        style={{ 
          borderLeftColor: 'var(--primary)', 
          borderRightColor: 'var(--primary)', 
          borderBottomColor: 'var(--primary)' 
        }}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
};

export default Loader;
