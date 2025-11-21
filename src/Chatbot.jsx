import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { MessageCircle, Send, X } from "lucide-react";
import BotIcon from "./images/boticonpng.png";
import "./Chatbot.css"; // Create a CSS file for animations

const CHAT_API_URL = "https://querio.raccoon-ai.io/api/v1/chat/vector_multi";
const API_KEY = "ekb_Ljcf2xVGL7-yd3Z_XXLwXw";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmedMessage = inputMessage.trim();

    if (trimmedMessage) {
      const userMessage = {
        id: Date.now(),
        text: trimmedMessage,
        sender: "user",
        timestamp: new Date().toISOString()
      };

      setMessages((prevMessages) => [...prevMessages, userMessage]);
      setInputMessage("");
      setIsLoading(true);

      try {
        const response = await axios.post(
          CHAT_API_URL,
          {
            collection_id: [],
            question: trimmedMessage,
            chat_mode: "short",
            web_search_enabled: false,
            chat_id: "",
            cache_mode: false,
            collection_mode: true
          },
          {
            headers: { "X-Api-Key": API_KEY }
          }
        );

        const botResponse = {
          id: Date.now() + 1,
          text:
            response.data.result.response ||
            "Sorry, I couldn't process your request.",
          sender: "bot",
          timestamp: new Date().toISOString()
        };

        setMessages((prevMessages) => [...prevMessages, botResponse]);
      } catch (error) {
        const errorMessage = {
          id: Date.now() + 2,
          text: "Oops! Something went wrong. Please try again later.",
          sender: "bot",
          timestamp: new Date().toISOString()
        };
        setMessages((prevMessages) => [...prevMessages, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="chatbot-container">
      {/* Floating stars */}
      <div className="star star-1"></div>
      <div className="star star-2"></div>
      <div className="star star-3"></div>

      {/* Chatbot button */}
      <button
        onClick={toggleChat}
        className="chatbot-button"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        <img src={BotIcon} alt="Chatbot" className="w-8 h-8" />
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <img src={BotIcon} alt="Chatbot" className="w-8 h-8" />
            <h3 className="font-semibold text-lg">Virtual Assistant</h3>
            <button
              onClick={toggleChat}
              className="close-button"
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${
                  message.sender === "user" ? "user" : "bot"
                }`}
              >
                <div className="message-content">
                  <p className="message-text">{message.text}</p>
                  <span className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message bot">
                <div className="message-content">
                  <div className="loading-spinner"></div>
                  <p className="message-text">Generating answer...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="chat-input">
            <div className="input-container">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type a message..."
                className="input-field"
                aria-label="Chat message"
              />
              <button
                type="submit"
                className="send-button"
                aria-label="Send message"
              >
                <Send size={20} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
