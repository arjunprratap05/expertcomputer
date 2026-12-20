import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiSend } from "react-icons/fi";
import { FaWhatsapp, FaRobot } from "react-icons/fa";
import expertcomputerlogo from '../assets/expertcomputerlogo.png'; 

const generateSessionId = () => Math.random().toString(36).substring(2, 15);

const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function ChatBot() {
    const location = useLocation();
    const path = location.pathname;

    const hideChatPaths = ['/admin', '/student', '/login', '/dashboard'];
    const shouldHideChat = hideChatPaths.some((restrictedRoute) => 
        path.startsWith(restrictedRoute)
    );

    if (shouldHideChat) {
        return null;
    }

    const [isOpen, setIsOpen] = useState(false);
    
    // Controls the "Speech Bubble" visibility
    const [showTooltip, setShowTooltip] = useState(false); 
    
    const [sessionId] = useState(() => {
        const saved = sessionStorage.getItem("eca_ai_session");
        if (saved) return saved;
        const newId = generateSessionId();
        sessionStorage.setItem("eca_ai_session", newId);
        return newId;
    });

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    // Initial greeting with slight delay for natural feel inside the chat
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setIsTyping(true);
            setTimeout(() => {
                setMessages([
                    { 
                        sender: "bot", 
                        text: "Hi there! 👋 I'm the Expert Academy AI Assistant.\n\nWhat course are you interested in, or how can I help you today?",
                        timestamp: getCurrentTime()
                    }
                ]);
                setIsTyping(false);
            }, 800);
        }
    }, [isOpen, messages.length]);

    // Flashing Tooltip logic - show after 2.5 seconds to attract attention
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!isOpen && !sessionStorage.getItem("eca_chat_interacted")) {
                setShowTooltip(true);
            }
        }, 2500);
        return () => clearTimeout(timer);
    }, [isOpen]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleOpenChat = () => {
        setIsOpen(true);
        setShowTooltip(false);
        sessionStorage.setItem("eca_chat_interacted", "true"); 
    };

    const handleAction = async (msg) => {
        if (!msg.trim()) return;
        const API_URL = import.meta.env.VITE_API_BASE_URL;
        
        setMessages(prev => [...prev, { sender: "user", text: msg, timestamp: getCurrentTime() }]);
        setInput("");
        setIsTyping(true);

        try {
            const { data } = await axios.post(`${API_URL}/assistant/chat`, { 
                type: 'chat', 
                message: msg,
                sessionId: sessionId 
            });
            
            setIsTyping(false);
            
            if (data.reply === "HANDOVER_TRIGGER") {
                setMessages(prev => [...prev, { 
                    sender: "bot", 
                    text: "I'll connect you directly to our senior counselor for personalized assistance.", 
                    isHandover: true,
                    timestamp: getCurrentTime()
                }]);
            } else {
                setMessages(prev => [...prev, { 
                    sender: "bot", 
                    text: data.reply,
                    timestamp: getCurrentTime()
                }]);
            }
        } catch (error) {
            setIsTyping(false);
            setMessages(prev => [...prev, { 
                sender: "bot", 
                text: "My servers are currently syncing. Please try again in a moment or click below to message us on WhatsApp.",
                isHandover: true,
                timestamp: getCurrentTime()
            }]);
        }
    };

    const secureRedirect = async () => {
        const API_URL = import.meta.env.VITE_API_BASE_URL;
        try {
            const { data } = await axios.post(`${API_URL}/assistant/chat`, { 
                type: 'redirect', 
                agentId: 'counselor_1' 
            });
            if (data.url) {
                window.open(data.url, "_blank");
            }
        } catch (err) {
            window.open("https://wa.me/917282983335", "_blank");
        }
    };

    const formatAIText = (text) => {
        if (!text) return null;
        return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="font-black text-[#1A5F7A]">{part.slice(2, -2)}</strong>;
            }
            return <span key={index}>{part}</span>;
        });
    };

    const quickActions = [
        "Web Development",
        "Tally Prime",
        "Python Course",
        "Talk to Human"
    ];

    return (
        <div className="fixed bottom-6 right-6 z-[1000] font-sans flex flex-col items-center">
            
            {/* UNOPENED STATE: Floating Speech Bubble + Robot Avatar */}
            <AnimatePresence>
                {!isOpen && (
                    <div className="flex flex-col items-center relative">
                        
                        {/* 1. The Proactive Speech Bubble */}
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
                                        className="bg-white px-5 py-4 rounded-[1.5rem] shadow-[0_15px_35px_rgba(0,0,0,0.15)] border border-slate-100 max-w-[240px] text-center"
                                    >
                                        <span className="text-[13px] font-bold text-slate-700 leading-snug">
                                            I'm here to help you with course details, admissions, and more 👋
                                        </span>
                                        <button 
                                            onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setShowTooltip(false); 
                                                sessionStorage.setItem("eca_chat_interacted", "true"); 
                                            }} 
                                            className="absolute -top-2 -right-2 text-slate-400 hover:text-white bg-white hover:bg-red-500 shadow-md border border-slate-100 p-1.5 rounded-full transition-all"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </motion.div>
                                    
                                    {/* The Downward "Tail" of the speech bubble pointing to the robot */}
                                    <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-b border-r border-slate-100 transform rotate-45 shadow-[3px_3px_5px_rgba(0,0,0,0.02)]"></div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* 2. The Bot Avatar Launcher Button */}
                        <motion.button 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleOpenChat} 
                            className="w-[72px] h-[72px] rounded-full shadow-[0_10px_30px_rgba(26,95,122,0.4)] flex items-center justify-center relative cursor-pointer z-50 bg-white border-[3px] border-[#1A5F7A] overflow-hidden group"
                        >
                            {/* Inner gradient representing the 'Robot Body' */}
                            <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-slate-200"></div>
                            
                            {/* Robot Icon */}
                            <FaRobot size={38} className="relative z-10 text-[#1A5F7A] transition-transform duration-300 group-hover:-translate-y-1" />
                            
                            {/* Green Online Dot */}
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
                        className="bg-white w-[350px] md:w-[400px] h-[600px] rounded-[2rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200/60"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#1A5F7A] to-[#124256] p-5 text-white flex items-center justify-between relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F37021] rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
                            
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="bg-white p-1 rounded-xl shadow-inner border border-white/10 overflow-hidden flex items-center justify-center">
                                    <img src={expertcomputerlogo} alt="ECA" className="w-8 h-8 object-contain" />
                                </div>
                                <div>
                                    <h3 className="text-[15px] font-black tracking-tight leading-none mb-1">ECA Assistant</h3>
                                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-blue-200 uppercase tracking-widest">
                                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors cursor-pointer relative z-10">
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Chat Area */}
                        <div ref={scrollRef} className="flex-grow p-5 overflow-y-auto bg-slate-50 space-y-5 no-scrollbar pb-6 relative">
                            {messages.map((m, i) => (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={i} 
                                    className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                                >
                                    <div className={`max-w-[85%] p-4 text-[13px] font-medium leading-relaxed ${
                                        m.sender === "user" 
                                            ? "bg-[#1A5F7A] text-white rounded-[1.5rem_1.5rem_0_1.5rem] shadow-md" 
                                            : "bg-white border border-slate-200/80 text-slate-700 rounded-[1.5rem_1.5rem_1.5rem_0] shadow-sm"
                                    }`}>
                                        <div className="whitespace-pre-wrap break-words">
                                            {m.sender === "bot" ? formatAIText(m.text) : m.text}
                                        </div>

                                        {m.isHandover && (
                                            <button 
                                                onClick={secureRedirect} 
                                                className="mt-4 bg-[#25D366] text-white py-3 rounded-xl font-black uppercase text-[10px] tracking-widest w-full flex items-center justify-center gap-2 hover:bg-[#1fae54] transition-colors shadow-sm"
                                            >
                                                <FaWhatsapp size={16} /> Contact Human
                                            </button>
                                        )}
                                    </div>
                                    <span className="text-[9px] text-slate-400 mt-1.5 px-2 font-medium tracking-wide">
                                        {m.timestamp}
                                    </span>
                                </motion.div>
                            ))}
                            {isTyping && <TypingIndicator />}
                        </div>

                        {/* Quick Actions */}
                        <AnimatePresence>
                            {!isTyping && messages[messages.length - 1]?.sender === "bot" && !messages[messages.length - 1]?.isHandover && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="px-4 pb-3 bg-slate-50 flex gap-2 overflow-x-auto no-scrollbar"
                                >
                                    {quickActions.map((action, idx) => (
                                        <button 
                                            key={idx}
                                            onClick={() => handleAction(action)}
                                            className="shrink-0 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-full text-[11px] font-bold shadow-sm hover:border-[#1A5F7A] hover:text-[#1A5F7A] hover:bg-slate-50 transition-all"
                                        >
                                            {action}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Input Area */}
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleAction(input); }} 
                            className="p-4 bg-white border-t border-slate-100 flex gap-2 items-end"
                        >
                            <textarea 
                                value={input} 
                                onChange={(e) => setInput(e.target.value)} 
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleAction(input);
                                    }
                                }}
                                placeholder="Message ECA Assistant..." 
                                rows={1}
                                disabled={isTyping}
                                className="flex-grow p-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-[13px] font-medium focus:bg-white focus:border-[#F37021]/50 transition-all text-slate-700 resize-none max-h-24 overflow-y-auto no-scrollbar disabled:opacity-50"
                            />
                            <button 
                                type="submit" 
                                disabled={!input.trim() || isTyping}
                                className="bg-[#1A5F7A] text-white p-3.5 rounded-2xl hover:bg-[#F37021] transition-all disabled:opacity-40 cursor-pointer shadow-md mb-[1px] flex-shrink-0"
                            >
                                <FiSend size={16} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function TypingIndicator() {
    return (
        <div className="flex justify-start">
            <div className="bg-white border border-slate-200/80 p-4 rounded-[1.5rem_1.5rem_1.5rem_0] shadow-sm flex gap-1.5 items-center">
                <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <span className="w-1.5 h-1.5 bg-[#F37021] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
        </div>
    );
}