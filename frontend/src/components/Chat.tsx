import React, { useState, useEffect, useRef } from 'react';
import io, { Socket } from 'socket.io-client';

interface Message {
  senderId: string;
  message: string;
  timestamp: Date;
}

interface ChatProps {
  userId: string; // Current authenticated user's ID
  room: string; // The chat room to join (e.g., 'general', or a specific user ID for DMs)
}

const Chat: React.FC<ChatProps> = ({ userId, room }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to Socket.IO server');
      newSocket.emit('joinRoom', room);
    });

    newSocket.on('receiveMessage', (message: Message) => {
      setMessages((prevMessages) => [...prevMessages, { ...message, timestamp: new Date(message.timestamp) }]);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from Socket.IO server');
    });

    return () => {
      newSocket.disconnect();
    };
  }, [room]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && socket) {
      socket.emit('sendMessage', { room, senderId: userId, message: input });
      setInput('');
    }
  };

  return (
    <div className="border rounded-lg p-4 bg-white shadow-lg max-w-md mx-auto my-8">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Chat Room: {room}</h2>
      <div className="h-64 overflow-y-auto border border-gray-200 p-3 mb-4 rounded-md bg-gray-50">
        {messages.map((msg, index) => (
          <div key={index} className={`mb-2 ${msg.senderId === userId ? 'text-right' : 'text-left'}`}>
            <span className={`inline-block p-2 rounded-lg ${msg.senderId === userId ? 'bg-blue-500 text-white' : 'bg-gray-300 text-gray-800'}`}>
              <strong className="font-medium">{msg.senderId === userId ? 'You' : msg.senderId}:</strong> {msg.message}
            </span>
            <div className="text-xs text-gray-500 mt-1">
              {new Date(msg.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-grow border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;
