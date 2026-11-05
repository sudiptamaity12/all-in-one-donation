import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const VerifiedBadge = ({ size = 16, className = '' }) => {
  return (
    <div 
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-medium shadow-sm transition-all hover:bg-emerald-100 ${className}`}
      title="Verified NGO"
    >
      <CheckCircle2 size={size} className="text-emerald-500 fill-emerald-100" />
      <span style={{ fontSize: `${Math.max(10, size - 4)}px` }}>Verified NGO</span>
    </div>
  );
};

export default VerifiedBadge;
