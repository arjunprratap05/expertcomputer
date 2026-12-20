import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSend, FiCpu, FiLoader, FiMinimize2, FiImage } from 'react-icons/fi';
import { FaRobot } from "react-icons/fa";

export default function FloatingAIBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [showTooltip, setShowTooltip] = useState(false);
    
    // Clean, student-facing initial message without any hidden telemetry data
    const [messages, setMessages] = useState([
        { 
            role: 'ai', 
            text: 'Hi! I am your Expert Academy AI Tutor.\n\nNeed help with your syllabus, code debugging, or want me to find a technical diagram for you?',
            timestamp: new Date()
        }
    ]);
    
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Persistent Session ID for backend context memory
    const [sessionId] = useState(() => {
        let sid = localStorage.getItem('student_chat_session');
        if (!sid) {
            sid = Math.random().toString(36).substring(2, 15);
            localStorage.setItem('student_chat_session', sid);
        }
        return sid;
    });

    // Flashing Tooltip logic to attract students
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!isOpen && !sessionStorage.getItem("eca_student_chat_interacted")) {
                setShowTooltip(true);
            }
        }, 2500);
        return () => clearTimeout(timer);
    }, [isOpen]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleOpenChat = () => {
        setIsOpen(true);
        setShowTooltip(false);
        sessionStorage.setItem("eca_student_chat_interacted", "true"); 
    };

    // Helper to format bold text coming from the AI
    const formatAIText = (text) => {
        if (!text) return null;
        return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="font-black text-[#1A5F7A]">{part.slice(2, -2)}</strong>;
            }
            return <span key={index}>{part}</span>;
        });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input.trim();
        setInput('');
        
        setMessages(prev => [...prev, { role: 'user', text: userMessage, timestamp: new Date() }]);
        setIsLoading(true);

        try {
            const API_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5000";

            // Send query to the backend (where Tavily integration handles image searching)
            const response = await fetch(`${API_URL}/lms/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    message: userMessage,
                    sessionId: sessionId 
                })
            });

            const data = await response.json();
            
            if (response.ok) {
                setMessages(prev => [...prev, { 
                    role: 'ai', 
                    text: data.response,
                    images: data.images || [], // Catches Tavily images returned by the backend
                    timestamp: new Date()
                }]);
            } else {
                setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting to the server.", timestamp: new Date() }]);
            }
        } catch (error) {
            setMessages(prev => [...prev, { role: 'ai', text: "Network error. Please check your connection.", timestamp: new Date() }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[99999] font-sans flex flex-col items-center">
            
            {/* UNOPENED STATE: Floating Speech Bubble + Robot Avatar */}
            <AnimatePresence>
                {!isOpen && (
                    <div className="flex flex-col items-center relative">
                        
                        <AnimatePresence>
                            {showTooltip && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                                    className="mb-4 relative cursor-pointer group"
                                    onClick={handleOpenChat}
                                >
                                    <motion.div 
                                        animate={{ y: [0, -5, 0] }} 
                                        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                                        className="bg-white px-5 py-4 rounded-[1.5rem] shadow-[0_15px_35px_rgba(0,0,0,0.15)] border border-slate-100 max-w-[240px] text-center relative z-10"
                                    >
                                        <span className="text-[13px] font-bold text-slate-700 leading-snug">
                                            I'm here to help you with your syllabus, code, and more!
                                        </span>
                                        <button 
                                            onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setShowTooltip(false); 
                                                sessionStorage.setItem("eca_student_chat_interacted", "true"); 
                                            }} 
                                            className="absolute -top-2 -right-2 text-slate-400 hover:text-white bg-white hover:bg-red-500 shadow-md border border-slate-100 p-1.5 rounded-full transition-all"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </motion.div>
                                    
                                    <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-b border-r border-slate-100 transform rotate-45 shadow-[3px_3px_5px_rgba(0,0,0,0.02)] z-0"></div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.button 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleOpenChat} 
                            className="w-[72px] h-[72px] rounded-full shadow-[0_10px_30px_rgba(26,95,122,0.4)] flex items-center justify-center relative cursor-pointer z-50 bg-white border-[3px] border-[#1A5F7A] overflow-hidden group mt-2"
                        >
                            <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-slate-200"></div>
                            <FaRobot size={38} className="relative z-10 text-[#1A5F7A] transition-transform duration-300 group-hover:-translate-y-1" />
                            <span className="absolute top-[3px] right-[6px] w-[14px] h-[14px] bg-green-500 border-[2.5px] border-white rounded-full z-20"></span>
                        </motion.button>
                    </div>
                )}
            </AnimatePresence>
            
            {/* OPEN STATE: The Main Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 40, scale: 0.95, transformOrigin: "bottom right" }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className="bg-white w-[350px] md:w-[400px] h-[550px] rounded-[2rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#1A5F7A] to-[#124256] p-5 text-white flex items-center justify-between relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F37021] rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="bg-white/20 p-2 rounded-xl border border-white/10">
                                    <FiCpu className="text-xl" />
                                </div>
                                <div>
                                    <h3 className="font-black text-sm uppercase tracking-widest italic leading-none mb-1">ECA AI Tutor</h3>
                                    <span className="text-[9px] text-blue-200 font-bold uppercase flex items-center gap-1.5 tracking-widest">
                                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online
                                    </span>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors relative z-10"
                            >
                                <FiMinimize2 size={18} />
                            </button>
                        </div>

                        {/* Chat History Area */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 no-scrollbar">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] p-4 rounded-2xl text-[13px] font-medium leading-relaxed ${
                                        msg.role === 'user' 
                                            ? 'bg-[#1A5F7A] text-white rounded-[1.5rem_1.5rem_0_1.5rem] shadow-md' 
                                            : 'bg-white text-slate-700 border border-slate-200/80 rounded-[1.5rem_1.5rem_1.5rem_0] shadow-sm'
                                    }`}>
                                        <div className="whitespace-pre-wrap break-words">{msg.role === 'ai' ? formatAIText(msg.text) : msg.text}</div>
                                        
                                        {/* Render Images if the backend provided them via Tavily */}
                                        {msg.images && msg.images.length > 0 && (
                                            <div className="mt-4 space-y-2">
                                                <div className="text-[9px] font-black uppercase text-slate-400 flex items-center gap-1 border-b border-slate-100 pb-1">
                                                    <FiImage /> Visual Reference
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    {msg.images.map((imgUrl, i) => (
                                                        <a key={i} href={imgUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-slate-200 shadow-sm hover:opacity-90 transition-opacity">
                                                            <img src={imgUrl} alt={`AI Diagram ${i + 1}`} className="w-full h-auto object-cover max-h-48 bg-slate-100" loading="lazy" />
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {msg.timestamp && (
                                        <span className="text-[9px] text-slate-400 mt-1.5 px-2 font-medium tracking-wide">
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                            ))}
                            
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-slate-200/80 p-4 rounded-[1.5rem_1.5rem_1.5rem_0] shadow-sm flex gap-1.5 items-center">
                                        <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce"></span>
                                        <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                        <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 relative flex gap-2 items-end">
                            <textarea 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage(e);
                                    }
                                }}
                                placeholder="Ask a technical question..."
                                disabled={isLoading}
                                rows={1}
                                className="flex-grow bg-slate-50 border border-slate-200 text-slate-700 text-[13px] font-medium rounded-2xl p-3.5 focus:outline-none focus:bg-white focus:border-[#1A5F7A]/30 transition-all resize-none max-h-24 overflow-y-auto no-scrollbar disabled:opacity-50"
                            />
                            <button 
                                type="submit"
                                disabled={isLoading || !input.trim()}
                                className="bg-[#F37021] text-white p-3.5 rounded-2xl shadow-md disabled:opacity-50 hover:bg-orange-600 transition-all flex-shrink-0 mb-[1px]"
                            >
                                {isLoading ? <FiLoader className="animate-spin text-sm" /> : <FiSend size={16} />}
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}