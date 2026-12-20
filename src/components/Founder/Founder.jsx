import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiArrowLeft, FiAward, FiShield, FiExternalLink, FiX, FiDownload,
    FiLayers, FiCheckCircle, FiCpu, FiBookOpen, FiUsers, FiSend,
    FiMapPin, FiMail, FiArrowRight
} from 'react-icons/fi';

// --- DATA & MODAL IMPORTS ---
import SEO from "../../components/SEO";

// Assets
import founder1Img from '../../assets/founder1.png';
import founder2Img from '../../assets/founder2.png';
import madhu from '../../assets/madhu.png';
import sudip from '../../assets/sudip.jpeg';
import dananjay from '../../assets/dananjay.jpeg';
import amit from '../../assets/amit.jpeg';
import sanchita from '../../assets/sanchita.jpeg';
import pawan from '../../assets/pawan.jpeg';
import amitsingh from '../../assets/AmitSingh.jpeg';

// Certificate Imports
import sudiptcertificate from '../../assets/certificates/Sudipt-Sengupta TCT Certificate.pdf';
import pawanMSCertificate from '../../assets/certificates/MS Certificate .NET Windows App.pdf';
import pawanMSCertificateSQL from '../../assets/certificates/MS Certificate SQL.pdf';

export default function Founder() {
    const navigate = useNavigate();
    const [activeCert, setActiveCert] = useState(null);
    const [selectedTrack, setSelectedTrack] = useState('All');
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

        const handleResize = () => setIsMobile(window.innerWidth < 768);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const founders = [
        {
            name: "Sanjai Kumar",
            role: "Founder & Director",
            image: founder1Img,
            tenure: "Since 1987 • 39+ Years",
            expertise: ["Academic Vision", "Institutional Strategy", "Career Mentorship"],
            bio: "Laid the foundation of Expert Computer Academy on Boring Road, Patna in 1987 with a mission to make practical, career-transforming computer education accessible to students across Bihar.",
            storyDetail: "Over nearly four decades, his leadership has guided more than 12,500 learners from foundational digital literacy into banking, government, and private-sector IT roles."
        },
        {
            name: "Sima Choudhary",
            role: "Co-Founder & Technical Head",
            image: founder2Img,
            tenure: "Curriculum & Systems Architecture",
            expertise: ["Full Stack Engineering", "Curriculum Modernization", "Lab Standards"],
            bio: "Spearheads curriculum architecture and practical lab standards, ensuring every course evolves alongside modern industry stacks—from Python and Full Stack Web Development to Generative AI.",
            storyDetail: "Champions hands-on project evaluation over rote theory so graduates leave with verifiable software and accounting portfolios."
        }
    ];

    const credentials = [
        {
            title: "ISO 9001:2015 Certified",
            subtitle: "Audited academic delivery, lab infrastructure, and student assessment quality.",
            icon: <FiShield />
        },
        {
            title: "MSME Recognized Institute",
            subtitle: "Government-registered skill development and technical training center in Patna.",
            icon: <FiAward />
        },
        {
            title: "39+ Years Academic Legacy",
            subtitle: "Continuous classroom and lab instruction at Boring Road Crossing since 1987.",
            icon: <FiCheckCircle />
        },
        {
            title: "Vendor-Certified Faculty",
            subtitle: "Instructors holding official Microsoft (.NET, SQL) and Tally Certified Trainer credentials.",
            icon: <FiUsers />
        }
    ];

    const philosophyPillars = [
        {
            step: "01",
            title: "100% Practical Lab-First Execution",
            desc: "Every concept introduced in lecture is immediately built and debugged on dedicated 1:1 lab workstations under direct faculty supervision.",
            icon: <FiCpu />
        },
        {
            step: "02",
            title: "Milestone-Driven Curriculum",
            desc: "Students progress through structured modules, live LMS assessments, and real capstone projects before receiving verified certification.",
            icon: <FiBookOpen />
        },
        {
            step: "03",
            title: "Individual Doubt Resolution",
            desc: "Focused batch sizes allow veteran mentors to adapt pacing for school learners, engineering undergraduates, and working professionals.",
            icon: <FiUsers />
        }
    ];

    const faculty = useMemo(() => [
        {
            name: "Madhu Chanda Ghosh",
            role: "Center Head & Java Expert",
            track: "Software & Coding",
            exp: "34 Years",
            specialty: "Core Java, OOP Architecture & Academic Operations",
            image: madhu
        },
        {
            name: "Sudipt Sengupta",
            role: "Senior Faculty",
            track: "Accounting & Python",
            exp: "34 Years",
            specialty: "Tally Prime, GST Systems & Python Programming",
            image: sudip,
            certificates: [{ name: "Tally Certified Trainer (TCT)", link: sudiptcertificate }]
        },
        {
            name: "Pawan Kumar Jha",
            role: "Networking & Systems Head",
            track: "Software & Coding",
            exp: "26 Years",
            specialty: ".NET Applications, SQL Databases & Infrastructure",
            image: pawan,
            certificates: [
                { name: "Microsoft Certified: .NET Windows App", link: pawanMSCertificate },
                { name: "Microsoft Certified: SQL Server", link: pawanMSCertificateSQL }
            ]
        },
        {
            name: "Dhananjay Kumar",
            role: "Senior Programming Faculty",
            track: "Software & Coding",
            exp: "20 Years",
            specialty: "C, C++ Programming & Data Structures",
            image: dananjay
        },
        {
            name: "Sanchita Ghosh",
            role: "Business & Soft Skills Lead",
            track: "Communication & Ops",
            exp: "25 Years",
            specialty: "Corporate Communication & Interview Readiness",
            image: sanchita
        },
        {
            name: "Amit",
            role: "Operations & Office Systems Faculty",
            track: "Communication & Ops",
            exp: "20 Years",
            specialty: "Business Executive Operations & Office Automation",
            image: amit
        },
        {
            name: "Amit Kumar Singh",
            role: "Corporate Accounts Faculty",
            track: "Accounting & Python",
            exp: "20 Years",
            specialty: "Corporate Accounting, Taxation & Financial Workflows",
            image: amitsingh
        }
    ], []);

    const tracks = ['All', 'Software & Coding', 'Accounting & Python', 'Communication & Ops'];

    const filteredFaculty = useMemo(
        () => (selectedTrack === 'All' ? faculty : faculty.filter((f) => f.track === selectedTrack)),
        [faculty, selectedTrack]
    );

    return (
        <div className="min-h-screen bg-[#070D1D] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8 font-sans overflow-x-hidden relative selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title="Founder & Faculty | Expert Computer Academy Boring Road Patna"
                description="Meet Founders Sanjai Kumar & Sima Choudhary and the veteran faculty at Expert Computer Academy, Patna. Over 39 years of ISO 9001:2015 certified IT training."
                url="https://expertcomputeracademy.in/founder"
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[650px] h-[420px] md:h-[650px] bg-gradient-to-tr from-[#F37021]/15 via-blue-600/10 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />
            <div className="absolute top-[45%] right-0 w-[350px] md:w-[550px] h-[500px] md:h-[700px] bg-indigo-900/20 rounded-full blur-[150px] pointer-events-none -z-10" />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* BACK NAVIGATION */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-3 text-slate-300 hover:text-orange-400 font-semibold group transition-colors"
                    >
                        <span className="p-2 bg-slate-900/90 border border-slate-700 rounded-xl group-hover:-translate-x-1 transition-transform">
                            <FiArrowLeft size={16} />
                        </span>
                        <span className="text-xs uppercase tracking-widest font-bold">Back to Academy</span>
                    </Link>

                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-full">
                        <FiMapPin className="text-[#F37021]" /> Boring Road Crossing, Patna
                    </div>
                </div>

                {/* 1. FOUNDER BANNER & HERO SECTION */}
                <section className="bg-gradient-to-br from-[#0B172E] via-[#091224] to-[#070D1D] border border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 mb-20 md:mb-28 shadow-2xl relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        {/* Left Narrative */}
                        <div className="lg:col-span-7 space-y-6">
                            <div className="inline-flex items-center gap-2 bg-[#F37021]/15 border border-[#F37021]/30 px-4 py-1.5 rounded-full">
                                <FiShield className="text-[#F37021]" size={14} />
                                <span className="text-[#F37021] text-xs font-bold uppercase tracking-[0.18em]">
                                    Leadership & Academic Heritage
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
                                Guided by Visionaries.{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                                    Taught by Veterans.
                                </span>
                            </h1>

                            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
                                Since 1987, Expert Computer Academy has stood on a clear academic promise: combining the long-term institutional stewardship of our founders with mentors who bring 20 to 34+ years of classroom and industry mastery.
                            </p>

                            {/* Quick Banner Metrics */}
                            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2 max-w-xl">
                                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4">
                                    <div className="text-xl sm:text-3xl font-black text-[#F37021]">1987</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-1">Founded</div>
                                </div>
                                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4">
                                    <div className="text-xl sm:text-3xl font-black text-white">200+</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-1">Combined Yrs Exp</div>
                                </div>
                                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4">
                                    <div className="text-xl sm:text-3xl font-black text-emerald-400">12.5k+</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-1">Alumni Trained</div>
                                </div>
                            </div>
                        </div>

                        {/* Right Leadership Visual Banner Frame */}
                        <div className="lg:col-span-5">
                            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 bg-slate-950/70 p-3.5 sm:p-4 rounded-3xl border border-slate-800 shadow-inner">
                                {founders.map((f, idx) => (
                                    <div key={idx} className="space-y-2.5">
                                        <div className="aspect-[3/4] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-700/80 relative">
                                            <img
                                                src={f.image}
                                                alt={`${f.name} — ${f.role}`}
                                                fetchPriority="high"
                                                className="w-full h-full object-cover object-top"
                                            />
                                            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070D1D] to-transparent" />
                                        </div>
                                        <div className="px-1">
                                            <div className="text-xs sm:text-sm font-bold text-white truncate">{f.name}</div>
                                            <div className="text-[10px] sm:text-[11px] font-semibold text-[#F37021] truncate">{f.role}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. FOUNDER STORY SECTION */}
                <section className="mb-20 md:mb-28 space-y-10">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <div className="flex items-center gap-3">
                            <FiLayers className="text-[#F37021]" size={22} />
                            <h2 className="text-xl sm:text-2xl font-black tracking-[0.16em] uppercase text-white">
                                Founding Board & Story
                            </h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {founders.map((founder, index) => (
                            <motion.article
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="bg-gradient-to-br from-[#0A192F] to-[#070D1D] rounded-3xl border border-slate-800 hover:border-slate-700 p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row gap-6 md:gap-7 group transition-all"
                            >
                                {/* Cleanly Framed Portrait with object-top */}
                                <div className="w-full sm:w-48 md:w-52 aspect-[4/5] sm:aspect-auto sm:min-h-[260px] flex-shrink-0 relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-700/80">
                                    <img
                                        src={founder.image}
                                        alt={founder.name}
                                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D]/70 via-transparent to-transparent" />
                                    <span className="absolute bottom-2.5 left-2.5 right-2.5 text-center bg-slate-950/85 backdrop-blur-md border border-slate-700/80 text-[10px] font-bold uppercase tracking-wider text-slate-200 px-2 py-1 rounded-lg">
                                        {founder.tenure}
                                    </span>
                                </div>

                                <div className="flex flex-col justify-between flex-1 space-y-4">
                                    <div className="space-y-3">
                                        <span className="text-[#F37021] font-bold text-xs uppercase tracking-widest block">
                                            {founder.role}
                                        </span>
                                        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                            {founder.name}
                                        </h3>
                                        <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                                            {founder.bio}
                                        </p>
                                        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                                            {founder.storyDetail}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {founder.expertise.map((exp, i) => (
                                            <span
                                                key={i}
                                                className="bg-slate-900 text-slate-200 border border-slate-700 text-xs px-3 py-1.5 rounded-lg font-semibold"
                                            >
                                                {exp}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </section>

                {/* 3. CREDENTIALS & ACCREDITATIONS */}
                <section className="mb-20 md:mb-28 space-y-8">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">Verified Standing</span>
                        <h2 className="text-2xl sm:text-4xl font-black text-white mt-1">Credentials & Quality Standards</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {credentials.map((cred, idx) => (
                            <div
                                key={idx}
                                className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 space-y-3 hover:border-[#F37021]/40 transition-colors"
                            >
                                <div className="w-11 h-11 rounded-xl bg-[#F37021]/15 border border-[#F37021]/30 text-[#F37021] flex items-center justify-center text-xl">
                                    {cred.icon}
                                </div>
                                <h3 className="text-base font-bold text-white">{cred.title}</h3>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{cred.subtitle}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 4. TEACHING PHILOSOPHY */}
                <section className="mb-20 md:mb-28 space-y-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">Academic Pedagogy</span>
                            <h2 className="text-2xl sm:text-4xl font-black text-white mt-1">Our Teaching Philosophy</h2>
                        </div>
                        <p className="text-slate-300 text-sm max-w-md">
                            Built around daily workstation practice, structured assessments, and direct feedback from senior instructors.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {philosophyPillars.map((item, idx) => (
                            <div
                                key={idx}
                                className="bg-[#0A1529] border border-slate-800 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="w-11 h-11 rounded-xl bg-[#F37021]/15 text-[#F37021] flex items-center justify-center text-xl">
                                        {item.icon}
                                    </span>
                                    <span className="text-2xl font-black text-slate-700">{item.step}</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                                    <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 5. EXPERT CORE FACULTY SECTION */}
                <section id="faculty-directory" className="mb-20 md:mb-28 space-y-8 scroll-mt-24">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                        <div className="flex items-center gap-3">
                            <FiAward className="text-[#F37021]" size={24} />
                            <div>
                                <h2 className="text-xl sm:text-2xl font-black tracking-[0.16em] uppercase text-white">
                                    Expert Core Faculty ({filteredFaculty.length})
                                </h2>
                                <p className="text-xs text-slate-300 mt-0.5">
                                    Inspect vendor certifications and core domain specializations
                                </p>
                            </div>
                        </div>

                        {/* Track Filter Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {tracks.map((track) => (
                                <button
                                    key={track}
                                    onClick={() => setSelectedTrack(track)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 border transition-all ${
                                        selectedTrack === track
                                            ? 'bg-[#F37021] text-white border-[#F37021]'
                                            : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white'
                                    }`}
                                >
                                    {track}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {filteredFaculty.map((member, index) => (
                            <motion.div
                                key={member.name}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: index * 0.05 }}
                                className="group bg-slate-900/75 backdrop-blur-md border border-slate-800 hover:border-[#F37021]/50 rounded-2xl p-5 md:p-6 transition-all duration-300 flex flex-col justify-between shadow-lg"
                            >
                                <div>
                                    {/* Portrait Frame Adjusted Cleanly with object-top */}
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-20 h-24 flex-shrink-0 relative bg-slate-950 rounded-2xl overflow-hidden border border-slate-700">
                                            <img
                                                src={member.image}
                                                alt={member.name}
                                                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                                                loading="lazy"
                                            />
                                            {member.certificates && (
                                                <div
                                                    title="Verified Credentials Available"
                                                    className="absolute top-1.5 right-1.5 bg-[#F37021] text-white p-1 rounded-md shadow-md"
                                                >
                                                    <FiAward size={11} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <span className="text-[11px] font-bold text-orange-400 uppercase tracking-widest block mb-0.5">
                                                {member.exp} EXP
                                            </span>
                                            <h3 className="font-bold text-base md:text-lg text-white tracking-tight leading-snug">
                                                {member.name}
                                            </h3>
                                            <p className="text-xs text-slate-300 mt-0.5 font-medium">
                                                {member.role}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Specialty Box */}
                                    <div className="bg-slate-950/75 border border-slate-800 rounded-xl px-4 py-3 mb-4">
                                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-1">
                                            Core Mastery
                                        </span>
                                        <span className="text-xs sm:text-sm text-slate-100 font-semibold leading-snug block">
                                            {member.specialty}
                                        </span>
                                    </div>
                                </div>

                                {/* Certification Viewer CTA */}
                                {member.certificates ? (
                                    <div className="flex flex-col gap-2 pt-3 border-t border-slate-800">
                                        {member.certificates.map((cert, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setActiveCert(cert)}
                                                className="inline-flex items-center justify-between gap-2 text-xs font-bold text-slate-200 hover:text-white transition-colors bg-slate-800/80 hover:bg-[#F37021]/20 border border-slate-700 hover:border-[#F37021]/50 rounded-xl px-3.5 py-2.5 w-full text-left group/btn"
                                            >
                                                <span className="truncate">{cert.name}</span>
                                                <FiExternalLink size={14} className="shrink-0 text-[#F37021]" />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                                        <span>Lab & Classroom Mentor</span>
                                        <span className="text-emerald-400 font-semibold">Active Faculty</span>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* 6. CLEAR ENQUIRY ACTION CTA */}
                <section className="rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0F233D] via-[#0B1528] to-[#1C1418] p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                    <div className="space-y-2.5 text-center lg:text-left max-w-2xl">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">
                            Admissions & Demo Sessions
                        </span>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
                            Learn Directly Under Our Senior Faculty
                        </h2>
                        <p className="text-slate-200 text-sm sm:text-base">
                            Visit our Boring Road campus in Patna for a free 1:1 academic counseling session, or write to{" "}
                            <a href="mailto:admissions@expertcomputeracademy.in" className="text-orange-300 underline font-semibold">
                                admissions@expertcomputeracademy.in
                            </a>.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                        <Link
                            to="/#signature-courses"
                            className="px-6 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-xs rounded-2xl border border-slate-700 text-center inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            Explore Courses <FiArrowRight />
                        </Link>
                        <button
                            onClick={() => navigate('/contact')}
                            className="px-7 py-4 bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <FiSend /> Book Free Demo Class
                        </button>
                    </div>
                </section>
            </div>

            {/* EXPANDED CERTIFICATE VIEWPORT MODAL */}
            <AnimatePresence>
                {activeCert && (
                    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 lg:p-12">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setActiveCert(null)}
                            className="absolute inset-0 bg-[#070D1D]/85 backdrop-blur-md"
                        />

                        <motion.div
                            initial={isMobile ? { y: "100%" } : { scale: 0.95, opacity: 0 }}
                            animate={isMobile ? { y: 0 } : { scale: 1, opacity: 1 }}
                            exit={isMobile ? { y: "100%" } : { scale: 0.95, opacity: 0 }}
                            transition={{ type: "spring", damping: 28, stiffness: 260 }}
                            className="relative w-full md:max-w-4xl h-[85vh] bg-[#0A192F] border border-slate-700 rounded-t-3xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10"
                        >
                            <div className="flex items-center justify-between px-5 md:px-6 py-4 border-b border-slate-800 bg-slate-900">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="p-2 bg-orange-500/15 border border-orange-500/30 text-[#F37021] rounded-lg shrink-0">
                                        <FiAward size={16} />
                                    </div>
                                    <h3 className="font-bold text-white text-sm md:text-base truncate pr-4">
                                        {activeCert.name}
                                    </h3>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <a
                                        href={activeCert.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-3 py-2 bg-slate-800 text-slate-200 hover:text-white border border-slate-700 rounded-lg text-xs font-bold inline-flex items-center gap-1.5"
                                        title="Open PDF in New Tab"
                                    >
                                        <FiExternalLink size={14} /> <span className="hidden sm:inline">Open PDF</span>
                                    </a>
                                    <a
                                        href={activeCert.link}
                                        download
                                        className="p-2.5 bg-slate-800 text-slate-200 hover:text-white border border-slate-700 rounded-lg transition-colors"
                                        title="Download Certificate"
                                    >
                                        <FiDownload size={16} />
                                    </a>
                                    <button
                                        onClick={() => setActiveCert(null)}
                                        aria-label="Close certificate preview"
                                        className="p-2.5 bg-slate-800 text-slate-200 hover:text-red-400 border border-slate-700 rounded-lg transition-colors"
                                    >
                                        <FiX size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 bg-slate-950 relative">
                                <iframe
                                    src={`${activeCert.link}#view=FitH&toolbar=1`}
                                    className="w-full h-full border-none"
                                    title="Faculty Credential Verification"
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

export const founderInfoLoader = async () => {
    return {};
};