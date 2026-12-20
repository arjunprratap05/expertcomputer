import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiChevronDown, FiBook, FiX, FiMenu,
    FiUser, FiLock, FiLayers, FiArrowRight
} from 'react-icons/fi';
import { techCoursesData, universityPrograms } from '../../data/courses';
import expertcomputerlogo from '../../assets/expertcomputerlogo.png';

const NAV_ITEMS = [
    { label: 'About', to: '/about' },
    { label: 'Founder & Faculty', to: '/founder' },
    { label: 'Hall of Fame', to: '/hall-of-fame' },
    { label: 'Contact', to: '/contact' }
];

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeMobileDropdown, setActiveMobileDropdown] = useState(false);

    const location = useLocation();

    const handleScroll = useCallback(() => {
        setIsScrolled(window.scrollY > 20);
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    // Close mobile drawer automatically on route navigation
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    // Lock body scroll and support Escape key when mobile drawer is open
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (e) => {
            if (e.key === 'Escape') setIsMobileMenuOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isMobileMenuOpen]);

    // Universal logo routing & scroll logic
    const handleLogoClick = (e) => {
        setIsMobileMenuOpen(false);
        sessionStorage.setItem('hasSeenLoader', 'true');
        localStorage.setItem('hasSeenLoader', 'true');

        if (location.pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    };

    const totalProgramsCount =
        techCoursesData.length + (Array.isArray(universityPrograms) ? universityPrograms.length : 0);

    return (
        <header
            className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300 ${
                isScrolled
                    ? 'py-3 bg-[#070D1D]/95 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.5)] border-b border-slate-800/80'
                    : 'py-4 lg:py-6 bg-transparent border-b border-transparent'
            }`}
        >
            {!isScrolled && (
                <div className="absolute inset-0 bg-gradient-to-b from-[#070D1D]/85 to-transparent pointer-events-none" />
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex justify-between items-center h-14 lg:h-16">
                    <div className="flex items-center gap-7">
                        {/* DESKTOP LOGO */}
                        <Link
                            to="/"
                            onClick={handleLogoClick}
                            className="flex items-center shrink-0 transition-transform hover:scale-[1.02] group"
                        >
                            <div className="bg-slate-900/75 backdrop-blur-md border border-slate-700/70 p-1.5 md:p-2 rounded-xl shadow-lg group-hover:border-[#F37021]/50 group-hover:shadow-[0_0_15px_rgba(243,112,33,0.2)] transition-all duration-300">
                                <img
                                    src={expertcomputerlogo}
                                    className={`transition-all duration-300 w-auto rounded-lg object-contain ${
                                        isScrolled ? 'h-8 lg:h-10' : 'h-10 lg:h-12'
                                    }`}
                                    alt="Expert Computer Academy Patna"
                                />
                            </div>
                        </Link>

                        {/* DESKTOP PRIMARY NAVIGATION */}
                        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1.5">
                            {NAV_ITEMS.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    className={({ isActive }) =>
                                        `px-3.5 py-2 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 border ${
                                            isActive
                                                ? 'text-[#F37021] bg-orange-500/10 border-orange-500/25 shadow-inner'
                                                : 'text-slate-200 border-transparent hover:text-white hover:bg-slate-800/60 hover:border-slate-700/60'
                                        }`
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            ))}

                            {/* CRAWLABLE COURSES DROPDOWN */}
                            <div className="relative group/menu">
                                <Link
                                    to="/courses"
                                    aria-haspopup="true"
                                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold tracking-wide transition-all border ${
                                        location.pathname.startsWith('/courses')
                                            ? 'text-[#F37021] bg-orange-500/10 border-orange-500/25'
                                            : 'text-slate-200 border-transparent hover:text-white hover:bg-slate-800/60 hover:border-slate-700/60'
                                    }`}
                                >
                                    <span>Courses</span>
                                    <FiChevronDown
                                        size={15}
                                        className="text-slate-400 group-hover/menu:text-[#F37021] group-hover/menu:rotate-180 transition-all duration-300"
                                    />
                                </Link>

                                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-4 w-[520px] opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible translate-y-3 group-hover/menu:translate-y-0 transition-all duration-300 pointer-events-none group-hover/menu:pointer-events-auto">
                                    <div className="bg-[#0A192F]/98 backdrop-blur-xl rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] border border-slate-700 overflow-hidden p-4">
                                        <div className="px-3 py-2 mb-2 border-b border-slate-800 flex items-center justify-between text-[10px] font-black text-slate-300 tracking-[0.18em] uppercase">
                                            <span className="flex items-center gap-2">
                                                <FiLayers className="text-[#F37021]" /> Dedicated Course Pages
                                            </span>
                                            <Link
                                                to="/courses"
                                                className="text-[#F37021] hover:text-orange-300 inline-flex items-center gap-1"
                                            >
                                                All ({totalProgramsCount}) <FiArrowRight size={11} />
                                            </Link>
                                        </div>

                                        <div className="grid grid-cols-1 gap-1 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                                            {techCoursesData.map((c) => (
                                                <Link
                                                    key={c.id}
                                                    to={`/courses/${c.id}`}
                                                    className="w-full text-left p-3 rounded-xl border border-transparent hover:border-slate-700 hover:bg-slate-800/70 flex items-start gap-3.5 transition-all group/item"
                                                >
                                                    <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 text-slate-300 group-hover/item:text-[#F37021] group-hover/item:border-orange-500/40 transition-all">
                                                        <FiBook size={16} />
                                                    </div>
                                                    <div className="flex flex-col justify-center min-w-0">
                                                        <span className="text-sm font-bold text-slate-100 group-hover/item:text-white transition-colors truncate">
                                                            {c.title}
                                                        </span>
                                                        <span className="text-[11px] text-slate-300 line-clamp-1 font-medium mt-0.5">
                                                            {c.duration || 'Certified Track'} • View syllabus & outcomes
                                                        </span>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </nav>
                    </div>

                    {/* DESKTOP QUICK ACTIONS */}
                    <div className="hidden lg:flex items-center gap-3">
                        <Link
                            to="/admin/login"
                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700 transition-all group"
                        >
                            <FiLock className="text-slate-400 group-hover:text-[#F37021] transition-colors" />
                            <span>Admin</span>
                        </Link>

                        <Link
                            to="/student-login"
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-100 font-bold text-sm hover:border-[#F37021] hover:text-white transition-all bg-slate-900/80 backdrop-blur-md shadow-lg group"
                        >
                            <FiUser className="text-[#F37021]" />
                            <span>ERP Portal</span>
                        </Link>
                    </div>

                    {/* MOBILE MENU TRIGGER */}
                    <div className="flex lg:hidden items-center">
                        <button
                            className="p-2.5 rounded-xl transition-all text-slate-200 bg-slate-900/80 border border-slate-700 backdrop-blur-md hover:bg-slate-800 hover:text-white shadow-lg"
                            onClick={() => setIsMobileMenuOpen(true)}
                            aria-label="Open Menu"
                            aria-expanded={isMobileMenuOpen}
                        >
                            <FiMenu size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* MOBILE DRAWER */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 z-[9998] lg:hidden bg-[#070D1D]/85 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
                            className="fixed right-0 top-0 bottom-0 h-[100dvh] w-full sm:w-[380px] z-[9999] lg:hidden bg-[#0A192F] shadow-2xl flex flex-col border-l border-slate-800"
                        >
                            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-800 shrink-0 bg-[#070D1D]">
                                <Link to="/" onClick={handleLogoClick}>
                                    <div className="bg-slate-900/90 border border-slate-700 p-1.5 rounded-lg">
                                        <img
                                            src={expertcomputerlogo}
                                            className="h-8 w-auto rounded object-contain"
                                            alt="Expert Computer Academy"
                                        />
                                    </div>
                                </Link>
                                <button
                                    className="p-2.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-slate-700"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    aria-label="Close Menu"
                                >
                                    <FiX size={22} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar pb-24">
                                <div className="px-6 pt-6 space-y-6">
                                    <div className="space-y-1.5">
                                        <div className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase px-3 mb-3">
                                            Navigation
                                        </div>
                                        {NAV_ITEMS.map((item) => (
                                            <NavLink
                                                key={item.to}
                                                to={item.to}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className={({ isActive }) =>
                                                    `flex items-center w-full px-4 py-3.5 rounded-xl text-sm font-bold transition-all border ${
                                                        isActive
                                                            ? 'bg-orange-500/15 text-[#F37021] border-orange-500/30'
                                                            : 'text-slate-200 border-transparent hover:bg-slate-800/60 hover:text-white hover:border-slate-700'
                                                    }`
                                                }
                                            >
                                                {item.label}
                                            </NavLink>
                                        ))}
                                    </div>

                                    {/* CRAWLABLE COURSES ACCORDION */}
                                    <div className="space-y-2">
                                        <button
                                            className="w-full flex justify-between items-center px-4 py-3.5 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700 transition-all"
                                            onClick={() => setActiveMobileDropdown(!activeMobileDropdown)}
                                            aria-expanded={activeMobileDropdown}
                                        >
                                            <span>Our Programs ({totalProgramsCount})</span>
                                            <FiChevronDown
                                                className={`transform transition-transform duration-300 ${
                                                    activeMobileDropdown ? 'rotate-180 text-[#F37021]' : 'text-slate-400'
                                                }`}
                                                size={18}
                                            />
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {activeMobileDropdown && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="overflow-hidden bg-[#070D1D]/70 border border-slate-800 rounded-xl mt-2 mx-1"
                                                >
                                                    <div className="p-2 grid grid-cols-1 gap-1">
                                                        <Link
                                                            to="/courses"
                                                            onClick={() => setIsMobileMenuOpen(false)}
                                                            className="w-full text-left py-3 px-4 text-xs font-black uppercase tracking-wider text-[#F37021] hover:bg-slate-800/80 transition-colors rounded-lg flex items-center justify-between border-b border-slate-800/80 mb-1"
                                                        >
                                                            <span>View Full Course Catalog</span>
                                                            <FiArrowRight size={14} />
                                                        </Link>
                                                        {techCoursesData.map((c) => (
                                                            <Link
                                                                key={c.id}
                                                                to={`/courses/${c.id}`}
                                                                onClick={() => setIsMobileMenuOpen(false)}
                                                                className="w-full text-left py-3 px-4 text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors rounded-lg flex items-center gap-3"
                                                            >
                                                                <span className="w-1.5 h-1.5 rounded-full bg-[#F37021] shrink-0" />
                                                                <span className="truncate">{c.title}</span>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* PORTAL QUICK LINKS */}
                                    <div className="pt-6 border-t border-slate-800 space-y-3">
                                        <Link
                                            to="/registration"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs shadow-lg transition-all"
                                        >
                                            Enroll Online Now <FiArrowRight size={14} />
                                        </Link>

                                        <div className="grid grid-cols-2 gap-3">
                                            <Link
                                                to="/admin/login"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-800 hover:text-white transition-all"
                                            >
                                                <FiLock size={14} className="text-slate-400" /> Admin
                                            </Link>
                                            <Link
                                                to="/student-login"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-bold text-xs hover:border-[#F37021] hover:text-white transition-all"
                                            >
                                                <FiUser size={14} className="text-[#F37021]" /> ERP Portal
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
}