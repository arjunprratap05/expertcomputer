import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    FiMail, FiPhone, FiMapPin, FiSend, FiLoader,
    FiCheckCircle, FiClock, FiAlertCircle, FiArrowLeft,
    FiBookOpen, FiGift, FiExternalLink
} from "react-icons/fi";

import SEO from "../../components/SEO";
import { techCoursesData, universityPrograms } from "../../data/courses";

// Normalize API base URL to prevent missing or duplicated '/api' segments
const rawApiBase = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API_BASE = rawApiBase.endsWith("/api") ? rawApiBase : `${rawApiBase}/api`;

// --- LIVE ACADEMY STATUS INDICATOR (SUNDAY & FESTIVAL AWARE) ---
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
                setStatusData({ isOpen: true, text: "Closes at 8:00 PM", isHoliday: false });
            } else if (currentTimeInMinutes < openingTime) {
                setStatusData({ isOpen: false, text: "Opens today at 8:00 AM", isHoliday: false });
            } else {
                setStatusData({
                    isOpen: false,
                    text: day === 6 ? "Opens Mon at 8:00 AM" : "Opens tomorrow at 8:00 AM",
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
            <div className="inline-flex items-center gap-2 bg-indigo-950/80 border border-indigo-600/50 text-indigo-100 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide w-fit mb-6">
                <FiGift className="text-indigo-300 shrink-0" />
                <span className="text-indigo-300 uppercase tracking-widest">HOLIDAY</span>
                <span className="text-indigo-500">•</span>
                <span>{statusData.text}</span>
            </div>
        );
    }

    return (
        <div className="inline-flex items-center gap-2.5 bg-slate-950/90 border border-slate-700 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide w-fit mb-6">
            <span
                className={`flex h-2 w-2 rounded-full shrink-0 ${
                    statusData.isOpen
                        ? "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse"
                        : "bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                }`}
            />
            <span className={statusData.isOpen ? "text-emerald-400 uppercase tracking-widest" : "text-rose-400 uppercase tracking-widest"}>
                {statusData.isOpen ? "OPEN NOW" : "CLOSED"}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-200">{statusData.text}</span>
        </div>
    );
};

