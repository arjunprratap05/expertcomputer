import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion, useSpring, AnimatePresence } from "framer-motion";
import {
    FiArrowRight, FiShield, FiCode, FiCpu, FiLayers, FiZap,
    FiChevronUp, FiLoader, FiCalendar, FiClock, FiCheckCircle,
    FiExternalLink, FiGrid, FiSmartphone, FiBookOpen, FiStar,
    FiBriefcase, FiUsers, FiTrendingUp, FiPlayCircle, FiAward, FiGift,
    FiSearch, FiX, FiMapPin, FiPlay, FiYoutube, FiInstagram,
    FiMail, FiList, FiEye
} from "react-icons/fi";

// --- DATA & MODAL IMPORTS ---
import { techCoursesData, universityPrograms } from "../../data/courses";
import SyllabusModal from "../Modals/SyllabusModal";
import SEO from "../../components/SEO";

// --- ASSET IMPORTS ---
import javaPoster from "../../assets/posters/java.webp";
import htmlPoster from "../../assets/posters/html.webp";
import adcaPoster from "../../assets/posters/adca.webp";
import pythonPoster from "../../assets/posters/python.webp";
import schoolImg from '../../assets/ecosystem/schoolcourses.jpeg';
import collegeImg from '../../assets/ecosystem/collegecourses.jpeg';
import graduatesImg from '../../assets/ecosystem/graduatescourses.jpg';
import workingImg from '../../assets/ecosystem/workingprofessional.jpeg';
import homemakerImg from '../../assets/ecosystem/homemaker.jpeg';
import retiredImg from '../../assets/ecosystem/retiredpersoncourse.jpg';
import expertcomuteroffice from '../../assets/expertcomuteroffice.webp';
import suruchiImg from "../../assets/student-suruchi.jpeg";
import harshImg from "../../assets/student-harsh.jpeg";
import ankitImg from "../../assets/student-ankit.jpeg";
import tallyPoster from "../../assets/posters/Tally.webp";
import genAIPoster from "../../assets/posters/GenerativeAI.webp";
import AdvancedProgramFullStackPoster from '../../assets/posters/AdvancedProgramFullStack.webp';
import DSAPoster from '../../assets/posters/DSA.webp';
import ProgrammingusingCProgramPoster from '../../assets/posters/ProgrammingusingC++Program.webp';
import DiplomainComputerApplicationPoster from '../../assets/posters/DiplomainComputerApplication.webp';
import FoundationinITPoster from '../../assets/posters/FoundationinIT.webp';
import msofficePoster from '../../assets/posters/MS-OFFICE.webp';
import AdvanceExcelPoster from '../../assets/posters/AdvanceExcel.webp';
import tallyBootcampPoster from "../../assets/posters/TallyBootcampWebinar.jpeg";
import CProgrammingPoster from '../../assets/posters/ProgramminginC.webp';

