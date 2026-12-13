import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postAuth, formatDisplayName } from './api';
import PasswordVisibilityButton from './PasswordVisibilityButton';
import Footer from './Footer';
import useAuthFormNavigation from './useAuthFormNavigation';
import logo from './assets/rag-logo.svg';

function getPasswordError(value) {
    if (!value) return 'Password is required.';
    if (value.length < 6 || value.length > 13) return 'Password must be between 6 and 13 characters long.';
    if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter.';
    if (!/\d/.test(value)) return 'Password must contain at least one number.';
    if (!/[^A-Za-z0-9]/.test(value)) return 'Password must contain at least one special character.';
    return '';
}

function getEmailError(value) {
    const normalizedEmail = value.trim();
    if (!normalizedEmail) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return 'Please enter a valid email address.';
    return '';
}

export default function Signup() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const [errors, setErrors] = useState({
        username: '',
        email: '',
        password: '',
        confirm: '',
        server: ''
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const { formRef, shouldAutoFocus, containerStyle, formProps } = useAuthFormNavigation();

    const handleSignup = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim();
        const currentErrors = { username: '', email: '', password: '', confirm: '', server: '' };
        let hasfailed = false;

        if (!normalizedUsername) {
            currentErrors.username = 'Username is required.';
            hasfailed = true;
        }

        currentErrors.email = getEmailError(normalizedEmail);
        if (currentErrors.email) {
            hasfailed = true;
        }

        currentErrors.password = getPasswordError(password);
        if (currentErrors.password) {
            hasfailed = true;
        }

        if (!confirmPassword) {
            currentErrors.confirm = 'Please confirm your password.';
            hasfailed = true;
        } else if (password !== confirmPassword) {
            currentErrors.confirm = 'Passwords do not match.';
            hasfailed = true;
        }

        setErrors(currentErrors);
        if (hasfailed) return;

        setIsSubmitting(true);
        try {
            const user = await postAuth('signup', {
                name: normalizedUsername,
                email: normalizedEmail,
                password
            });
            localStorage.setItem('token', user.token);
            localStorage.setItem('email', user.email || normalizedEmail);
            localStorage.setItem('name', formatDisplayName(user.name || normalizedUsername));
            localStorage.setItem('userId', String(user.id || ''));
            navigate('/chat', { replace: true });
        } catch (error) {
            setErrors({ ...currentErrors, server: error.message || 'Sign up failed. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main
            className="relative min-h-screen min-h-dvh w-full flex flex-col items-center justify-between bg-[#E8E8ED] font-sans selection:bg-[#007AFF] selection:text-white p-3 sm:p-6 md:p-8 pt-16 sm:pt-20 md:pt-8 pb-3 sm:pb-6"
            style={containerStyle}
        >
            <Link to="/about" className="absolute right-4 top-4 sm:right-6 sm:top-6 z-20 h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] text-[13.5px] sm:text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(0,122,255,.22)] transition hover:bg-[#0069D9] active:scale-[.98] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40">
                About Us
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm:w-[15px] sm:h-[15px]"><path d="m9 18 6-6-6-6" /></svg>
            </Link>
            <div className="w-full max-w-[1000px] bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] md:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col md:flex-row border border-gray-200 my-auto">
                <section className="w-full md:w-[48%] bg-white border-b md:border-b-0 md:border-r border-gray-100 p-6 sm:p-8 md:p-12 flex flex-col justify-between">
                    <div className="flex items-center">
                        <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 -mr-1" />
                        <span className="text-[21px] sm:text-[23px] font-semibold text-[#1D1D1F] tracking-tight leading-none">DocLens</span>
                    </div>

                    <div className="my-4 sm:my-6 relative w-full h-[230px] sm:h-[280px] md:h-[370px] bg-[#EAEAEA] rounded-2xl sm:rounded-3xl shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] overflow-hidden flex items-center justify-center isolate border border-gray-200 pointer-events-none select-none">
                        <style>{`
                            @keyframes su-drop { 0% { transform: translateY(-100px) scale(0.9); opacity: 0; } 5% { transform: translateY(-100px) scale(1); opacity: 1; } 15% { transform: translateY(0) scale(1); opacity: 1; } 20%, 100% { transform: translateY(0) scale(0); opacity: 0; } }
                            @keyframes su-bump { 0%, 13% { transform: scale(1); border-color: #D1D5DB; background: transparent; } 15% { transform: scale(0.92); border-color: #007AFF; background: rgba(0, 122, 255, 0.04); } 20% { transform: scale(1); border-color: #D1D5DB; background: transparent; opacity: 1; } 25%, 100% { opacity: 0; pointer-events: none; } }
                            @keyframes su-chunk-1 { 0%, 15% { opacity: 0; transform: translate(0, 0) scale(0.5); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 20% { opacity: 1; transform: translate(0, 0) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 30% { transform: translate(-55px, -110px) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 40%, 95% { opacity: 1; transform: translate(-55px, -110px) scale(1); border-radius: 50%; background: #007AFF; border-color: #fff; box-shadow: 0 0 12px rgba(0,122,255,0.6); } 96%, 100% { opacity: 0; } }
                            @keyframes su-chunk-2 { 0%, 15% { opacity: 0; transform: translate(0, 0) scale(0.5); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 20% { opacity: 1; transform: translate(0, 0) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 30% { transform: translate(-10px, -135px) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 40%, 95% { opacity: 1; transform: translate(-10px, -135px) scale(1); border-radius: 50%; background: #007AFF; border-color: #fff; box-shadow: 0 0 12px rgba(0,122,255,0.6); } 96%, 100% { opacity: 0; } }
                            @keyframes su-chunk-3 { 0%, 15% { opacity: 0; transform: translate(0, 0) scale(0.5); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 20% { opacity: 1; transform: translate(0, 0) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 30% { transform: translate(45px, -115px) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 40%, 95% { opacity: 1; transform: translate(45px, -115px) scale(1); border-radius: 50%; background: #007AFF; border-color: #fff; box-shadow: 0 0 12px rgba(0,122,255,0.6); } 96%, 100% { opacity: 0; } }
                            @keyframes su-chunk-4 { 0%, 15% { opacity: 0; transform: translate(0, 0) scale(0.5); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 20% { opacity: 1; transform: translate(0, 0) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 30% { transform: translate(-30px, -75px) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 40%, 95% { opacity: 1; transform: translate(-30px, -75px) scale(1); border-radius: 50%; background: #007AFF; border-color: #fff; box-shadow: 0 0 12px rgba(0,122,255,0.6); } 96%, 100% { opacity: 0; } }
                            @keyframes su-chunk-5 { 0%, 15% { opacity: 0; transform: translate(0, 0) scale(0.5); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 20% { opacity: 1; transform: translate(0, 0) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 30% { transform: translate(30px, -85px) scale(1); border-radius: 3px; background: #D1D5DB; border-color: #9CA3AF; box-shadow: none; } 40%, 95% { opacity: 1; transform: translate(30px, -85px) scale(1); border-radius: 50%; background: #007AFF; border-color: #fff; box-shadow: 0 0 12px rgba(0,122,255,0.6); } 96%, 100% { opacity: 0; } }
                            @keyframes su-lines { 0%, 40% { opacity: 0; stroke-dashoffset: 400; } 50%, 95% { opacity: 1; stroke-dashoffset: 0; } 96%, 100% { opacity: 0; } }
                            @keyframes su-badge { 0%, 50% { opacity: 0; transform: translateY(10px) scale(0.8); } 55%, 95% { opacity: 1; transform: translateY(0) scale(1); } 96%, 100% { opacity: 0; } }
                            @keyframes su-inputzone { 0%, 60% { opacity: 0; transform: translateY(10px) scale(0.95); pointer-events: none; } 65%, 95% { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; } 96%, 100% { opacity: 0; } }
                            @keyframes su-caret-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
                            .su-drop { animation: su-drop 9s ease-in-out infinite; will-change: transform, opacity; }
                            .su-bump { animation: su-bump 9s ease-in-out infinite; will-change: transform, border-color, background; }
                            .su-chunk-1 { animation: su-chunk-1 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-chunk-2 { animation: su-chunk-2 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-chunk-3 { animation: su-chunk-3 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-chunk-4 { animation: su-chunk-4 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-chunk-5 { animation: su-chunk-5 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-lines { animation: su-lines 9s ease-in-out infinite; will-change: opacity, stroke-dashoffset; }
                            .su-badge { animation: su-badge 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-inputzone { animation: su-inputzone 9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; will-change: transform, opacity; }
                            .su-caret-blink { animation: su-caret-blink 1s step-end infinite; }
                        `}</style>

                        <div className="relative w-[340px] h-[300px] flex items-center justify-center scale-[0.70] sm:scale-[0.85] md:scale-100 origin-center shrink-0">
                            <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none">
                                <div className="absolute bottom-[130px] left-1/2 -translate-x-1/2 w-0 h-0 z-20">
                                    <svg width="200" height="200" className="absolute top-[-100px] left-[-100px] overflow-visible pointer-events-none">
                                        <g transform="translate(100, 100)" stroke="#93C5FD" strokeWidth="2" strokeDasharray="400" strokeDashoffset="400" className="su-lines" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M-55,-110 L-10,-135 L45,-115 L30,-85 L-30,-75 Z" />
                                            <path d="M-55,-110 L-30,-75 L-10,-135 L30,-85" />
                                        </g>
                                    </svg>
                                    <div className="w-[14px] h-[14px] absolute top-[-7px] left-[-7px] su-chunk-1 border-2 border-transparent"></div>
                                    <div className="w-[14px] h-[14px] absolute top-[-7px] left-[-7px] su-chunk-2 border-2 border-transparent"></div>
                                    <div className="w-[14px] h-[14px] absolute top-[-7px] left-[-7px] su-chunk-3 border-2 border-transparent"></div>
                                    <div className="w-[14px] h-[14px] absolute top-[-7px] left-[-7px] su-chunk-4 border-2 border-transparent"></div>
                                    <div className="w-[14px] h-[14px] absolute top-[-7px] left-[-7px] su-chunk-5 border-2 border-transparent"></div>
                                </div>
                                <div className="absolute bottom-[90px] bg-white border border-[#34C759]/40 shadow-lg text-[#34C759] font-semibold text-[12px] rounded-full px-3.5 py-1.5 flex items-center gap-2 z-30 su-badge">
                                    <div className="bg-[#34C759] text-white rounded-full w-3.5 h-3.5 flex items-center justify-center">
                                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                    </div>
                                    Ready to chat
                                </div>
                                <div className="w-12 h-14 bg-white border border-gray-200 rounded shadow-md absolute bottom-[100px] left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-1.5 z-30 su-drop">
                                    <span className="bg-[#E53935] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-sm shadow-sm">PDF</span>
                                    <div className="w-7 h-0.5 bg-gray-200 rounded"></div>
                                    <div className="w-4 h-0.5 bg-gray-200 rounded"></div>
                                </div>
                                <div className="absolute bottom-[96px] w-[190px] h-[64px] border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center bg-white/40 text-gray-500 text-[13px] font-medium z-10 su-bump">Drop your PDF here</div>
                                <div className="absolute bottom-6 w-[260px] h-[54px] bg-white border-2 border-gray-300 shadow-[0_8px_20px_-4px_rgba(0,0,0,0.15)] rounded-[1.25rem] flex items-center px-4 justify-between z-40 su-inputzone">
                                    <div className="flex items-center text-[13px] text-[#1D1D1F] font-medium">Ask your PDF anything <span className="w-[2px] h-4 bg-[#007AFF] ml-1 su-caret-blink"></span></div>
                                    <div className="w-8 h-8 bg-[#007AFF] rounded-full flex items-center justify-center shadow-md">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-[24px] sm:text-[28px] md:text-[36px] font-semibold text-[#1D1D1F] tracking-tight leading-[1.18] mb-2 md:mb-3">Unlock the knowledge inside your documents.</h2>
                        <p className="text-[14px] sm:text-[15px] md:text-[16px] text-[#86868B] leading-relaxed max-w-[340px] font-medium">Chat, extract insights, and summarize complex PDFs effortlessly.</p>
                    </div>
                </section>

                <section className="w-full md:w-[52%] p-6 sm:p-8 md:p-14 flex flex-col justify-center bg-white">
                    <div className="mb-5 sm:mb-8">
                        <h1 className="text-[24px] sm:text-[28px] font-semibold text-[#1D1D1F] tracking-tight mb-1.5 sm:mb-2">Create an account</h1>
                        <p className="text-[14px] sm:text-[15px] text-[#86868B]">Join us to start chatting with your documents.</p>
                    </div>
                    <form ref={formRef} onSubmit={handleSignup} {...formProps} noValidate className="flex flex-col gap-3.5 sm:gap-5">
                        <div className="flex flex-col">
                            <label htmlFor="signup-username" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1 sm:mb-2 ml-1">Username</label>
                            <input id="signup-username" type="text" placeholder="Enter a username" value={username} onChange={(e) => { const value = e.target.value; setUsername(value); setErrors((previous) => ({ ...previous, username: value.trim() ? '' : 'Username is required.', server: '' })); }} autoComplete="username" autoFocus={shouldAutoFocus} enterKeyHint="next" className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 py-2.5 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] max-md:scroll-mt-24 max-md:scroll-mb-40" />
                            {errors.username && <p className="mt-1 text-xs text-red-600">{errors.username}</p>}
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="signup-email" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1 sm:mb-2 ml-1">Email</label>
                            <input id="signup-email" type="email" placeholder="name@example.com" value={email} onChange={(e) => { const value = e.target.value; setEmail(value); setErrors((previous) => ({ ...previous, email: getEmailError(value), server: '' })); }} autoComplete="email" enterKeyHint="next" className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 py-2.5 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] max-md:scroll-mt-24 max-md:scroll-mb-40" />
                            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="signup-password" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1 sm:mb-2 ml-1">Password</label>
                            <div className="relative">
                                <input id="signup-password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(e) => { const value = e.target.value; setPassword(value); setErrors((previous) => ({ ...previous, password: getPasswordError(value), confirm: confirmPassword && confirmPassword !== value ? 'Passwords do not match.' : '', server: '' })); }} autoComplete="new-password" enterKeyHint="next" className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 pr-12 py-2.5 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] max-md:scroll-mt-24 max-md:scroll-mb-40" />
                                <PasswordVisibilityButton visible={showPassword} onToggle={() => setShowPassword((visible) => !visible)} className="absolute right-2 top-1/2 -translate-y-1/2" />
                            </div>
                            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="signup-confirm-password" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1 sm:mb-2 ml-1">Confirm Password</label>
                            <div className="relative">
                                <input id="signup-confirm-password" type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter your password" value={confirmPassword} onChange={(e) => { const value = e.target.value; setConfirmPassword(value); setErrors((previous) => ({ ...previous, confirm: value && value !== password ? 'Passwords do not match.' : '', server: '' })); }} autoComplete="new-password" enterKeyHint="go" className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 pr-12 py-2.5 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] max-md:scroll-mt-24 max-md:scroll-mb-40" />
                                <PasswordVisibilityButton visible={showConfirmPassword} onToggle={() => setShowConfirmPassword((visible) => !visible)} className="absolute right-2 top-1/2 -translate-y-1/2" />
                            </div>
                            {errors.confirm && <p className="mt-1 text-xs text-red-600">{errors.confirm}</p>}
                        </div>
                        {errors.server && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{errors.server}</p>}
                        <button type="submit" disabled={isSubmitting} className="w-full bg-[#007AFF] hover:bg-[#0069D9] disabled:opacity-60 text-white rounded-full py-3.5 text-[15px] sm:text-[16px] font-semibold mt-1 active:scale-[0.98] transition-all duration-200 shadow-sm">{isSubmitting ? 'Creating account...' : 'Sign up'}</button>
                    </form>
                    <p className="mt-6 md:mt-8 text-[13px] sm:text-[14px] text-[#86868B] text-center font-medium">Already have an account? <Link to="/" className="text-[#007AFF] font-semibold hover:text-[#0056B3]">Sign in</Link></p>
                </section>
            </div>
            <Footer className="w-full text-center text-[11px] sm:text-[12px] text-[#6E6E73] mt-4 sm:mt-6" />
        </main>
    );
}
