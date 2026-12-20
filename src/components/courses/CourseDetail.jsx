import React, { useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
    FiArrowLeft, FiDownload, FiCheckCircle, FiClock,
    FiAward, FiSend, FiShield, FiBookOpen
} from "react-icons/fi";
import { techCoursesData, universityPrograms } from "../../data/courses";
import SEO from "../SEO";

const SYLLABUS_PDF_MAP = {
    "adca-diploma": "/syllabi/adca-syllabus.pdf",
    "python-ds": "/syllabi/python-ds.pdf",
    "full-stack-dev": "/syllabi/web-dev.pdf",
    "html5-web": "/syllabi/web-dev.pdf",
    "digital-marketing": "/syllabi/digital-marketing.pdf"
};

export default function CourseDetail() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [courseId]);

    const allPrograms = useMemo(
        () => [...techCoursesData, ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );

    const course = useMemo(
        () => allPrograms.find((c) => c.id === courseId),
        [allPrograms, courseId]
    );

    if (!course) {
        return (
            <div className="min-h-screen bg-[#070D1D] text-white flex flex-col items-center justify-center px-4 text-center">
                <h1 className="text-2xl sm:text-3xl font-black mb-2">Course Not Found</h1>
                <p className="text-slate-300 text-sm mb-6 max-w-md">
                    The requested program URL does not exist or may have moved.
                </p>
                <Link
                    to="/courses"
                    className="px-6 py-3.5 bg-[#F37021] hover:bg-orange-600 rounded-xl text-xs font-bold uppercase tracking-wider"
                >
                    Browse All Programs
                </Link>
            </div>
        );
    }

    const syllabusPdf = course.pdfUrl || SYLLABUS_PDF_MAP[course.id];
    const canonicalUrl = `https://expertcomputeracademy.in/courses/${course.id}`;

    const courseSchema = {
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description:
            course.description ||
            `Practical lab training in ${course.title} at Expert Computer Academy, Boring Road Patna.`,
        provider: {
            "@type": "EducationalOrganization",
            name: "Expert Computer Academy",
            sameAs: "https://expertcomputeracademy.in"
        }
    };

    return (
        <main className="min-h-screen bg-[#070D1D] text-slate-100 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
            <SEO
                title={`${course.title} Course in Patna | Expert Computer Academy`}
                description={`Enroll in ${course.title} (${course.duration || "Certified Program"}) at Expert Computer Academy, Boring Road Patna. 100% practical labs, ISO 9001:2015 certification & career guidance.`}
                url={canonicalUrl}
                schema={courseSchema}
            />

            <div className="max-w-5xl mx-auto space-y-8">
                <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4">
                    <Link
                        to="/courses"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-[#F37021] transition-colors"
                    >
                        <FiArrowLeft /> Back to Programs
                    </Link>
                    <Link
                        to="/hall-of-fame"
                        className="text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
                    >
                        Student Outcomes
                    </Link>
                </nav>

                {/* Course Hero Card */}
                <section className="bg-gradient-to-br from-[#0B172E] to-[#070D1D] border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-6 shadow-2xl">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
                        <span className="px-3.5 py-1.5 rounded-full bg-[#F37021]/15 text-[#F37021] border border-[#F37021]/30">
                            {course.segment || "Career Track"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-slate-200 bg-slate-900/90 border border-slate-800 px-3.5 py-1.5 rounded-full">
                            <FiClock className="text-[#F37021]" /> {course.duration || "Certified Program"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-1.5 rounded-full">
                            <FiShield /> ISO 9001:2015 Certified
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                        {course.title}
                    </h1>

                    <p className="text-slate-200 text-base sm:text-lg leading-relaxed">
                        {course.description ||
                            `Master ${course.title} through 100% practical workstation labs, real-world assignments, and direct mentorship from veteran faculty at our Boring Road, Patna campus.`}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                            onClick={() => navigate(`/registration?course=${encodeURIComponent(course.title)}`)}
                            className="px-7 py-4 bg-[#F37021] hover:bg-orange-600 text-white rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
                        >
                            <FiAward /> Enroll Online Now
                        </button>

                        <button
                            onClick={() => navigate(`/contact?course=${encodeURIComponent(course.title)}`)}
                            className="px-6 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                        >
                            <FiSend /> Book Free Demo Class
                        </button>

                        {syllabusPdf && (
                            <a
                                href={syllabusPdf}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="px-6 py-4 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                            >
                                <FiDownload /> Syllabus PDF
                            </a>
                        )}
                    </div>
                </section>

                {/* Curriculum Modules */}
                {Array.isArray(course.modules) && course.modules.length > 0 && (
                    <section className="bg-slate-900/75 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-6">
                        <div className="flex items-center gap-2.5">
                            <FiBookOpen className="text-[#F37021]" size={20} />
                            <h2 className="text-xl sm:text-2xl font-black text-white">
                                Curriculum & Practical Lab Modules
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {course.modules.map((mod, idx) => (
                                <div
                                    key={idx}
                                    className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3"
                                >
                                    <FiCheckCircle className="text-emerald-400 mt-1 shrink-0" />
                                    <div className="text-sm text-slate-100 font-medium">
                                        {typeof mod === "string" ? mod : mod.title || mod.name}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}