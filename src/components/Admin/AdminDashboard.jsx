import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiUsers, FiMessageSquare, FiLogOut, FiActivity, FiX, FiMenu, FiSearch,
    FiCheckCircle, FiCreditCard, FiDollarSign, FiVideo, FiBookOpen,
    FiGrid, FiClock, FiShield, FiTag, FiChevronDown, FiZap, FiPhoneCall,
    FiAlertCircle, FiCpu, FiUserCheck, FiMessageCircle, FiFacebook, FiGlobe,
    FiEdit3, FiPlusCircle, FiUnlock, FiSend, FiTrendingUp, FiAward,
    FiDownload, FiPrinter, FiColumns, FiList,
    FiRefreshCw, FiPieChart, FiPower, FiUserX, FiUserPlus
} from 'react-icons/fi';
import {
    ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
    PieChart, Pie, Cell
} from 'recharts';

import apiClient from '../../services/apiClient.js';
import AdminAIBot from './AdminAIBot';
import { techCoursesData, universityPrograms } from '../../data/courses';
import AddLecture from '../Admin/AddLecture';
import AddMaterial from '../Admin/AddMaterial';
import BatchScheduler from '../Admin/BatchScheduler';
import QuizManager from '../Admin/QuizManager';
import WhatsAppLeads from '../Admin/WhatsAppLeads';
import AdminCertificates from '../Admin/AdminCertificates';

// --- SECURITY SANITIZERS ---
const escapeHtml = (str) =>
    String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

const sanitizeCsvCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return /^[=+\-@]/.test(str) ? `'${str}` : str;
};

const normalizeIndianPhone10 = (phone) => {
    const digits = String(phone ?? '').replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : digits;
};

// --- INDIAN CURRENCY NUMBER TO WORDS ---
const formatNumberToWords = (rawAmount) => {
    const amount = Math.round(Number(rawAmount) || 0);
    if (!amount || amount <= 0) return "Zero Rupees";
    const single = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const double = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    const formatTens = (num) => {
        if (num < 10) return single[num];
        if (num < 20) return double[num - 10];
        return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " " + single[num % 10] : "");
    };

    const convert = (num) => {
        if (num === 0) return "";
        if (num < 100) return formatTens(num);
        return single[Math.floor(num / 100)] + " Hundred" + (num % 100 !== 0 ? " " + formatTens(num % 100) : "");
    };

    let word = "";
    const crore = Math.floor(amount / 10000000);
    const lakh = Math.floor((amount % 10000000) / 100000);
    const thousand = Math.floor((amount % 100000) / 1000);
    const remainder = amount % 1000;

    if (crore > 0) word += convert(crore) + " Crore ";
    if (lakh > 0) word += convert(lakh) + " Lakh ";
    if (thousand > 0) word += convert(thousand) + " Thousand ";
    if (remainder > 0) word += convert(remainder);

    return word.trim() + " Rupees Only";
};

// --- RBAC PERMISSION MATRIX ---
const ROLE_PERMISSIONS = {
    founder: ['overview', 'ai-hub', 'logs', 'registrations', 'batches', 'lectures', 'materials', 'enquiries', 'whatsapp', 'coupons', 'quizzes', 'certificates', 'instructors'],
    admin: ['overview', 'ai-hub', 'registrations', 'batches', 'lectures', 'materials', 'enquiries', 'whatsapp', 'coupons', 'quizzes', 'certificates', 'instructors'],
    frontoffice: ['ai-hub', 'batches', 'lectures', 'materials', 'enquiries', 'whatsapp', 'quizzes', 'coupons', 'certificates'],
    accounts: ['ai-hub', 'registrations', 'batches', 'lectures', 'materials', 'whatsapp', 'coupons', 'quizzes', 'certificates']
};

const SidebarBtn = React.memo(({ active, onClick, icon, label, badge }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center justify-between px-3.5 py-3 sm:py-2.5 rounded-xl font-semibold text-xs transition-all group relative touch-manipulation
        ${active
                ? 'bg-[#F37021] text-white shadow-lg shadow-orange-950/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'}`}
    >
        <span className="flex items-center gap-3">
            <span className="text-base transition-transform group-hover:scale-110">{icon}</span>
            <span className="tracking-wide">{label}</span>
        </span>
        {badge > 0 && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'}`}>
                {badge}
            </span>
        )}
    </button>
));

