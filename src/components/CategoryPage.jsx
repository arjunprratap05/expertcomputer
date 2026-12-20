import React, { useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    FiArrowLeft,
    FiArrowRight,
    FiAward,
    FiBookOpen,
    FiCheckCircle,
    FiClock,
    FiCode,
    FiCpu,
    FiGrid,
    FiLayers,
    FiSend,
    FiShield,
    FiSmartphone,
    FiZap
} from 'react-icons/fi';

import { techCoursesData, universityPrograms } from '../../data/courses';
import SEO from '../SEO';

const SEGMENT_META = {
    'school-students': {
        segment: 'School Students',
        title: 'School Students',
        badge: 'Early Foundation Track',
        description:
            'Build strong algorithmic thinking, foundational programming logic, and safe digital fluency alongside school academics at our Boring Road, Patna labs.',
        icon: <FiCode />
    },
    'college-students': {
        segment: 'College Students',
        title: 'College Students',
        badge: 'Engineering & Semester Track',
        description:
            'Master core computer science languages, Data Structures & Algorithms, Python, Java, and full-stack project architecture for internships and campus placements.',
        icon: <FiCpu />
    },
    graduates: {
        segment: 'Graduates',
        title: 'Graduates',
        badge: 'Career & Placement Track',
        description:
            'Transition from graduation to job-ready roles in Full Stack Web Development, Data Science, ADCA, and corporate Tally Prime accounting.',
        icon: <FiLayers />
    },
    'working-professionals': {
        segment: 'Working Professionals',
        title: 'Working Professionals',
        badge: 'Upskilling & AI Productivity',
        description:
            'Accelerate office and engineering workflows with Generative AI tools, Advanced Excel automation, Python analytics, and modern web technologies.',
        icon: <FiZap />
    },
    'home-makers': {
        segment: 'Home Makers',
        title: 'Home Makers',
        badge: 'Digital Empowerment Track',
        description:
            'Gain practical confidence in MS Office, spreadsheet management, online banking, digital documentation, and essential computer operations.',
        icon: <FiSmartphone />
    },
    'retired-persons': {
        segment: 'Retired Persons',
        title: 'Retired Persons',
        badge: 'Guided Digital Literacy',
        description:
            'Step-by-step, patient lab mentorship covering secure web browsing, digital payments, cyber hygiene, and everyday online services.',
        icon: <FiShield />
    }
};