// --- LIVE ACADEMY STATUS INDICATOR WITH MULTI-YEAR HOLIDAY ENGINE ---
const AcademyStatusIndicator = () => {
    const [statusData, setStatusData] = useState({
        isOpen: false,
        text: "",
        isHoliday: false
    });

    useEffect(() => {
        const checkStatus = () => {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth();
            const date = now.getDate();
            const day = now.getDay();
            const currentTimeInMinutes = now.getHours() * 60 + now.getMinutes();
            const openingTime = 8 * 60;
            const closingTime = 20 * 60;

            const holidayCalendar = {
                2026: {
                    navratri: { startMonth: 9, start: 17, endMonth: 9, end: 20 },
                    diwali: { startMonth: 10, start: 6, endMonth: 10, end: 11 }
                },
                2027: {
                    navratri: { startMonth: 9, start: 6, endMonth: 9, end: 9 },
                    diwali: { startMonth: 9, start: 29, endMonth: 10, end: 1 }
                },
                2028: {
                    navratri: { startMonth: 8, start: 25, endMonth: 8, end: 28 },
                    diwali: { startMonth: 9, start: 17, endMonth: 9, end: 20 }
                },
                2029: {
                    navratri: { startMonth: 9, start: 14, endMonth: 9, end: 17 },
                    diwali: { startMonth: 10, start: 12, endMonth: 10, end: 15 }
                }
            };

            const currentYearHolidays = holidayCalendar[year];

            if (currentYearHolidays) {
                const nav = currentYearHolidays.navratri;
                const isNavratriHoliday =
                    (month === nav.startMonth && date >= nav.start && date <= nav.end) ||
                    (nav.startMonth !== nav.endMonth &&
                        ((month === nav.startMonth && date >= nav.start) || (month === nav.endMonth && date <= nav.end)));

                if (isNavratriHoliday) {
                    setStatusData({ isOpen: false, text: `Closed • Navratri Festival ${year}`, isHoliday: true });
                    return;
                }

                const diwali = currentYearHolidays.diwali;
                const isDiwaliHoliday =
                    (month === diwali.startMonth && date >= diwali.start && date <= diwali.end) ||
                    (diwali.startMonth !== diwali.endMonth &&
                        ((month === diwali.startMonth && date >= diwali.start) || (month === diwali.endMonth && date <= diwali.end)));

                if (isDiwaliHoliday) {
                    setStatusData({ isOpen: false, text: `Closed • Deepavali Festival ${year}`, isHoliday: true });
                    return;
                }
            }

            if (day === 0) {
                setStatusData({ isOpen: false, text: "Closed • Opens Mon 8:00 AM", isHoliday: false });
            } else if (currentTimeInMinutes >= openingTime && currentTimeInMinutes < closingTime) {
                setStatusData({ isOpen: true, text: "Open Now • Closes 8:00 PM", isHoliday: false });
            } else if (currentTimeInMinutes < openingTime) {
                setStatusData({ isOpen: false, text: "Closed • Opens today 8:00 AM", isHoliday: false });
            } else {
                setStatusData({
                    isOpen: false,
                    text: day === 6 ? "Closed • Opens Mon 8:00 AM" : "Closed • Opens tomorrow 8:00 AM",
                    isHoliday: false
                });
            }
        };

        checkStatus();
        const interval = setInterval(checkStatus, 60000);
        return () => clearInterval(interval);
    }, []);

    if (statusData.isHoliday) {
        return (
            <div className="inline-flex items-center gap-2 bg-indigo-950/80 border border-indigo-600/50 text-indigo-100 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide backdrop-blur-md">
                <FiGift className="text-indigo-300 shrink-0" />
                <span className="text-indigo-300 font-bold">HOLIDAY</span>
                <span className="text-indigo-500">•</span>
                <span>{statusData.text}</span>
            </div>
        );
    }

    return (
        <div className="inline-flex items-center gap-2 bg-slate-900/90 border border-slate-700 text-slate-200 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide backdrop-blur-md">
            <span className={`flex h-2 w-2 rounded-full shrink-0 ${statusData.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" : "bg-rose-500"}`} />
            <span className={statusData.isOpen ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                {statusData.isOpen ? "OPEN" : "CLOSED"}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-200">{statusData.text}</span>
        </div>
    );
};

// --- DUAL MARQUEE: TECH TRACKS & HIRING NETWORK ---
const DualMarquee = () => {
    const techItems = [
        "GENERATIVE AI INTEGRATED", "100% PRACTICAL LABS", "ISO 9001:2015 CERTIFIED",
        "PYTHON & DATA SCIENCE", "ADVANCED TALLY PRIME", "FULL STACK WEB DEVELOPMENT",
        "MSME RECOGNIZED INSTITUTE", "39+ YEARS OF EXCELLENCE", "DSA IN C++"
    ];
    const partners = [
        "HDFC BANK", "STATE BANK OF INDIA", "ICICI BANK", "AXIS BANK",
        "KOTAK MAHINDRA BANK", "BANK OF BARODA", "PUNJAB NATIONAL BANK", "INDUSIND BANK"
    ];

    return (
        <div className="w-full bg-[#0A162B] border-y border-slate-800 divide-y divide-slate-800/70 overflow-hidden select-none">
            <div className="py-3.5 relative flex items-center">
                <div className="absolute inset-y-0 left-0 w-20 sm:w-28 bg-gradient-to-r from-[#070D1D] to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 sm:w-28 bg-gradient-to-l from-[#070D1D] to-transparent z-10 pointer-events-none" />
                <motion.div
                    className="flex whitespace-nowrap gap-10 text-[11px] font-bold tracking-[0.2em] uppercase items-center text-slate-200 w-max"
                    animate={{ x: ["0%", "-33.33%"] }}
                    transition={{ ease: "linear", duration: 34, repeat: Infinity }}
                >
                    {[...techItems, ...techItems, ...techItems].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                            <span>{item}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F37021]" />
                        </div>
                    ))}
                </motion.div>
            </div>

            <div className="py-3 bg-slate-950/80 relative flex items-center">
                <div className="hidden sm:flex items-center gap-2 px-4 py-1 bg-slate-900 border-r border-slate-800 text-[10px] font-bold uppercase tracking-widest text-[#F37021] z-20 shrink-0">
                    <FiBriefcase size={12} /> Placement Network
                </div>
                <motion.div
                    className="flex whitespace-nowrap gap-12 text-xs font-extrabold tracking-widest uppercase items-center text-slate-300 w-max pl-6"
                    animate={{ x: ["-33.33%", "0%"] }}
                    transition={{ ease: "linear", duration: 38, repeat: Infinity }}
                >
                    {[...partners, ...partners, ...partners].map((bank, idx) => (
                        <span key={idx} className="hover:text-white transition-colors">{bank}</span>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

// --- CALIBRATED TILT CARD ---
const PremiumTiltCard = ({ children, className }) => {
    const rotateY = useSpring(0, { stiffness: 140, damping: 24 });
    const rotateX = useSpring(0, { stiffness: 140, damping: 24 });

    const handleMouse = (e) => {
        if (window.matchMedia("(pointer: coarse)").matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;
        rotateY.set(normX * 7);
        rotateX.set(normY * -7);
    };

    const handleLeave = () => {
        rotateY.set(0);
        rotateX.set(0);
    };

    return (
        <motion.div
            onMouseMove={handleMouse}
            onMouseLeave={handleLeave}
            style={{ rotateY, rotateX, transformPerspective: 1000 }}
            className={`transform-gpu ${className}`}
        >
            {children}
        </motion.div>
    );
};

// --- LCP-OPTIMIZED IMAGE COMPONENT ---
const OptimizedImage = ({ src, alt, className, priority = false }) => {
    const [isLoaded, setIsLoaded] = useState(priority);
    return (
        <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
            {!isLoaded && !priority && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0A192F]">
                    <FiLoader className="text-[#F37021] animate-spin text-xl" />
                </div>
            )}
            <img
                src={src}
                alt={alt}
                onLoad={() => setIsLoaded(true)}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding={priority ? "sync" : "async"}
                className={`transition-all duration-500 w-full h-full object-cover ${isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}
            />
        </div>
    );
};

export default function Home() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedSyllabus, setSelectedSyllabus] = useState(null);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [activeSegment, setActiveSegment] = useState("All");
    const [catalogTrack, setCatalogTrack] = useState("tech"); // 'tech' | 'university'
    const [catalogLayout, setCatalogLayout] = useState("grid"); // 'grid' | 'compact'
    const [courseSearch, setCourseSearch] = useState("");
    const [campusTourOpen, setCampusTourOpen] = useState(false);
    const [activeVideoId, setActiveVideoId] = useState(null);
    const targetRef = useRef(null);

    const isWebinarActive = useMemo(() => new Date() < new Date("2026-04-24T16:00:00"), []);

    const posterMap = useMemo(() => ({
        "gen-ai-master": genAIPoster,
        "java-pro": javaPoster,
        "html5-web": htmlPoster,
        "adca-diploma": adcaPoster,
        "python-ds": pythonPoster,
        "tally-essential": tallyPoster,
        "full-stack-dev": AdvancedProgramFullStackPoster,
        "dsa-master": DSAPoster,
        "prog-cpp": ProgrammingusingCProgramPoster,
        "dca-new": DiplomainComputerApplicationPoster,
        "found-it-new": FoundationinITPoster,
        "ms-office-basic": msofficePoster,
        "adv-excel-pro": AdvanceExcelPoster,
        "c-programming-intro": CProgrammingPoster
    }), []);

    const categories = useMemo(() => [
        { title: "School Students", segment: "School Students", desc: "Logic building, foundational coding & digital fluency.", image: schoolImg, icon: <FiCode /> },
        { title: "College Students", segment: "College Students", desc: "Core engineering stacks, DSA & project architecture.", image: collegeImg, icon: <FiCpu /> },
        { title: "Graduates", segment: "Graduates", desc: "Job-ready full-stack, data science & accounting systems.", image: graduatesImg, icon: <FiLayers /> },
        { title: "Working Professionals", segment: "Working Professionals", desc: "Automate workflows with Generative AI & analytics.", image: workingImg, icon: <FiZap /> },
        { title: "Home Makers", segment: "Home Makers", desc: "Essential office tools, digital banking & productivity.", image: homemakerImg, icon: <FiSmartphone /> },
        { title: "Retired Persons", segment: "Retired Persons", desc: "Safe internet navigation, online services & cyber hygiene.", image: retiredImg, icon: <FiShield /> },
    ], []);

    const alumniData = useMemo(() => [
        { name: "Suruchi Rai", role: "Web Developer", course: "Full Stack Web Development", year: "2026", text: "Mastered HTML5 & frontend workflows at Expert Academy. The practical lab sessions mirror real-world developer setups.", image: suruchiImg },
        { name: "Harsh Raj", role: "Systems Engineer", course: "ADCA Diploma", year: "2025", text: "The ADCA architecture track changed my career trajectory completely. Instructors focus on hands-on execution over rote theory.", image: harshImg },
        { name: "Ankit Shubham", role: "AI Engineer", course: "Python & Generative AI", year: "2026", text: "The applied AI & Python modules are thoughtfully structured for modern production workflows and real problem-solving.", image: ankitImg }
    ], []);

    // Replace videoId values with your actual YouTube video / Shorts IDs as you publish them
    const videoStories = useMemo(() => [
        {
            id: "vid-1",
            videoId: "dQw4w9WgXcQ",
            title: "Inside Our Boring Road Practical Lab & Workstations",
            subtitle: "Campus Walkthrough • Patna",
            duration: "0:58"
        },
        {
            id: "vid-2",
            videoId: "dQw4w9WgXcQ",
            title: "Student Experience: From Zero Coding to Full Stack Projects",
            subtitle: "Verified Batch Story",
            duration: "1:15"
        }
    ], []);

    const metrics = [
        { value: "12,500+", label: "Alumni Network", icon: <FiUsers /> },
        { value: "94%", label: "Placement Rate", icon: <FiTrendingUp /> },
        { value: "39+", label: "Years Legacy", icon: <FiAward /> },
        { value: "150+", label: "Hiring Partners", icon: <FiBriefcase /> },
    ];

    const allCatalogItems = useMemo(
        () => [...techCoursesData, ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );

    const displayCourses = useMemo(() => {
        const featuredIds = [
            "gen-ai-master", "java-pro", "html5-web", "adca-diploma", "python-ds",
            "tally-essential", "full-stack-dev", "dsa-master", "prog-cpp", "dca-new",
            "found-it-new", "ms-office-basic", "adv-excel-pro", "c-programming-intro"
        ];

        const sourceList =
            catalogTrack === "university" && Array.isArray(universityPrograms) && universityPrograms.length > 0
                ? universityPrograms
                : activeSegment === "All"
                    ? techCoursesData.filter(c => featuredIds.includes(c.id))
                    : techCoursesData.filter(course => course.segment === activeSegment);

        const q = courseSearch.trim().toLowerCase();
        if (!q) return sourceList;

        return sourceList.filter(c =>
            c.title?.toLowerCase().includes(q) ||
            c.segment?.toLowerCase().includes(q) ||
            c.duration?.toLowerCase().includes(q)
        );
    }, [activeSegment, catalogTrack, courseSearch]);

    const handleOpenModal = (course) => {
        if (!course) return;
        setSearchParams({ course: course.id });
    };
    const handleCloseModal = () => setSearchParams({});

    useEffect(() => {
        const handleScroll = () => setShowBackToTop(window.scrollY > 500);
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const courseIdFromUrl = searchParams.get("course");
    useEffect(() => {
        if (courseIdFromUrl) {
            const course = allCatalogItems.find(c => c.id === courseIdFromUrl);
            if (course) setSelectedSyllabus(course);
        } else {
            setSelectedSyllabus(null);
        }
    }, [courseIdFromUrl, allCatalogItems]);

    const scrollToCatalog = () => {
        document.getElementById("signature-courses")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <div ref={targetRef} className="relative min-h-[100dvh] bg-[#070D1D] text-slate-100 antialiased font-sans overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title="Expert Computer Academy Patna | ADCA, Python, Java, Tally & Generative AI Courses"
                description="ISO 9001:2015 & MSME certified computer institute in Boring Road, Patna since 1987. 100% practical labs in ADCA, Python, Java, Full Stack Web Development, Tally Prime & Generative AI."
                url="https://expertcomputeracademy.in"
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[360px] md:w-[680px] h-[360px] md:h-[680px] bg-gradient-to-tr from-[#F37021]/15 via-[#1A5F7A]/15 to-transparent rounded-full blur-[110px] md:blur-[160px] pointer-events-none -z-10" />
            <div className="absolute top-[32%] right-0 w-[280px] md:w-[560px] h-[360px] md:h-[720px] bg-indigo-900/20 rounded-full blur-[100px] md:blur-[170px] pointer-events-none -z-10" />

            {/* BACK TO TOP */}
            <AnimatePresence>
                {showBackToTop && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        aria-label="Back to top"
                        className="fixed bottom-6 right-6 z-50 bg-[#0A192F]/95 backdrop-blur-md text-white p-3.5 rounded-full shadow-2xl border border-slate-700 hover:bg-[#F37021] hover:border-[#F37021] transition-all group"
                    >
                        <FiChevronUp size={20} className="group-hover:-translate-y-0.5 transition-transform" />
                    </motion.button>
                )}
            </AnimatePresence>

            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
                {/* 1. HERO SECTION */}
                <section className="pt-24 sm:pt-28 pb-14 md:pt-36 md:pb-24">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center relative">
                        <div className="lg:col-span-7 space-y-6 md:space-y-7 text-center lg:text-left order-2 lg:order-1">
                            {/* Trust Badges */}
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                                <div className="inline-flex items-center gap-2 bg-slate-900/90 border border-slate-700 text-slate-100 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider backdrop-blur-md uppercase">
                                    <FiShield className="text-[#F37021]" /> ISO 9001:2015 & MSME Certified
                                </div>
                                <AcademyStatusIndicator />
                            </div>

                            {/* Headline */}
                            <h1 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-black text-white tracking-tight leading-[1.06]">
                                Engineer your{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                                    tech future
                                </span>{" "}
                                with clarity.
                            </h1>

                            {/* Subheadline */}
                            <p className="text-base sm:text-lg md:text-xl text-slate-200 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                                Patna's trusted IT & software training institute since 1987. Move from foundational computer literacy to real-world software, accounting, and Generative AI deployment.
                            </p>

                            {/* Primary & Secondary CTAs + Social Proof */}
                            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                                <button
                                    onClick={scrollToCatalog}
                                    className="w-full sm:w-auto px-7 py-4 bg-gradient-to-r from-[#F37021] to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-[0_10px_28px_rgba(243,112,33,0.35)] transition-all flex items-center justify-center gap-2.5 group"
                                >
                                    Explore Programs <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                </button>

                                <Link
                                    to="/faculty"
                                    className="w-full sm:w-auto px-6 py-4 bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-bold uppercase tracking-wider text-xs rounded-2xl border border-slate-700 transition-all text-center"
                                >
                                    Founder & Faculty
                                </Link>

                                <Link
                                    to="/hall-of-fame"
                                    className="flex items-center gap-3 px-4 py-2.5 bg-slate-900/70 hover:border-slate-600 rounded-2xl border border-slate-800 transition-colors"
                                >
                                    <div className="flex -space-x-2">
                                        <img className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover" src={suruchiImg} alt="Alumni Suruchi" />
                                        <img className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover" src={harshImg} alt="Alumni Harsh" />
                                        <div className="w-7 h-7 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[9px] font-bold text-white">+12k</div>
                                    </div>
                                    <div className="text-left leading-tight">
                                        <div className="text-xs text-white font-bold flex items-center gap-1">
                                            4.9/5 <FiStar className="text-amber-400 fill-current text-[11px]" />
                                        </div>
                                        <div className="text-[10px] text-slate-300">Hall of Fame</div>
                                    </div>
                                </Link>
                            </div>

                            {/* Quick-Crawl Popular Course Links */}
                            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[11px]">
                                <span className="text-slate-400 font-bold uppercase tracking-wider mr-1">Popular:</span>
                                {[
                                    { label: "Generative AI", id: "gen-ai-master" },
                                    { label: "ADCA Diploma", id: "adca-diploma" },
                                    { label: "Python & Data Science", id: "python-ds" },
                                    { label: "Full Stack Dev", id: "full-stack-dev" },
                                    { label: "Tally Prime", id: "tally-essential" }
                                ].map((tag) => (
                                    <Link
                                        key={tag.id}
                                        to={`/courses/${tag.id}`}
                                        className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-[#F37021]/20 border border-slate-800 hover:border-[#F37021]/50 text-slate-200 hover:text-orange-300 font-semibold transition-all"
                                    >
                                        {tag.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Hero Visual Card (LCP Priority) */}
                        <div className="lg:col-span-5 order-1 lg:order-2 w-full max-w-md lg:max-w-none mx-auto">
                            <PremiumTiltCard className="relative p-1.5">
                                <div className="rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.65)] border border-slate-700 bg-slate-900 aspect-[4/3] lg:aspect-[4/5] relative group">
                                    <OptimizedImage
                                        src={expertcomuteroffice}
                                        alt="Expert Computer Academy Boring Road Campus"
                                        priority={true}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D]/90 via-[#070D1D]/20 to-transparent pointer-events-none" />

                                    <button
                                        type="button"
                                        onClick={() => setCampusTourOpen(true)}
                                        aria-label="View Campus & Lab Highlights"
                                        className="absolute inset-0 flex items-center justify-center focus:outline-none"
                                    >
                                        <span className="w-16 h-16 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/30 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[#F37021] group-hover:border-[#F37021] transition-all shadow-2xl">
                                            <FiPlayCircle size={30} />
                                        </span>
                                    </button>

                                    <div className="absolute bottom-4 right-4 left-28 sm:left-36 text-right pointer-events-none">
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-100 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700">
                                            <FiMapPin className="text-[#F37021]" /> Boring Road, Patna
                                        </span>
                                    </div>
                                </div>

                                <div className="absolute -bottom-4 -left-3 sm:-bottom-5 sm:-left-5 bg-[#0A192F]/95 backdrop-blur-xl text-white p-4 sm:p-5 rounded-2xl shadow-2xl border border-slate-700 flex flex-col items-center min-w-[112px]">
                                    <span className="text-2xl sm:text-4xl font-black text-[#F37021] leading-none tracking-tight">1987</span>
                                    <span className="text-[10px] uppercase tracking-[0.2em] text-slate-300 font-bold mt-1.5">Established</span>
                                </div>
                            </PremiumTiltCard>
                        </div>
                    </div>
                </section>
            </div>

            <DualMarquee />

            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 mt-16 md:mt-24">
                {/* 2. IMPACT METRICS */}
                <section className="mb-20 md:mb-28">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {metrics.map((m, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.08 }}
                                className="bg-slate-900/75 backdrop-blur-md border border-slate-800 p-6 md:p-7 rounded-2xl text-center group hover:border-[#F37021]/60 transition-all shadow-lg"
                            >
                                <div className="w-11 h-11 mx-auto bg-slate-950 border border-slate-800 text-[#F37021] rounded-xl flex items-center justify-center text-lg mb-3.5 group-hover:bg-[#F37021] group-hover:text-white transition-colors">
                                    {m.icon}
                                </div>
                                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">{m.value}</div>
                                <p className="text-[11px] uppercase font-bold text-slate-300 tracking-widest mt-1.5">{m.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* 3. LIVE WEBINAR NOTIFICATION */}
                {isWebinarActive && (
                    <section className="mb-20 md:mb-28">
                        <div className="bg-gradient-to-br from-[#0A192F] via-[#112240] to-[#070D1D] rounded-3xl p-6 md:p-10 text-white relative overflow-hidden border border-slate-800 shadow-2xl">
                            <div className="flex flex-col lg:flex-row items-center gap-8 relative z-10">
                                <div className="w-36 lg:w-44 shrink-0 rounded-2xl overflow-hidden shadow-xl border border-slate-700 hidden sm:block">
                                    <OptimizedImage src={tallyBootcampPoster} alt="Tally Bootcamp" className="w-full h-auto" />
                                </div>
                                <div className="flex-1 text-center lg:text-left space-y-4">
                                    <div className="inline-flex items-center gap-2 bg-orange-500/15 text-orange-300 border border-orange-500/30 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">
                                        <FiZap className="animate-pulse text-[#F37021]" /> Live Skills Bootcamp
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                                        Accelerated Tally Masterclass Webinar
                                    </h2>
                                    <div className="flex flex-wrap justify-center lg:justify-start gap-6 text-sm text-slate-200">
                                        <span className="flex items-center gap-2"><FiCalendar className="text-[#F37021]" /> April 24, 2026</span>
                                        <span className="flex items-center gap-2"><FiClock className="text-[#F37021]" /> 03:00 PM IST Onwards</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                                        <Link
                                            to="/courses/tally-essential"
                                            className="w-full sm:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiBookOpen /> Explore Course Page
                                        </Link>
                                        <a
                                            href="https://forms.gle/jPd53cxWSjje4Ssc7"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="w-full sm:w-auto px-6 py-3.5 bg-[#F37021] hover:bg-orange-600 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all flex items-center justify-center gap-2"
                                        >
                                            Register Free <FiExternalLink />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* 4. SIGNATURE COURSES & UNIVERSITY PROGRAMS CATALOG */}
                <section id="signature-courses" className="pb-20 md:pb-28 scroll-mt-24">
                    <div className="text-center max-w-3xl mx-auto mb-10">
                        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#F37021] block mb-2">Curriculum Catalog</span>
                        <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">
                            Programs Engineered for Impact
                        </h2>
                        <p className="text-slate-300 mt-3 text-sm md:text-base">
                            Open any course page for full syllabus modules, duration, career outcomes, and downloadable PDFs.
                        </p>
                    </div>

                    {/* Track Switcher + Search + Layout Toggle */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6">
                        {Array.isArray(universityPrograms) && universityPrograms.length > 0 ? (
                            <div className="inline-flex p-1 bg-slate-900 border border-slate-800 rounded-2xl self-start">
                                <button
                                    onClick={() => setCatalogTrack("tech")}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${catalogTrack === "tech" ? "bg-[#F37021] text-white shadow" : "text-slate-300 hover:text-white"}`}
                                >
                                    Career & Tech Tracks ({techCoursesData.length})
                                </button>
                                <button
                                    onClick={() => { setCatalogTrack("university"); setActiveSegment("All"); }}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${catalogTrack === "university" ? "bg-[#1A5F7A] text-white shadow" : "text-slate-300 hover:text-white"}`}
                                >
                                    University Programs ({universityPrograms.length})
                                </button>
                            </div>
                        ) : <div />}

                        <div className="flex items-center gap-2.5 w-full lg:w-auto">
                            <div className="relative flex-1 lg:w-80">
                                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={courseSearch}
                                    onChange={(e) => setCourseSearch(e.target.value)}
                                    placeholder="Search Python, Tally, ADCA, Gen AI..."
                                    className="w-full pl-10 pr-9 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-base sm:text-xs text-white placeholder:text-slate-400 outline-none focus:border-[#F37021]"
                                />
                                {courseSearch && (
                                    <button
                                        onClick={() => setCourseSearch("")}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                                    >
                                        <FiX size={14} />
                                    </button>
                                )}
                            </div>

                            <div className="inline-flex p-1 bg-slate-900 border border-slate-800 rounded-xl shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setCatalogLayout("grid")}
                                    aria-label="Grid View"
                                    className={`p-2 rounded-lg transition-colors ${catalogLayout === "grid" ? "bg-[#F37021] text-white" : "text-slate-400 hover:text-white"}`}
                                >
                                    <FiGrid size={15} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCatalogLayout("compact")}
                                    aria-label="List View"
                                    className={`p-2 rounded-lg transition-colors ${catalogLayout === "compact" ? "bg-[#F37021] text-white" : "text-slate-400 hover:text-white"}`}
                                >
                                    <FiList size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Segment Filter Pills */}
                    {catalogTrack === "tech" && (
                        <div className="flex items-center lg:justify-center gap-2 overflow-x-auto pb-4 pt-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 mb-6">
                            <button
                                onClick={() => setActiveSegment("All")}
                                className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all shrink-0 border ${
                                    activeSegment === "All"
                                        ? "bg-[#1A5F7A] text-white border-teal-400 shadow-lg"
                                        : "bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white"
                                }`}
                            >
                                All Featured Tracks
                            </button>
                            {categories.map((cat, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveSegment(cat.segment)}
                                    className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all shrink-0 border flex items-center gap-2 ${
                                        activeSegment === cat.segment
                                            ? "bg-[#1A5F7A] text-white border-teal-400 shadow-lg"
                                            : "bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white"
                                    }`}
                                >
                                    <span className={activeSegment === cat.segment ? "text-[#F37021]" : "text-slate-400"}>{cat.icon}</span>
                                    {cat.title}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Active Filter Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-7">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-100 uppercase tracking-[0.18em] flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[#F37021]" />
                            {catalogTrack === "university"
                                ? "University Degree & Diploma Programs"
                                : activeSegment === "All"
                                    ? "Core Featured Programs"
                                    : `${activeSegment} Modules`}
                            <span className="text-slate-400 font-semibold">({displayCourses.length})</span>
                        </h3>
                        {(activeSegment !== "All" || courseSearch) && (
                            <button
                                onClick={() => { setActiveSegment("All"); setCourseSearch(""); }}
                                className="text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1.5 uppercase tracking-wider"
                            >
                                <FiGrid /> Reset
                            </button>
                        )}
                    </div>

                    {/* Crawlable Course Cards Grid / Compact List */}
                    {displayCourses.length === 0 ? (
                        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                            <p className="text-slate-200 font-semibold">No courses matched "{courseSearch}".</p>
                            <button
                                onClick={() => { setActiveSegment("All"); setCourseSearch(""); }}
                                className="px-5 py-2.5 bg-[#F37021] text-white rounded-xl text-xs font-bold uppercase tracking-wider"
                            >
                                Show All Programs
                            </button>
                        </div>
                    ) : catalogLayout === "compact" ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {displayCourses.map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/courses/${course.id}`}
                                    className="group bg-slate-900/85 hover:bg-slate-900 border border-slate-800 hover:border-[#F37021]/60 rounded-2xl p-4 flex items-center gap-4 transition-all"
                                >
                                    <img
                                        src={posterMap[course.id] || javaPoster}
                                        alt={course.title}
                                        loading="lazy"
                                        className="w-16 h-20 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#F37021]">
                                            <span>{course.duration || "Certified"}</span>
                                            {course.segment && (
                                                <>
                                                    <span className="text-slate-600">•</span>
                                                    <span className="text-slate-300 truncate">{course.segment}</span>
                                                </>
                                            )}
                                        </div>
                                        <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-orange-300 transition-colors truncate mt-1">
                                            {course.title}
                                        </h4>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 group-hover:text-[#F37021]">
                                                Full Course Page <FiArrowRight size={12} />
                                            </span>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleOpenModal(course);
                                                }}
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white"
                                            >
                                                <FiEye size={12} /> Quick View
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
                            {displayCourses.map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/courses/${course.id}`}
                                    className="group bg-slate-900/85 rounded-2xl overflow-hidden border border-slate-800 hover:border-[#F37021]/60 shadow-lg hover:shadow-[0_12px_30px_rgba(243,112,33,0.16)] transition-all flex flex-col"
                                >
                                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-950 flex items-center justify-center p-3 border-b border-slate-800">
                                        <OptimizedImage
                                            src={posterMap[course.id] || javaPoster}
                                            alt={`${course.title} Syllabus Cover`}
                                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                                        />
                                        {course.segment && (
                                            <span className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md text-slate-100 border border-slate-700 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                                                {course.segment}
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleOpenModal(course);
                                            }}
                                            title="Quick Syllabus Preview"
                                            className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/90 border border-slate-700 text-slate-200 hover:bg-[#F37021] hover:text-white hover:border-[#F37021] transition-colors"
                                        >
                                            <FiEye size={13} />
                                        </button>
                                    </div>
                                    <div className="p-5 flex flex-col flex-1 justify-between">
                                        <div className="space-y-1.5">
                                            <span className="text-[10px] uppercase font-bold tracking-widest text-[#F37021] block">
                                                {course.duration || "Certified Module"}
                                            </span>
                                            <h4 className="text-base font-bold text-white group-hover:text-orange-300 transition-colors leading-snug line-clamp-2">
                                                {course.title}
                                            </h4>
                                        </div>
                                        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300 group-hover:text-[#F37021] transition-colors">
                                            <span>View Course & Syllabus</span>
                                            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                {/* 5. STRUCTURED ECOSYSTEM BENTO MATRIX */}
                <section className="mb-20 md:mb-28">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#F37021] block mb-2">Learning Paths</span>
                        <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">The Structured Ecosystem</h2>
                        <p className="text-slate-300 mt-2 text-sm md:text-base">Click any learner profile to filter matching courses above.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[230px]">
                        {categories.map((cat, idx) => {
                            const isLarge = idx === 0;
                            const isTall = idx === 1;
                            const spanClasses = isLarge
                                ? "md:col-span-2 lg:col-span-2 md:row-span-2 bg-gradient-to-br from-[#1A5F7A] to-[#0A192F]"
                                : isTall
                                    ? "md:col-span-1 lg:col-span-1 md:row-span-2 bg-slate-900/80"
                                    : "bg-slate-900/80";

                            return (
                                <div
                                    key={idx}
                                    onClick={() => {
                                        setCatalogTrack("tech");
                                        setActiveSegment(cat.segment);
                                        scrollToCatalog();
                                    }}
                                    className={`relative border border-slate-800 rounded-3xl p-6 overflow-hidden cursor-pointer group shadow-xl hover:border-[#F37021]/60 transition-all flex flex-col justify-between ${spanClasses}`}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D] via-[#070D1D]/60 to-transparent z-10" />
                                    <OptimizedImage
                                        src={cat.image}
                                        className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-45 group-hover:scale-105 transition-all duration-700"
                                        alt={cat.title}
                                    />

                                    <div className="relative z-20 w-11 h-11 text-[#F37021] bg-slate-950/90 border border-slate-700 flex items-center justify-center text-xl rounded-2xl group-hover:bg-[#F37021] group-hover:text-white transition-colors">
                                        {cat.icon}
                                    </div>

                                    <div className="relative z-20 mt-auto pt-4">
                                        <h3 className={`${isLarge ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'} font-black text-white tracking-tight leading-tight`}>
                                            {cat.title}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-slate-200 mt-1.5 line-clamp-2">{cat.desc}</p>
                                        <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F37021]">
                                            Explore Modules <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* 6. VIDEO PROOF & CAMPUS SOCIAL CHANNELS */}
                <section className="mb-20 md:mb-28">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                        <div>
                            <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#F37021] block mb-2">
                                Campus & Student Proof
                            </span>
                            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                                Lab Walkthroughs & Student Stories
                            </h2>
                        </div>

                        
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {videoStories.map((vid) => {
                            const isPlaying = activeVideoId === vid.id;
                            return (
                                <div key={vid.id} className="bg-slate-900/85 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                                    <div className="aspect-video bg-slate-950 relative">
                                        {isPlaying ? (
                                            <iframe
                                                className="w-full h-full"
                                                src={`https://www.youtube-nocookie.com/embed/${vid.videoId}?autoplay=1`}
                                                title={vid.title}
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setActiveVideoId(vid.id)}
                                                className="w-full h-full relative group flex items-center justify-center focus:outline-none"
                                            >
                                                <img
                                                    src={expertcomuteroffice}
                                                    alt={vid.title}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover opacity-55 group-hover:opacity-75 transition-opacity"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D] via-transparent to-transparent" />
                                                <span className="w-16 h-16 rounded-full bg-[#F37021] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform relative z-10">
                                                    <FiPlay size={26} className="ml-1" />
                                                </span>
                                                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/90 text-white text-[11px] font-bold border border-slate-700">
                                                    {vid.duration}
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                    <div className="p-5 sm:p-6">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F37021]">{vid.subtitle}</span>
                                        <h3 className="text-base sm:text-lg font-bold text-white mt-1">{vid.title}</h3>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* 7. ALUMNI PLACEMENT REVIEWS */}
                <section className="mb-20 md:mb-24">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                        <div>
                            <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#F37021] block mb-2">Student Outcomes</span>
                            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">Alumni Placement Verification</h2>
                        </div>
                        <Link
                            to="/hall-of-fame"
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F37021] hover:text-orange-300"
                        >
                            Browse Full Hall of Fame <FiArrowRight />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {alumniData.map((student, idx) => (
                            <div
                                key={idx}
                                className="bg-slate-900/85 border border-slate-800 p-6 md:p-7 rounded-3xl shadow-xl flex flex-col justify-between hover:border-slate-700 transition-all"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex text-amber-400 gap-1">
                                            {[...Array(5)].map((_, i) => <FiStar key={i} className="fill-current text-xs" />)}
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800">
                                            {student.course} • {student.year}
                                        </span>
                                    </div>
                                    <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                                        "{student.text}"
                                    </p>
                                </div>
                                <div className="flex items-center gap-3.5 border-t border-slate-800 pt-5 mt-6">
                                    <img src={student.image} className="w-11 h-11 rounded-full object-cover object-top bg-slate-800 border border-slate-700" alt={student.name} loading="lazy" />
                                    <div>
                                        <span className="block font-bold text-white text-sm">{student.name}</span>
                                        <span className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
                                            {student.role} <FiCheckCircle className="text-teal-400 inline" />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 8. FOUNDER, FACULTY & COUNSELING CTA BANNER */}
                <section className="mb-16">
                    <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0F233D] via-[#0B1528] to-[#1C1418] p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                        <div className="space-y-2.5 text-center lg:text-left max-w-2xl">
                            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">
                                Academic Guidance • Boring Road, Patna
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                Meet Our Faculty & Book a Free Practical Lab Demo
                            </h2>
                            <p className="text-slate-200 text-sm sm:text-base">
                                Have questions about ADCA, Python, Tally Prime, or Generative AI? Write to{" "}
                                <a href="mailto:expertcomputeracademypatna@gmail.com" className="text-orange-300 underline font-semibold">
                                    expertcomputeracademypatna@gmail.com
                                </a>{" "}
                                or visit our campus Monday–Saturday (8:00 AM – 8:00 PM).
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                            <Link
                                to="/faculty"
                                className="px-6 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-xs rounded-2xl border border-slate-700 text-center transition-colors"
                            >
                                Meet Faculty
                            </Link>
                            <Link
                                to="/contact"
                                className="px-6 py-4 bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg text-center transition-colors"
                            >
                                Enquire Now
                            </Link>
                        </div>
                    </div>
                </section>

                {/* 9. FOOTER */}
                <footer className="border-t border-slate-800 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold tracking-wider text-slate-300">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-white font-bold uppercase">Expert Computer Academy</span>
                        <span className="text-[#F37021]">•</span>
                        <span>Boring Road, Patna (Estd. 1987)</span>
                        <span className="text-[#F37021] hidden sm:inline">•</span>
                        <a href="mailto:expertcomputeracademypatna@gmail.com" className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#F37021] transition-colors">
                            <FiMail size={13} /> expertcomputeracademypatna@gmail.com
                        </a>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-5">
                        <Link to="/about" className="hover:text-white transition-colors">About</Link>
                        <Link to="/faculty" className="hover:text-white transition-colors">Faculty</Link>
                        <Link to="/hall-of-fame" className="hover:text-white transition-colors">Hall of Fame</Link>
                        <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
                        <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
                    </div>
                </footer>
            </div>

            {/* CAMPUS & LAB HIGHLIGHTS MODAL */}
            <AnimatePresence>
                {campusTourOpen && (
                    <div
                        onClick={() => setCampusTourOpen(false)}
                        className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0A192F] border border-slate-700 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 relative shadow-2xl"
                        >
                            <button
                                onClick={() => setCampusTourOpen(false)}
                                aria-label="Close modal"
                                className="absolute top-5 right-5 text-slate-300 hover:text-white p-1.5 rounded-xl bg-slate-900"
                            >
                                <FiX size={18} />
                            </button>
                            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F37021]">
                                <FiShield /> Boring Road Campus • Patna
                            </div>
                            <h3 className="text-2xl font-black text-white">Inside Expert Computer Academy</h3>
                            <ul className="space-y-3 text-sm text-slate-200">
                                <li className="flex items-start gap-2.5"><FiCheckCircle className="text-emerald-400 mt-1 shrink-0" /> Dedicated high-speed practical computer labs with 1:1 workstation access.</li>
                                <li className="flex items-start gap-2.5"><FiCheckCircle className="text-emerald-400 mt-1 shrink-0" /> Flexible morning-to-evening batches (8:00 AM – 8:00 PM, Mon–Sat).</li>
                                <li className="flex items-start gap-2.5"><FiCheckCircle className="text-emerald-400 mt-1 shrink-0" /> Student LMS portal with live class links, study vault & verifiable certificates.</li>
                            </ul>
                            <div className="pt-2 flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={() => { setCampusTourOpen(false); scrollToCatalog(); }}
                                    className="flex-1 py-3 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider"
                                >
                                    Browse Courses
                                </button>
                                <button
                                    onClick={() => { setCampusTourOpen(false); navigate('/faculty'); }}
                                    className="flex-1 py-3 bg-slate-900 border border-slate-700 text-slate-100 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider"
                                >
                                    Meet Founder & Faculty
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* SYLLABUS DISCLOSURE MODAL */}
            {selectedSyllabus && <SyllabusModal course={selectedSyllabus} onClose={handleCloseModal} />}
        </div>
    );
}