export default function Contact() {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const mapUrl = "https://maps.google.com/?q=Expert+Computer+Academy+Boring+Road+Patna";

    const allCourses = useMemo(
        () => [...(techCoursesData || []), ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        course: "General Inquiry",
        message: ""
    });

    const [status, setStatus] = useState({
        loading: false,
        success: false,
        error: ""
    });

    const [fieldErrors, setFieldErrors] = useState({
        phone: false,
        email: false,
        name: false
    });

    // Scroll to top & prefill course from ?course= or router state
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        const requestedCourse = searchParams.get("course") || location.state?.course;

        if (requestedCourse) {
            const match = allCourses.find(
                (c) =>
                    c.title?.toLowerCase() === requestedCourse.toLowerCase() ||
                    c.id?.toLowerCase() === requestedCourse.toLowerCase()
            );
            const resolvedTitle = match ? match.title : requestedCourse;

            setFormData((prev) => ({
                ...prev,
                course: resolvedTitle,
                message:
                    prev.message ||
                    `Hi, I would like to enquire about batch timings, syllabus, and fee details for ${resolvedTitle}.`
            }));
        }
    }, [searchParams, location.state, allCourses]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "name") {
            const nameRegex = /^[a-zA-Z\s.'-]{2,60}$/;
            setFieldErrors((prev) => ({ ...prev, name: !nameRegex.test(value.trim()) && value.length > 0 }));
        }

        if (name === "phone") {
            const numericValue = value.replace(/\D/g, "");
            if (numericValue.length <= 10) {
                setFormData((prev) => ({ ...prev, phone: numericValue }));
                setFieldErrors((prev) => ({
                    ...prev,
                    phone: !/^[6-9]\d{9}$/.test(numericValue) && numericValue.length > 0
                }));
            }
            return;
        }

        if (name === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            setFieldErrors((prev) => ({ ...prev, email: !emailRegex.test(value.trim()) && value.length > 0 }));
        }

        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Safe local duplicate submission check (24 hours)
        try {
            const lastSubmission = localStorage.getItem("last_inquiry_submission");
            if (lastSubmission) {
                const { phone, email, timestamp } = JSON.parse(lastSubmission);
                const timePassed = Date.now() - timestamp;
                if ((phone === formData.phone || email === formData.email.trim().toLowerCase()) && timePassed < 86400000) {
                    setStatus({
                        loading: false,
                        success: false,
                        error: "You have already submitted an enquiry recently. Our admissions team will reach out shortly."
                    });
                    return;
                }
            }
        } catch {
            // Ignore storage access restrictions in private browsing
        }

        // 2. Input validation
        const cleanName = formData.name.trim();
        const cleanEmail = formData.email.trim().toLowerCase();
        const isNameInvalid = !/^[a-zA-Z\s.'-]{2,60}$/.test(cleanName);
        const isPhoneInvalid = !/^[6-9]\d{9}$/.test(formData.phone);
        const isEmailInvalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

        if (isNameInvalid || isPhoneInvalid || isEmailInvalid) {
            setFieldErrors({ name: isNameInvalid, phone: isPhoneInvalid, email: isEmailInvalid });
            setStatus({ loading: false, success: false, error: "Please fix the highlighted fields before submitting." });
            return;
        }

        setStatus({ loading: true, success: false, error: "" });

        try {
            const response = await axios.post(`${API_BASE}/inquiry/submit`, {
                name: cleanName,
                email: cleanEmail,
                phone: formData.phone,
                message: formData.message.trim(),
                course: formData.course || "General Inquiry",
                university: "Expert Academy Patna",
                type: "inquiry",
                source: "Contact Page"
            });

            if (response.data.success) {
                try {
                    localStorage.setItem(
                        "last_inquiry_submission",
                        JSON.stringify({
                            phone: formData.phone,
                            email: cleanEmail,
                            timestamp: Date.now()
                        })
                    );
                } catch {
                    // Ignore storage errors
                }

                setStatus({ loading: false, success: true, error: "" });
                setFieldErrors({ name: false, phone: false, email: false });
                setFormData({ name: "", email: "", phone: "", course: "General Inquiry", message: "" });
                setTimeout(() => setStatus((prev) => ({ ...prev, success: false })), 6000);
            }
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.msg ||
                "Submission failed. Please try again or call +91 7282983335.";
            setStatus({ loading: false, success: false, error: errorMessage });
        }
    };

    const contactSeoSchema = useMemo(
        () => [
            {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://expertcomputeracademy.in/" },
                    { "@type": "ListItem", position: 2, name: "Contact Us", item: "https://expertcomputeracademy.in/contact" }
                ]
            },
            {
                "@context": "https://schema.org",
                "@type": "ContactPage",
                name: "Contact Expert Computer Academy Patna",
                url: "https://expertcomputeracademy.in/contact",
                mainEntity: {
                    "@type": "EducationalOrganization",
                    name: "Expert Computer Academy",
                    telephone: "+91-7282983335",
                    email: "expertcomputeracademypatna@gmail.com",
                    openingHours: "Mo-Sa 08:00-20:00",
                    address: {
                        "@type": "PostalAddress",
                        streetAddress: "Kumar Tower, 2nd Floor, Boring Road Crossing",
                        addressLocality: "Patna",
                        addressRegion: "Bihar",
                        postalCode: "800001",
                        addressCountry: "IN"
                    }
                }
            }
        ],
        []
    );

    return (
        <main className="relative min-h-screen bg-[#070D1D] text-slate-100 antialiased font-sans overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200 pt-24 pb-20">
            <SEO
                title="Contact Us & Book Free Demo Class | Expert Computer Academy Patna"
                description="Visit Expert Computer Academy at Kumar Tower, 2nd Floor, Boring Road Crossing, Patna. Call +91 7282983335 or email expertcomputeracademypatna@gmail.com for ADCA, Python, Tally & Generative AI enquiries."
                keywords="Contact Expert Computer Academy Patna, computer institute Boring Road Patna address, IT training admission Patna"
                url="https://expertcomputeracademy.in/contact"
                schema={contactSeoSchema}
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[620px] h-[420px] md:h-[620px] bg-gradient-to-tr from-[#F37021]/15 via-blue-600/10 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />
            <div className="absolute bottom-10 right-10 w-[360px] md:w-[540px] h-[480px] md:h-[680px] bg-indigo-900/20 rounded-full blur-[150px] pointer-events-none -z-10" />

            <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
                {/* BREADCRUMB NAV */}
                <nav aria-label="Breadcrumb" className="mb-8">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-[#F37021] transition-colors"
                    >
                        <FiArrowLeft /> Back to Academy
                    </Link>
                </nav>

                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10 md:mb-14"
                >
                    <span className="text-[#F37021] font-extrabold tracking-[0.22em] uppercase text-xs block mb-3">
                        Admissions & Counseling Desk
                    </span>
                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white leading-tight tracking-tight">
                        Let's Talk{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#F37021] to-amber-200">
                            Expertise
                        </span>
                    </h1>
                    <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto mt-3">
                        Book a free practical lab walkthrough at our Boring Road campus or send an enquiry for batch timings, syllabi, and fee structures.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-5 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md">
                    {/* LEFT INFO PANEL */}
                    <aside className="lg:col-span-2 bg-gradient-to-br from-[#0A192F] to-[#070D1D] border-b lg:border-b-0 lg:border-r border-slate-800 p-7 sm:p-10 text-white flex flex-col justify-between relative">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-[#F37021]/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10">
                            <h2 className="text-2xl sm:text-3xl font-black mb-4 tracking-tight text-white">
                                Academy Hub
                            </h2>

                            <AcademyStatusIndicator />

                            <div className="space-y-6 mt-2">
                                <ContactItem
                                    icon={<FiMapPin />}
                                    title="Boring Road Campus"
                                    detail="Kumar Tower, 2nd Floor, Boring Road Crossing, Patna - 800001"
                                    isLink={mapUrl}
                                    external
                                />
                                <ContactItem
                                    icon={<FiPhone />}
                                    title="Admissions Support"
                                    detail="+91 7282983335"
                                    isLink="tel:+917282983335"
                                />
                                <ContactItem
                                    icon={<FiMail />}
                                    title="Official Email"
                                    detail="expertcomputeracademypatna@gmail.com"
                                    isLink="mailto:expertcomputeracademypatna@gmail.com"
                                />
                                <ContactItem
                                    icon={<FiClock />}
                                    title="Campus Hours"
                                    detail="Mon – Sat: 8:00 AM – 8:00 PM"
                                />
                            </div>
                        </div>

                        <div className="mt-10 pt-6 border-t border-slate-800 relative z-10 flex items-center justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F37021]">
                                    Est. 1987 • ISO 9001:2015
                                </p>
                                <p className="text-xs italic text-slate-300 mt-1 font-medium">
                                    "Bringing people and computers together."
                                </p>
                            </div>
                            <a
                                href={mapUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Open campus location in Google Maps"
                                className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-[#F37021] hover:text-[#F37021] transition-colors shrink-0"
                            >
                                <FiExternalLink size={16} />
                            </a>
                        </div>
                    </aside>

                    {/* RIGHT FORM PANEL */}
                    <div className="lg:col-span-3 p-7 sm:p-10 md:p-12 bg-slate-900/70 relative">
                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10" noValidate>
                            <AnimatePresence mode="wait">
                                {status.success && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="p-4 bg-emerald-500/15 text-emerald-300 rounded-2xl flex items-center gap-3 font-bold border border-emerald-500/30 text-sm"
                                    >
                                        <FiCheckCircle className="shrink-0 text-lg" />
                                        <span>Enquiry submitted! Our admissions counselor will contact you shortly.</span>
                                    </motion.div>
                                )}
                                {status.error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="p-4 bg-red-500/15 text-red-300 rounded-2xl flex items-center gap-3 font-bold border border-red-500/30 text-sm"
                                    >
                                        <FiAlertCircle className="shrink-0 text-lg" />
                                        <span>{status.error}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField
                                    id="contact-name"
                                    label="Full Name *"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    error={fieldErrors.name}
                                    errorMsg="Enter a valid name (min 2 letters)"
                                />
                                <InputField
                                    id="contact-phone"
                                    label="Mobile Number (WhatsApp) *"
                                    name="phone"
                                    type="tel"
                                    placeholder="10-digit mobile number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    error={fieldErrors.phone}
                                    errorMsg="Enter valid 10-digit Indian mobile"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField
                                    id="contact-email"
                                    label="Email Address *"
                                    name="email"
                                    type="email"
                                    placeholder="student@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    error={fieldErrors.email}
                                    errorMsg="Enter a valid email address"
                                />

                                <div className="flex flex-col">
                                    <label
                                        htmlFor="contact-course"
                                        className="text-[11px] font-bold text-slate-300 mb-2 uppercase tracking-[0.16em] ml-1"
                                    >
                                        Program / Topic
                                    </label>
                                    <div className="relative">
                                        <FiBookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-[#F37021] pointer-events-none" />
                                        <select
                                            id="contact-course"
                                            name="course"
                                            value={formData.course}
                                            onChange={handleChange}
                                            className="w-full py-3.5 pl-11 pr-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-white text-base md:text-sm font-semibold focus:border-[#F37021] outline-none transition-colors"
                                        >
                                            <option value="General Inquiry">General Inquiry / Counseling</option>
                                            <option value="Free Demo Class">Book Free Practical Lab Demo</option>
                                            {allCourses.map((c) => (
                                                <option key={c.id || c.title} value={c.title}>
                                                    {c.title}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <label
                                    htmlFor="contact-message"
                                    className="text-[11px] font-bold text-slate-300 mb-2 uppercase tracking-[0.16em] ml-1"
                                >
                                    Your Message *
                                </label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    required
                                    rows="4"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Ask about batch timings, syllabus modules, fee structure, or demo classes..."
                                    className="py-3.5 px-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 focus:border-[#F37021] outline-none transition-colors resize-none font-medium text-base md:text-sm"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={status.loading}
                                className="w-full bg-gradient-to-r from-[#F37021] to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-black py-4 rounded-2xl transition-all shadow-[0_10px_25px_rgba(243,112,33,0.3)] flex items-center justify-center gap-3 disabled:opacity-50 text-xs sm:text-sm uppercase tracking-[0.18em]"
                            >
                                {status.loading ? <FiLoader className="animate-spin" /> : <FiSend />}
                                {status.loading ? "Transmitting..." : "Submit Enquiry"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
}

// --- SUB-COMPONENTS ---
function ContactItem({ icon, title, detail, isLink, external = false }) {
    return (
        <div className="flex items-start gap-4 group">
            <div className="p-3 bg-slate-900 border border-slate-700/80 rounded-xl text-[#F37021] shrink-0 group-hover:scale-105 transition-transform">
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.18em]">{title}</p>
                {isLink ? (
                    <a
                        href={isLink}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noreferrer" : undefined}
                        className="font-bold text-sm text-slate-100 hover:text-[#F37021] transition-colors break-words block mt-0.5"
                    >
                        {detail}
                    </a>
                ) : (
                    <p className="font-bold text-sm text-slate-100 break-words mt-0.5">{detail}</p>
                )}
            </div>
        </div>
    );
}

function InputField({ id, label, name, type = "text", placeholder, value, onChange, error, errorMsg }) {
    return (
        <div className="flex flex-col">
            <label
                htmlFor={id}
                className="text-[11px] font-bold text-slate-300 mb-2 uppercase tracking-[0.16em] ml-1"
            >
                {label}
            </label>
            <input
                id={id}
                required
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full py-3.5 px-4 rounded-2xl bg-slate-950/80 border text-white placeholder-slate-500 text-base md:text-sm font-medium outline-none transition-colors ${
                    error ? "border-red-500 bg-red-500/5" : "border-slate-800 focus:border-[#F37021]"
                }`}
            />
            {error && (
                <span className="mt-1.5 ml-1 text-[11px] font-bold text-red-400 flex items-center gap-1">
                    <FiAlertCircle size={12} /> {errorMsg}
                </span>
            )}
        </div>
    );
}