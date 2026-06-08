import { useState, useEffect, useRef } from 'react';
import api from '../utils/api';

const ChatWindow = ({ itemId, currentUsername }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    const intervalId = setInterval(fetchMessages, 5000); // Poll every 5s

    return () => clearInterval(intervalId);
  }, [itemId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/chat/${itemId}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch chat', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await api.post('/chat', { itemId, content: newMessage });
      setNewMessage('');
      fetchMessages();
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  if (loading) return <div>Loading chat...</div>;

  return (
    <div className="card mt-4" style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
      <div className="card-header bg-primary text-white">
        <h3>Chat</h3>
      </div>
      <div className="card-body" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 ? (
          <div className="text-center text-muted">No messages yet. Say hello!</div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderName === currentUsername;
            return (
              <div key={msg.id} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                background: isMe ? 'var(--primary-color)' : 'var(--bg-color)',
                color: isMe ? 'white' : 'var(--text-dark)',
                padding: '8px 12px',
                borderRadius: '16px',
                maxWidth: '70%'
              }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '4px' }}>
                  {!isMe && msg.senderName}
                </div>
                <div>{msg.content}</div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Type a message..."
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
