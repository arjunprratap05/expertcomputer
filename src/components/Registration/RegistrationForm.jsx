import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as faceapi from 'face-api.js';
import axios from 'axios';
import {
    FiUser, FiMail, FiCheckCircle, FiFileText,
    FiCamera, FiCalendar, FiX, FiRefreshCw,
    FiShield, FiArrowRight, FiArrowLeft, FiLock, FiPhone,
    FiUpload, FiAlertTriangle, FiCheck, FiLoader,
    FiTag, FiSmartphone, FiBookOpen, FiCreditCard
} from 'react-icons/fi';
import { techCoursesData, universityPrograms } from '../../data/courses';
import SEO from '../../components/SEO';

// Normalize API base URL to prevent missing or duplicated '/api' segments
const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const API_BASE = rawApiBase.endsWith('/api') ? rawApiBase : `${rawApiBase}/api`;

/**
 * UTILS: Verhoeff Algorithm for Aadhaar Validation
 */
const validateAadhaar = (aadhaarString) => {
    if (!aadhaarString || aadhaarString.length !== 12 || !/^\d+$/.test(aadhaarString)) return false;
    const d = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
        [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
        [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
        [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
        [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
        [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
        [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
        [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
        [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
    ];
    const p = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
        [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
        [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
        [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
        [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
        [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
        [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
    ];
    let c = 0;
    const invertedArray = aadhaarString.split('').map(Number).reverse();
    for (let i = 0; i < invertedArray.length; i++) {
        c = d[c][p[i % 8][invertedArray[i]]];
    }
    return c === 0;
};

const parseCoursePrice = (courseObj, fallback = 0) => {
    const raw = courseObj ? (courseObj.price ?? courseObj.fee ?? fallback) : fallback;
    const parsed = Number(String(raw).replace(/[^0-9]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
};

export default function RegistrationForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const fileInputRef = useRef(null);

    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().split('T')[0];

    const allCourses = useMemo(
        () => [...(techCoursesData || []), ...(Array.isArray(universityPrograms) ? universityPrograms : [])],
        []
    );

    // --- STATES ---
    const [isVerified, setIsVerified] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [isValidatingImage, setIsValidatingImage] = useState(false);
    const [errors, setErrors] = useState({});
    const [toast, setToast] = useState({ show: false, msg: '', type: 'error' });
    const [selectedPrice, setSelectedPrice] = useState(0);
    const [showReview, setShowReview] = useState(false);
    const [regSuccessData, setRegSuccessData] = useState(null);

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentOption, setPaymentOption] = useState('FULL');
    const [emiInterval, setEmiInterval] = useState(3);
    const [isConfirming, setIsConfirming] = useState(false);
    const [timeLeft, setTimeLeft] = useState(300);
    const [transactionId, setTransactionId] = useState('');
    const [cashPaidAmount, setCashPaidAmount] = useState('');

    const [couponCode, setCouponCode] = useState('');
    const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
    const [discountInfo, setDiscountInfo] = useState({ applied: false, amount: 0, code: '', type: '' });

    const [formData, setFormData] = useState({
        name: '',
        fatherName: '',
        dob: '',
        email: '',
        phone: '',
        aadhaarNo: '',
        address: '',
        highSchoolBoard: '',
        highSchoolYear: '',
        highSchoolPercent: '',
        highSchoolStatus: 'COMPLETED',
        interBoard: '',
        interYear: '',
        interPercent: '',
        interStatus: 'COMPLETED',
        course: '',
        studentImage: null
    });
    const [previewImage, setPreviewImage] = useState(null);

    // --- CALCULATIONS ---
    const finalPayable = Math.max(0, selectedPrice - discountInfo.amount);
    const partialPayable = Math.max(1, Math.round(finalPayable / emiInterval));

    // --- PREFILL COURSE FROM QUERY PARAM OR ROUTE STATE ---
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const requestedCourse =
            searchParams.get('course') ||
            location.state?.selectedCourse ||
            location.state?.prefillCourse;

        if (requestedCourse) {
            const match = allCourses.find(
                (c) =>
                    c.title?.toLowerCase() === requestedCourse.toLowerCase() ||
                    c.id?.toLowerCase() === requestedCourse.toLowerCase()
            );
            setFormData((prev) => ({ ...prev, course: match ? match.title : requestedCourse }));
            setSelectedPrice(parseCoursePrice(match, location.state?.price || 0));
        }
    }, [location.state, searchParams, allCourses]);

    useEffect(() => {
        return () => {
            if (previewImage) URL.revokeObjectURL(previewImage);
        };
    }, [previewImage]);

    useEffect(() => {
        if (showPaymentModal && paymentOption !== 'CASH' && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft, showPaymentModal, paymentOption]);

    // --- HANDLERS & INPUT VALIDATORS ---
    const triggerToast = (msg, type = 'error') => {
        setToast({ show: true, msg, type });
        setTimeout(() => setToast({ show: false, msg: '', type: 'error' }), 4500);
    };

    const handleCourseSelect = (courseTitle) => {
        const match = allCourses.find((c) => c.title === courseTitle);
        setFormData((prev) => ({ ...prev, course: courseTitle }));
        setSelectedPrice(parseCoursePrice(match, 0));
        setErrors((prev) => ({ ...prev, course: undefined }));

        if (discountInfo.applied) {
            setDiscountInfo({ applied: false, amount: 0, code: '', type: '' });
            setCouponCode('');
            triggerToast('Course changed — please re-apply promo code if eligible', 'error');
        }
    };

    const handleDobChange = (val) => {
        if (!val) {
            setFormData((prev) => ({ ...prev, dob: '' }));
            return;
        }
        const year = new Date(val).getFullYear();
        if (year > currentYear - 5 || year < 1940) {
            return triggerToast(`Please enter a valid birth year (1940–${currentYear - 5})`);
        }
        setFormData((prev) => ({ ...prev, dob: val }));
        setErrors((prev) => ({ ...prev, dob: undefined }));
    };

    const handleYearInput = (key, val) => {
        const numericVal = val.replace(/\D/g, '').slice(0, 4);
        if (numericVal && parseInt(numericVal, 10) > currentYear) {
            return triggerToast(`Passing year cannot exceed ${currentYear}`);
        }
        setFormData((prev) => ({ ...prev, [key]: numericVal }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const handlePercentInput = (key, val) => {
        if (val === '') {
            setFormData((prev) => ({ ...prev, [key]: '' }));
            return;
        }
        const num = parseFloat(val);
        if (num > 100 || num < 0) return triggerToast('Percentage must be between 0 and 100');
        setFormData((prev) => ({ ...prev, [key]: val }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const handleSendOtp = async () => {
        const cleanEmail = formData.email.trim().toLowerCase();
        if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return triggerToast('Please enter a valid email address');
        }
        setFormData((prev) => ({ ...prev, email: cleanEmail }));
        setIsVerifying(true);
        try {
            const res = await axios.post(`${API_BASE}/auth/send-otp`, { email: cleanEmail });
            if (res.data.success) {
                setOtpSent(true);
                triggerToast('Verification OTP sent to your email', 'success');
            }
        } catch (err) {
            triggerToast(err.response?.data?.message || 'Failed to send OTP. Check email and try again.');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp || otp.trim().length < 4) return triggerToast('Enter the OTP sent to your email');
        setIsVerifying(true);
        try {
            const res = await axios.post(`${API_BASE}/auth/verify-otp`, {
                email: formData.email.trim().toLowerCase(),
                otp: otp.trim()
            });
            if (res.data.success) {
                setIsVerified(true);
                triggerToast('Email identity verified', 'success');
            }
        } catch (err) {
            triggerToast(err.response?.data?.message || 'Invalid or expired OTP code');
        } finally {
            setIsVerifying(false);
        }
    };

    const handleApplyCoupon = async () => {
        if (discountInfo.applied) {
            setDiscountInfo({ applied: false, amount: 0, code: '', type: '' });
            setCouponCode('');
            return triggerToast('Promo code removed', 'success');
        }
        const code = couponCode.trim().toUpperCase();
        if (!code) return triggerToast('Enter a promo code first');
        if (!formData.course) return triggerToast('Select a course before applying a promo code');

        setIsValidatingCoupon(true);
        try {
            const res = await axios.post(`${API_BASE}/admin/coupons/validate`, {
                code,
                courseTitle: formData.course
            });
            if (res.data.success) {
                const { discountType, discountValue } = res.data;
                const rawDiscount =
                    discountType === 'PERCENTAGE'
                        ? Math.round((selectedPrice * Number(discountValue)) / 100)
                        : Number(discountValue);
                const clampedDiscount = Math.min(selectedPrice, Math.max(0, rawDiscount));

                setDiscountInfo({
                    applied: true,
                    amount: clampedDiscount,
                    code,
                    type: discountType
                });
                triggerToast(`Promo applied: ₹${clampedDiscount.toLocaleString()} off!`, 'success');
            }
        } catch (err) {
            triggerToast(err.response?.data?.message || 'Invalid or expired promo code');
        } finally {
            setIsValidatingCoupon(false);
        }
    };

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            return triggerToast('Please upload a valid JPG or PNG portrait');
        }
        if (file.size > 5 * 1024 * 1024) {
            return triggerToast('Image must be smaller than 5 MB');
        }

        setIsValidatingImage(true);
        try {
            if (!faceapi.nets.tinyFaceDetector.params) {
                await faceapi.nets.tinyFaceDetector.loadFromUri(
                    'https://justadudewhohacks.github.io/face-api.js/models'
                );
            }
            const img = await faceapi.bufferToImage(file);
            const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions());
            if (detections.length === 0) {
                triggerToast('No face detected. Please upload a clear front-facing portrait.');
            } else {
                if (previewImage) URL.revokeObjectURL(previewImage);
                setFormData((prev) => ({ ...prev, studentImage: file }));
                setPreviewImage(URL.createObjectURL(file));
                setErrors((prev) => ({ ...prev, image: undefined }));
                triggerToast('Biometric portrait verified', 'success');
            }
        } catch {
            triggerToast('Unable to scan portrait. Check your internet connection and retry.');
        } finally {
            setIsValidatingImage(false);
        }
    };

    const validateForm = () => {
        const tmp = {};
        if (!formData.name || formData.name.trim().length < 3) tmp.name = 'Full name required (min 3 chars)';
        if (!formData.fatherName || formData.fatherName.trim().length < 3) tmp.fatherName = "Father's name required";
        if (!formData.dob) tmp.dob = 'Date of birth required';
        if (!/^[6-9]\d{9}$/.test(formData.phone)) tmp.phone = 'Valid 10-digit Indian mobile required';
        if (!validateAadhaar(formData.aadhaarNo)) tmp.aadhaarNo = 'Invalid 12-digit Aadhaar (Verhoeff check)';
        if (!formData.address || formData.address.trim().length < 5) tmp.address = 'Complete address required';
        if (!formData.course) tmp.course = 'Please select a course';
        if (!formData.studentImage) tmp.image = 'Biometric portrait required';

        if (formData.highSchoolStatus === 'COMPLETED') {
            if (!formData.highSchoolBoard.trim()) tmp.highSchoolBoard = 'Board required';
            if (!formData.highSchoolYear || formData.highSchoolYear.length !== 4 || parseInt(formData.highSchoolYear, 10) > currentYear) {
                tmp.highSchoolYear = 'Valid 4-digit year';
            }
            if (!formData.highSchoolPercent || parseFloat(formData.highSchoolPercent) > 100) {
                tmp.highSchoolPercent = 'Valid %';
            }
        }

        if (formData.interStatus === 'COMPLETED') {
            if (!formData.interBoard.trim()) tmp.interBoard = 'Board required';
            if (!formData.interYear || formData.interYear.length !== 4 || parseInt(formData.interYear, 10) > currentYear) {
                tmp.interYear = 'Valid 4-digit year';
            }
            if (!formData.interPercent || parseFloat(formData.interPercent) > 100) {
                tmp.interPercent = 'Valid %';
            }
        }

        setErrors(tmp);
        if (Object.keys(tmp).length > 0) {
            triggerToast('Please fix the highlighted fields before reviewing');
            return false;
        }
        return true;
    };

    const handleFinalSubmit = async () => {
        const cleanUTR = transactionId.trim();

        if (paymentOption === 'CASH') {
            const cashAmt = Number(cashPaidAmount);
            if (!cashPaidAmount || cashAmt <= 0) {
                return triggerToast('Please enter a valid cash amount received');
            }
            if (cashAmt > finalPayable) {
                return triggerToast(`Cash receipt cannot exceed ₹${finalPayable.toLocaleString()}`);
            }
        } else if (finalPayable > 0 && cleanUTR.length !== 12) {
            return triggerToast('UPI Transaction UTR must be exactly 12 digits');
        }

        setIsConfirming(true);

        const finalAmt = paymentOption === 'PARTIAL' ? partialPayable : finalPayable;
        const actualAmountPaid = paymentOption === 'CASH' ? Number(cashPaidAmount) : finalAmt;

        const data = new FormData();
        const cleanForm = { ...formData };

        if (cleanForm.highSchoolStatus === 'PURSUING') {
            cleanForm.highSchoolBoard = '';
            cleanForm.highSchoolYear = '';
            cleanForm.highSchoolPercent = '';
        }
        if (cleanForm.interStatus === 'PURSUING') {
            cleanForm.interBoard = '';
            cleanForm.interYear = '';
            cleanForm.interPercent = '';
        }

        Object.keys(cleanForm).forEach((key) => {
            if (key !== 'studentImage') data.append(key, cleanForm[key]);
        });

        if (formData.studentImage) data.append('studentImage', formData.studentImage);

        data.append('amountPaid', actualAmountPaid);
        data.append('totalFee', finalPayable);
        data.append('paymentOption', paymentOption);
        data.append(
            'transactionId',
            paymentOption === 'CASH' ? 'CASH-PAYMENT' : finalPayable === 0 ? '000000000000' : cleanUTR
        );
        data.append('emiInterval', emiInterval);

        if (discountInfo.applied) {
            data.append(
                'appliedCoupon',
                JSON.stringify({
                    code: discountInfo.code,
                    discountValue: discountInfo.amount
                })
            );
        }

        try {
            const res = await axios.post(`${API_BASE}/registration/submit`, data);
            if (res.data.success) {
                setRegSuccessData({
                    regId: res.data.registrationId,
                    pass: res.data.rawPassword || 'Check Email',
                    isReturning: res.data.isReturning
                });
                setShowPaymentModal(false);
            }
        } catch (err) {
            triggerToast(err.response?.data?.message || 'Registration submission failed');
        } finally {
            setIsConfirming(false);
        }
    };

    const activeAmountNow = paymentOption === 'FULL' ? finalPayable : partialPayable;
    const upiUri = `upi://pay?pa=318334639811970@cnrb&pn=${encodeURIComponent('EXPERT COMPUTER ACADEMY')}&am=${activeAmountNow}&cu=INR`;

    return (
        <main className="min-h-screen bg-[#070D1D] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8 font-sans relative overflow-x-hidden selection:bg-[#F37021]/30 selection:text-orange-200">
            <SEO
                title="Student Admission & Online Registration | Expert Computer Academy Patna"
                description="Apply online for ADCA, Python, Java, Full Stack Web Development, Tally Prime & Generative AI courses at Expert Computer Academy, Boring Road Patna."
                url="https://expertcomputeracademy.in/registration"
            />

            {/* AMBIENT GLOWS */}
            <div className="absolute top-0 left-1/4 w-[420px] md:w-[640px] h-[420px] md:h-[640px] bg-gradient-to-tr from-[#F37021]/15 via-[#1A5F7A]/15 to-transparent rounded-full blur-[130px] pointer-events-none -z-10" />

            <AnimatePresence>{toast.show && <ToastUI msg={toast.msg} type={toast.type} />}</AnimatePresence>

            {/* PAYMENT MODAL */}
            <AnimatePresence>
                {showPaymentModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[4000] bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.96, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-[#0B172E] border border-slate-700 border-t-4 border-t-[#F37021] rounded-t-3xl sm:rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl relative"
                        >
                            {isConfirming && <ConfirmingOverlay />}
                            <div className="p-6 sm:p-9 space-y-6">
                                <div className="flex justify-between items-start gap-4">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#F37021]">
                                            Step 3 of 3 • Fee Settlement
                                        </span>
                                        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                                            Expert Academy Payment Gateway
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => setShowPaymentModal(false)}
                                        aria-label="Close payment gateway"
                                        className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:text-red-400 border border-slate-700"
                                    >
                                        <FiX size={20} />
                                    </button>
                                </div>

                                {/* Payment Mode Selector */}
                                <div className="grid grid-cols-3 gap-2.5">
                                    {[
                                        { id: 'FULL', label: 'Full UPI' },
                                        { id: 'PARTIAL', label: 'Installment' },
                                        { id: 'CASH', label: 'Walk-In Cash' }
                                    ].map((opt) => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => {
                                                setPaymentOption(opt.id);
                                                setTimeLeft(300);
                                            }}
                                            className={`py-3.5 px-2 rounded-2xl border font-bold text-xs uppercase tracking-wider transition-all ${
                                                paymentOption === opt.id
                                                    ? 'border-[#F37021] bg-[#F37021]/15 text-white shadow'
                                                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                {paymentOption !== 'CASH' ? (
                                    <div className="space-y-5">
                                        {paymentOption === 'PARTIAL' && (
                                            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 flex gap-3">
                                                {[3, 6].map((m) => (
                                                    <button
                                                        key={m}
                                                        type="button"
                                                        onClick={() => setEmiInterval(m)}
                                                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                                            emiInterval === m
                                                                ? 'bg-[#1A5F7A] text-white shadow'
                                                                : 'bg-slate-900 text-slate-400 hover:text-white'
                                                        }`}
                                                    >
                                                        {m} Monthly Parts
                                                    </button>
                                                ))}
                                            </div>
                                        )}

                                        {finalPayable > 0 ? (
                                            <>
                                                <div className="flex flex-col sm:flex-row gap-6 items-center bg-slate-950/80 p-6 rounded-2xl border border-slate-800">
                                                    <div className="relative shrink-0">
                                                        <div className="w-36 h-36 bg-white p-2.5 rounded-2xl flex items-center justify-center">
                                                            {timeLeft > 0 ? (
                                                                <img
                                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUri)}`}
                                                                    alt="Academy UPI QR Code"
                                                                    className="w-full h-full"
                                                                />
                                                            ) : (
                                                                <div className="text-red-600 font-black text-xs text-center">
                                                                    QR EXPIRED
                                                                </div>
                                                            )}
                                                        </div>
                                                        {timeLeft > 0 && (
                                                            <div className="absolute -top-2.5 -right-2.5 bg-[#F37021] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                                                                0{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 text-center sm:text-left space-y-1.5">
                                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                            Payable Now
                                                        </p>
                                                        <div className="text-4xl font-black text-white">
                                                            ₹{activeAmountNow.toLocaleString()}
                                                        </div>
                                                        <p className="text-xs text-slate-300">
                                                            Scan with GPay, PhonePe, Paytm, or BHIM UPI, then enter the 12-digit UTR below.
                                                        </p>
                                                    </div>
                                                </div>

                                                <InputField
                                                    label="12-Digit UPI Transaction UTR"
                                                    icon={<FiSmartphone />}
                                                    value={transactionId}
                                                    maxLength={12}
                                                    onChange={(v) => setTransactionId(v.replace(/\D/g, '').slice(0, 12))}
                                                    placeholder="e.g. 412345678901"
                                                />
                                            </>
                                        ) : (
                                            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-1">
                                                <div className="text-sm font-bold text-emerald-300">100% Fee Waiver Applied</div>
                                                <p className="text-xs text-slate-300">Click below to complete your enrollment.</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="p-5 bg-orange-500/10 rounded-2xl border border-orange-500/25 flex items-center gap-4">
                                            <div className="w-11 h-11 rounded-xl bg-[#F37021]/20 text-[#F37021] flex items-center justify-center shrink-0">
                                                <FiCreditCard size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-white">Front-Desk Walk-In Receipt</h3>
                                                <p className="text-xs text-slate-300">
                                                    Enter the exact cash amount deposited at Boring Road Campus.
                                                </p>
                                            </div>
                                        </div>

                                        <InputField
                                            label="Cash Amount Received (₹)"
                                            icon={<FiCheckCircle />}
                                            placeholder="e.g. 5000"
                                            value={cashPaidAmount}
                                            onChange={(v) => {
                                                const cleanVal = v.replace(/\D/g, '');
                                                if (Number(cleanVal) > finalPayable) {
                                                    setCashPaidAmount(finalPayable.toString());
                                                    triggerToast(`Maximum payable is ₹${finalPayable.toLocaleString()}`);
                                                } else {
                                                    setCashPaidAmount(cleanVal);
                                                }
                                            }}
                                        />

                                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                                            <span className="font-bold uppercase tracking-wider text-slate-400">
                                                Remaining Balance
                                            </span>
                                            <span
                                                className={`text-lg font-black ${
                                                    Number(cashPaidAmount) === finalPayable
                                                        ? 'text-emerald-400'
                                                        : 'text-[#F37021]'
                                                }`}
                                            >
                                                ₹{(finalPayable - (Number(cashPaidAmount) || 0)).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={handleFinalSubmit}
                                    disabled={isConfirming || (paymentOption !== 'CASH' && finalPayable > 0 && timeLeft <= 0)}
                                    className="w-full py-4 bg-[#F37021] hover:bg-orange-600 disabled:opacity-50 text-white rounded-2xl font-bold uppercase text-xs tracking-wider shadow-lg transition-all flex items-center justify-center gap-2"
                                >
                                    {paymentOption === 'CASH' ? 'Confirm Walk-In Receipt' : 'Submit & Verify Enrollment'}{' '}
                                    <FiArrowRight />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MAIN CONTENT CONTAINER */}
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between gap-4 mb-8">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2.5 text-slate-300 hover:text-[#F37021] text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                        <FiArrowLeft /> Back to Academy
                    </Link>

                    <div className="flex items-center gap-2 text-xs font-bold">
                        <span className={`px-3 py-1 rounded-full ${!isVerified ? 'bg-[#F37021] text-white' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'}`}>
                            1. Email Verify
                        </span>
                        <span className={`px-3 py-1 rounded-full ${isVerified ? 'bg-[#F37021] text-white' : 'bg-slate-900 text-slate-500 border border-slate-800'}`}>
                            2. Profile & Fee
                        </span>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {!isVerified ? (
                        <VerificationGate
                            formData={formData}
                            setFormData={setFormData}
                            otp={otp}
                            setOtp={setOtp}
                            otpSent={otpSent}
                            setOtpSent={setOtpSent}
                            isVerifying={isVerifying}
                            handleSendOtp={handleSendOtp}
                            handleVerifyOtp={handleVerifyOtp}
                        />
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-[#0B172E] rounded-3xl shadow-2xl overflow-hidden border border-slate-800"
                        >
                            {/* Header Banner */}
                            <div className="bg-gradient-to-r from-[#1A5F7A] to-[#0F2942] p-6 sm:p-10 text-white border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <span className="bg-[#F37021] text-[10px] font-bold px-3.5 py-1 rounded-full uppercase tracking-widest mb-3 inline-block">
                                        Admission Session {currentYear}
                                    </span>
                                    <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                                        Student Admission Profile
                                    </h1>
                                    <p className="text-xs sm:text-sm text-slate-200 mt-1">
                                        Verified Email: <span className="font-semibold text-white">{formData.email}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 sm:p-10 space-y-12">
                                {/* Biometric Photo Upload */}
                                <div className="flex flex-col items-center">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        hidden
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                    />
                                    <div
                                        className="relative cursor-pointer group"
                                        onClick={() => !isValidatingImage && fileInputRef.current?.click()}
                                    >
                                        <div
                                            className={`w-36 h-36 sm:w-44 sm:h-44 bg-slate-950 rounded-3xl border-2 overflow-hidden flex items-center justify-center transition-all shadow-xl ${
                                                errors.image
                                                    ? 'border-red-500'
                                                    : 'border-slate-700 group-hover:border-[#F37021]'
                                            }`}
                                        >
                                            {isValidatingImage ? (
                                                <FiLoader className="text-3xl text-[#F37021] animate-spin" />
                                            ) : previewImage ? (
                                                <img
                                                    src={previewImage}
                                                    className="w-full h-full object-cover object-top"
                                                    alt="Verified Student Portrait"
                                                />
                                            ) : (
                                                <FiCamera className="text-4xl text-slate-600 group-hover:text-slate-400 transition-colors" />
                                            )}
                                        </div>
                                        <div className="absolute -bottom-2 -right-2 bg-[#F37021] p-3 rounded-2xl text-white shadow-lg">
                                            <FiUpload size={16} />
                                        </div>
                                    </div>
                                    <p className="text-xs font-bold text-slate-300 mt-4">
                                        Upload Front-Facing Portrait Photo *
                                    </p>
                                    {errors.image && (
                                        <span className="text-xs text-red-400 font-semibold mt-1">{errors.image}</span>
                                    )}
                                </div>

                                {/* 1. Identity Credentials */}
                                <section className="space-y-6">
                                    <SectionTitle title="1. Identity Credentials" />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <InputField
                                            label="Student Full Name *"
                                            icon={<FiUser />}
                                            placeholder="Enter full name"
                                            value={formData.name}
                                            error={errors.name}
                                            onChange={(v) => {
                                                setFormData((prev) => ({ ...prev, name: v }));
                                                setErrors((prev) => ({ ...prev, name: undefined }));
                                            }}
                                        />
                                        <InputField
                                            label="Father's Name *"
                                            icon={<FiUser />}
                                            placeholder="Enter father's name"
                                            value={formData.fatherName}
                                            error={errors.fatherName}
                                            onChange={(v) => {
                                                setFormData((prev) => ({ ...prev, fatherName: v }));
                                                setErrors((prev) => ({ ...prev, fatherName: undefined }));
                                            }}
                                        />
                                        <InputField
                                            label="Date of Birth *"
                                            icon={<FiCalendar />}
                                            type="date"
                                            value={formData.dob}
                                            max={today}
                                            error={errors.dob}
                                            onChange={handleDobChange}
                                        />
                                        <InputField
                                            label="12-Digit Aadhaar Number *"
                                            icon={<FiFileText />}
                                            placeholder="12 digits"
                                            maxLength={12}
                                            value={formData.aadhaarNo}
                                            error={errors.aadhaarNo}
                                            onChange={(v) => {
                                                setFormData((prev) => ({ ...prev, aadhaarNo: v.replace(/\D/g, '') }));
                                                setErrors((prev) => ({ ...prev, aadhaarNo: undefined }));
                                            }}
                                        />
                                        <InputField
                                            label="Mobile Number (WhatsApp) *"
                                            icon={<FiPhone />}
                                            placeholder="10-digit mobile"
                                            maxLength={10}
                                            value={formData.phone}
                                            error={errors.phone}
                                            onChange={(v) => {
                                                setFormData((prev) => ({ ...prev, phone: v.replace(/\D/g, '') }));
                                                setErrors((prev) => ({ ...prev, phone: undefined }));
                                            }}
                                        />
                                        <InputField
                                            label="Residential Address *"
                                            placeholder="Street, Area, City, PIN"
                                            value={formData.address}
                                            error={errors.address}
                                            onChange={(v) => {
                                                setFormData((prev) => ({ ...prev, address: v }));
                                                setErrors((prev) => ({ ...prev, address: undefined }));
                                            }}
                                        />
                                    </div>
                                </section>

                                {/* 2. Academic Background */}
                                <section className="space-y-6">
                                    <SectionTitle title="2. Academic Background" />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <AcademicBox
                                            title="Class X (Matriculation)"
                                            prefix="highSchool"
                                            formData={formData}
                                            setFormData={setFormData}
                                            errors={errors}
                                            onYear={handleYearInput}
                                            onPercent={handlePercentInput}
                                        />
                                        <AcademicBox
                                            title="Class XII (Intermediate)"
                                            prefix="inter"
                                            formData={formData}
                                            setFormData={setFormData}
                                            errors={errors}
                                            onYear={handleYearInput}
                                            onPercent={handlePercentInput}
                                        />
                                    </div>
                                </section>

                                {/* 3. Program Selection & Fee Summary */}
                                <section className="space-y-6">
                                    <SectionTitle title="3. Program & Fee Summary" />
                                    <div className="bg-slate-950/90 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6">
                                        <div>
                                            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 block">
                                                Select Academic Program *{' '}
                                                {errors.course && (
                                                    <span className="text-red-400 normal-case">— {errors.course}</span>
                                                )}
                                            </label>
                                            <div className="relative">
                                                <FiBookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-[#F37021]" />
                                                <select
                                                    value={formData.course}
                                                    onChange={(e) => handleCourseSelect(e.target.value)}
                                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-900 border border-slate-700 rounded-2xl text-base md:text-sm font-bold text-white outline-none focus:border-[#F37021]"
                                                >
                                                    <option value="">-- Choose a Course Track --</option>
                                                    {allCourses.map((c) => (
                                                        <option key={c.id || c.title} value={c.title}>
                                                            {c.title}
                                                            {parseCoursePrice(c) > 0
                                                                ? ` — ₹${parseCoursePrice(c).toLocaleString()}`
                                                                : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800">
                                            <div>
                                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                    Selected Program
                                                </p>
                                                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                                                    {formData.course || 'No Course Selected'}
                                                </h3>
                                                {discountInfo.applied && (
                                                    <p className="text-xs text-emerald-400 font-semibold mt-1">
                                                        Promo {discountInfo.code} applied (-₹{discountInfo.amount.toLocaleString()})
                                                    </p>
                                                )}
                                            </div>
                                            <div className="sm:text-right">
                                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                    Net Payable Fee
                                                </p>
                                                <div
                                                    className={`text-3xl sm:text-4xl font-black ${
                                                        discountInfo.applied ? 'text-emerald-400' : 'text-[#F37021]'
                                                    }`}
                                                >
                                                    ₹{finalPayable.toLocaleString()}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Promo Code Input */}
                                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                            <div className="relative flex-1">
                                                <FiTag className="absolute left-4 top-1/2 -translate-y-1/2 text-[#F37021]" />
                                                <input
                                                    type="text"
                                                    disabled={discountInfo.applied}
                                                    placeholder="Have a promo code?"
                                                    value={couponCode}
                                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-3.5 pl-11 pr-4 text-base md:text-sm font-bold text-white uppercase outline-none focus:border-[#F37021] disabled:opacity-60"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleApplyCoupon}
                                                disabled={isValidatingCoupon}
                                                className={`px-7 py-3.5 rounded-2xl font-bold uppercase text-xs tracking-wider transition-all flex items-center justify-center ${
                                                    discountInfo.applied
                                                        ? 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-600 hover:text-white'
                                                        : 'bg-[#1A5F7A] hover:bg-teal-700 text-white'
                                                }`}
                                            >
                                                {isValidatingCoupon ? (
                                                    <FiRefreshCw className="animate-spin" />
                                                ) : discountInfo.applied ? (
                                                    'Remove'
                                                ) : (
                                                    'Apply Code'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </section>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (validateForm()) setShowReview(true);
                                    }}
                                    className="w-full py-4 sm:py-5 bg-[#F37021] hover:bg-orange-600 text-white rounded-2xl text-sm font-black uppercase tracking-wider shadow-xl flex items-center justify-center gap-3 active:scale-[0.99] transition-all"
                                >
                                    Review Application <FiArrowRight />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* REVIEW MODAL */}
            <AnimatePresence>
                {showReview && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[2500] bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.96, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-[#0B172E] border border-slate-700 rounded-t-3xl sm:rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
                        >
                            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900">
                                <h2 className="text-xl sm:text-2xl font-black text-white">
                                    Verify Application Details
                                </h2>
                                <button
                                    onClick={() => setShowReview(false)}
                                    className="p-2.5 bg-slate-800 rounded-xl text-slate-300 hover:text-red-400"
                                >
                                    <FiX size={18} />
                                </button>
                            </div>

                            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
                                <div className="flex items-center gap-5">
                                    <img
                                        src={previewImage}
                                        className="w-20 h-20 rounded-2xl object-cover object-top border border-slate-700"
                                        alt="Student Preview"
                                    />
                                    <div>
                                        <h3 className="text-xl sm:text-2xl font-black text-white">{formData.name}</h3>
                                        <p className="text-[#F37021] font-bold text-xs uppercase tracking-wider mt-0.5">
                                            {formData.course}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <ReviewItem label="Email" value={formData.email} />
                                    <ReviewItem label="Mobile" value={formData.phone} />
                                    <ReviewItem
                                        label="Aadhaar ID"
                                        value={
                                            formData.aadhaarNo
                                                ? `•••• •••• ${formData.aadhaarNo.slice(-4)}`
                                                : 'N/A'
                                        }
                                    />
                                    <ReviewItem label="Date of Birth" value={formData.dob} />
                                    <ReviewItem label="Father's Name" value={formData.fatherName} />
                                    <ReviewItem label="Address" value={formData.address} />
                                </div>

                                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 border-b-4 border-b-[#F37021] flex justify-between items-center">
                                    <span className="text-sm font-bold uppercase tracking-wider text-slate-300">
                                        Net Payable Total
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-black text-[#F37021]">
                                        ₹{finalPayable.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6 bg-slate-900 border-t border-slate-800 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowReview(false)}
                                    className="py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold uppercase text-xs tracking-wider"
                                >
                                    Edit Details
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowReview(false);
                                        setShowPaymentModal(true);
                                    }}
                                    className="py-3.5 bg-[#F37021] hover:bg-orange-600 text-white rounded-xl font-bold uppercase text-xs tracking-wider shadow-lg"
                                >
                                    Proceed to Payment
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* SUCCESS MODAL */}
            <AnimatePresence>
                {regSuccessData && (
                    <div className="fixed inset-0 z-[6000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-[#0B172E] border border-slate-700 border-t-4 border-t-emerald-500 rounded-3xl p-8 sm:p-10 max-w-md w-full text-center shadow-2xl space-y-6"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                                <FiCheckCircle size={36} />
                            </div>
                            <div>
                                <h2 className="text-2xl sm:text-3xl font-black text-white">Application Submitted</h2>
                                <p className="text-xs text-slate-300 mt-1">
                                    Save your Student Portal credentials below
                                </p>
                            </div>

                            <div className="space-y-4 text-left bg-slate-950 p-5 rounded-2xl border border-slate-800">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Enrollment ID
                                    </p>
                                    <p className="text-lg sm:text-xl font-mono font-bold text-sky-400 break-all mt-0.5">
                                        {regSuccessData.regId}
                                    </p>
                                </div>

                                {!regSuccessData.isReturning ? (
                                    <div className="pt-3 border-t border-slate-800">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            Initial Portal PIN
                                        </p>
                                        <p className="text-2xl font-mono font-bold text-[#F37021] mt-0.5">
                                            {regSuccessData.pass}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="pt-3 border-t border-slate-800">
                                        <p className="text-xs font-bold text-emerald-400">Returning Student</p>
                                        <p className="text-xs text-slate-300 mt-0.5">
                                            Log in using your existing Student Portal password.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate('/student-login')}
                                className="w-full py-4 bg-[#1A5F7A] hover:bg-teal-700 text-white rounded-2xl font-bold uppercase text-xs tracking-wider shadow-lg transition-colors"
                            >
                                Go to Student Portal
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
}

// --- SUB-COMPONENTS ---
function ToastUI({ msg, type }) {
    return (
        <motion.div
            initial={{ y: -40, x: '-50%', opacity: 0 }}
            animate={{ y: 18, x: '-50%', opacity: 1 }}
            exit={{ y: -40, x: '-50%', opacity: 0 }}
            className={`fixed top-0 left-1/2 z-[5000] px-5 py-3 rounded-2xl text-white text-xs font-bold shadow-2xl flex items-center gap-2.5 max-w-[92vw] ${
                type === 'success'
                    ? 'bg-[#1A5F7A] border border-teal-400/40'
                    : 'bg-red-600 border border-red-400/40'
            }`}
        >
            {type === 'success' ? <FiCheck className="shrink-0" /> : <FiAlertTriangle className="shrink-0" />}
            <span>{msg}</span>
        </motion.div>
    );
}

function SectionTitle({ title }) {
    return (
        <h2 className="text-sm font-black text-white uppercase flex items-center gap-3 tracking-widest">
            <span className="h-5 w-1.5 bg-[#F37021] rounded-full" />
            {title}
        </h2>
    );
}

function ConfirmingOverlay() {
    return (
        <div className="absolute inset-0 z-[100] bg-[#0B172E]/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-8">
            <FiRefreshCw className="text-[#F37021] animate-spin mb-4" size={44} />
            <h3 className="text-xl font-black text-white">Verifying Enrollment...</h3>
            <p className="text-slate-300 text-xs mt-1">Please do not refresh or close this window.</p>
        </div>
    );
}

function InputField({ label, icon, type = 'text', value, onChange, maxLength, placeholder, max, error }) {
    return (
        <div className="w-full text-left">
            <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                {label} {error && <span className="text-red-400 font-semibold">— {error}</span>}
            </label>
            <div className="relative">
                {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>}
                <input
                    type={type}
                    max={max}
                    maxLength={maxLength}
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    className={`w-full text-base md:text-sm ${
                        icon ? 'pl-11' : 'px-4'
                    } pr-4 py-3.5 bg-slate-950/90 border rounded-2xl outline-none font-semibold text-white placeholder:text-slate-500 transition-colors ${
                        error ? 'border-red-500' : 'border-slate-800 focus:border-[#F37021]'
                    }`}
                />
            </div>
        </div>
    );
}

function AcademicBox({ title, prefix, formData, setFormData, errors = {}, onYear, onPercent }) {
    const isPursuing = formData[`${prefix}Status`] === 'PURSUING';
    return (
        <div className="p-5 sm:p-6 bg-slate-950/75 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center gap-2">
                <p className="text-xs font-black text-white uppercase tracking-wider">{title}</p>
                <select
                    value={formData[`${prefix}Status`]}
                    onChange={(e) => setFormData((prev) => ({ ...prev, [`${prefix}Status`]: e.target.value }))}
                    className="text-xs font-bold bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 outline-none text-[#F37021]"
                >
                    <option value="COMPLETED">Completed</option>
                    <option value="PURSUING">Pursuing</option>
                </select>
            </div>
            <InputField
                label="Board / University"
                value={isPursuing ? '' : formData[`${prefix}Board`]}
                error={!isPursuing ? errors[`${prefix}Board`] : undefined}
                onChange={(v) => !isPursuing && setFormData((prev) => ({ ...prev, [`${prefix}Board`]: v }))}
                placeholder={isPursuing ? 'Not Applicable (Pursuing)' : 'e.g. CBSE / BSEB'}
            />
            <div className="grid grid-cols-2 gap-3.5">
                <InputField
                    label="Passing Year"
                    value={isPursuing ? '' : formData[`${prefix}Year`]}
                    error={!isPursuing ? errors[`${prefix}Year`] : undefined}
                    onChange={(v) => !isPursuing && onYear(`${prefix}Year`, v)}
                    placeholder={isPursuing ? 'N/A' : 'YYYY'}
                />
                <InputField
                    label="Score (%)"
                    value={isPursuing ? '' : formData[`${prefix}Percent`]}
                    error={!isPursuing ? errors[`${prefix}Percent`] : undefined}
                    onChange={(v) => !isPursuing && onPercent(`${prefix}Percent`, v)}
                    placeholder={isPursuing ? 'N/A' : '00.0'}
                />
            </div>
        </div>
    );
}

function ReviewItem({ label, value }) {
    return (
        <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800">
            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">{label}</p>
            <p className="font-bold text-white truncate text-sm">{value || 'N/A'}</p>
        </div>
    );
}

function VerificationGate({
    formData,
    setFormData,
    otp,
    setOtp,
    otpSent,
    setOtpSent,
    isVerifying,
    handleSendOtp,
    handleVerifyOtp
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto mt-8 bg-[#0B172E] rounded-3xl shadow-2xl p-8 sm:p-10 border border-slate-800 text-center space-y-6"
        >
            <div className="w-16 h-16 bg-[#F37021]/15 border border-[#F37021]/30 text-[#F37021] rounded-2xl flex items-center justify-center mx-auto">
                <FiShield size={32} />
            </div>

            <div>
                <h1 className="text-2xl font-black text-white">Student Identity Gate</h1>
                <p className="text-xs text-slate-300 mt-1.5">
                    Verify your email address with a one-time passcode to unlock the admission form.
                </p>
            </div>

            <div className="space-y-4">
                <div className="relative">
                    <InputField
                        label="Email Address"
                        icon={<FiMail />}
                        type="email"
                        value={formData.email}
                        onChange={(v) => {
                            if (otpSent) setOtpSent(false);
                            setFormData((prev) => ({ ...prev, email: v }));
                        }}
                        placeholder="student@example.com"
                    />
                </div>

                {otpSent && (
                    <InputField
                        label="6-Digit Email OTP"
                        icon={<FiLock />}
                        value={otp}
                        onChange={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                    />
                )}

                <button
                    type="button"
                    onClick={otpSent ? handleVerifyOtp : handleSendOtp}
                    disabled={isVerifying}
                    className="w-full py-4 bg-[#F37021] hover:bg-orange-600 disabled:opacity-60 text-white rounded-2xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2.5 shadow-lg transition-all"
                >
                    {isVerifying ? (
                        <FiRefreshCw className="animate-spin" />
                    ) : otpSent ? (
                        'Verify OTP & Continue'
                    ) : (
                        'Send Verification OTP'
                    )}{' '}
                    <FiArrowRight />
                </button>

                {otpSent && (
                    <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={isVerifying}
                        className="text-xs font-semibold text-slate-400 hover:text-[#F37021] transition-colors"
                    >
                        Didn't receive the code? Resend OTP
                    </button>
                )}
            </div>

            <div className="pt-4 border-t border-slate-800">
                <p className="text-[11px] font-semibold text-slate-400">
                    Secured by Expert Computer Academy Admissions
                </p>
            </div>
        </motion.div>
    );
}