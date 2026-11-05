import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Send, User as UserIcon, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DonationChat = ({ donationId }) => {
  const { username } = useAuth(); // or similar from context
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError(null);
        // Try to find conversation for this donation
        const res = await api.get('/conversations/', { params: { donation: donationId } });
        const convList = res.data?.results || res.data || [];
        const conv = convList.find(c => c.donation === Number(donationId));
        
        if (conv) {
          setConversationId(conv.id);
          const msgRes = await api.get('/messages/', { params: { conversation: conv.id } });
          setMessages(msgRes.data?.results || msgRes.data || []);
        } else {
          // No conversation exists yet
          setMessages([]);
        }
      } catch (err) {
        if (err.response?.status === 403) {
          setError('You do not have permission to communicate regarding this donation.');
        } else {
          setError('Failed to load conversation.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [donationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      let currentConvId = conversationId;
      
      if (!currentConvId) {
        // Create conversation first
        const convRes = await api.post('/conversations/', { donation: donationId });
        currentConvId = convRes.data.id;
        setConversationId(currentConvId);
      }
      
      // Send message
      const res = await api.post('/messages/', {
        conversation: currentConvId,
        content: newMessage.trim()
      });
      
      setMessages([...messages, res.data]);
      setNewMessage('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] bg-(--surface) rounded-2xl border border-(--border) shadow-sm overflow-hidden flex-shrink-0">
      <div className="bg-(--surface-light) px-6 py-4 border-b border-(--border)">
        <h3 className="font-bold text-(--text) flex items-center gap-2">
          Communication
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {loading ? (
          <div className="flex justify-center items-center h-full text-(--text-muted)">
            <Loader2 className="animate-spin mr-2" size={20} /> Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full text-(--text-muted) opacity-60">
            <UserIcon size={48} className="mb-2" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_name === username;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  isMe 
                    ? 'bg-(--primary) text-white rounded-br-none' 
                    : 'bg-white border border-(--border) text-(--text) rounded-bl-none shadow-sm'
                }`}>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className={`text-xs font-bold ${isMe ? 'text-red-100' : 'text-(--text-muted)'}`}>
                      {msg.sender_name}
                    </span>
                    <span className={`text-[10px] ${isMe ? 'text-red-200' : 'text-slate-400'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 bg-white border-t border-(--border)">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 form-control bg-slate-50 border-slate-200 focus:border-(--primary) focus:ring-(--primary) focus:ring-opacity-20"
            disabled={sending || loading}
          />
          <button 
            type="submit" 
            disabled={!newMessage.trim() || sending || loading}
            className="bg-(--primary) text-white p-3 rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center shrink-0"
          >
            {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DonationChat;
