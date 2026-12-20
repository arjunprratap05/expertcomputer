import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiAward, FiCheckCircle, FiSearch, FiArrowLeft,
    FiShield, FiX, FiCalendar, FiBookOpen,
    FiSend, FiRotateCcw, FiUsers, FiPrinter, FiArrowRight
} from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';

import SEO from "../components/SEO";

// ASSET IMPORTS
import suruchiImg from "../assets/student-suruchi.jpeg";
import harshImg from "../assets/student-harsh.jpeg";
import gauravImg from "../assets/student-gaurav.jpeg";
import arpitaImg from "../assets/student-arpita.jpeg";
import ankitImg from "../assets/student-ankit.jpeg";
import ghanshyamImg from "../assets/student-ghanshyam.jpeg";
import batchImg from "../assets/student-batch.jpeg";
import schoolStudent from '../assets/school.jpeg';

const alumniData = [
    {
        name: "Suruchi Rai",
        achievement: "Frontend Web Developer • Responsive UI Capstone Distinction",
        course: "HTML5 Programming",
        courseId: "html5-web",
        cat: "Web Development",
        year: "2025",
        date: "Jan 2025",
        regNo: "ECA/2025/WEB/001",
        image: suruchiImg,
        quote: "Daily lab sessions at Expert Computer Academy helped me turn static layouts into production-ready websites with confidence.",
        supportingProof: "ISO 9001:2015 Practical Lab Assessment & Portfolio Verified"
    },
    {
        name: "Ankit Shubham",
        achievement: "Python Data Analyst • Applied Analytics & Automation Project",
        course: "Python Data Analyst",
        courseId: "python-ds",
        cat: "Data Science",
        year: "2024",
        date: "Dec 2024",
        regNo: "ECA/2025/PY/042",
        image: ankitImg,
        quote: "Hands-on Python data manipulation and real dataset exercises bridged the gap between classroom concepts and industry workflows.",
        supportingProof: "Verified Capstone Evaluation & Certification Record"
    },
    {
        name: "Arpita Neeti",
        achievement: "MIS & Financial Reporting Specialist • 96% Practical Score",
        course: "Advanced Excel",
        courseId: "adv-excel-pro",
        cat: "Office Skills",
        year: "2025",
        date: "Jan 2025",
        regNo: "ECA/2025/EX/015",
        image: arpitaImg,
        quote: "Mastering pivot dashboards, lookup formulas, and automated reporting gave me an immediate edge in corporate office operations.",
        supportingProof: "ISO Certified Practical Assessment & Ledger Audit"
    },
    {
        name: "Harsh Raj",
        achievement: "Systems & IT Operations Executive • 12-Month ADCA Honours",
        course: "Advance Diploma in Computer Application",
        courseId: "adca-diploma",
        cat: "Professional Diplomas",
        year: "2024",
        date: "Nov 2024",
        regNo: "ECA/2025/DIP/088",
        image: harshImg,
        quote: "The 12-month ADCA track built my foundation from database systems and accounting to web fundamentals with personal mentor guidance.",
        supportingProof: "1-Year Diploma Transcript & Practical Viva Verified"
    },
    {
        name: "Gaurav Kumar",
        achievement: "Office Administration & Digital Documentation Distinction",
        course: "Microsoft Office",
        courseId: "ms-office-basic",
        cat: "Office Skills",
        year: "2024",
        date: "Oct 2024",
        regNo: "ECA/2025/MS/009",
        image: gauravImg,
        quote: "Structured workstation practice made document automation, business presentations, and spreadsheet workflows second nature.",
        supportingProof: "MSME & ISO 9001:2015 Certified Completion Record"
    },
    {
        name: "Ghanshyam Kumar",
        achievement: "Digital Campaign & Search Growth Associate",
        course: "Digital Marketing",
        courseId: "digital-marketing",
        cat: "Marketing",
        year: "2025",
        date: "Jan 2025",
        regNo: "ECA/2025/DM/023",
        image: ghanshyamImg,
        quote: "Learning live SEO audits, social media funnels, and analytics tracking gave me practical skills I could demonstrate immediately.",
        supportingProof: "Live Campaign Audit & Certificate Verification"
    },
    {
        name: "Senior Diploma Cohort (Batch A)",
        achievement: "100% Cohort Practical Lab Certification • ADCA Track",
        course: "Advance Diploma in Computer Application",
        courseId: "adca-diploma",
        cat: "Professional Diplomas",
        year: "2025",
        date: "Jan 2025",
        regNo: "BATCH-2025-A",
        image: batchImg,
        quote: "Collaborative lab sessions and weekly practical evaluations kept every batch member on track through final certification.",
        supportingProof: "Official Batch Completion Roster • Boring Road Campus"
    },
    {
        name: "Foundation & Diploma Cohort (Batch B)",
        achievement: "Certified Computing & Software Lab Graduates",
        course: "Advance Diploma in Computer Application",
        courseId: "adca-diploma",
        cat: "Professional Diplomas",
        year: "2025",
        date: "Jan 2025",
        regNo: "BATCH-2025-B",
        image: schoolStudent,
        quote: "Step-by-step mentorship turned beginners into confident software and office productivity practitioners.",
        supportingProof: "Official Batch Completion Roster • Boring Road Campus"
    }
];

