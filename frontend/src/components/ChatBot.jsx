import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const Chatbot = () => {
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'user',
      parts:
        "Hello! From now on, you are a cardiologist named Lucas. Your job is to answer my questions properly about the heart. If I ask any other stuff, refuse to answer politely. This includes any other generation content like essays or poems or anything. Only answer queries related to the heart or heart health. Reply like how a human would. Don't reply like a Large Language model with all those bullet points and everything. Mimic the behavior of a proper cardiologist as a human and give the result. If the user asks any inappropriate information, tell the user that it contains hateful speech and deny to answer.",
    },
    {
      role: 'model',
      parts:
        "Hello! I'm here to help you with any questions you have related to the heart or heart health. Please feel free to ask, and I'll do my best to provide you with accurate information.",
    },
  ]);

  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', parts: input };
    setChatHistory((prev) => [...prev, userMessage, { role: 'model', parts: '...' }]);
    setInput('');

    try {
      // FIX: Check how token is actually stored
      const token = localStorage.getItem('accessToken') ||
        localStorage.getItem('token') ||
        localStorage.getItem('authToken');

      // Debug: Log token to see what's stored
      console.log('Token from localStorage:', token);

      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.post('http://localhost:8000/user/chat', {
        userInput: input,
        chatHistory,
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      const modelResponse = response.data.text;
      setChatHistory((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1 ? { role: 'model', parts: modelResponse } : msg
        )
      );
    } catch (error) {
      console.error('Chat error:', error);

      // More detailed error handling
      if (error.response?.status === 401) {
        setChatHistory((prev) =>
          prev.map((msg, idx) =>
            idx === prev.length - 1
              ? { role: 'model', parts: 'Session expired. Please log in again.' }
              : msg
          )
        );

        // Optional: Redirect to login
        // window.location.href = '/login';
      } else if (error.message === 'No authentication token found') {
        setChatHistory((prev) =>
          prev.map((msg, idx) =>
            idx === prev.length - 1
              ? { role: 'model', parts: 'Please log in to use the chat.' }
              : msg
          )
        );
      } else {
        setChatHistory((prev) =>
          prev.map((msg, idx) =>
            idx === prev.length - 1
              ? { role: 'model', parts: 'Sorry, something went wrong.' }
              : msg
          )
        );
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className="flex flex-col h-screen w-full bg-cover bg-center"
      style={{ backgroundImage: "url('chat.webp')" }}
    >
      {/* Header */}
      <div className="flex justify-between items-center px-5 py-4 bg-indigo-900">
        <Link
          to="/"
          className="text-red-400 px-3 py-2 font-bold rounded hover:bg-indigo-800 transition"
        >
          Back to Home
        </Link>

        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full bg-cover"
            style={{ backgroundImage: "url('doc.jpg')" }}
          />
          <span className="text-white font-bold text-lg">A.I ChatBot</span>
        </div>
      </div>

      {/* Chat */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-5 space-y-4"
      >
        {chatHistory.slice(2).map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] p-4 rounded-xl shadow-md text-white animate-fadeIn ${message.role === 'user'
                ? 'bg-gray-700 rounded-br-none'
                : 'bg-indigo-700 rounded-bl-none'
                }`}
            >
              {message.parts === '...' ? (
                <span className="animate-pulse">Typing...</span>
              ) : (
                <ReactMarkdown>{message.parts}</ReactMarkdown>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="sticky bottom-0 flex items-center gap-3 p-5 bg-indigo-900">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 px-4 py-3 rounded outline-none text-gray-800 bg-white"
        />
        <button
          onClick={sendMessage}
          className="px-5 py-3 bg-gray-800 text-white rounded hover:bg-gray-900 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
