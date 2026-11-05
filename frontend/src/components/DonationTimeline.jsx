import React from 'react';
import { Clock, CheckCircle, Package, Truck, MessageCircle } from 'lucide-react';

const DonationTimeline = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="text-center text-(--text-muted) py-8 border border-dashed border-(--border) rounded-xl">
        <p>Timeline is currently empty.</p>
      </div>
    );
  }

  const getIconForAction = (action) => {
    const act = action.toLowerCase();
    if (act.includes('created')) return <Package size={16} />;
    if (act.includes('claimed')) return <CheckCircle size={16} />;
    if (act.includes('pickup scheduled')) return <Truck size={16} />;
    if (act.includes('completed')) return <CheckCircle size={16} />;
    if (act.includes('contacted') || act.includes('message')) return <MessageCircle size={16} />;
    return <Clock size={16} />;
  };

  const getColorForAction = (action) => {
    const act = action.toLowerCase();
    if (act.includes('created')) return 'bg-blue-100 text-blue-600 border-blue-200';
    if (act.includes('claimed')) return 'bg-amber-100 text-amber-600 border-amber-200';
    if (act.includes('scheduled')) return 'bg-purple-100 text-purple-600 border-purple-200';
    if (act.includes('completed')) return 'bg-emerald-100 text-emerald-600 border-emerald-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="relative border-l-2 border-(--border) ml-4 space-y-6 pb-4">
      {logs.map((log, index) => {
        const iconColor = getColorForAction(log.action);
        return (
          <div key={log.id || index} className="relative pl-6">
            <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full border-2 flex items-center justify-center bg-white ${iconColor}`}>
              {getIconForAction(log.action)}
            </div>
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h4 className="text-sm font-bold text-(--text)">{log.action}</h4>
                <span className="text-xs font-semibold text-(--text-muted)">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              {log.actor_name && (
                <p className="text-sm text-(--text-muted) mt-0.5">
                  by <span className="font-semibold text-slate-700">{log.actor_name}</span>
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DonationTimeline;