export default function CategoryPage() {
    const { categoryId = 'all' } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [categoryId]);

    const normalizedSlug = categoryId.toLowerCase().trim();
    const segmentInfo = SEGMENT_META[normalizedSlug];

    const displayTitle = useMemo(() => {
        if (segmentInfo) return segmentInfo.title;
        if (normalizedSlug === 'all') return 'All Learner Tracks';
        return normalizedSlug
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }, [segmentInfo, normalizedSlug]);

    const allPrograms = useMemo(
        () => [...(techCoursesData || []), ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );

    const matchingCourses = useMemo(() => {
        if (normalizedSlug === 'all') return allPrograms;

        if (segmentInfo) {
            const exactSegmentMatches = techCoursesData.filter(
                (c) => c.segment?.toLowerCase() === segmentInfo.segment.toLowerCase()
            );
            if (exactSegmentMatches.length > 0) return exactSegmentMatches;
        }

        const keyword = displayTitle.toLowerCase();
        const keywordMatches = allPrograms.filter(
            (c) =>
                c.segment?.toLowerCase().includes(keyword) ||
                c.title?.toLowerCase().includes(keyword) ||
                c.id?.toLowerCase().includes(normalizedSlug)
        );

        return keywordMatches.length > 0 ? keywordMatches : techCoursesData;
    }, [normalizedSlug, segmentInfo, displayTitle, allPrograms]);

    const seoData = useMemo(() => {
        const canonicalUrl = `https://expertcomputeracademy.in/category/${normalizedSlug}`;
        const pageTitle = `${displayTitle} Computer Courses in Patna | Expert Computer Academy`;
        const pageDescription =
            segmentInfo?.description ||
            `Explore practical computer training modules curated for ${displayTitle} at Expert Computer Academy, Boring Road Patna.`;

        const schema = [
            {
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://expertcomputeracademy.in/' },
                    { '@type': 'ListItem', position: 2, name: 'Courses', item: 'https://expertcomputeracademy.in/courses' },
                    { '@type': 'ListItem', position: 3, name: displayTitle, item: canonicalUrl }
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
                    numberOfItems: matchingCourses.length,
                    itemListElement: matchingCourses.map((course, idx) => ({
                        '@type': 'ListItem',
                        position: idx + 1,
                        url: `https://expertcomputeracademy.in/courses/${course.id}`,
                        name: course.title
                    }))
                }
            }
        ];

        return { title: pageTitle, description: pageDescription, url: canonicalUrl, schema };
    }, [normalizedSlug, displayTitle, segmentInfo, matchingCourses]);

    return (
        <main className="relative min-h-screen bg-[#070D1D] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8 font-sans overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title={seoData.title}
                description={seoData.description}
                url={seoData.url}
                schema={seoData.schema}
            />

            {/* Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[640px] h-[420px] md:h-[640px] bg-gradient-to-tr from-[#F37021]/15 via-[#1A5F7A]/15 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />

            <div className="max-w-7xl mx-auto relative z-10 space-y-12">
                {/* Breadcrumb Navigation */}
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
                        <li>
                            <Link to="/courses" className="text-slate-300 hover:text-white transition-colors">
                                Courses
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li className="text-[#F37021]" aria-current="page">
                            {displayTitle}
                        </li>
                    </ol>

                    <Link
                        to="/courses"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white bg-slate-900/90 border border-slate-800 px-4 py-2 rounded-full transition-colors"
                    >
                        <FiGrid className="text-[#F37021]" /> View Full Catalog
                    </Link>
                </nav>

                {/* Category Hero Header */}
                <header className="bg-gradient-to-br from-[#0B172E] via-[#091224] to-[#070D1D] border border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl space-y-5">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F37021]/15 border border-[#F37021]/30 text-[#F37021] text-xs font-bold uppercase tracking-wider">
                            {segmentInfo?.icon || <FiBookOpen />}
                            {segmentInfo?.badge || 'Curated Learning Track'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                            <FiShield /> ISO 9001:2015 Certified Labs
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                        Modules for{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                            {displayTitle}
                        </span>
                    </h1>

                    <p className="text-slate-200 text-base sm:text-lg max-w-3xl leading-relaxed">
                        {seoData.description}
                    </p>
                </header>

                {/* Segment Quick-Switch Pills */}
                <section aria-label="Switch learner segment" className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                    <Link
                        to="/category/all"
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 border transition-all ${
                            normalizedSlug === 'all'
                                ? 'bg-[#1A5F7A] text-white border-teal-400 shadow-md'
                                : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                        }`}
                    >
                        All Tracks
                    </Link>

                    {Object.entries(SEGMENT_META).map(([slug, meta]) => {
                        const isActive = normalizedSlug === slug;
                        return (
                            <Link
                                key={slug}
                                to={`/category/${slug}`}
                                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 border inline-flex items-center gap-2 transition-all ${
                                    isActive
                                        ? 'bg-[#1A5F7A] text-white border-teal-400 shadow-md'
                                        : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                                }`}
                            >
                                <span className={isActive ? 'text-[#F37021]' : 'text-slate-400'}>{meta.icon}</span>
                                {meta.title}
                            </Link>
                        );
                    })}
                </section>

                {/* Matched Courses Grid */}
                <section aria-label="Recommended curriculum modules" className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.16em] text-white flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#F37021]" />
                            Recommended Programs ({matchingCourses.length})
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {matchingCourses.map((course) => {
                            const previewModules = Array.isArray(course.modules) ? course.modules.slice(0, 4) : [];
                            return (
                                <article
                                    key={course.id}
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

                                        {course.description && (
                                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
                                                {course.description}
                                            </p>
                                        )}

                                        {previewModules.length > 0 && (
                                            <ul className="space-y-2.5 pt-2 border-t border-slate-800/80">
                                                {previewModules.map((mod, idx) => {
                                                    const modLabel =
                                                        typeof mod === 'string' ? mod : mod.title || mod.name || '';
                                                    return (
                                                        <li
                                                            key={idx}
                                                            className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-200"
                                                        >
                                                            <FiCheckCircle className="text-[#F37021] mt-0.5 shrink-0" />
                                                            <span>{modLabel}</span>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>

                                    <div className="pt-6 mt-6 border-t border-slate-800 flex items-center gap-3">
                                        <Link
                                            to={`/courses/${course.id}`}
                                            className="flex-1 py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                                        >
                                            Full Syllabus <FiArrowRight size={13} />
                                        </Link>
                                        <Link
                                            to={`/registration?course=${encodeURIComponent(course.title)}`}
                                            state={{
                                                prefillCourse: course.id,
                                                selectedCourse: course.title,
                                                price: course.price || course.fee
                                            }}
                                            className="py-3 px-4 rounded-xl bg-[#F37021] hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
                                        >
                                            <FiAward size={13} /> Enroll
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* Counseling CTA Banner */}
                <section className="rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0F233D] via-[#0B1528] to-[#1C1418] p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                    <div className="space-y-2 text-center lg:text-left max-w-2xl">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F37021]">
                            Personalized Guidance • Boring Road, Patna
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            Need Help Choosing the Right {displayTitle} Module?
                        </h2>
                        <p className="text-slate-200 text-sm sm:text-base">
                            Visit our campus Monday–Saturday (8:00 AM – 8:00 PM) for a free 1:1 academic counseling session and practical lab preview.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                        <button
                            type="button"
                            onClick={() => navigate(`/contact?course=${encodeURIComponent(displayTitle)}`)}
                            className="px-7 py-4 bg-[#F37021] hover:bg-orange-600 text-white font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <FiSend /> Book Free Demo Class
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
}