export default function AdminDashboard() {
    const navigate = useNavigate();
    const token = localStorage.getItem("adminToken");
    const userRole = localStorage.getItem("userRole")?.toLowerCase() || 'admin';
    const userName = localStorage.getItem("adminName") || "Administrator";

    const hasAccess = useCallback(
        (tab) => !ROLE_PERMISSIONS[userRole] || ROLE_PERMISSIONS[userRole].includes(tab),
        [userRole]
    );

    const [activeTab, setActiveTab] = useState(() => {
        if (userRole === 'frontoffice') return 'enquiries';
        if (userRole === 'accounts') return 'registrations';
        return 'overview';
    });

    // Core Data State
    const [isLoading, setIsLoading] = useState(true);
    const [students, setStudents] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [selectedLogMonth, setSelectedLogMonth] = useState("all");
    const [availableLogMonths, setAvailableLogMonths] = useState([]);
    const [coupons, setCoupons] = useState([]);
    const [availableBatches, setAvailableBatches] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [apiLatency, setApiLatency] = useState("—");
    const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth < 640);

    // UI & Interaction State
    const [autoSync, setAutoSync] = useState(false);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [selectedEnquiries, setSelectedEnquiries] = useState([]);
    const [leadViewMode, setLeadViewMode] = useState('kanban');
    const [expandedStudent, setExpandedStudent] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [logoutModal, setLogoutModal] = useState(false);
    const [toast, setToast] = useState({ show: false, message: "" });
    const [isSendingReport, setIsSendingReport] = useState(false);

    // Search & Filters
    const [globalQuery, setGlobalQuery] = useState("");
    const [searchResults, setSearchResults] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterApproved, setFilterApproved] = useState("all");
    const [studentCourseFilter, setStudentCourseFilter] = useState("all");
    const [studentDueFilter, setStudentDueFilter] = useState("all");
    const [enquirySearchQuery, setEnquirySearchQuery] = useState("");
    const [enquiryStatusFilter, setEnquiryStatusFilter] = useState("pending");
    const [enquirySourceFilter, setEnquirySourceFilter] = useState("all");

    // Finance State
    const [finances, setFinances] = useState({ total: 0, pendingAdjustments: 0 });
    const [monthlyHistory, setMonthlyHistory] = useState({});
    const [selectedMonth, setSelectedMonth] = useState("");

    // Modals & Forms
    const [traceModal, setTraceModal] = useState({ show: false, phone: null, data: null, loading: false });
    const [paymentModal, setPaymentModal] = useState({ show: false, student: null, amount: "", mode: "Cash", transactionId: "", courseTitle: "" });
    const [batchModal, setBatchModal] = useState({ show: false, student: null, filteredBatches: [] });
    const [instructorModal, setInstructorModal] = useState(false);
    const [revokeModal, setRevokeModal] = useState({ show: false, instructor: null });
    const [instructorForm, setInstructorForm] = useState({
        name: "", subject: "", phone: "", email: "", qualification: "", experience: "",
        totalHours: 0, activeBatches: 0, status: "Active"
    });
    const [couponForm, setCouponForm] = useState({
        code: "", description: "", maxUsage: "", isActive: true,
        validFrom: "", validTo: "", courseCode: "ALL",
        discountType: "PERCENTAGE", discountValue: ""
    });

    const allCourses = useMemo(
        () => [...(techCoursesData || []), ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );
    const studentPhones = useMemo(
        () => new Set(students.map(s => normalizeIndianPhone10(s.phone)).filter(Boolean)),
        [students]
    );

    const pendingDiscountStudents = useMemo(
        () => students.filter(s => s.discountRequest?.status === 'PENDING'),
        [students]
    );

    // Responsive viewport listener for chart axes
    useEffect(() => {
        const handleResize = () => setIsMobileViewport(window.innerWidth < 640);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Escape key closes active modal/drawer
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') return;
            if (traceModal.show) setTraceModal({ show: false, phone: null, data: null, loading: false });
            else if (batchModal.show) setBatchModal({ show: false, student: null, filteredBatches: [] });
            else if (paymentModal.show) setPaymentModal({ show: false, student: null, amount: "", mode: "Cash", transactionId: "", courseTitle: "" });
            else if (instructorModal) setInstructorModal(false);
            else if (revokeModal.show) setRevokeModal({ show: false, instructor: null });
            else if (logoutModal) setLogoutModal(false);
            else if (isSidebarOpen) setIsSidebarOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [traceModal.show, batchModal.show, paymentModal.show, instructorModal, revokeModal.show, logoutModal, isSidebarOpen]);

    // Group audit logs by YYYY-MM (newest month first)
    const groupedAuditLogs = useMemo(() => {
        const groups = {};
        const sorted = [...auditLogs].sort(
            (a, b) => new Date(b.timestamp || b.createdAt || 0) - new Date(a.timestamp || a.createdAt || 0)
        );

        sorted.forEach(log => {
            const dateObj = new Date(log.timestamp || log.createdAt || Date.now());
            if (isNaN(dateObj.getTime())) return;

            const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
            const monthLabel = dateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' });

            if (!groups[monthKey]) {
                groups[monthKey] = { key: monthKey, label: monthLabel, logs: [] };
            }
            groups[monthKey].logs.push(log);
        });

        return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
    }, [auditLogs]);

    const triggerToast = useCallback((msg) => {
        setToast({ show: true, message: msg });
        setTimeout(() => setToast({ show: false, message: "" }), 3200);
    }, []);

    useEffect(() => {
        const onApiToast = (e) => triggerToast(e.detail);
        window.addEventListener('api-toast', onApiToast);
        return () => window.removeEventListener('api-toast', onApiToast);
    }, [triggerToast]);

    const handleLogout = useCallback(() => {
        setLogoutModal(false);
        localStorage.clear();
        sessionStorage.setItem("hasSeenLoader", "true");
        localStorage.setItem("hasSeenLoader", "true");
        navigate("/admin/login", { replace: true });
    }, [navigate]);

    const selectTab = useCallback((tab) => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
        setSelectedStudents([]);
        setSelectedEnquiries([]);
    }, []);

    // --- NORMALIZATION & LEDGER HELPERS ---
    const getNormalizedEnrollments = useCallback((student) => {
        const list = student.enrollments ? [...student.enrollments] : [];
        if (list.length === 0 && student.course) {
            list.push({
                course: student.course,
                courseFee: student.totalFee || 0,
                amountPaid: student.amountPaid || 0,
                paymentStatus: student.paymentStatus || (student.isApproved ? "VERIFIED" : "PENDING"),
                transactionId: student.transactionId || "UTR-LEGACY",
                enrolledAt: student.createdAt
            });
        }
        return list.map(en => {
            let verifiedItemPaid = 0;
            if (en.amountPaid !== undefined && en.amountPaid !== null && Number(en.amountPaid) !== 0) {
                verifiedItemPaid = Number(en.amountPaid);
            } else if (en.transactionId === student.transactionId || list.length === 1) {
                verifiedItemPaid = Number(student.amountPaid) || 0;
            }
            return {
                ...en,
                courseFee: Number(en.courseFee) || Number(student.totalFee) || 0,
                amountPaid: verifiedItemPaid,
                transactionId: en.transactionId || student.transactionId || "UTR-PENDING",
                enrolledAt: en.enrolledAt || student.createdAt
            };
        });
    }, []);

    const calculateAggregateLedger = useCallback((student) => {
        const enrolls = getNormalizedEnrollments(student);
        const total = enrolls.reduce((acc, curr) => acc + (Number(curr.courseFee) || 0), 0);
        const paid = enrolls.reduce((acc, curr) => acc + (Number(curr.amountPaid) || 0), 0);
        const due = total - paid;
        return { total, paid, due: due > 0 ? due : 0 };
    }, [getNormalizedEnrollments]);

    const analyzeFinances = useCallback((studentList) => {
        let grossTotal = 0;
        const history = {};
        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        let earliestDate = new Date();

        studentList.forEach(s => {
            getNormalizedEnrollments(s).forEach(en => {
                const dateObj = new Date(en.enrolledAt || s.createdAt);
                if (!isNaN(dateObj.getTime()) && dateObj < earliestDate) earliestDate = dateObj;
            });
        });

        let startYear = earliestDate.getFullYear();
        let startMonth = earliestDate.getMonth() + 1;
        while (startYear < now.getFullYear() || (startYear === now.getFullYear() && startMonth <= (now.getMonth() + 1))) {
            const monthKey = `${startYear}-${String(startMonth).padStart(2, '0')}`;
            history[monthKey] = { revenue: 0, enrollments: 0 };
            startMonth++;
            if (startMonth > 12) { startMonth = 1; startYear++; }
        }

        studentList.forEach(s => {
            getNormalizedEnrollments(s).forEach(en => {
                grossTotal += (Number(en.amountPaid) || 0);
                const dateObj = new Date(en.enrolledAt || s.createdAt);
                if (!isNaN(dateObj.getTime())) {
                    const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
                    if (history[monthKey] !== undefined) {
                        history[monthKey].revenue += (Number(en.amountPaid) || 0);
                        history[monthKey].enrollments += 1;
                    }
                }
            });
        });

        setMonthlyHistory(history);
        setFinances({
            total: grossTotal,
            pendingAdjustments: studentList.filter(s => s.discountRequest?.status === 'PENDING').length
        });
        setSelectedMonth(prev => prev || currentMonthKey);
    }, [getNormalizedEnrollments]);

    // --- MONTH-FILTERED AUDIT LOG FETCHER ---
    const fetchAuditLogs = useCallback(async (month = selectedLogMonth) => {
        if (!token || !hasAccess('logs')) return;
        try {
            const res = await apiClient.get(`/admin/audit-logs?month=${encodeURIComponent(month)}`);
            const rawLogs = res.data?.logs || (Array.isArray(res.data) ? res.data : []);
            setAuditLogs(Array.isArray(rawLogs) ? rawLogs : []);
            if (Array.isArray(res.data?.availableMonths)) {
                setAvailableLogMonths(res.data.availableMonths);
            }
        } catch (err) {
            console.error("Audit log fetch failed:", err.message);
        }
    }, [token, hasAccess, selectedLogMonth]);

    useEffect(() => {
        fetchAuditLogs(selectedLogMonth);
    }, [selectedLogMonth, fetchAuditLogs]);

    // --- PARALLELIZED DATA SYNC ---
    const fetchEverything = useCallback(async () => {
        if (!token) {
            navigate("/admin/login", { replace: true });
            return;
        }

        const latencyStart = performance.now();
        const safeGet = async (url) => {
            try {
                const res = await apiClient.get(url);
                return res.data.data || res.data.materials || res.data.coupons || res.data.logs || res.data;
            } catch {
                return [];
            }
        };

        try {
            const [batches, instData, sData, enqData, coupData] = await Promise.all([
                safeGet('/admin/batches/active'),
                hasAccess('instructors') ? safeGet('/admin/instructors') : Promise.resolve([]),
                hasAccess('registrations') ? safeGet('/admin/registrations') : Promise.resolve([]),
                hasAccess('enquiries') ? safeGet('/admin/enquiries') : Promise.resolve([]),
                hasAccess('coupons') ? safeGet('/admin/coupons') : Promise.resolve([])
            ]);

            setAvailableBatches(Array.isArray(batches) ? batches : []);
            if (hasAccess('instructors')) setInstructors(Array.isArray(instData) ? instData : []);
            if (hasAccess('registrations')) {
                const safeStudents = Array.isArray(sData) ? sData : [];
                setStudents(safeStudents);
                analyzeFinances(safeStudents);
            }
            if (hasAccess('enquiries')) setEnquiries(Array.isArray(enqData) ? enqData : []);
            if (hasAccess('coupons')) setCoupons(Array.isArray(coupData) ? coupData : []);

            setApiLatency(`${Math.round(performance.now() - latencyStart)}ms`);
        } finally {
            setIsLoading(false);
        }
    }, [token, navigate, hasAccess, analyzeFinances]);

    const refreshAllData = useCallback(async () => {
        await Promise.all([fetchEverything(), fetchAuditLogs(selectedLogMonth)]);
    }, [fetchEverything, fetchAuditLogs, selectedLogMonth]);

    useEffect(() => { fetchEverything(); }, [fetchEverything]);

    useEffect(() => {
        if (!autoSync) return;
        const interval = setInterval(refreshAllData, 30000);
        return () => clearInterval(interval);
    }, [autoSync, refreshAllData]);

    // --- GLOBAL SEARCH ---
    useEffect(() => {
        if (!globalQuery || globalQuery.trim().length < 2) {
            setSearchResults(null);
            return;
        }
        const timer = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await apiClient.get(`/admin/global-search?q=${encodeURIComponent(globalQuery.trim())}`);
                if (res.data.success) setSearchResults(res.data.results);
            } catch (err) {
                console.error("Global search failed:", err.message);
            } finally {
                setIsSearching(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [globalQuery]);

    // --- ML & ANALYTICS MEMOS ---
    const analyzeLead = useCallback((student) => {
        if (student.sentiment && student.conversionProbability) {
            return { sentiment: student.sentiment.toLowerCase(), probability: Number(student.conversionProbability) };
        }
        const ledger = calculateAggregateLedger(student);
        const enrolls = getNormalizedEnrollments(student);
        const daysActive = Math.floor((Date.now() - new Date(student.createdAt || Date.now()).getTime()) / 86400000);

        if (student.isApproved) return { sentiment: 'positive', probability: 100 };
        if (ledger.paid > 0 && ledger.due === 0) return { sentiment: 'positive', probability: 95 };
        if (ledger.paid > 0 && ledger.due > 0) return { sentiment: 'positive', probability: 75 };
        if (ledger.paid === 0 && enrolls.length > 0 && daysActive <= 3) return { sentiment: 'neutral', probability: 60 };
        if (ledger.paid === 0 && daysActive > 14) return { sentiment: 'negative', probability: 15 };
        return { sentiment: 'neutral', probability: 40 };
    }, [calculateAggregateLedger, getNormalizedEnrollments]);

    const mlOverviewStats = useMemo(() => {
        if (students.length === 0) return { avgProb: 0, positive: 0, neutral: 0, negative: 0, totalConvRate: 0 };
        let totalProb = 0, positive = 0, neutral = 0, negative = 0;
        students.forEach(s => {
            const analysis = analyzeLead(s);
            totalProb += analysis.probability;
            if (analysis.sentiment === 'positive') positive++;
            else if (analysis.sentiment === 'negative') negative++;
            else neutral++;
        });
        const totalNetwork = students.length + enquiries.length;
        return {
            avgProb: Math.round(totalProb / students.length),
            positive, neutral, negative,
            totalConvRate: totalNetwork > 0 ? ((students.length / totalNetwork) * 100).toFixed(1) : 0
        };
    }, [students, enquiries, analyzeLead]);

    const studentClusters = useMemo(() => {
        const clusters = { premium: 0, engaged: 0, atRisk: 0 };
        students.forEach(s => {
            const ledger = calculateAggregateLedger(s);
            if (ledger.paid >= 15000) clusters.premium++;
            else if (ledger.paid > 0 && ledger.due === 0) clusters.engaged++;
            else clusters.atRisk++;
        });
        return clusters;
    }, [students, calculateAggregateLedger]);

    const topCoursesData = useMemo(() => {
        const stats = {};
        students.forEach(student => {
            getNormalizedEnrollments(student).forEach(en => {
                if (!en.course) return;
                if (!stats[en.course]) stats[en.course] = { enrollments: 0, revenue: 0 };
                stats[en.course].enrollments += 1;
                stats[en.course].revenue += (Number(en.amountPaid) || 0);
            });
        });
        return Object.entries(stats)
            .map(([courseName, data]) => ({ courseName, ...data }))
            .sort((a, b) => b.enrollments - a.enrollments)
            .slice(0, 4);
    }, [students, getNormalizedEnrollments]);

    const freshLeadsCount = useMemo(
        () => enquiries.filter(e => !e.isContacted && !studentPhones.has(normalizeIndianPhone10(e.phone))).length,
        [enquiries, studentPhones]
    );

    // --- ACTIONS ---
    const handleOpenTracer = async (phone) => {
        setTraceModal({ show: true, phone, data: null, loading: true });
        try {
            const res = await apiClient.get(`/admin/trace/${encodeURIComponent(phone)}`);
            if (res.data.success) setTraceModal(prev => ({ ...prev, data: res.data.dossier, loading: false }));
        } catch {
            triggerToast("TRACE FAILED: RECORD NOT FOUND");
            setTraceModal({ show: false, phone: null, data: null, loading: false });
        }
    };

    const exportToCSV = (data, filename, columns) => {
        const header = columns.map(c => `"${sanitizeCsvCell(c.label)}"`).join(',');
        const rows = data.map(item => columns.map(c => `"${sanitizeCsvCell(c.accessor(item))}"`).join(','));
        const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        triggerToast(`EXPORTED ${data.length} ROWS TO CSV`);
    };

    const handlePrintReceipt = (student, enrollment) => {
        const printWindow = window.open('', '', 'width=800,height=600');
        if (!printWindow) return triggerToast("POPUP BLOCKED BY BROWSER");

        const amountNum = Number(enrollment.amountPaid || 0);
        printWindow.document.write(`
            <html><head><title>Payment Receipt</title><style>body{font-family:system-ui,sans-serif;padding:40px;color:#0f172a}.header{text-align:center;border-bottom:3px solid #F37021;padding-bottom:16px}.sub{font-size:12px;color:#475569;margin-top:4px}.content{margin-top:28px;line-height:1.9}.bold{font-weight:700}.amt{font-size:22px;color:#1A5F7A;font-weight:800}</style></head><body>
            <div class="header">
                <h1>EXPERT COMPUTER ACADEMY</h1>
                <div class="sub">Kumar Tower, 2nd Floor, Boring Road Crossing, Patna - 800001 • ISO 9001:2015 Certified</div>
                <p style="font-weight:700;margin-top:10px;text-transform:uppercase;letter-spacing:1px;">Official Payment Receipt</p>
            </div>
            <div class="content">
                <p><span class="bold">Date:</span> ${escapeHtml(new Date().toLocaleString())}</p>
                <p><span class="bold">Transaction Ref (UTR):</span> ${escapeHtml(enrollment.transactionId)}</p>
                <p><span class="bold">Student:</span> ${escapeHtml(student.name)} (${escapeHtml(student.phone)})</p>
                <p><span class="bold">Program:</span> ${escapeHtml(enrollment.course)}</p>
                <p><span class="bold">Amount Paid:</span> <span class="amt">INR ${amountNum.toLocaleString()}</span> (${escapeHtml(formatNumberToWords(amountNum))})</p>
                <p><span class="bold">Status:</span> ${escapeHtml(enrollment.paymentStatus)}</p>
            </div>
            <div style="margin-top:48px;font-size:11px;color:#64748b;text-align:center;">Computer-generated receipt • admissions@expertcomputeracademy.in</div>
            </body></html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
    };

    const handleBulkApprove = async () => {
        const results = await Promise.allSettled(
            selectedStudents.map(id => apiClient.patch(`/admin/registrations/${id}/grant-access`, {}))
        );
        const ok = results.filter(r => r.status === 'fulfilled').length;
        triggerToast(`APPROVED ${ok}/${selectedStudents.length} ACCOUNTS`);
        setSelectedStudents([]);
        refreshAllData();
    };

    const handleBulkMarkContacted = async () => {
        const results = await Promise.allSettled(
            selectedEnquiries.map(id => apiClient.patch(`/inquiry/${id}`, { isContacted: true, targetName: "Bulk Operation" }))
        );
        const ok = results.filter(r => r.status === 'fulfilled').length;
        triggerToast(`MARKED ${ok}/${selectedEnquiries.length} LEADS HANDLED`);
        setSelectedEnquiries([]);
        refreshAllData();
    };

    const handleApprovePayment = async (studentId, studentName, transactionId) => {
        try {
            await apiClient.patch(`/admin/approve-student/${studentId}`, { targetName: studentName, transactionId });
            await apiClient.patch(`/admin/registrations/${studentId}/grant-access`, {});
            triggerToast("PAYMENT VERIFIED");
            refreshAllData();
        } catch { triggerToast("VERIFICATION FAILED"); }
    };

    const handleForceUnlock = async (studentId) => {
        try {
            await apiClient.patch(`/admin/registrations/${studentId}/grant-access`, {});
            triggerToast("PORTAL ACCESS GRANTED");
            refreshAllData();
        } catch { triggerToast("PORTAL UNLOCK FAILED"); }
    };

    const handleAuthorizeBatch = async (studentId, batchId, studentName) => {
        if (!batchId) return;
        try {
            await apiClient.patch(`/admin/registrations/${studentId}/authorize-batch`, { batchId, targetName: studentName });
            triggerToast("STREAM AUTHORIZED");
            setBatchModal({ show: false, student: null, filteredBatches: [] });
            refreshAllData();
        } catch { triggerToast("AUTHORIZATION FAILED"); }
    };

    const generateLocalCashTxn = () => {
        const now = new Date();
        const year = now.getFullYear();
        const fy = now.getMonth() >= 3 ? `${year}-${(year + 1).toString().slice(-2)}` : `${year - 1}-${year.toString().slice(-2)}`;
        return `ECA/CASH/${fy}/${Math.floor(Math.random() * 900) + 100}`;
    };

    const handleLedgerSync = async (e) => {
        e.preventDefault();
        const { student, amount, mode, transactionId, courseTitle } = paymentModal;
        const amt = Number(amount);
        if (!amt || amt <= 0) return triggerToast("ENTER VALID AMOUNT");
        if (mode !== 'Cash' && !String(transactionId || '').trim()) {
            return triggerToast("ENTER TRANSACTION ID / UTR");
        }
        try {
            await apiClient.patch(`/admin/registrations/${student._id}/update-payment`, {
                courseTitle,
                amountPaid: amt,
                paymentLog: {
                    amount: amt,
                    mode,
                    transactionId: mode === 'Cash' ? (transactionId || generateLocalCashTxn()) : transactionId.trim(),
                    date: new Date()
                }
            });
            const ledger = calculateAggregateLedger(student);
            if (amt >= ledger.due && !student.isApproved) {
                await apiClient.patch(`/admin/registrations/${student._id}/grant-access`, {});
            }
            triggerToast("LEDGER SYNCED");
            setPaymentModal({ show: false, student: null, amount: "", mode: "Cash", transactionId: "", courseTitle: "" });
            refreshAllData();
        } catch { triggerToast("LEDGER SYNC FAILED"); }
    };

    const handleEnquiryStatusUpdate = async (id, currentStatus, studentName) => {
        try {
            await apiClient.patch(`/inquiry/${id}`, { isContacted: !currentStatus, targetName: studentName });
            triggerToast(!currentStatus ? "MARKED CONTACTED" : "REVERTED TO PENDING");
            refreshAllData();
        } catch { triggerToast("STATUS UPDATE FAILED"); }
    };

    const handleCreateCoupon = async (e) => {
        e.preventDefault();
        const newCode = (couponForm.code || "").toUpperCase().trim();
        if (!newCode) return triggerToast("ENTER A COUPON CODE");
        if (Number(couponForm.discountValue) <= 0) return triggerToast("ENTER VALID DISCOUNT");
        if (Number(couponForm.maxUsage) <= 0) return triggerToast("ENTER MAX USAGE");
        if (coupons.some(c => (c?.code || "").toUpperCase().trim() === newCode)) return triggerToast("COUPON CODE ALREADY EXISTS");

        try {
            await apiClient.post('/admin/coupons', {
                ...couponForm,
                code: newCode,
                description: couponForm.description.trim(),
                maxUsage: Number(couponForm.maxUsage),
                discountValue: Number(couponForm.discountValue),
                courseCode: couponForm.courseCode || "ALL"
            });
            triggerToast("COUPON DEPLOYED");
            setCouponForm({ code: "", description: "", maxUsage: "", isActive: true, validFrom: "", validTo: "", courseCode: "ALL", discountType: "PERCENTAGE", discountValue: "" });
            refreshAllData();
        } catch (err) {
            triggerToast(err.response?.data?.message?.toUpperCase() || "DEPLOYMENT FAILED");
        }
    };

    const handleToggleCoupon = async (id, currentStatus) => {
        try {
            await apiClient.patch(`/admin/coupons/${id}`, { isActive: !currentStatus });
            triggerToast(!currentStatus ? "COUPON ACTIVATED" : "COUPON DEACTIVATED");
            refreshAllData();
        } catch { triggerToast("TOGGLE FAILED"); }
    };

    const handleAddInstructor = async (e) => {
        e.preventDefault();
        try {
            await apiClient.post('/admin/instructors', instructorForm);
            triggerToast("INSTRUCTOR ONBOARDED");
            setInstructorModal(false);
            setInstructorForm({
                name: "", subject: "", phone: "", email: "", qualification: "", experience: "",
                totalHours: 0, activeBatches: 0, status: "Active"
            });
            refreshAllData();
        } catch { triggerToast("FAILED TO ADD INSTRUCTOR"); }
    };

    const handleToggleInstructorStatus = async (id, currentStatus) => {
        try {
            await apiClient.patch(`/admin/instructors/${id}`, { status: currentStatus === 'Active' ? 'On Leave' : 'Active' });
            triggerToast("FACULTY STATUS UPDATED");
            refreshAllData();
        } catch { triggerToast("UPDATE FAILED"); }
    };

    const handleRevokeInstructor = async () => {
        if (!revokeModal.instructor) return;
        try {
            await apiClient.patch(`/admin/instructors/${revokeModal.instructor._id}/revoke`);
            triggerToast(`ID REVOKED: ${revokeModal.instructor.name.toUpperCase()}`);
            setRevokeModal({ show: false, instructor: null });
            refreshAllData();
        } catch {
            triggerToast("FAILED TO REVOKE FACULTY ID");
        }
    };

    const handleSendReport = async () => {
        setIsSendingReport(true);
        try {
            await apiClient.post('/admin/reports/dispatch-founder-report', {
                targetMonth: selectedMonth,
                totalRevenue: monthlyHistory[selectedMonth]?.revenue || 0,
                topCourses: topCoursesData,
                totalStudents: students.length,
                pendingQueue: finances.pendingAdjustments
            });
            triggerToast("REPORT DISPATCHED TO FOUNDER");
        } catch { triggerToast("FAILED TO DISPATCH REPORT"); }
        finally { setIsSendingReport(false); }
    };

    const isCourseBatchMatch = useCallback((courseName, batchCourseId, batchCourseName) => {
        if (!courseName) return false;
        const cName = courseName.toLowerCase();
        const bId = (batchCourseId || "").toLowerCase();
        const bName = (batchCourseName || "").toLowerCase();
        if (cName.includes("tally") && (bId.includes("tally") || bName.includes("tally"))) return true;
        if ((cName.includes("gen-ai") || cName.includes("generative ai")) && (bId.includes("gen-ai") || bId.includes("generative"))) return true;
        if (cName.includes("java") && (bId.includes("java") || bName.includes("java"))) return true;
        if (cName.includes("adca") && (bId.includes("adca") || bName.includes("adca"))) return true;
        if (cName.includes("dca") && !cName.includes("adca") && (bId.includes("dca") || bName.includes("dca"))) return true;
        const cleanCourse = cName.replace(/[^a-z0-9]/g, "");
        const cleanBatchId = bId.replace(/[^a-z0-9]/g, "");
        const cleanBatchName = bName.replace(/[^a-z0-9]/g, "");
        return (cleanBatchId.length > 2 && (cleanCourse.includes(cleanBatchId) || cleanBatchId.includes(cleanCourse))) ||
               (cleanBatchName.length > 2 && (cleanCourse.includes(cleanBatchName) || cleanBatchName.includes(cleanCourse)));
    }, []);

    const getEnquiryAIScore = useCallback((enquiry) => {
        const hasCourse = enquiry.course && enquiry.course !== "General Inquiry";
        const messageLength = enquiry.message ? enquiry.message.length : 0;
        const daysOld = Math.floor((Date.now() - new Date(enquiry.createdAt).getTime()) / 86400000);
        let base = 65 + (hasCourse ? 20 : 0) + (messageLength > 20 ? 10 : 0) - (daysOld * 3);
        return Math.max(15, Math.min(98, base));
    }, []);

    const renderSourceBadge = (src) => {
        const norm = src?.toLowerCase() || "";
        if (norm.includes("bot") || norm.includes("ai")) return <span className="px-2 py-0.5 bg-sky-500/10 text-sky-400 rounded-md font-bold text-[10px] border border-sky-500/20 inline-flex items-center gap-1 shrink-0"><FiMessageCircle size={10} /> AI Bot</span>;
        if (norm.includes("facebook") || norm.includes("meta")) return <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md font-bold text-[10px] border border-indigo-500/20 inline-flex items-center gap-1 shrink-0"><FiFacebook size={10} /> Meta</span>;
        return <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-md font-bold text-[10px] border border-emerald-500/20 inline-flex items-center gap-1 shrink-0"><FiGlobe size={10} /> Web</span>;
    };

    // --- OVERVIEW TAB ---
    const renderOverview = () => {
        const currentRevenue = selectedMonth && monthlyHistory[selectedMonth] ? monthlyHistory[selectedMonth].revenue : 0;
        let [y, m] = selectedMonth ? selectedMonth.split('-').map(Number) : [2026, 1];
        m -= 1; if (m === 0) { m = 12; y -= 1; }
        const prevRevenue = monthlyHistory[`${y}-${String(m).padStart(2, '0')}`]?.revenue || 0;
        const COLORS = ['#F37021', '#1A5F7A', '#10b981', '#f59e0b'];
        const canViewMarket = userRole === 'admin' || userRole === 'founder';

        return (
            <div className="space-y-5 sm:space-y-6">
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
                    <div className="col-span-2 sm:col-span-1 bg-gradient-to-br from-[#1A5F7A] to-[#0D1526] p-5 sm:p-6 rounded-2xl border border-slate-700/60 border-b-4 border-b-[#F37021] relative overflow-hidden">
                        <FiDollarSign className="absolute -right-2 -bottom-2 text-6xl sm:text-7xl opacity-10" />
                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-300 uppercase tracking-wider">Gross Collection</p>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-1">₹{finances.total.toLocaleString()}</div>
                        <p className="text-[10px] text-orange-300 font-semibold mt-1 truncate">{formatNumberToWords(finances.total)}</p>
                    </div>

                    <div className="col-span-2 sm:col-span-1 bg-[#0D1526] p-5 sm:p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">Monthly</span>
                            <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="text-xs font-bold bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 outline-none focus:border-[#F37021]">
                                {Object.keys(monthlyHistory).sort().reverse().map(mKey => <option key={mKey} value={mKey}>{mKey}</option>)}
                            </select>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-2">₹{currentRevenue.toLocaleString()}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                            Prev: <span className={currentRevenue >= prevRevenue ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>₹{prevRevenue.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="bg-[#0D1526] p-4 sm:p-6 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="p-2.5 sm:p-3.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20 w-fit"><FiUsers size={20} /></div>
                        <div>
                            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">Students</p>
                            <div className="text-xl sm:text-2xl font-black text-white mt-0.5">{students.length}</div>
                            <p className="text-[10px] text-emerald-400 font-semibold">{mlOverviewStats.totalConvRate}% Conv.</p>
                        </div>
                    </div>

                    <div className="bg-[#0D1526] p-4 sm:p-6 rounded-2xl border border-red-500/30 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="p-2.5 sm:p-3.5 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20 w-fit"><FiAlertCircle size={20} /></div>
                        <div>
                            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">Alerts</p>
                            <div className="text-xl sm:text-2xl font-black text-red-400 mt-0.5">{finances.pendingAdjustments}</div>
                            <p className="text-[10px] text-slate-400 font-semibold">{freshLeadsCount} Fresh Leads</p>
                        </div>
                    </div>
                </div>

                {/* Pending Discount Adjustments Queue */}
                {pendingDiscountStudents.length > 0 && hasAccess('registrations') && (
                    <div className="bg-[#0D1526] rounded-2xl p-4 sm:p-5 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3">
                            <div className="p-2.5 bg-amber-500/15 text-amber-400 rounded-xl border border-amber-500/30 shrink-0">
                                <FiAlertCircle size={18} />
                            </div>
                            <div>
                                <h4 className="text-xs sm:text-sm font-bold text-white">
                                    {pendingDiscountStudents.length} Pending Fee Adjustment Request(s)
                                </h4>
                                <p className="text-[11px] text-slate-300 mt-0.5">
                                    Students awaiting verification: {pendingDiscountStudents.map(s => s.name).join(', ')}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setStudentDueFilter('due');
                                selectTab('registrations');
                            }}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-colors"
                        >
                            Review Accounts
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
                    <div className="lg:col-span-2 bg-[#0D1526] rounded-2xl p-4 sm:p-6 border border-slate-800/80">
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                            <div>
                                <h4 className="font-bold text-white text-sm flex items-center gap-2"><FiTrendingUp className="text-[#F37021]" /> Revenue & Enrollments</h4>
                                <p className="text-[11px] text-slate-400">Monthly collections vs. student volume</p>
                            </div>
                            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">API: {apiLatency}</span>
                        </div>
                        <div className="h-52 sm:h-60 w-full">
                            {Object.keys(monthlyHistory).length > 0 ? (() => {
                                const chartData = Object.entries(monthlyHistory).sort(([a], [b]) => a.localeCompare(b)).map(([monthStr, data]) => {
                                    const [year, monthNum] = monthStr.split('-');
                                    const date = new Date(year, parseInt(monthNum, 10) - 1);
                                    return {
                                        monthLabel: date.toLocaleString('en-US', { month: 'short', year: '2-digit' }),
                                        revenue: data.revenue,
                                        enrollments: data.enrollments
                                    };
                                });
                                return (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#F37021" stopOpacity={0.35} />
                                                    <stop offset="95%" stopColor="#F37021" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                            <XAxis dataKey="monthLabel" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis yAxisId="left" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                            <YAxis yAxisId="right" orientation="right" stroke="#38bdf8" fontSize={10} tickLine={false} axisLine={false} hide={isMobileViewport} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px', fontSize: '12px' }} />
                                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                                            <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#F37021" strokeWidth={2.5} fill="url(#revGrad)" />
                                            <Line yAxisId="right" type="monotone" dataKey="enrollments" name="Enrollments" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                );
                            })() : <div className="h-full flex items-center justify-center text-slate-500 text-xs">No revenue telemetry yet.</div>}
                        </div>
                    </div>

                    <div className="bg-[#0D1526] rounded-2xl p-5 sm:p-6 border border-slate-800/80 flex flex-col justify-between">
                        <div>
                            <h4 className="font-bold text-white text-sm flex items-center gap-2"><FiCpu className="text-[#F37021]" /> Lead Sentiment</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">AI & payment-weighted intent</p>
                        </div>
                        <div className="space-y-4 my-5">
                            {[
                                { label: 'Hot / Positive', count: mlOverviewStats.positive, color: 'bg-emerald-500', text: 'text-emerald-400' },
                                { label: 'Evaluating', count: mlOverviewStats.neutral, color: 'bg-slate-400', text: 'text-slate-300' },
                                { label: 'At Risk / Stale', count: mlOverviewStats.negative, color: 'bg-red-500', text: 'text-red-400' }
                            ].map((row, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                                        <span className="text-slate-300">{row.label}</span>
                                        <span className={row.text}>{row.count}</span>
                                    </div>
                                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                                        <div className={`${row.color} h-full rounded-full transition-all`} style={{ width: `${students.length ? (row.count / students.length) * 100 : 0}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Intent</span>
                                <div className="text-xl font-black text-[#F37021]">{mlOverviewStats.avgProb}%</div>
                            </div>
                            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Batches</span>
                                <div className="text-xl font-black text-sky-400">{availableBatches.length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {canViewMarket && (
                    <div className="bg-[#0D1526] rounded-2xl p-5 sm:p-6 border border-slate-800/80">
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-5 pb-4 border-b border-slate-800">
                            <div>
                                <h4 className="font-bold text-white text-sm flex items-center gap-2"><FiAward className="text-[#F37021]" /> Top Programs</h4>
                                <p className="text-[11px] text-slate-400">Highest revenue-generating courses</p>
                            </div>
                            <button onClick={handleSendReport} disabled={isSendingReport} className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50 touch-manipulation">
                                <FiSend /> {isSendingReport ? "Sending..." : "Email Founder Report"}
                            </button>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {topCoursesData.map((course, idx) => (
                                    <div key={idx} className="p-4 bg-slate-900/70 rounded-xl border border-slate-800 flex flex-col justify-between">
                                        <h5 className="font-bold text-white text-xs">{course.courseName}</h5>
                                        <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-end">
                                            <div><span className="text-[10px] text-slate-500 block">Enrollments</span><span className="font-black text-[#F37021] text-lg">{course.enrollments}</span></div>
                                            <div className="text-right"><span className="text-[10px] text-slate-500 block">Revenue</span><span className="font-black text-white text-lg">₹{course.revenue.toLocaleString()}</span></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-slate-900/70 rounded-xl border border-slate-800 p-4 flex flex-col items-center justify-center min-h-[190px]">
                                {topCoursesData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={180}>
                                        <PieChart>
                                            <Pie data={topCoursesData} cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={4} dataKey="revenue">
                                                {topCoursesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }} formatter={(v) => `₹${v.toLocaleString()}`} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : <span className="text-xs text-slate-500">No course data</span>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // --- STUDENT REGISTRY TAB ---
    const renderRegistry = () => {
        const filteredStudents = students.filter(s => {
            const matchSearch = s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.phone?.includes(searchQuery);
            const matchStatus = filterApproved === "all" ? true : filterApproved === "approved" ? s.isApproved : !s.isApproved;
            const matchCourse = studentCourseFilter === "all" ? true : s.enrollments?.some(e => e.course === studentCourseFilter) || s.course === studentCourseFilter;
            const matchDue = studentDueFilter === "all" ? true : calculateAggregateLedger(s).due > 0;
            return matchSearch && matchStatus && matchCourse && matchDue;
        }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        const handleCSVExport = () => {
            exportToCSV(filteredStudents, 'Student_Registry', [
                { label: 'Name', accessor: s => s.name || 'N/A' },
                { label: 'Phone', accessor: s => s.phone || 'N/A' },
                { label: 'Aadhaar Status', accessor: s => s.aadhaarNo || s.aadhar ? '[Aadhaar Redacted]' : 'Pending' },
                { label: 'Status', accessor: s => s.isApproved ? 'Approved' : 'Pending' },
                { label: 'Total Paid', accessor: s => calculateAggregateLedger(s).paid },
                { label: 'Total Due', accessor: s => calculateAggregateLedger(s).due }
            ]);
        };

        return (
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 sm:max-w-md">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input type="text" placeholder="Search name or phone..." className="w-full pl-10 pr-4 py-2.5 bg-[#0D1526] border border-slate-800 text-white rounded-xl text-base sm:text-xs outline-none focus:border-[#F37021]" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 sm:flex items-center gap-2">
                        <select className="bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none" value={studentDueFilter} onChange={e => setStudentDueFilter(e.target.value)}>
                            <option value="all">All Finances</option><option value="due">Pending Dues</option>
                        </select>
                        <select className="bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none" value={filterApproved} onChange={e => setFilterApproved(e.target.value)}>
                            <option value="all">All Status</option><option value="approved">Active</option><option value="pending">Inactive</option>
                        </select>
                        <select className="bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none sm:max-w-[160px]" value={studentCourseFilter} onChange={e => setStudentCourseFilter(e.target.value)}>
                            <option value="all">All Courses</option>
                            {allCourses.map(c => <option key={c.id || c.title} value={c.title}>{c.title}</option>)}
                        </select>
                        <button onClick={handleCSVExport} className="flex items-center justify-center gap-1.5 p-2.5 bg-[#0D1526] border border-slate-800 text-[#F37021] rounded-xl hover:bg-[#F37021] hover:text-white transition-all text-xs font-bold touch-manipulation" title="Export CSV">
                            <FiDownload size={15} /> <span className="sm:hidden">Export CSV</span>
                        </button>
                    </div>
                </div>

                {/* MOBILE CARD LIST */}
                <div className="md:hidden space-y-3">
                    {filteredStudents.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 text-xs bg-[#0D1526] rounded-2xl border border-slate-800">No students match current filters.</div>
                    ) : filteredStudents.map(student => {
                        const ledger = calculateAggregateLedger(student);
                        const enrollments = getNormalizedEnrollments(student);
                        const isExpanded = expandedStudent === student._id;
                        const matchingBatches = availableBatches.filter(b => enrollments.some(en => isCourseBatchMatch(en.course, b.courseId, b.courseName)));

                        return (
                            <div key={student._id} className="bg-[#0D1526] rounded-2xl border border-slate-800/90 p-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-2.5">
                                        <input type="checkbox" checked={selectedStudents.includes(student._id)} onChange={() => setSelectedStudents(prev => prev.includes(student._id) ? prev.filter(id => id !== student._id) : [...prev, student._id])} className="accent-[#F37021] mt-1 w-4 h-4" />
                                        <div>
                                            <div className="font-bold text-white text-sm">{student.name}</div>
                                            <div className="text-xs text-slate-400 mt-0.5">{student.phone} • {enrollments.length} course(s)</div>
                                        </div>
                                    </div>
                                    {student.isApproved ? (
                                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">Active</span>
                                    ) : (
                                        <button onClick={() => handleForceUnlock(student._id)} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold inline-flex items-center gap-1 touch-manipulation">
                                            <FiUnlock size={10} /> Unlock
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center justify-between bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 text-xs">
                                    <div>
                                        <span className="text-[10px] text-slate-500 block">Paid / Total</span>
                                        <span className="font-bold text-white">₹{ledger.paid.toLocaleString()} / ₹{ledger.total.toLocaleString()}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] text-slate-500 block">Balance</span>
                                        <span className={`font-bold ${ledger.due > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {ledger.due > 0 ? `Due ₹${ledger.due.toLocaleString()}` : 'Cleared'}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 gap-2 pt-1">
                                    <button onClick={() => handleOpenTracer(student.phone)} className="py-2 rounded-xl bg-orange-500/10 text-[#F37021] text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation"><FiCpu size={13} /> Trace</button>
                                    <button onClick={() => setBatchModal({ show: true, student, filteredBatches: matchingBatches })} className="py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation"><FiUserCheck size={13} /> Batch</button>
                                    <button onClick={() => setPaymentModal({ show: true, student, amount: "", mode: "Cash", transactionId: generateLocalCashTxn(), courseTitle: enrollments[0]?.course || "" })} className="py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation"><FiCreditCard size={13} /> Pay</button>
                                    <button onClick={() => setExpandedStudent(isExpanded ? null : student._id)} className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation ${isExpanded ? 'bg-[#F37021] text-white' : 'bg-slate-900 border border-slate-800 text-slate-200'}`}>
                                        <FiChevronDown size={14} className={isExpanded ? 'rotate-180 transition-transform' : 'transition-transform'} /> Info
                                    </button>
                                </div>

                                {isExpanded && (
                                    <div className="pt-2 border-t border-slate-800 space-y-2">
                                        {enrollments.map((en, i) => (
                                            <div key={i} className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                                                <div className="font-bold text-white">{en.course}</div>
                                                <div className="text-[11px] text-slate-400">UTR: {en.transactionId} • <span className="text-sky-400">{en.paymentStatus}</span></div>
                                                <div className="flex items-center justify-between pt-1">
                                                    <span className="font-bold text-white">₹{en.amountPaid.toLocaleString()} / ₹{en.courseFee.toLocaleString()}</span>
                                                    {['PENDING', 'PARTIALLY_PAID'].includes(en.paymentStatus?.toUpperCase()) ? (
                                                        <button onClick={() => handleApprovePayment(student._id, student.name, en.transactionId)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[11px] font-bold">Verify</button>
                                                    ) : (
                                                        <button onClick={() => handlePrintReceipt(student, en)} className="px-3 py-1.5 bg-slate-800 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"><FiPrinter size={12} /> Receipt</button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* DESKTOP TABLE */}
                <div className="hidden md:block bg-[#0D1526] rounded-2xl border border-slate-800/80 overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-xs">
                        <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                            <tr>
                                <th className="p-4 w-10 text-center">
                                    <input type="checkbox" checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0} onChange={() => setSelectedStudents(selectedStudents.length === filteredStudents.length ? [] : filteredStudents.map(s => s._id))} className="accent-[#F37021]" />
                                </th>
                                <th className="p-4">Student</th>
                                <th>Ledger</th>
                                <th>Portal</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {filteredStudents.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No students match current filters.</td></tr>
                            ) : filteredStudents.map(student => {
                                const ledger = calculateAggregateLedger(student);
                                const enrollments = getNormalizedEnrollments(student);
                                const isExpanded = expandedStudent === student._id;
                                const matchingBatches = availableBatches.filter(b => enrollments.some(en => isCourseBatchMatch(en.course, b.courseId, b.courseName)));

                                return (
                                    <React.Fragment key={student._id}>
                                        <tr className="hover:bg-slate-900/50 transition-colors">
                                            <td className="p-4 text-center">
                                                <input type="checkbox" checked={selectedStudents.includes(student._id)} onChange={() => setSelectedStudents(prev => prev.includes(student._id) ? prev.filter(id => id !== student._id) : [...prev, student._id])} className="accent-[#F37021]" />
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-white text-sm">{student.name}</span>
                                                    <button onClick={() => handleOpenTracer(student.phone)} className="px-2 py-0.5 bg-orange-500/10 text-[#F37021] rounded text-[10px] font-bold hover:bg-[#F37021] hover:text-white transition-all">Trace</button>
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-0.5">
                                                    {student.phone} • {enrollments.length} course(s) • {student.aadhaarNo || student.aadhar ? "[Aadhaar Redacted]" : "KYC Pending"}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="font-bold text-white">₹{ledger.paid.toLocaleString()} <span className="text-slate-500 font-normal">/ ₹{ledger.total.toLocaleString()}</span></div>
                                                <div className={`text-[11px] font-bold ${ledger.due > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                    {ledger.due > 0 ? `Due: ₹${ledger.due.toLocaleString()}` : 'Cleared'}
                                                </div>
                                            </td>
                                            <td>
                                                {student.isApproved ? (
                                                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">Active</span>
                                                ) : (
                                                    <button onClick={() => handleForceUnlock(student._id)} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-[#F37021] hover:text-white text-[10px] font-bold inline-flex items-center gap-1 transition-all">
                                                        <FiUnlock size={10} /> Unlock
                                                    </button>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button onClick={() => setExpandedStudent(isExpanded ? null : student._id)} className={`p-2 rounded-lg border transition-all ${isExpanded ? 'bg-[#F37021] text-white border-orange-500 rotate-180' : 'bg-slate-900 text-slate-300 border-slate-700'}`}><FiChevronDown size={14} /></button>
                                                    <button onClick={() => setBatchModal({ show: true, student, filteredBatches: matchingBatches })} className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-[#1A5F7A] hover:text-white" title="Assign Batch"><FiUserCheck size={14} /></button>
                                                    <button onClick={() => setPaymentModal({ show: true, student, amount: "", mode: "Cash", transactionId: generateLocalCashTxn(), courseTitle: enrollments[0]?.course || "" })} className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-[#1A5F7A] hover:text-white" title="Record Payment"><FiCreditCard size={14} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr>
                                                <td colSpan="5" className="bg-slate-950/60 p-4 space-y-2">
                                                    {enrollments.map((en, i) => (
                                                        <div key={i} className="bg-[#0D1526] p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                                            <div>
                                                                <div className="font-bold text-white">{en.course}</div>
                                                                <div className="text-[11px] text-slate-400">UTR: {en.transactionId} • Status: <span className="text-sky-400">{en.paymentStatus}</span></div>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-bold text-white">₹{en.amountPaid.toLocaleString()} / ₹{en.courseFee.toLocaleString()}</span>
                                                                {['PENDING', 'PARTIALLY_PAID'].includes(en.paymentStatus?.toUpperCase()) ? (
                                                                    <button onClick={() => handleApprovePayment(student._id, student.name, en.transactionId)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[11px] font-bold hover:bg-emerald-500">Verify</button>
                                                                ) : (
                                                                    <button onClick={() => handlePrintReceipt(student, en)} className="px-3 py-1.5 bg-slate-800 text-white rounded-lg text-[11px] font-bold hover:bg-slate-700 inline-flex items-center gap-1"><FiPrinter size={12} /> Receipt</button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {selectedStudents.length > 0 && (
                    <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 bg-[#F37021] text-white px-5 py-3 rounded-full shadow-2xl font-bold text-xs flex items-center gap-4 z-[999] whitespace-nowrap">
                        <span>{selectedStudents.length} selected</span>
                        <button onClick={handleBulkApprove} className="underline hover:text-amber-100">Approve All</button>
                        <button onClick={() => setSelectedStudents([])}><FiX size={16} /></button>
                    </div>
                )}
            </div>
        );
    };

    // --- WEB LEADS TAB ---
    const renderEnquiries = () => {
        const filtered = enquiries.filter(item => {
            const isConverted = studentPhones.has(normalizeIndianPhone10(item.phone));
            const matchSearch = item.name?.toLowerCase().includes(enquirySearchQuery.toLowerCase()) || item.phone?.includes(enquirySearchQuery);
            const matchStatus = enquiryStatusFilter === "all" ? true :
                enquiryStatusFilter === "converted" ? isConverted :
                    enquiryStatusFilter === "contacted" ? (item.isContacted && !isConverted) : (!item.isContacted && !isConverted);
            const matchSource = enquirySourceFilter === "all" ? true : item.source?.toLowerCase().includes(enquirySourceFilter);
            return matchSearch && matchStatus && matchSource;
        }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        const handleLeadsExport = () => {
            exportToCSV(filtered, 'Web_Leads', [
                { label: 'Name', accessor: l => l.name || 'N/A' },
                { label: 'Phone', accessor: l => l.phone || 'N/A' },
                { label: 'Course Interest', accessor: l => l.course || 'General Inquiry' },
                { label: 'Source', accessor: l => l.source || 'Website' },
                { label: 'Status', accessor: l => studentPhones.has(normalizeIndianPhone10(l.phone)) ? 'Converted' : l.isContacted ? 'Handled' : 'Fresh' },
                { label: 'Date', accessor: l => new Date(l.createdAt || Date.now()).toLocaleDateString() }
            ]);
        };

        return (
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 sm:max-w-md">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input type="text" placeholder="Search leads..." className="w-full pl-10 pr-4 py-2.5 bg-[#0D1526] border border-slate-800 text-white rounded-xl text-base sm:text-xs outline-none focus:border-[#F37021]" value={enquirySearchQuery} onChange={e => setEnquirySearchQuery(e.target.value)} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="bg-[#0D1526] p-1 rounded-xl border border-slate-800 hidden md:flex">
                            <button onClick={() => setLeadViewMode('kanban')} className={`p-1.5 rounded-lg ${leadViewMode === 'kanban' ? 'bg-[#1A5F7A] text-white' : 'text-slate-400'}`}><FiColumns size={15} /></button>
                            <button onClick={() => setLeadViewMode('table')} className={`p-1.5 rounded-lg ${leadViewMode === 'table' ? 'bg-[#1A5F7A] text-white' : 'text-slate-400'}`}><FiList size={15} /></button>
                        </div>
                        <select className="flex-1 sm:flex-none bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none" value={enquiryStatusFilter} onChange={e => setEnquiryStatusFilter(e.target.value)}>
                            <option value="all">All Status</option><option value="pending">Fresh</option><option value="contacted">Handled</option><option value="converted">Converted</option>
                        </select>
                        <select className="flex-1 sm:flex-none bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none" value={enquirySourceFilter} onChange={e => setEnquirySourceFilter(e.target.value)}>
                            <option value="all">All Sources</option><option value="bot">AI Bot</option><option value="facebook">Meta</option><option value="web">Web</option>
                        </select>
                        <button onClick={handleLeadsExport} className="p-2.5 bg-[#0D1526] border border-slate-800 text-[#F37021] rounded-xl hover:bg-[#F37021] hover:text-white transition-all touch-manipulation" title="Export Leads CSV">
                            <FiDownload size={15} />
                        </button>
                    </div>
                </div>

                {leadViewMode === 'table' ? (
                    <div className="hidden md:block bg-[#0D1526] rounded-2xl border border-slate-800/80 overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-xs">
                            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                                <tr>
                                    <th className="p-4 w-10 text-center"><input type="checkbox" checked={selectedEnquiries.length === filtered.length && filtered.length > 0} onChange={() => setSelectedEnquiries(selectedEnquiries.length === filtered.length ? [] : filtered.map(e => e._id))} className="accent-[#F37021]" /></th>
                                    <th className="p-4">Lead</th><th>Inquiry</th><th>Source</th><th className="p-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {filtered.map(item => {
                                    const isConverted = studentPhones.has(normalizeIndianPhone10(item.phone));
                                    return (
                                        <tr key={item._id} className="hover:bg-slate-900/50">
                                            <td className="p-4 text-center"><input type="checkbox" checked={selectedEnquiries.includes(item._id)} onChange={() => setSelectedEnquiries(prev => prev.includes(item._id) ? prev.filter(id => id !== item._id) : [...prev, item._id])} className="accent-[#F37021]" /></td>
                                            <td className="p-4">
                                                <div className="font-bold text-white">{item.name}</div>
                                                <div className="text-[11px] text-slate-400">{item.phone}</div>
                                            </td>
                                            <td className="max-w-xs truncate text-slate-300">{item.message || item.course || 'General Inquiry'}</td>
                                            <td>{renderSourceBadge(item.source)}</td>
                                            <td className="p-4 text-right">
                                                {isConverted ? (
                                                    <span className="text-sky-400 font-bold text-[11px]">Converted</span>
                                                ) : (
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            onClick={() => navigate(`/registration?course=${encodeURIComponent(item.course || '')}`, { state: { prefillCourse: item.course } })}
                                                            className="px-2.5 py-1.5 rounded-lg bg-orange-500/10 text-[#F37021] hover:bg-[#F37021] hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                                                            title="Open Admission Form"
                                                        >
                                                            <FiUserPlus size={12} /> Enroll
                                                        </button>
                                                        <button onClick={() => handleEnquiryStatusUpdate(item._id, item.isContacted, item.name)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${item.isContacted ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-emerald-600 hover:text-white'}`}>
                                                            {item.isContacted ? 'Contacted' : 'Mark Handled'}
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : null}

                {/* KANBAN / MOBILE STACK */}
                <div className={`${leadViewMode === 'table' ? 'md:hidden' : ''} grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5`}>
                    {[
                        { title: 'Fresh Leads', dot: 'bg-red-500', items: filtered.filter(e => !e.isContacted && !studentPhones.has(normalizeIndianPhone10(e.phone))), canMark: true },
                        { title: 'Handled', dot: 'bg-emerald-500', items: filtered.filter(e => e.isContacted && !studentPhones.has(normalizeIndianPhone10(e.phone))), canMark: true },
                        { title: 'Converted', dot: 'bg-sky-500', items: filtered.filter(e => studentPhones.has(normalizeIndianPhone10(e.phone))), canMark: false }
                    ].map((col, idx) => (
                        <div key={idx} className="bg-[#0D1526]/70 rounded-2xl p-4 border border-slate-800/80 md:min-h-[420px]">
                            <div className="flex justify-between items-center pb-3 mb-3 border-b border-slate-800">
                                <span className="text-xs font-bold text-white flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${col.dot}`} /> {col.title}</span>
                                <span className="text-[11px] font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded">{col.items.length}</span>
                            </div>
                            <div className="space-y-3">
                                {col.items.length === 0 ? (
                                    <div className="text-center text-[11px] text-slate-500 py-4">No leads</div>
                                ) : col.items.map(item => {
                                    const waNumber = normalizeIndianPhone10(item.phone);
                                    return (
                                        <div key={item._id} className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all">
                                            <div className="flex justify-between items-start gap-2">
                                                <div className="font-bold text-white text-sm sm:text-xs">{item.name}</div>
                                                {renderSourceBadge(item.source)}
                                            </div>
                                            {waNumber ? (
                                                <a href={`https://wa.me/91${waNumber}`} target="_blank" rel="noreferrer" className="text-xs sm:text-[11px] text-[#F37021] hover:underline inline-flex items-center gap-1 mt-1.5">
                                                    <FiPhoneCall size={11} /> {item.phone}
                                                </a>
                                            ) : (
                                                <span className="text-xs sm:text-[11px] text-slate-400 block mt-1.5">{item.phone || item.email}</span>
                                            )}
                                            <p className="text-xs text-slate-400 mt-2 line-clamp-2">{item.message || item.course || 'General Inquiry'}</p>
                                            <div className="flex justify-between items-center gap-2 mt-3 pt-2.5 border-t border-slate-800">
                                                <span className="text-[10px] font-bold text-sky-400">AI Score: {getEnquiryAIScore(item)}%</span>
                                                {col.canMark && (
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => navigate(`/registration?course=${encodeURIComponent(item.course || '')}`, { state: { prefillCourse: item.course } })}
                                                            className="px-2 py-1 rounded-lg bg-orange-500/10 text-[11px] font-bold text-[#F37021] hover:bg-[#F37021] hover:text-white touch-manipulation"
                                                        >
                                                            Enroll
                                                        </button>
                                                        <button onClick={() => handleEnquiryStatusUpdate(item._id, item.isContacted, item.name)} className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] font-bold text-slate-200 hover:bg-emerald-600 hover:text-white touch-manipulation">
                                                            {item.isContacted ? 'Revert' : 'Mark Handled'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {selectedEnquiries.length > 0 && (
                    <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 bg-[#1A5F7A] text-white px-5 py-3 rounded-full shadow-2xl font-bold text-xs flex items-center gap-4 z-[999] whitespace-nowrap">
                        <span>{selectedEnquiries.length} selected</span>
                        <button onClick={handleBulkMarkContacted} className="underline">Mark All Handled</button>
                        <button onClick={() => setSelectedEnquiries([])}><FiX size={16} /></button>
                    </div>
                )}
            </div>
        );
    };

    // --- AI HUB ---
    const renderAIHub = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#0D1526] rounded-2xl p-5 sm:p-6 border border-slate-800">
                <h4 className="text-sm font-bold text-sky-400 flex items-center gap-2 mb-4"><FiActivity /> Supervised Lead Scoring</h4>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
                        <div className="text-2xl sm:text-3xl font-black text-white">{mlOverviewStats.avgProb}%</div>
                        <div className="text-[11px] text-slate-400 mt-1">Avg Score</div>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-xl border border-emerald-500/20 text-center">
                        <div className="text-2xl sm:text-3xl font-black text-emerald-400">{mlOverviewStats.positive}</div>
                        <div className="text-[11px] text-slate-400 mt-1">High-Intent</div>
                    </div>
                </div>
            </div>
            <div className="bg-[#0D1526] rounded-2xl p-5 sm:p-6 border border-slate-800">
                <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2 mb-4"><FiPieChart /> Student Cohort Clustering</h4>
                <div className="space-y-2.5 text-xs">
                    <div className="bg-slate-900 p-3 rounded-xl flex justify-between"><span className="text-amber-400 font-bold">Premium (≥ ₹15k)</span><span className="font-bold text-white">{studentClusters.premium}</span></div>
                    <div className="bg-slate-900 p-3 rounded-xl flex justify-between"><span className="text-emerald-400 font-bold">Engaged (Cleared)</span><span className="font-bold text-white">{studentClusters.engaged}</span></div>
                    <div className="bg-slate-900 p-3 rounded-xl flex justify-between"><span className="text-red-400 font-bold">At Risk (Due / Unpaid)</span><span className="font-bold text-white">{studentClusters.atRisk}</span></div>
                </div>
            </div>
        </div>
    );

    // --- COUPONS TAB (COURSE SCOPE + DESCRIPTION + ACTIVATE/DEACTIVATE) ---
    const renderCoupons = () => (
        <div className="space-y-5 max-w-5xl mx-auto">
            <form onSubmit={handleCreateCoupon} className="bg-[#0D1526] rounded-2xl p-5 sm:p-6 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2"><FiTag className="text-[#F37021]" /> Deploy New Coupon</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input required placeholder="Code (e.g. DIWALI26)" className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white uppercase" value={couponForm.code} onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} />
                    <input required type="number" min="1" placeholder="Max Usage" className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.maxUsage} onChange={e => setCouponForm({ ...couponForm, maxUsage: e.target.value })} />
                    <input required type="number" min="1" placeholder="Discount Value" className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.discountValue} onChange={e => setCouponForm({ ...couponForm, discountValue: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input required type="date" aria-label="Valid From" className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.validFrom} onChange={e => setCouponForm({ ...couponForm, validFrom: e.target.value })} />
                    <input required type="date" aria-label="Valid To" className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.validTo} onChange={e => setCouponForm({ ...couponForm, validTo: e.target.value })} />
                    <select className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.discountType} onChange={e => setCouponForm({ ...couponForm, discountType: e.target.value })}>
                        <option value="PERCENTAGE">Percentage (%)</option><option value="FLAT">Flat (₹)</option>
                    </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.courseCode} onChange={e => setCouponForm({ ...couponForm, courseCode: e.target.value })}>
                        <option value="ALL">Scope: All Courses</option>
                        {allCourses.map(c => (
                            <option key={c.id || c.title} value={c.title}>{c.title}</option>
                        ))}
                    </select>
                    <input placeholder="Campaign note (optional)" className="sm:col-span-2 p-3 bg-slate-900 border border-slate-800 rounded-xl text-base sm:text-xs text-white" value={couponForm.description} onChange={e => setCouponForm({ ...couponForm, description: e.target.value })} />
                </div>
                <button type="submit" className="w-full sm:w-auto px-6 py-3 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl text-xs font-bold touch-manipulation">Deploy Coupon</button>
            </form>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
                {coupons.map(c => (
                    <div key={c._id || c.code} className={`bg-[#0D1526] p-4 rounded-2xl border flex items-center justify-between gap-3 ${c.isActive ? 'border-slate-800' : 'border-red-500/20 opacity-75'}`}>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white text-sm">{c.code}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${c.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                    {c.isActive ? 'Active' : 'Deactivated'}
                                </span>
                            </div>
                            <div className="text-xs text-emerald-400 font-bold mt-1">
                                {c.discountType === 'FLAT' ? `₹${c.discountValue}` : `${c.discountValue}%`} OFF • <span className="text-slate-400 font-normal">{c.usedCount || 0}/{c.maxUsage} used • {c.courseCode || 'ALL'}</span>
                            </div>
                        </div>
                        <button
                            onClick={() => handleToggleCoupon(c._id, c.isActive)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 touch-manipulation ${c.isActive ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}
                        >
                            <FiPower size={13} /> {c.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                    </div>
                ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-[#0D1526] rounded-2xl border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr><th className="p-4">Code</th><th>Scope</th><th>Discount</th><th>Usage</th><th>Status</th><th className="p-4 text-right">Action</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                        {coupons.map(c => (
                            <tr key={c._id || c.code} className={!c.isActive ? 'opacity-65' : ''}>
                                <td className="p-4"><div className="font-bold text-white">{c.code}</div>{c.description && <div className="text-[11px] text-slate-400">{c.description}</div>}</td>
                                <td className="text-slate-300">{c.courseCode || 'ALL'}</td>
                                <td className="text-emerald-400 font-bold">{c.discountType === 'FLAT' ? `₹${c.discountValue}` : `${c.discountValue}%`}</td>
                                <td className="text-slate-300">{c.usedCount || 0} / {c.maxUsage}</td>
                                <td>
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${c.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                        {c.isActive ? 'Active' : 'Deactivated'}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <button
                                        onClick={() => handleToggleCoupon(c._id, c.isActive)}
                                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-all ${c.isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-600 hover:text-white' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-600 hover:text-white'}`}
                                    >
                                        <FiPower size={12} /> {c.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // --- INSTRUCTORS TAB (ADD FACULTY + REVOKE ID) ---
    const renderInstructors = () => (
        <div className="space-y-4 max-w-5xl mx-auto">
            <div className="flex justify-between items-center gap-3">
                <h3 className="text-base sm:text-lg font-bold text-white">Faculty Directory</h3>
                <button onClick={() => setInstructorModal(true)} className="px-4 py-2.5 sm:py-2 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 touch-manipulation">
                    <FiPlusCircle /> Add Faculty
                </button>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
                {instructors.map(inst => {
                    const isRevoked = inst.status === 'Revoked' || inst.isActive === false;
                    return (
                        <div key={inst._id} className={`bg-[#0D1526] p-4 rounded-2xl border space-y-3 ${isRevoked ? 'border-red-500/30 opacity-75' : 'border-slate-800'}`}>
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-bold text-white text-sm">{inst.name}</div>
                                    <div className="text-xs text-slate-400">{inst.subject} • {inst.phone}</div>
                                    <div className="text-[11px] text-[#F37021] font-bold mt-1">{inst.activeBatches || 0} Active Batches</div>
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 ${isRevoked ? 'bg-red-500/15 text-red-400' : inst.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                                    {isRevoked ? 'ID Revoked' : inst.status}
                                </span>
                            </div>
                            {!isRevoked && (
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <button onClick={() => handleToggleInstructorStatus(inst._id, inst.status)} className="py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-bold touch-manipulation">
                                        {inst.status === 'Active' ? 'Set On Leave' : 'Set Active'}
                                    </button>
                                    <button onClick={() => setRevokeModal({ show: true, instructor: inst })} className="py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 touch-manipulation">
                                        <FiUserX size={13} /> Revoke ID
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-[#0D1526] rounded-2xl border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr><th className="p-4">Name</th><th>Subject</th><th>Batches</th><th>Status</th><th className="p-4 text-right">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                        {instructors.map(inst => {
                            const isRevoked = inst.status === 'Revoked' || inst.isActive === false;
                            return (
                                <tr key={inst._id} className={isRevoked ? 'opacity-65' : ''}>
                                    <td className="p-4"><div className="font-bold text-white">{inst.name}</div><div className="text-[11px] text-slate-400">{inst.phone}{inst.email ? ` • ${inst.email}` : ''}</div></td>
                                    <td className="text-slate-300">{inst.subject}</td>
                                    <td className="text-[#F37021] font-bold">{inst.activeBatches || 0}</td>
                                    <td>
                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${isRevoked ? 'bg-red-500/15 text-red-400' : inst.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                                            {isRevoked ? 'ID Revoked' : inst.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        {isRevoked ? (
                                            <span className="text-[11px] text-slate-500 italic">Access Terminated</span>
                                        ) : (
                                            <div className="inline-flex items-center gap-2">
                                                <button onClick={() => handleToggleInstructorStatus(inst._id, inst.status)} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-bold">
                                                    {inst.status === 'Active' ? 'On Leave' : 'Activate'}
                                                </button>
                                                <button onClick={() => setRevokeModal({ show: true, instructor: inst })} className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition-all">
                                                    <FiUserX size={12} /> Revoke ID
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // --- AUDIT LOGS TAB (SERVER + CLIENT MONTH FILTER + CSV EXPORT) ---
    const renderLogs = () => {
        const visibleGroups =
            selectedLogMonth === "all"
                ? groupedAuditLogs
                : groupedAuditLogs.filter(g => g.key === selectedLogMonth);

        const monthOptions =
            availableLogMonths.length > 0
                ? availableLogMonths
                : groupedAuditLogs.map(g => ({ key: g.key, label: g.label, count: g.logs.length }));

        const totalAllMonths =
            availableLogMonths.length > 0
                ? availableLogMonths.reduce((sum, m) => sum + (m.count || 0), 0)
                : auditLogs.length;

        const handleExportLogs = () => {
            const flatLogs = visibleGroups.flatMap(g => g.logs);
            exportToCSV(flatLogs, `Audit_Logs_${selectedLogMonth}`, [
                { label: 'Operator', accessor: l => l.performedBy || 'System' },
                { label: 'Action', accessor: l => l.action || '' },
                { label: 'Target', accessor: l => l.targetName || '' },
                { label: 'Details', accessor: l => l.details || '' },
                { label: 'Timestamp', accessor: l => new Date(l.timestamp || l.createdAt).toLocaleString() }
            ]);
        };

        return (
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                            <FiActivity className="text-[#F37021]" /> Audit Logs (Month-Wise)
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Showing {auditLogs.length} record(s) {selectedLogMonth === 'all' ? 'across all months' : `for ${selectedLogMonth}`}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <select
                            value={selectedLogMonth}
                            onChange={e => setSelectedLogMonth(e.target.value)}
                            className="flex-1 sm:flex-none bg-[#0D1526] border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 outline-none focus:border-[#F37021]"
                        >
                            <option value="all">All Months ({totalAllMonths})</option>
                            {monthOptions.map(m => (
                                <option key={m.key} value={m.key}>
                                    {m.label} ({m.count})
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={handleExportLogs}
                            className="p-2.5 bg-[#0D1526] border border-slate-800 text-[#F37021] rounded-xl hover:bg-[#F37021] hover:text-white transition-all touch-manipulation"
                            title="Export Logs CSV"
                        >
                            <FiDownload size={16} />
                        </button>
                    </div>
                </div>

                {visibleGroups.length === 0 ? (
                    <div className="bg-[#0D1526] rounded-2xl border border-slate-800 p-10 text-center text-xs text-slate-500">
                        No audit logs found for the selected period.
                    </div>
                ) : (
                    visibleGroups.map(group => (
                        <div key={group.key} className="space-y-3">
                            <div className="flex items-center justify-between px-1 pt-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                                    <FiClock className="text-[#F37021]" size={13} /> {group.label}
                                </h4>
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                                    {group.logs.length} {group.logs.length === 1 ? 'entry' : 'entries'}
                                </span>
                            </div>

                            {/* Mobile Cards */}
                            <div className="md:hidden space-y-2.5">
                                {group.logs.map((log, i) => (
                                    <div key={log._id || i} className="bg-[#0D1526] p-4 rounded-2xl border border-slate-800 text-xs space-y-1">
                                        <div className="flex justify-between items-center gap-2">
                                            <span className="font-bold text-sky-400">{log.performedBy}</span>
                                            <span className="text-[10px] text-slate-500">
                                                {new Date(log.timestamp || log.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="text-slate-200 font-semibold">{log.action}</div>
                                        <div className="text-slate-400 text-[11px]">Target: {log.targetName}</div>
                                        {log.details && <div className="text-slate-500 text-[11px]">{log.details}</div>}
                                    </div>
                                ))}
                            </div>

                            {/* Desktop Table */}
                            <div className="hidden md:block bg-[#0D1526] rounded-2xl border border-slate-800 overflow-x-auto">
                                <table className="w-full min-w-[700px] text-left text-xs">
                                    <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                                        <tr>
                                            <th className="p-4">Operator</th>
                                            <th>Action</th>
                                            <th>Target</th>
                                            <th className="p-4 text-right">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/70">
                                        {group.logs.map((log, i) => (
                                            <tr key={log._id || i} className="hover:bg-slate-900/50 transition-colors">
                                                <td className="p-4 font-bold text-sky-400">{log.performedBy}</td>
                                                <td className="text-slate-300">
                                                    <div>{log.action}</div>
                                                    {log.details && <div className="text-[11px] text-slate-500">{log.details}</div>}
                                                </td>
                                                <td className="text-slate-400">{log.targetName}</td>
                                                <td className="p-4 text-right text-slate-500">
                                                    {new Date(log.timestamp || log.createdAt).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))
                )}
            </div>
        );
    };

    const selectedPaymentCourseDue = useMemo(() => {
        if (!paymentModal.student) return 0;
        const enrolls = getNormalizedEnrollments(paymentModal.student);
        const target = enrolls.find(e => e.course === paymentModal.courseTitle) || enrolls[0];
        if (!target) return 0;
        return Math.max(0, (Number(target.courseFee) || 0) - (Number(target.amountPaid) || 0));
    }, [paymentModal.student, paymentModal.courseTitle, getNormalizedEnrollments]);

    return (
        <div className="fixed inset-0 flex bg-[#060B19] text-slate-200 font-sans overflow-hidden">
            <Helmet>
                <title>Admin ERP Command | Expert Computer Academy</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>

            {/* Toast */}
            <AnimatePresence>
                {toast.show && (
                    <motion.div initial={{ y: -40, x: "-50%", opacity: 0 }} animate={{ y: 16, x: "-50%", opacity: 1 }} exit={{ y: -40, opacity: 0 }} className="fixed left-1/2 z-[1200] bg-[#0D1526] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-slate-700 border-b-2 border-b-[#F37021] text-xs font-bold flex items-center gap-2 max-w-[90vw]">
                        <FiZap className="text-[#F37021] shrink-0" /> <span className="truncate">{toast.message}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Drawer Backdrop */}
            {isSidebarOpen && <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black/65 z-[240] lg:hidden" />}

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 lg:relative z-[250] h-[100dvh] w-72 lg:w-64 bg-[#0D1526] border-r border-slate-800/80 p-5 flex flex-col transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div className="flex justify-between items-center pb-5 mb-5 border-b border-slate-800">
                    <div>
                        <h1 className="font-black text-[#F37021] text-lg tracking-tight">EXPERT ACADEMY</h1>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest">ERP Command</span>
                    </div>
                    <button className="lg:hidden text-slate-400 p-1.5" onClick={() => setIsSidebarOpen(false)}><FiX size={22} /></button>
                </div>

                <nav className="flex-1 overflow-y-auto space-y-1 pr-1 pb-6">
                    {hasAccess('overview') && <SidebarBtn active={activeTab === 'overview'} onClick={() => selectTab('overview')} icon={<FiGrid />} label="Dashboard" />}
                    {hasAccess('ai-hub') && <SidebarBtn active={activeTab === 'ai-hub'} onClick={() => selectTab('ai-hub')} icon={<FiCpu />} label="AI Intelligence" />}
                    {hasAccess('enquiries') && <SidebarBtn active={activeTab === 'enquiries'} onClick={() => selectTab('enquiries')} icon={<FiMessageSquare />} label="Web Leads" badge={freshLeadsCount} />}
                    {hasAccess('whatsapp') && <SidebarBtn active={activeTab === 'whatsapp'} onClick={() => selectTab('whatsapp')} icon={<FiMessageCircle />} label="WhatsApp" />}
                    {hasAccess('registrations') && <SidebarBtn active={activeTab === 'registrations'} onClick={() => selectTab('registrations')} icon={<FiUsers />} label="Students" badge={students.length} />}

                    <div className="pt-4 pb-1 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">LMS</div>
                    {hasAccess('batches') && <SidebarBtn active={activeTab === 'batches'} onClick={() => selectTab('batches')} icon={<FiClock />} label="Batches" />}
                    {hasAccess('lectures') && <SidebarBtn active={activeTab === 'lectures'} onClick={() => selectTab('lectures')} icon={<FiVideo />} label="Live Classes" />}
                    {hasAccess('materials') && <SidebarBtn active={activeTab === 'materials'} onClick={() => selectTab('materials')} icon={<FiBookOpen />} label="Study Vault" />}
                    {hasAccess('quizzes') && <SidebarBtn active={activeTab === 'quizzes'} onClick={() => selectTab('quizzes')} icon={<FiEdit3 />} label="Quizzes" />}
                    {hasAccess('certificates') && <SidebarBtn active={activeTab === 'certificates'} onClick={() => selectTab('certificates')} icon={<FiAward />} label="Certificates" />}

                    {hasAccess('instructors') && (
                        <>
                            <div className="pt-4 pb-1 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">System</div>
                            <SidebarBtn active={activeTab === 'instructors'} onClick={() => selectTab('instructors')} icon={<FiUsers />} label="Instructors" />
                            {hasAccess('coupons') && <SidebarBtn active={activeTab === 'coupons'} onClick={() => selectTab('coupons')} icon={<FiTag />} label="Coupons" />}
                            {hasAccess('logs') && <SidebarBtn active={activeTab === 'logs'} onClick={() => selectTab('logs')} icon={<FiActivity />} label="Audit Logs" />}
                        </>
                    )}
                </nav>
            </aside>

            {/* Main Area */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-[#0D1526]/95 border-b border-slate-800/80 px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0 z-[150]">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button className="lg:hidden text-[#F37021] p-2 rounded-xl hover:bg-slate-800 touch-manipulation" onClick={() => setIsSidebarOpen(true)}><FiMenu size={22} /></button>
                        <h2 className="font-bold text-white text-sm capitalize truncate">{activeTab.replace('-', ' ')}</h2>
                    </div>

                    {/* Desktop Global Search */}
                    <div className="hidden md:flex items-center gap-3 flex-1 max-w-md relative">
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                            <input
                                type="text"
                                placeholder="Global search (name, phone, UTR)..."
                                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-[#F37021]"
                                value={globalQuery}
                                onChange={e => setGlobalQuery(e.target.value)}
                            />
                            {isSearching && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#F37021]">...</span>}
                        </div>

                        {searchResults?.students?.length > 0 && (
                            <div className="absolute left-0 right-0 top-12 bg-[#0D1526] border border-slate-700 rounded-xl shadow-2xl p-3 z-[300] space-y-1.5 max-h-72 overflow-y-auto">
                                <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase px-1">
                                    <span>Matches</span>
                                    <button onClick={() => { setSearchResults(null); setGlobalQuery(""); }}><FiX /></button>
                                </div>
                                {searchResults.students.map(s => (
                                    <div key={s._id} onClick={() => { handleOpenTracer(s.phone); setSearchResults(null); }} className="p-2.5 bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer flex justify-between items-center text-xs">
                                        <div><div className="font-bold text-white">{s.name}</div><div className="text-[10px] text-slate-400">{s.phone}</div></div>
                                        <span className="text-[10px] bg-[#F37021] text-white px-2 py-0.5 rounded font-bold">Trace</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <button onClick={() => setMobileSearchOpen(v => !v)} className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 touch-manipulation" title="Search">
                            {mobileSearchOpen ? <FiX size={16} /> : <FiSearch size={16} />}
                        </button>
                        <button onClick={() => setAutoSync(!autoSync)} className={`p-2 rounded-xl border text-xs touch-manipulation ${autoSync ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-900 border-slate-800 text-slate-400'}`} title="Auto-Sync (30s)">
                            <FiRefreshCw className={autoSync ? "animate-spin" : ""} size={15} />
                        </button>
                        <div className="hidden sm:block text-right">
                            <div className="text-xs font-bold text-white leading-tight">{userName}</div>
                            <div className="text-[10px] text-[#F37021] uppercase font-semibold">{userRole}</div>
                        </div>
                        <button onClick={() => setLogoutModal(true)} className="p-2 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20 hover:bg-red-500/20 touch-manipulation"><FiLogOut size={16} /></button>
                    </div>
                </header>

                {/* Expandable Mobile Global Search Bar */}
                {mobileSearchOpen && (
                    <div className="md:hidden bg-[#0D1526] border-b border-slate-800 px-3 py-2.5 relative z-[140]">
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Global search (name, phone, UTR)..."
                                className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-base text-white outline-none focus:border-[#F37021]"
                                value={globalQuery}
                                onChange={e => setGlobalQuery(e.target.value)}
                            />
                        </div>
                        {searchResults?.students?.length > 0 && (
                            <div className="mt-2 bg-slate-950 border border-slate-800 rounded-xl p-2 space-y-1.5 max-h-60 overflow-y-auto">
                                {searchResults.students.map(s => (
                                    <div key={s._id} onClick={() => { handleOpenTracer(s.phone); setSearchResults(null); setMobileSearchOpen(false); }} className="p-2.5 bg-slate-900 rounded-lg flex justify-between items-center text-xs">
                                        <div><div className="font-bold text-white">{s.name}</div><div className="text-[11px] text-slate-400">{s.phone}</div></div>
                                        <span className="text-[10px] bg-[#F37021] text-white px-2 py-0.5 rounded font-bold">Trace</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 [-webkit-overflow-scrolling:touch]">
                    {isLoading ? (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 animate-pulse">
                            {[1, 2, 3, 4].map(i => <div key={i} className="h-28 sm:h-32 bg-[#0D1526] rounded-2xl border border-slate-800" />)}
                        </div>
                    ) : (
                        <>
                            {activeTab === 'overview' && renderOverview()}
                            {activeTab === 'ai-hub' && renderAIHub()}
                            {activeTab === 'registrations' && renderRegistry()}
                            {activeTab === 'instructors' && renderInstructors()}
                            {activeTab === 'coupons' && renderCoupons()}
                            {activeTab === 'logs' && renderLogs()}
                            {activeTab === 'enquiries' && renderEnquiries()}
                            {activeTab === 'whatsapp' && <WhatsAppLeads />}
                            {activeTab === 'batches' && <BatchScheduler />}
                            {activeTab === 'lectures' && <AddLecture />}
                            {activeTab === 'materials' && <AddMaterial />}
                            {activeTab === 'quizzes' && <QuizManager />}
                            {activeTab === 'certificates' && <AdminCertificates />}
                        </>
                    )}
                </main>

                {/* MOBILE BOTTOM NAVIGATION */}
                <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[200] bg-[#0D1526]/95 backdrop-blur-md border-t border-slate-800 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
                    {hasAccess('overview') && (
                        <button onClick={() => selectTab('overview')} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold touch-manipulation ${activeTab === 'overview' ? 'text-[#F37021]' : 'text-slate-400'}`}>
                            <FiGrid size={18} /> <span>Home</span>
                        </button>
                    )}
                    {hasAccess('enquiries') && (
                        <button onClick={() => selectTab('enquiries')} className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold touch-manipulation ${activeTab === 'enquiries' ? 'text-[#F37021]' : 'text-slate-400'}`}>
                            <FiMessageSquare size={18} /> <span>Leads</span>
                            {freshLeadsCount > 0 && <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-red-500" />}
                        </button>
                    )}
                    {hasAccess('registrations') && (
                        <button onClick={() => selectTab('registrations')} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold touch-manipulation ${activeTab === 'registrations' ? 'text-[#F37021]' : 'text-slate-400'}`}>
                            <FiUsers size={18} /> <span>Students</span>
                        </button>
                    )}
                    {hasAccess('whatsapp') && (
                        <button onClick={() => selectTab('whatsapp')} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold touch-manipulation ${activeTab === 'whatsapp' ? 'text-[#F37021]' : 'text-slate-400'}`}>
                            <FiMessageCircle size={18} /> <span>Chat</span>
                        </button>
                    )}
                    <button onClick={() => setIsSidebarOpen(true)} className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold text-slate-400 touch-manipulation">
                        <FiMenu size={18} /> <span>More</span>
                    </button>
                </nav>
            </div>

            {/* Tracer Modal */}
            {traceModal.show && (
                <div className="fixed inset-0 z-[1100] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-lg w-full border-t sm:border border-slate-700 max-h-[85vh] flex flex-col relative">
                        <button onClick={() => setTraceModal({ show: false, phone: null, data: null, loading: false })} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"><FiX size={20} /></button>
                        <h3 className="font-bold text-white text-sm mb-4">Lead Trace: {traceModal.phone}</h3>
                        <div className="flex-1 overflow-y-auto space-y-3 text-xs pb-4">
                            {traceModal.loading ? <div className="py-10 text-center text-slate-400">Loading timeline...</div> : traceModal.data ? (
                                <>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="bg-slate-900 p-3 rounded-xl"><span className="text-[10px] text-slate-500 block">Name</span><strong className="text-white truncate block">{traceModal.data.profile.name}</strong></div>
                                        <div className="bg-slate-900 p-3 rounded-xl"><span className="text-[10px] text-slate-500 block">Sentiment</span><strong className="text-emerald-400">{traceModal.data.profile.sentiment || 'Neutral'}</strong></div>
                                        <div className="bg-slate-900 p-3 rounded-xl"><span className="text-[10px] text-slate-500 block">Intent</span><strong className="text-[#F37021]">{traceModal.data.profile.conversionProbability || 50}%</strong></div>
                                    </div>
                                    {traceModal.data.timeline?.map((ev, i) => (
                                        <div key={i} className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                            <div className="text-[10px] text-slate-500">{new Date(ev.timestamp).toLocaleString()}</div>
                                            <div className="text-slate-200 mt-0.5">{ev.content}</div>
                                        </div>
                                    ))}
                                </>
                            ) : <div className="py-10 text-center text-red-400">No records found.</div>}
                        </div>
                    </div>
                </div>
            )}

            {/* Batch Modal */}
            {batchModal.show && batchModal.student && (
                <div className="fixed inset-0 z-[1000] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-md w-full border-t sm:border border-slate-700 relative">
                        <button onClick={() => setBatchModal({ show: false, student: null, filteredBatches: [] })} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"><FiX size={20} /></button>
                        <h3 className="font-bold text-white text-sm mb-1">Assign Batch</h3>
                        <p className="text-xs text-slate-400 mb-4">{batchModal.student.name}</p>
                        <div className="space-y-2 max-h-64 overflow-y-auto pb-2">
                            {batchModal.filteredBatches.length > 0 ? batchModal.filteredBatches.map(b => (
                                <div key={b._id} className="p-3 bg-slate-900 rounded-xl flex justify-between items-center text-xs">
                                    <div><span className="text-[#F37021] font-bold">{b.batchCode}</span><div className="text-white">{b.courseName || b.courseId}</div></div>
                                    <button onClick={() => handleAuthorizeBatch(batchModal.student._id, b._id, batchModal.student.name)} className="px-3.5 py-2 bg-[#F37021] text-white rounded-lg font-bold touch-manipulation">Link</button>
                                </div>
                            )) : <div className="p-6 text-center text-slate-500 text-xs">No matching batches.</div>}
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {paymentModal.show && paymentModal.student && (
                <div className="fixed inset-0 z-[1000] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-md w-full border-t sm:border border-slate-700 relative">
                        <button onClick={() => setPaymentModal({ show: false, student: null, amount: "", mode: "Cash", transactionId: "", courseTitle: "" })} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"><FiX size={20} /></button>
                        <h3 className="font-bold text-white text-sm mb-1">Record Payment — {paymentModal.student.name}</h3>
                        <p className="text-[11px] text-slate-400 mb-4">
                            Remaining Due for Program:{' '}
                            <span className={selectedPaymentCourseDue > 0 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                                ₹{selectedPaymentCourseDue.toLocaleString()}
                            </span>
                        </p>
                        <form onSubmit={handleLedgerSync} className="space-y-3 text-base sm:text-xs">
                            <select className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={paymentModal.courseTitle} onChange={e => setPaymentModal({ ...paymentModal, courseTitle: e.target.value })}>
                                {getNormalizedEnrollments(paymentModal.student).map((en, idx) => <option key={idx} value={en.course}>{en.course}</option>)}
                            </select>
                            <div className="flex gap-2">
                                <input required type="number" min="1" placeholder="Amount (₹)" className="flex-1 p-3 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold" value={paymentModal.amount} onChange={e => setPaymentModal({ ...paymentModal, amount: e.target.value })} />
                                {selectedPaymentCourseDue > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setPaymentModal(prev => ({ ...prev, amount: String(selectedPaymentCourseDue) }))}
                                        className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-[11px] shrink-0"
                                    >
                                        Fill Due
                                    </button>
                                )}
                            </div>
                            <select className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={paymentModal.mode} onChange={e => setPaymentModal(prev => ({ ...prev, mode: e.target.value, transactionId: e.target.value === 'Cash' ? generateLocalCashTxn() : "" }))}>
                                <option value="Cash">Cash</option><option value="UPI">UPI</option><option value="NetBanking">Net Banking</option>
                            </select>
                            <input
                                required
                                placeholder={paymentModal.mode === 'Cash' ? 'Receipt Ref' : 'Enter 12-Digit UTR / Transaction Ref'}
                                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono"
                                value={paymentModal.transactionId}
                                onChange={e => setPaymentModal({ ...paymentModal, transactionId: e.target.value })}
                            />
                            <button type="submit" className="w-full py-3.5 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl font-bold text-xs touch-manipulation">Sync Ledger</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Instructor Modal */}
            {instructorModal && (
                <div className="fixed inset-0 z-[1000] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-md w-full border-t sm:border border-slate-700 relative">
                        <button onClick={() => setInstructorModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"><FiX size={20} /></button>
                        <h3 className="font-bold text-white text-sm mb-4">Onboard Faculty</h3>
                        <form onSubmit={handleAddInstructor} className="space-y-3 text-base sm:text-xs">
                            <input required placeholder="Full Name" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.name} onChange={e => setInstructorForm({ ...instructorForm, name: e.target.value })} />
                            <input required placeholder="Primary Subject (e.g. Python & Data Science)" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.subject} onChange={e => setInstructorForm({ ...instructorForm, subject: e.target.value })} />
                            <input required placeholder="Phone Number" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.phone} onChange={e => setInstructorForm({ ...instructorForm, phone: e.target.value })} />
                            <input type="email" placeholder="Email Address (optional)" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.email} onChange={e => setInstructorForm({ ...instructorForm, email: e.target.value })} />
                            <div className="grid grid-cols-2 gap-2.5">
                                <input placeholder="Qualification (e.g. MCA)" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.qualification} onChange={e => setInstructorForm({ ...instructorForm, qualification: e.target.value })} />
                                <input placeholder="Experience (e.g. 10 Years)" className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white" value={instructorForm.experience} onChange={e => setInstructorForm({ ...instructorForm, experience: e.target.value })} />
                            </div>
                            <button type="submit" className="w-full py-3.5 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl font-bold text-xs touch-manipulation">Save Instructor</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Revoke Faculty ID Confirmation Modal */}
            {revokeModal.show && revokeModal.instructor && (
                <div className="fixed inset-0 z-[1050] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-sm w-full border-t sm:border border-red-500/40 text-center">
                        <FiUserX className="mx-auto text-red-400 mb-3" size={34} />
                        <h3 className="font-bold text-white text-base">Revoke Faculty ID?</h3>
                        <p className="text-xs text-slate-400 mt-2 mb-5">
                            This marks <strong className="text-white">{revokeModal.instructor.name}</strong> as Revoked and terminates their access. This action is audit-logged.
                        </p>
                        <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                            <button onClick={() => setRevokeModal({ show: false, instructor: null })} className="py-3 bg-slate-900 rounded-xl text-slate-300 touch-manipulation">Cancel</button>
                            <button onClick={handleRevokeInstructor} className="py-3 bg-red-600 hover:bg-red-500 rounded-xl text-white touch-manipulation">Revoke ID</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Modal */}
            {logoutModal && (
                <div className="fixed inset-0 z-[1000] bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-[#0D1526] rounded-t-3xl sm:rounded-2xl p-6 max-w-xs w-full border-t sm:border border-slate-700 text-center">
                        <FiLogOut className="mx-auto text-red-400 mb-3" size={32} />
                        <h3 className="font-bold text-white text-base mb-5">Log out of Admin ERP?</h3>
                        <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                            <button onClick={() => setLogoutModal(false)} className="py-3 bg-slate-900 rounded-xl text-slate-300 touch-manipulation">Cancel</button>
                            <button onClick={handleLogout} className="py-3 bg-red-600 rounded-xl text-white touch-manipulation">Logout</button>
                        </div>
                    </div>
                </div>
            )}

            <AdminAIBot
                systemData={{
                    totalRevenue: finances.total,
                    monthlyRevenue: selectedMonth ? (monthlyHistory[selectedMonth]?.revenue || 0) : 0,
                    totalStudents: students.length,
                    activeBatches: availableBatches.length,
                    pendingAlerts: finances.pendingAdjustments,
                    pendingStudentsList: students.filter(s => !s.isApproved).map(s => s.name).join(", "),
                    activeBatchCodes: availableBatches.map(b => b.batchCode).join(", "),
                    availableCourses: allCourses.map(c => c.title).join(", ")
                }}
                onStateChange={refreshAllData}
            />
        </div>
    );
}