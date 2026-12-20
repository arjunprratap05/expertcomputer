import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaFacebookF, FaYoutube, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import { FiArrowRight, FiDownload } from 'react-icons/fi';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker } from 'react-icons/hi';
import expertcomputerlogo from '../../assets/expertcomputerlogo.png';

const calculateYearsOfExperience = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    let years = currentYear - 1987;
    if (currentMonth < 2) {
        years--;
    }
    return years;
};

export default function Footer() {
    const location = useLocation();
    const mapUrl = "https://maps.google.com/?q=Expert+Computer+Academy+Patna";

    const handleScrollTop = () => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    };

    const handleLogoClick = (e) => {
        if (location.pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    };

    const yearsOfExperience = calculateYearsOfExperience();

    const footerLinks = {
        programs: [
            { name: 'ADCA Diploma', coursePath: '/courses/adca-diploma', pdfPath: '/syllabi/adca-syllabus.pdf' },
            { name: 'Python Data Science', coursePath: '/courses/python-ds', pdfPath: '/syllabi/python-ds.pdf' },
            { name: 'Full Stack Web Dev', coursePath: '/courses/full-stack-dev', pdfPath: '/syllabi/web-dev.pdf' },
            { name: 'Digital Marketing', coursePath: '/courses/digital-marketing', pdfPath: '/syllabi/digital-marketing.pdf' }
        ],
        academy: [
            { name: 'About Us', link: '/about' },
            { name: 'Founder & Faculty', link: '/founder' },
            { name: 'Hall of Fame', link: '/hall-of-fame' },
            { name: 'All Courses', link: '/courses' },
            { name: 'Enroll Online', link: '/registration' },
            { name: 'Contact Us', link: '/contact' }
        ]
    };

    const socialLinks = [
        { name: 'Facebook', icon: <FaFacebookF />, url: 'https://www.facebook.com/expertcomputeracademypat/' },
        { name: 'Instagram', icon: <FaInstagram />, url: 'https://www.instagram.com/expertcomputeracademypatna/' },
        { name: 'YouTube', icon: <FaYoutube />, url: 'https://youtube.com/@expertcomputeracademy' },
        { name: 'LinkedIn', icon: <FaLinkedinIn />, url: 'https://linkedin.com/in/expert-computer-academy-9234363b6' }
    ];

    return (
        <footer className="relative overflow-hidden bg-[#070D1D] text-slate-200 font-sans border-t border-slate-800/80 z-10 selection:bg-[#F37021]/30 selection:text-orange-200">
            {/* GLOWING TOP ACCENT LINE */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#F37021]/70 to-transparent opacity-80" />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 right-1/4 w-[420px] h-[420px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
            <div className="absolute bottom-0 left-1/4 w-[360px] h-[360px] bg-orange-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

            <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8 lg:py-20 relative z-10">
                <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                    {/* BRAND & SOCIAL SECTION */}
                    <div className="space-y-6 lg:col-span-4">
                        <Link to="/" onClick={handleLogoClick} className="group block w-max">
                            <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-2.5 rounded-2xl shadow-lg group-hover:border-[#F37021]/50 group-hover:shadow-[0_0_20px_rgba(243,112,33,0.18)] transition-all duration-300">
                                <img
                                    src={expertcomputerlogo}
                                    className="h-14 w-auto rounded-xl object-contain"
                                    alt="Expert Computer Academy Patna"
                                />
                            </div>
                        </Link>

                        <p className="max-w-sm text-sm font-normal leading-relaxed text-slate-300">
                            Empowering students in Patna with IT excellence since 1987. Our{' '}
                            <span className="font-bold text-white">{yearsOfExperience}+ years legacy</span> is built on
                            100% practical lab sessions, ISO 9001:2015 standards, and career mentorship.
                        </p>

                        <div className="flex flex-wrap gap-3 pt-1">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Expert Computer Academy on ${social.name}`}
                                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 transition-all duration-300 hover:-translate-y-1 hover:border-[#F37021] hover:bg-gradient-to-br hover:from-[#F37021] hover:to-orange-600 hover:text-white hover:shadow-[0_8px_20px_rgba(243,112,33,0.3)]"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* CRAWLABLE CURRICULUMS & SYLLABUS PDFS */}
                    <div className="lg:col-span-3 lg:pl-2">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#F37021] mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2.5 after:left-0 after:w-8 after:h-[2px] after:bg-[#F37021]/60 after:rounded-full">
                            Curriculums & Syllabi
                        </h4>
                        <ul className="space-y-3.5">
                            {footerLinks.programs.map((item) => (
                                <li key={item.coursePath} className="flex items-center justify-between gap-2">
                                    <Link
                                        to={item.coursePath}
                                        onClick={handleScrollTop}
                                        className="group flex items-center gap-2 text-sm font-semibold text-slate-300 transition-colors duration-200 hover:text-white min-w-0"
                                    >
                                        <FiArrowRight className="text-xs text-slate-400 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#F37021]" />
                                        <span className="truncate">{item.name}</span>
                                    </Link>

                                    <a
                                        href={item.pdfPath}
                                        download
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Download ${item.name} Syllabus PDF`}
                                        className="shrink-0 inline-flex items-center gap-1 rounded-md bg-sky-500/15 border border-sky-500/30 hover:bg-[#F37021] hover:border-[#F37021] hover:text-white px-2 py-0.5 text-[10px] font-black tracking-wider text-sky-300 uppercase transition-colors"
                                    >
                                        <FiDownload size={10} /> PDF
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ACADEMY LINKS */}
                    <div className="lg:col-span-2">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#F37021] mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2.5 after:left-0 after:w-8 after:h-[2px] after:bg-[#F37021]/60 after:rounded-full">
                            Academy
                        </h4>
                        <ul className="space-y-3.5">
                            {footerLinks.academy.map((item) => (
                                <li key={item.link}>
                                    <Link
                                        to={item.link}
                                        onClick={handleScrollTop}
                                        className="group flex items-center gap-2 text-sm font-semibold text-slate-300 transition-colors duration-200 hover:text-white"
                                    >
                                        <FiArrowRight className="text-xs text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#F37021]" />
                                        <span>{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* VISIT US CONTACT CARDS */}
                    <div className="space-y-5 lg:col-span-3">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#F37021] mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2.5 after:left-0 after:w-8 after:h-[2px] after:bg-[#F37021]/60 after:rounded-full">
                            Visit Hub
                        </h4>
                        <div className="space-y-3.5">
                            {/* Phone Card */}
                            <a
                                href="tel:+917282983335"
                                className="group flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-md transition-all duration-300 hover:border-[#F37021]/50 hover:bg-slate-800/70"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 border border-orange-500/25 text-[#F37021] transition-all duration-300 group-hover:bg-[#F37021] group-hover:text-white">
                                    <HiOutlinePhone className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Admissions Desk</p>
                                    <p className="text-sm font-bold text-slate-100 group-hover:text-white mt-0.5">+91 7282983335</p>
                                </div>
                            </a>

                            {/* Domain Email Card */}
                            <a
                                href="mailto:expertcomputeracademypatna@gmail.com"
                                className="group flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-md transition-all duration-300 hover:border-blue-500/50 hover:bg-slate-800/70 min-w-0"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/25 text-blue-300 transition-all duration-300 group-hover:bg-blue-500 group-hover:text-white">
                                    <HiOutlineMail className="text-xl" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Official Email</p>
                                    <p className="text-xs sm:text-sm font-bold text-slate-100 truncate group-hover:text-white mt-0.5">
                                    expertcomputeracademypatna@gmail.com
                                    </p>
                                </div>
                            </a>

                            {/* Location Card */}
                            <a
                                href={mapUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="group flex items-center gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-md transition-all duration-300 hover:border-teal-500/50 hover:bg-slate-800/70"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 border border-teal-500/25 text-teal-300 transition-all duration-300 group-hover:bg-teal-500 group-hover:text-white">
                                    <HiOutlineLocationMarker className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Boring Road Campus</p>
                                    <p className="text-xs sm:text-sm font-medium leading-snug text-slate-200 group-hover:text-white mt-0.5">
                                        Kumar Tower, 2nd Floor, Boring Road Crossing, Patna
                                    </p>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                {/* BOTTOM COPYRIGHT ROW */}
                <div className="mt-14 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-[11px] font-bold tracking-widest text-slate-400 text-center md:text-left uppercase">
                        © {new Date().getFullYear()} EXPERT COMPUTER ACADEMY. ALL RIGHTS RESERVED.
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-full">
                        Handcrafted for Bihar
                        <motion.span
                            animate={{ scale: [1, 1.25, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                            className="text-red-500 inline-block"
                        >
                            ❤️
                        </motion.span>
                    </div>
                </div>
            </div>
        </footer>
    );
}