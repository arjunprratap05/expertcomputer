import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FiX,
    FiCheckCircle,
    FiArrowRight,
    FiClock,
    FiDownload,
    FiExternalLink,
    FiSend,
    FiAward
} from 'react-icons/fi';

const SYLLABUS_PDF_MAP = {
    'adca-diploma': '/syllabi/adca-syllabus.pdf',
    'python-ds': '/syllabi/python-ds.pdf',
    'full-stack-dev': '/syllabi/web-dev.pdf',
    'html5-web': '/syllabi/web-dev.pdf',
    'digital-marketing': '/syllabi/digital-marketing.pdf'
};

export default function SyllabusModal({ course, onClose }) {
    useEffect(() => {
        if (!course) return;

        document.body.style.overflow = 'hidden';
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [course, onClose]);

    if (!course) return null;

    const syllabusPdf = course.pdfUrl || SYLLABUS_PDF_MAP[course.id];
    const encodedTitle = encodeURIComponent(course.title || '');
    const modulesList = Array.isArray(course.modules) ? course.modules : [];

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="syllabus-modal-title"
            onClick={onClose}
            className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-4 bg-[#050811]/85 backdrop-blur-md"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0B172E] border border-slate-700 border-t-4 border-t-[#F37021] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
            >
                {/* Header */}
                <div className="p-6 sm:p-7 bg-gradient-to-r from-[#1A5F7A] to-[#0F2942] text-white flex justify-between items-start gap-4 shrink-0 border-b border-slate-800">
                    <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F37021] text-white">
                                Official Curriculum
                            </span>
                            {course.duration && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/60 text-slate-100 border border-white/15">
                                    <FiClock size={11} className="text-[#F37021]" /> {course.duration}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                                <FiAward size={11} /> ISO 9001:2015
                            </span>
                        </div>

                        <h2 id="syllabus-modal-title" className="text-xl sm:text-2xl font-black leading-tight text-white">
                            {course.title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close syllabus preview"
                        className="p-2.5 bg-slate-950/60 hover:bg-slate-950 text-slate-200 hover:text-white rounded-xl border border-white/15 transition-colors shrink-0"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* Scrollable Modules List */}
                <div className="p-6 sm:p-7 overflow-y-auto bg-[#070D1D] flex-1 space-y-4">
                    {course.description && (
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                            {course.description}
                        </p>
                    )}

                    {modulesList.length > 0 ? (
                        <ul className="space-y-2.5">
                            {modulesList.map((m, i) => {
                                const label = typeof m === 'string' ? m : m.title || m.name || '';
                                return (
                                    <li
                                        key={i}
                                        className="flex items-start gap-3.5 p-4 bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-[#F37021]/40 transition-colors"
                                    >
                                        <FiCheckCircle className="text-[#F37021] mt-0.5 shrink-0" size={16} />
                                        <span className="font-semibold text-slate-100 text-xs sm:text-sm leading-snug">
                                            {label}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="p-6 text-center text-xs text-slate-400 bg-slate-900/60 rounded-2xl border border-slate-800">
                            Detailed module breakdown is available on the full course page or at our Boring Road counseling desk.
                        </div>
                    )}
                </div>

                {/* Action Footer */}
                <div className="p-5 sm:p-6 border-t border-slate-800 bg-[#0B172E] space-y-3 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <Link
                            to={`/courses/${course.id}`}
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 font-bold text-sky-400 hover:text-sky-300 transition-colors"
                        >
                            Open Full Course Page <FiExternalLink size={13} />
                        </Link>

                        {syllabusPdf && (
                            <a
                                href={syllabusPdf}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 font-bold text-slate-200 hover:text-[#F37021] transition-colors"
                            >
                                <FiDownload size={13} className="text-[#F37021]" /> Download Syllabus PDF
                            </a>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Link
                            to={`/contact?course=${encodedTitle}`}
                            onClick={onClose}
                            className="text-center py-3.5 px-4 border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold rounded-2xl uppercase text-[11px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                            <FiSend size={13} className="text-[#F37021]" /> Enquire
                        </Link>

                        <Link
                            to={`/registration?course=${encodedTitle}`}
                            state={{
                                prefillCourse: course.id,
                                selectedCourse: course.title,
                                price: course.price || course.fee
                            }}
                            onClick={onClose}
                            className="text-center py-3.5 px-4 bg-[#F37021] hover:bg-orange-600 text-white font-black rounded-2xl shadow-lg uppercase text-[11px] tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                            Enroll Now <FiArrowRight size={14} />
                        </Link>

                        <button
                            type="button"
                            onClick={onClose}
                            className="py-3.5 px-4 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-bold rounded-2xl uppercase text-[11px] tracking-wider transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}