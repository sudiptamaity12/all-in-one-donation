import React, { useState } from 'react';
import { X, Calendar } from 'lucide-react';

const PickupScheduleModal = ({ isOpen, onClose, onSchedule, initialData = {} }) => {
  const [pickupDate, setPickupDate] = useState(initialData.pickup_date || '');
  const [pickupInstructions, setPickupInstructions] = useState(initialData.pickup_instructions || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSchedule({
      pickup_date: pickupDate,
      pickup_instructions: pickupInstructions,
    });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative slide-up">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full p-1 transition-colors"
        >
          <X size={20} />
        </button>
        
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="text-(--primary)" />
            Schedule Pickup
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Specify when and how you'll collect the donation.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Pickup Date & Time
            </label>
            <input 
              type="datetime-local" 
              required
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full form-control focus:border-(--primary) focus:ring-(--primary) focus:ring-opacity-20"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Pickup Instructions (Optional)
            </label>
            <textarea 
              rows="3"
              value={pickupInstructions}
              onChange={(e) => setPickupInstructions(e.target.value)}
              placeholder="E.g., Vehicle number, contact person name, etc."
              className="w-full form-control resize-none focus:border-(--primary) focus:ring-(--primary) focus:ring-opacity-20"
            ></textarea>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting || !pickupDate}
              className="px-4 py-2 font-bold text-white bg-(--primary) rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Scheduling...' : 'Confirm Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PickupScheduleModal;
