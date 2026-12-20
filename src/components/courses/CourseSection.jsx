import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiArrowLeft,
    FiArrowRight,
    FiAward,
    FiBookOpen,
    FiCheckCircle,
    FiClock,
    FiExternalLink,
    FiEye,
    FiGrid,
    FiLayers,
    FiSearch,
    FiSend,
    FiShield,
    FiX
} from 'react-icons/fi';

import { techCoursesData, universityPrograms } from '../../data/courses';
import SyllabusModal from '../Modals/SyllabusModal';
import SEO from '../SEO';

export default function CourseSection() {
    const { categoryId } = useParams();
    const navigate = useNavigate();

    const [selectedSyllabus, setSelectedSyllabus] = useState(null);
    const [activeTrack, setActiveTrack] = useState('all'); // 'all' | 'tech' | 'university'
    const [activeSegment, setActiveSegment] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    // Convert optional URL slug back to readable Category Name (if route uses :categoryId)
    const activeCat = useMemo(() => {
        if (!categoryId) return null;
        return categoryId
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
    }, [categoryId]);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [categoryId]);

    const safeTechCourses = useMemo(
        () => (Array.isArray(techCoursesData) ? techCoursesData : []),
        []
    );

    const safeUniPrograms = useMemo(
        () => (Array.isArray(universityPrograms) ? universityPrograms : []),
        []
    );

    const segments = useMemo(() => {
        const uniqueSegments = new Set(
            safeTechCourses.map((c) => c.segment).filter(Boolean)
        );
        return ['All', ...Array.from(uniqueSegments)];
    }, [safeTechCourses]);

    const filteredContent = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const techMatches = safeTechCourses.filter((course) => {
            const matchesUrlCat =
                !activeCat ||
                course.mappedCategories?.some((cat) => cat.toLowerCase() === activeCat.toLowerCase()) ||
                course.segment?.toLowerCase() === activeCat.toLowerCase();

            const matchesSegment =
                activeSegment === 'All' ||
                course.segment?.toLowerCase() === activeSegment.toLowerCase();

            const matchesQuery =
                !q ||
                course.title?.toLowerCase().includes(q) ||
                course.desc?.toLowerCase().includes(q) ||
                course.description?.toLowerCase().includes(q) ||
                course.segment?.toLowerCase().includes(q) ||
                course.duration?.toLowerCase().includes(q);

            return matchesUrlCat && matchesSegment && matchesQuery;
        });

        const uniMatches = safeUniPrograms.filter((prog) => {
            const matchesUrlCat =
                !activeCat ||
                prog.cat?.toLowerCase() === activeCat.toLowerCase() ||
                prog.segment?.toLowerCase() === activeCat.toLowerCase();

            const matchesQuery =
                !q ||
                prog.title?.toLowerCase().includes(q) ||
                prog.university?.toLowerCase().includes(q) ||
                prog.cat?.toLowerCase().includes(q);

            return matchesUrlCat && matchesQuery;
        });

        return {
            tech: activeTrack === 'university' ? [] : techMatches,
            uni: activeTrack === 'tech' ? [] : uniMatches
        };
    }, [safeTechCourses, safeUniPrograms, activeCat, activeSegment, activeTrack, searchQuery]);

    const totalVisible = filteredContent.tech.length + filteredContent.uni.length;
    const hasActiveFilters = activeTrack !== 'all' || activeSegment !== 'All' || searchQuery.trim() !== '';

    const resetFilters = () => {
        setActiveTrack('all');
        setActiveSegment('All');
        setSearchQuery('');
    };

    const seoConfig = useMemo(() => {
        const heading = activeCat ? `${activeCat} Courses` : 'All IT & Software Courses';
        const canonicalUrl = activeCat
            ? `https://expertcomputeracademy.in/category/${categoryId}`
            : 'https://expertcomputeracademy.in/courses';

        const pageTitle = `${heading} in Patna | Expert Computer Academy`;
        const pageDescription =
            'Explore ISO 9001:2015 certified computer courses at Expert Computer Academy, Boring Road Patna — ADCA, Python Data Science, Java, Full Stack Web Development, Tally Prime & Generative AI.';

        const schema = [
            {
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://expertcomputeracademy.in/' },
                    { '@type': 'ListItem', position: 2, name: heading, item: canonicalUrl }
                ]
            },
            {
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: pageTitle,
                description: pageDescription,
                url: canonicalUrl,
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: safeTechCourses.length + safeUniPrograms.length,
                    itemListElement: [...safeTechCourses, ...safeUniPrograms].map((item, idx) => ({
                        '@type': 'ListItem',
                        position: idx + 1,
                        url: `https://expertcomputeracademy.in/courses/${item.id}`,
                        name: item.title
                    }))
                }
            }
        ];

        return { title: pageTitle, description: pageDescription, url: canonicalUrl, schema };
    }, [activeCat, categoryId, safeTechCourses, safeUniPrograms]);

    return (
        <main className="relative min-h-screen bg-[#070D1D] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8 font-sans overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title={seoConfig.title}
                description={seoConfig.description}
                url={seoConfig.url}
                schema={seoConfig.schema}
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[640px] h-[420px] md:h-[640px] bg-gradient-to-tr from-[#F37021]/15 via-[#1A5F7A]/15 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />
            <div className="absolute top-[45%] right-0 w-[340px] md:w-[540px] h-[480px] md:h-[680px] bg-indigo-900/20 rounded-full blur-[150px] pointer-events-none -z-10" />

            <div className="max-w-7xl mx-auto relative z-10 space-y-12">
                {/* BREADCRUMB NAV */}
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-4">
                    <ol className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                        <li>
                            <Link
                                to="/"
                                className="inline-flex items-center gap-2 text-slate-300 hover:text-[#F37021] transition-colors"
                            >
                                <FiArrowLeft size={14} /> Home
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li className="text-[#F37021]" aria-current="page">
                            {activeCat || 'Courses'}
                        </li>
                    </ol>

                    <Link
                        to="/hall-of-fame"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white bg-slate-900/90 border border-slate-800 px-4 py-2 rounded-full transition-colors"
                    >
                        <FiAward className="text-[#F37021]" /> Student Outcomes
                    </Link>
                </nav>

                {/* HERO HEADER */}
                <header className="bg-gradient-to-br from-[#0B172E] via-[#091224] to-[#070D1D] border border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl space-y-5">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F37021]/15 border border-[#F37021]/30 text-[#F37021] text-xs font-bold uppercase tracking-wider">
                            <FiLayers /> {activeCat ? 'Specialized Track' : 'Complete Academic Catalog'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                            <FiShield /> ISO 9001:2015 & MSME Certified
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                        {activeCat ? (
                            <>
                                {activeCat}{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                                    Programs
                                </span>
                            </>
                        ) : (
                            <>
                                Career & University{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                                    Programs
                                </span>
                            </>
                        )}
                    </h1>

                    <p className="text-slate-200 text-base sm:text-lg max-w-3xl leading-relaxed">
                        100% practical workstation training in Boring Road, Patna. Inspect individual syllabus modules, compare durations, download PDFs, or register online.
                    </p>
                </header>

                {/* FILTER & SEARCH BAR */}
                <section aria-label="Filter courses" className="bg-slate-900/75 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Track Tabs */}
                        <div className="inline-flex flex-wrap p-1 bg-slate-950 border border-slate-800 rounded-xl self-start gap-1">
                            <button
                                type="button"
                                onClick={() => setActiveTrack('all')}
                                className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                    activeTrack === 'all'
                                        ? 'bg-[#F37021] text-white shadow'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                All ({safeTechCourses.length + safeUniPrograms.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTrack('tech')}
                                className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                    activeTrack === 'tech'
                                        ? 'bg-[#F37021] text-white shadow'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Career & Tech ({safeTechCourses.length})
                            </button>
                            {safeUniPrograms.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTrack('university')}
                                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                        activeTrack === 'university'
                                            ? 'bg-[#1A5F7A] text-white shadow'
                                            : 'text-slate-300 hover:text-white'
                                    }`}
                                >
                                    University ({safeUniPrograms.length})
                                </button>
                            )}
                        </div>

                        {/* Search Input */}
                        <div className="flex items-center gap-2.5 w-full lg:w-auto">
                            <div className="relative flex-1 lg:w-80">
                                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    aria-label="Search courses"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search ADCA, Python, Tally, Gen AI..."
                                    className="w-full pl-10 pr-9 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-base sm:text-xs text-white placeholder:text-slate-400 outline-none focus:border-[#F37021]"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                                    >
                                        <FiX size={14} />
                                    </button>
                                )}
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-3.5 py-2.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 hover:bg-[#F37021] hover:text-white text-xs font-bold uppercase tracking-wider shrink-0 transition-colors"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Learner Segment Pills */}
                    {activeTrack !== 'university' && segments.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {segments.map((seg) => (
                                <button
                                    key={seg}
                                    type="button"
                                    onClick={() => setActiveSegment(seg)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 border transition-all ${
                                        activeSegment === seg
                                            ? 'bg-[#1A5F7A] text-white border-teal-400 shadow'
                                            : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                                    }`}
                                >
                                    {seg}
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                {/* ACADEMY TECH COURSES SECTION */}
                {filteredContent.tech.length > 0 && (
                    <section aria-label="Academy career and technical courses" className="space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.16em] text-white flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#F37021]" />
                                Career & Technical Tracks ({filteredContent.tech.length})
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredContent.tech.map((course) => {
                                const descriptionText = course.desc || course.description;
                                const previewModules = Array.isArray(course.modules) ? course.modules.slice(0, 3) : [];

                                return (
                                    <motion.article
                                        key={course.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-slate-900/85 border border-slate-800 hover:border-[#F37021]/60 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xl transition-all group"
                                    >
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                                                <span className="text-[#F37021] inline-flex items-center gap-1.5">
                                                    <FiClock /> {course.duration || 'Certified Track'}
                                                </span>
                                                {course.segment && (
                                                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 text-slate-300 border border-slate-800">
                                                        {course.segment}
                                                    </span>
                                                )}
                                            </div>

                                            <Link to={`/courses/${course.id}`}>
                                                <h3 className="text-xl font-black text-white group-hover:text-orange-300 transition-colors leading-snug">
                                                    {course.title}
                                                </h3>
                                            </Link>

                                            {descriptionText && (
                                                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-2">
                                                    {descriptionText}
                                                </p>
                                            )}

                                            {previewModules.length > 0 && (
                                                <ul className="space-y-2 pt-3 border-t border-slate-800/80">
                                                    {previewModules.map((mod, i) => {
                                                        const label =
                                                            typeof mod === 'string' ? mod : mod.title || mod.name || '';
                                                        return (
                                                            <li
                                                                key={i}
                                                                className="flex items-start gap-2.5 text-xs font-medium text-slate-200"
                                                            >
                                                                <FiCheckCircle className="text-[#F37021] mt-0.5 shrink-0" />
                                                                <span className="line-clamp-1">{label}</span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            )}
                                        </div>

                                        <div className="pt-6 mt-6 border-t border-slate-800 space-y-2.5">
                                            <div className="grid grid-cols-2 gap-2.5">
                                                <Link
                                                    to={`/courses/${course.id}`}
                                                    className="py-3 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                                                >
                                                    Course Page <FiArrowRight size={13} />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedSyllabus(course)}
                                                    className="py-3 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-100 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                                                >
                                                    <FiEye size={13} className="text-[#F37021]" /> Syllabus
                                                </button>
                                            </div>

                                            <Link
                                                to={`/registration?course=${encodeURIComponent(course.title)}`}
                                                state={{
                                                    prefillCourse: course.id,
                                                    selectedCourse: course.title,
                                                    price: course.price || course.fee
                                                }}
                                                className="w-full py-3 px-4 rounded-xl bg-[#F37021] hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow transition-colors"
                                            >
                                                <FiAward size={14} /> Enroll Online Now
                                            </Link>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* UNIVERSITY DEGREE SECTION */}
                {filteredContent.uni.length > 0 && (
                    <section
                        aria-label="University degree programs"
                        className="bg-gradient-to-br from-[#0B172E] to-[#081020] rounded-3xl p-6 sm:p-10 border border-slate-800 space-y-8 shadow-2xl"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-5">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021] block mb-1">
                                    Higher Education Assistance
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-black text-white">
                                    University Degree & Diploma Tracks ({filteredContent.uni.length})
                                </h2>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredContent.uni.map((prog) => (
                                <article
                                    key={prog.id}
                                    className="p-6 sm:p-7 bg-slate-950/80 rounded-2xl border border-slate-800 hover:border-[#1A5F7A] flex flex-col justify-between space-y-5 transition-colors"
                                >
                                    <div className="space-y-2">
                                        {prog.university && (
                                            <span className="text-[#F37021] font-bold text-xs uppercase tracking-wider block">
                                                {prog.university}
                                            </span>
                                        )}
                                        <h3 className="text-xl sm:text-2xl font-black text-white">{prog.title}</h3>
                                        {prog.fee && (
                                            <p className="text-sky-300 font-bold text-sm pt-1">{prog.fee}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-800/80">
                                        {prog.link && (
                                            <a
                                                href={prog.link}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F37021] hover:text-orange-300"
                                            >
                                                Official University Details <FiExternalLink />
                                            </a>
                                        )}
                                        <Link
                                            to={`/contact?course=${encodeURIComponent(prog.title)}`}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white ml-auto"
                                        >
                                            <FiBookOpen /> Enquire
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {/* EMPTY FILTER FALLBACK */}
                {totalVisible === 0 && (
                    <div className="bg-slate-900/75 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
                        <FiGrid className="text-slate-500 text-4xl mx-auto" />
                        <p className="text-slate-200 font-bold text-base">
                            No courses matched your current filter criteria.
                        </p>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="px-6 py-3 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            Show All Programs
                        </button>
                    </div>
                )}

                {/* COUNSELING CTA BANNER */}
                <section className="rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0F233D] via-[#0B1528] to-[#1C1418] p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                    <div className="space-y-2 text-center lg:text-left max-w-2xl">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">
                            Boring Road Campus • Patna
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            Not Sure Which Track Matches Your Goal?
                        </h2>
                        <p className="text-slate-200 text-sm sm:text-base">
                            Book a free 1:1 academic counseling session and practical lab walkthrough with our senior faculty.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/contact')}
                        className="w-full sm:w-auto px-7 py-4 bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
                    >
                        <FiSend /> Book Free Demo Class
                    </button>
                </section>
            </div>

            {/* SYLLABUS MODAL */}
            {selectedSyllabus && (
                <SyllabusModal
                    course={selectedSyllabus}
                    onClose={() => setSelectedSyllabus(null)}
                />
            )}
        </main>
    );
}