export default function AlumniSuccessGallery() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState('All');
    const [yearFilter, setYearFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCert, setSelectedCert] = useState(null);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, []);

    const categories = ['All', 'Professional Diplomas', 'Web Development', 'Data Science', 'Office Skills', 'Marketing'];
    const years = ['All', '2025', '2024'];

    const filteredAlumni = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return alumniData.filter(item => {
            const matchesCategory = filter === 'All' || item.cat === filter;
            const matchesYear = yearFilter === 'All' || item.year === yearFilter;
            const matchesSearch =
                !q ||
                item.regNo.toLowerCase().includes(q) ||
                item.name.toLowerCase().includes(q) ||
                item.course.toLowerCase().includes(q) ||
                item.achievement.toLowerCase().includes(q);
            return matchesCategory && matchesYear && matchesSearch;
        });
    }, [filter, yearFilter, searchQuery]);

    // --- DYNAMIC SEO METADATA & STRUCTURED SCHEMA ---
    const seoConfig = useMemo(() => {
        const canonicalUrl = "https://expertcomputeracademy.in/hall-of-fame";
        const isFiltered = filter !== 'All';

        const pageTitle = isFiltered
            ? `${filter} Student Outcomes & Alumni | Expert Computer Academy Patna`
            : "Hall of Fame & Verified Student Outcomes | Expert Computer Academy Patna";

        const pageDescription = isFiltered
            ? `Verified ${filter} student achievements, certifications, and project outcomes at Expert Computer Academy, Boring Road Patna.`
            : "Explore verified student placements, ISO 9001:2015 certifications, quotes, and registration records from Expert Computer Academy in Boring Road, Patna.";

        const pageKeywords = [
            "Expert Computer Academy Hall of Fame",
            "computer institute placements Patna",
            "ADCA student reviews Patna",
            "Python Data Science alumni Patna",
            isFiltered ? `${filter} course reviews Patna` : "verified student certificates Boring Road Patna"
        ].join(", ");

        const breadcrumbSchema = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://expertcomputeracademy.in/"
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "Hall of Fame",
                    item: canonicalUrl
                }
            ]
        };

        const outcomesCollectionSchema = {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: pageTitle,
            description: pageDescription,
            url: canonicalUrl,
            about: {
                "@id": "https://expertcomputeracademy.in/#organization"
            },
            mainEntity: {
                "@type": "ItemList",
                numberOfItems: alumniData.length,
                itemListElement: alumniData.map((student, idx) => ({
                    "@type": "ListItem",
                    position: idx + 1,
                    item: {
                        "@type": "Review",
                        author: {
                            "@type": "Person",
                            name: student.name
                        },
                        reviewBody: student.quote,
                        datePublished: student.year,
                        itemReviewed: {
                            "@type": "EducationalOccupationalCredential",
                            name: student.course,
                            credentialCategory: student.cat,
                            recognizedBy: {
                                "@id": "https://expertcomputeracademy.in/#organization"
                            }
                        }
                    }
                }))
            }
        };

        return {
            title: pageTitle,
            description: pageDescription,
            keywords: pageKeywords,
            url: canonicalUrl,
            schema: [breadcrumbSchema, outcomesCollectionSchema]
        };
    }, [filter]);

    const hasActiveFilters = filter !== 'All' || yearFilter !== 'All' || searchQuery.trim() !== "";

    const resetFilters = () => {
        setFilter('All');
        setYearFilter('All');
        setSearchQuery("");
    };

    return (
        <main className="min-h-screen bg-[#070D1D] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8 font-sans relative scroll-smooth overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title={seoConfig.title}
                description={seoConfig.description}
                keywords={seoConfig.keywords}
                url={seoConfig.url}
                schema={seoConfig.schema}
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[640px] h-[420px] md:h-[640px] bg-gradient-to-tr from-[#F37021]/15 via-blue-600/10 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />
            <div className="absolute top-[45%] right-0 w-[340px] md:w-[540px] h-[480px] md:h-[680px] bg-indigo-900/20 rounded-full blur-[150px] pointer-events-none -z-10" />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* SEMANTIC BREADCRUMB & TOP NAV */}
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-4 mb-10">
                    <ol className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                        <li>
                            <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-orange-400 transition-colors">
                                <FiArrowLeft size={14} /> Home
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li className="text-[#F37021]" aria-current="page">Hall of Fame</li>
                    </ol>

                    <Link
                        to="/faculty"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-full transition-colors"
                    >
                        <FiUsers className="text-[#F37021]" /> Meet Our Faculty
                    </Link>
                </nav>

                {/* 1. STUDENT ACHIEVEMENT HERO BANNER */}
                <header className="bg-gradient-to-br from-[#0B172E] via-[#091224] to-[#070D1D] border border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 mb-14 shadow-2xl relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                        <div className="lg:col-span-7 space-y-6">
                            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                <FiShield /> Verified Student Outcomes Showcase
                            </div>

                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.06]">
                                The Hall of{" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                                    Fame
                                </span>
                            </h1>

                            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
                                Celebrating Patna's 39-year technical legacy through real student outcomes. Browse certified graduates, project distinctions, batch achievements, and verify registration records.
                            </p>

                            {/* Credential Search Bar */}
                            <div className="max-w-xl bg-slate-950/90 p-1.5 rounded-2xl border border-slate-700 focus-within:border-[#F37021] transition-colors flex items-center gap-2 shadow-inner">
                                <div className="pl-3.5 text-[#F37021]">
                                    <FiSearch size={18} />
                                </div>
                                <input
                                    type="search"
                                    aria-label="Search student achievements by name, course, or registration ID"
                                    placeholder="Search by Name, Course, Achievement, or Reg No..."
                                    className="w-full py-2.5 px-2 outline-none font-medium text-white placeholder:text-slate-400 bg-transparent text-base sm:text-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="p-2 text-slate-400 hover:text-white"
                                    >
                                        <FiX size={16} />
                                    </button>
                                )}
                            </div>

                            {/* Outcome Proof Strip */}
                            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-1 max-w-xl">
                                <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-3.5">
                                    <div className="text-xl sm:text-2xl font-black text-[#F37021]">12,500+</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-0.5">Certified Alumni</div>
                                </div>
                                <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-3.5">
                                    <div className="text-xl sm:text-2xl font-black text-emerald-400">94%</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-0.5">Career Readiness</div>
                                </div>
                                <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-3.5">
                                    <div className="text-xl sm:text-2xl font-black text-white">ISO 9001</div>
                                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 mt-0.5">Verified Records</div>
                                </div>
                            </div>
                        </div>

                        {/* Right Achievement Visual Collage */}
                        <div className="lg:col-span-5">
                            <figure className="bg-slate-950/80 border border-slate-800 rounded-3xl p-4 space-y-3.5 shadow-xl">
                                <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-900 border border-slate-700/80 relative">
                                    <img
                                        src={batchImg}
                                        alt="Expert Computer Academy Patna Certified Batch Graduates"
                                        fetchPriority="high"
                                        className="w-full h-full object-cover object-top"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D] via-transparent to-transparent" />
                                    <figcaption className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-bold text-white bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/80">
                                        <span>Boring Road Lab Convocation</span>
                                        <span className="text-[#F37021]">ESTD 1987</span>
                                    </figcaption>
                                </div>

                                <div className="grid grid-cols-3 gap-2.5">
                                    {[
                                        { img: suruchiImg, alt: "Suruchi Rai Web Development Graduate Patna" },
                                        { img: harshImg, alt: "Harsh Raj ADCA Diploma Graduate Patna" },
                                        { img: ankitImg, alt: "Ankit Shubham Python Data Science Graduate Patna" }
                                    ].map((thumb, idx) => (
                                        <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                                            <img
                                                src={thumb.img}
                                                alt={thumb.alt}
                                                className="w-full h-full object-cover object-top"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </figure>
                        </div>
                    </div>
                </header>

                {/* 2. MULTI-FACETED FILTER BAR */}
                <section aria-label="Filter student outcomes" className="bg-slate-900/75 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 mb-10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                            <FiAward className="text-[#F37021]" size={15} />
                            <span>Showing {filteredAlumni.length} Verified Outcome{filteredAlumni.length === 1 ? '' : 's'}</span>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <select
                                value={yearFilter}
                                onChange={(e) => setYearFilter(e.target.value)}
                                aria-label="Filter by graduation year"
                                className="bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-200 outline-none focus:border-[#F37021]"
                            >
                                {years.map((yr) => (
                                    <option key={yr} value={yr}>
                                        {yr === 'All' ? 'All Years' : `Batch ${yr}`}
                                    </option>
                                ))}
                            </select>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 hover:bg-[#F37021] hover:text-white text-xs font-bold transition-colors"
                                >
                                    <FiRotateCcw size={12} /> Reset
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setFilter(cat)}
                                className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shrink-0 border ${
                                    filter === cat
                                        ? 'bg-[#1A5F7A] text-white border-teal-400 shadow-md'
                                        : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 3. OUTCOMES SHOWCASE GRID */}
                <section aria-label="Verified student records">
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        <AnimatePresence mode='popLayout'>
                            {filteredAlumni.map((item, index) => (
                                <motion.article
                                    layout
                                    key={item.regNo}
                                    onClick={() => setSelectedCert(item)}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.96 }}
                                    transition={{ duration: 0.25 }}
                                    className="bg-slate-900/80 backdrop-blur-md rounded-3xl overflow-hidden border border-slate-800 hover:border-[#F37021]/60 shadow-xl hover:shadow-[0_14px_34px_rgba(243,112,33,0.16)] transition-all cursor-pointer flex flex-col justify-between group"
                                >
                                    <div>
                                        <div className="aspect-[4/3] w-full overflow-hidden relative bg-slate-950 border-b border-slate-800">
                                            <img
                                                src={item.image}
                                                alt={`${item.name} — ${item.course} (${item.year}) at Expert Computer Academy Patna`}
                                                loading={index < 2 ? "eager" : "lazy"}
                                                fetchPriority={index === 0 ? "high" : "auto"}
                                                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#070D1D] via-transparent to-transparent opacity-75" />

                                            <div className="absolute top-3.5 left-3.5 bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-xl border border-emerald-500/35 flex items-center gap-1.5">
                                                <FiCheckCircle className="text-emerald-400" size={12} />
                                                <span className="text-[10px] font-bold text-emerald-200 tracking-wider uppercase">Verified</span>
                                            </div>

                                            <div className="absolute top-3.5 right-3.5 bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-xl border border-slate-700 text-[11px] font-bold text-slate-200">
                                                {item.year}
                                            </div>
                                        </div>

                                        <div className="p-6 space-y-3.5">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
                                                <Link
                                                    to={`/courses/${item.courseId}`}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-[#F37021] hover:underline truncate"
                                                >
                                                    {item.course}
                                                </Link>
                                                <span className="text-slate-400 text-[11px] shrink-0">{item.date}</span>
                                            </div>

                                            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                                {item.name}
                                            </h2>

                                            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
                                                <FiAward className="text-emerald-400 mt-0.5 shrink-0" size={15} />
                                                <span className="text-xs font-bold text-emerald-200 leading-snug">
                                                    {item.achievement}
                                                </span>
                                            </div>

                                            <blockquote className="text-slate-200 text-xs sm:text-sm leading-relaxed italic">
                                                "{item.quote}"
                                            </blockquote>
                                        </div>
                                    </div>

                                    <div className="px-6 pb-6 pt-2">
                                        <div className="bg-slate-950/80 px-3.5 py-2.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                                            <div>
                                                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-widest block">
                                                    Supporting Proof • Reg ID
                                                </span>
                                                <span className="text-xs font-black text-slate-100">{item.regNo}</span>
                                            </div>
                                            <span className="text-[11px] font-bold text-[#F37021] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                                                Inspect <FiArrowRight size={13} />
                                            </span>
                                        </div>
                                    </div>
                                </motion.article>
                            ))}
                        </AnimatePresence>
                    </motion.div>

                    {filteredAlumni.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20 bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800 space-y-4"
                        >
                            <FiAward className="text-slate-500 text-5xl mx-auto" />
                            <p className="text-slate-200 font-bold text-base">No outcome record matched your current filter.</p>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="px-5 py-2.5 bg-[#F37021] text-white rounded-xl text-xs font-bold uppercase tracking-wider"
                            >
                                Reset Filters
                            </button>
                        </motion.div>
                    )}
                </section>

                {/* 4. CONVERSION CTA SECTION */}
                <section className="mt-20 rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0F233D] via-[#0B1528] to-[#1C1418] p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                    <div className="space-y-2 text-center lg:text-left max-w-2xl">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">
                            Start Your Own Outcome Story
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            Ready to Build Verifiable Skills in Patna?
                        </h2>
                        <p className="text-slate-200 text-sm sm:text-base">
                            Explore our practical lab tracks or book a free counseling session at our Boring Road campus.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                        <Link
                            to="/#signature-courses"
                            className="px-6 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-xs rounded-2xl border border-slate-700 text-center inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <FiBookOpen /> Explore Courses
                        </Link>
                        <button
                            onClick={() => navigate('/contact')}
                            className="px-7 py-4 bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <FiSend /> Book Free Demo
                        </button>
                    </div>
                </section>
            </div>

            {/* SUPPORTING PROOF & CREDENTIAL VERIFICATION MODAL */}
            <AnimatePresence>
                {selectedCert && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-4 bg-[#070D1D]/85 backdrop-blur-md"
                        onClick={() => setSelectedCert(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.96, y: 24 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.96, y: 24 }}
                            className="bg-[#0A192F] rounded-t-3xl sm:rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-700 relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setSelectedCert(null)}
                                aria-label="Close credential verification"
                                className="absolute top-4 right-4 sm:top-6 sm:right-6 text-slate-300 hover:text-red-400 z-10 p-2.5 bg-slate-900 border border-slate-700 rounded-full transition-colors"
                            >
                                <FiX size={18} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-12">
                                <div className="md:col-span-5 bg-slate-950 p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-800">
                                    <img
                                        src={selectedCert.image}
                                        alt={`${selectedCert.name} Outcome Proof`}
                                        className="w-full max-h-80 md:max-h-none object-cover object-top shadow-2xl rounded-2xl border border-slate-700"
                                    />
                                </div>

                                <div className="md:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6">
                                    <div className="space-y-4">
                                        <div className="inline-flex items-center gap-2 text-emerald-300 font-bold uppercase tracking-widest text-[11px] bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-full">
                                            <FiShield /> Official Academy Outcome Record
                                        </div>

                                        <div>
                                            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                                {selectedCert.name}
                                            </h2>
                                            <p className="text-[#F37021] font-bold uppercase tracking-wider text-xs mt-1">
                                                {selectedCert.course} • Batch {selectedCert.year}
                                            </p>
                                        </div>

                                        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-1">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                                Verified Achievement
                                            </span>
                                            <p className="text-sm font-bold text-emerald-300">
                                                {selectedCert.achievement}
                                            </p>
                                        </div>

                                        <blockquote className="text-sm text-slate-200 italic border-l-2 border-[#F37021] pl-3.5 leading-relaxed">
                                            "{selectedCert.quote}"
                                        </blockquote>

                                        <div className="space-y-2.5 border-y border-slate-800 py-4 text-xs">
                                            <div className="flex justify-between items-center gap-2">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider">Registration ID</span>
                                                <span className="font-black text-white">{selectedCert.regNo}</span>
                                            </div>
                                            <div className="flex justify-between items-center gap-2">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider">Issued</span>
                                                <span className="font-bold text-slate-200 inline-flex items-center gap-1.5">
                                                    <FiCalendar className="text-[#F37021]" /> {selectedCert.date}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-start gap-2">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider shrink-0">Supporting Proof</span>
                                                <span className="font-semibold text-slate-200 text-right">{selectedCert.supportingProof}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <Link
                                            to={`/courses/${selectedCert.courseId}`}
                                            onClick={() => setSelectedCert(null)}
                                            className="py-3.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                                        >
                                            <FiBookOpen /> View Course Track
                                        </Link>
                                        <button
                                            onClick={() => window.print()}
                                            className="py-3.5 px-4 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
                                        >
                                            <FiPrinter /> Print Verification
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}