import React, { useState, useRef, useEffect } from 'react';

const MEDICAL_DISCLAIMER = '⚕️ I am an AI assistant. Always consult a licensed doctor for diagnosis and treatment.';

const DrAIChatbot = ({ patientContext }) => {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: patientContext
        ? `Hello ${patientContext.name}! I'm Dr. AI. I see you're a ${patientContext.age}-year-old ${patientContext.gender}. You mentioned: "${patientContext.complaintText}". How can I help you further?`
        : `Hello! I'm Dr. AI, your medical assistant. Describe your symptoms and I'll help you understand them.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState([]); // OpenAI-format conversation history
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg = { sender: 'user', text: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Append to history for context
    const newHistory = [...history, { role: 'user', content: trimmed }];

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: newHistory,
          patientContext,
        }),
      });
      const data = await response.json();
      const reply = data.reply || "I'm unable to respond right now. Please try again.";

      setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
      // Keep the AI reply in history too
      setHistory([...newHistory, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'ai', text: '⚠️ Cannot reach the medical AI server. Please ensure the backend is running.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', gap:'0.75rem' }}>

      {/* Disclaimer banner */}
      <div style={{
        background: 'rgba(245,158,11,0.1)',
        border: '1px solid rgba(245,158,11,0.3)',
        borderRadius: 8, padding: '6px 10px',
        fontSize: '0.72rem', color: '#fbbf24', lineHeight: 1.4,
      }}>
        {MEDICAL_DISCLAIMER}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', display: 'flex',
        flexDirection: 'column', gap: '0.7rem', paddingRight: '4px',
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.sender === 'ai' ? 'flex-start' : 'flex-end',
            maxWidth: '88%',
          }}>
            {msg.sender === 'ai' && (
              <div style={{ fontSize:'0.7rem', color:'var(--primary-color)', marginBottom:3, marginLeft:4, fontWeight:600 }}>
                🩺 Dr. AI
              </div>
            )}
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: msg.sender === 'ai' ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
              background: msg.sender === 'ai'
                ? 'rgba(16,185,129,0.1)'
                : 'linear-gradient(135deg, #10b981, #059669)',
              border: msg.sender === 'ai'
                ? '1px solid rgba(16,185,129,0.25)'
                : 'none',
              color: msg.sender === 'ai' ? 'var(--text-main)' : '#fff',
              fontSize: '0.9rem',
              lineHeight: 1.55,
              boxShadow: msg.sender === 'user'
                ? '0 2px 10px rgba(16,185,129,0.3)'
                : 'none',
            }}>
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div style={{ alignSelf:'flex-start' }}>
            <div style={{
              fontSize:'0.7rem', color:'var(--primary-color)',
              marginBottom:3, marginLeft:4, fontWeight:600
            }}>🩺 Dr. AI</div>
            <div style={{
              padding: '0.75rem 1.2rem',
              borderRadius: '4px 16px 16px 16px',
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.25)',
              display:'flex', gap:'5px', alignItems:'center',
            }}>
              {[0,1,2].map(n => (
                <span key={n} style={{
                  width:8, height:8, borderRadius:'50%',
                  background:'var(--primary-color)',
                  animation:`typingDot 1.2s ${n * 0.2}s infinite ease-in-out`,
                  display:'inline-block',
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ display:'flex', gap:'0.5rem' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Describe your symptoms..."
          disabled={isLoading}
          style={{
            flex: 1, padding: '0.75rem 1rem',
            borderRadius: 22, border: '1px solid rgba(16,185,129,0.25)',
            background: 'rgba(0,0,0,0.25)', color: 'white',
            outline: 'none', fontSize: '0.9rem',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--primary-color)'}
          onBlur={e => e.target.style.borderColor = 'rgba(16,185,129,0.25)'}
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          style={{
            width: 46, height: 46, borderRadius: '50%',
            border: 'none',
            background: isLoading
              ? 'rgba(16,185,129,0.3)'
              : 'var(--primary-color)',
            color: '#000', cursor: isLoading ? 'not-allowed' : 'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow: '0 0 12px var(--primary-glow)',
            transition: 'all 0.2s', flexShrink:0,
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="18" height="18">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>

      <style>{`
        @keyframes typingDot {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default DrAIChatbot;
