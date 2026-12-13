import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postAuth, formatDisplayName, clearStoredChatState } from './api';
import PasswordVisibilityButton from './PasswordVisibilityButton';
import Footer from './Footer';
import useAuthFormNavigation from './useAuthFormNavigation';
import { getEmailError } from './validation';
import logo from './assets/rag-logo.svg';

export default function Login() {
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { formRef, shouldAutoFocus, containerStyle, formProps } = useAuthFormNavigation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const nextEmailError = getEmailError(email);
    const nextPasswordError = password ? '' : 'Password is required.';
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) return;

    setNotice({ type: '', text: '' });
    setIsSubmitting(true);

    try {
      const user = await postAuth('login', { email: email.trim().toLowerCase(), password });
      localStorage.setItem('token', user.token);
      localStorage.setItem('email', user.email || email.trim().toLowerCase());
      localStorage.setItem('name', formatDisplayName(user.name) || '');
      localStorage.setItem('userId', String(user.id || ''));
      clearStoredChatState();
      navigate('/chat', { replace: true });
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'Login failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative min-h-screen min-h-dvh w-full flex flex-col items-center justify-between bg-[#E8E8ED] font-sans selection:bg-[#007AFF] selection:text-white p-3 sm:p-6 md:p-8 pt-16 sm:pt-20 md:pt-8 pb-3 sm:pb-6"
      style={containerStyle}
    >
      <Link to="/about" className="absolute right-4 top-4 sm:right-6 sm:top-6 z-20 h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] text-[13.5px] sm:text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(0,122,255,.22)] transition hover:bg-[#0069D9] active:scale-[.98] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40">
        About Us
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm:w-[15px] sm:h-[15px]"><path d="m9 18 6-6-6-6" /></svg>
      </Link>
      <div className="w-full max-w-[1000px] bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] md:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col md:flex-row border border-gray-200 my-auto">
        <div className="w-full md:w-[48%] bg-white border-b md:border-b-0 md:border-r border-gray-100 p-6 sm:p-8 md:p-12 flex flex-col justify-between">
          <div className="flex items-center">
            <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 -mr-1" />
            <span className="text-[21px] sm:text-[23px] font-semibold text-[#1D1D1F] tracking-tight leading-none">DocLens</span>
          </div>

          <div className="my-4 sm:my-6 relative w-full h-[230px] sm:h-[280px] md:h-[370px] bg-[#EAEAEA] rounded-2xl sm:rounded-3xl shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] overflow-hidden flex items-center justify-center isolate border border-gray-200 pointer-events-none select-none">
            <style>{`
              @keyframes float-1 { 0%, 100% { transform: translateY(0px) rotate(-6deg); } 50% { transform: translateY(-5px) rotate(-7deg); } }
              @keyframes float-2 { 0%, 100% { transform: translateY(0px) rotate(4deg); } 50% { transform: translateY(-3px) rotate(5deg); } }
              @keyframes float-3 { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-6px) rotate(0deg); } }
              @keyframes scan-laser { 0% { top: -10%; opacity: 0; } 15% { opacity: 1; } 45% { top: 110%; opacity: 1; } 50%, 100% { top: 110%; opacity: 0; } }
              @keyframes seq-user { 0%, 48% { opacity: 0; transform: translateY(12px) scale(0.95); } 52%, 92% { opacity: 1; transform: translateY(0) scale(1); } 96%, 100% { opacity: 0; transform: translateY(-6px) scale(0.95); } }
              @keyframes seq-highlight { 0%, 51% { background-color: #D1D5DB; } 55%, 92% { background-color: #93C5FD; } 96%, 100% { background-color: #D1D5DB; } }
              @keyframes seq-typing { 0%, 55% { opacity: 0; transform: translateX(-12px) scale(0.95); pointer-events: none; } 58% { opacity: 1; transform: translateX(0) scale(1); } 70% { opacity: 1; transform: translateX(0) scale(1); } 74%, 100% { opacity: 0; transform: translateX(-12px) scale(0.95); pointer-events: none; } }
              @keyframes seq-answer { 0%, 72% { opacity: 0; transform: translateX(-12px) scale(0.95); pointer-events: none; } 76%, 92% { opacity: 1; transform: translateX(0) scale(1); } 96%, 100% { opacity: 0; transform: translateX(-12px) scale(0.95); pointer-events: none; } }
              .anim-page-bottom { animation: float-1 7s ease-in-out infinite; will-change: transform; }
              .anim-page-middle { animation: float-2 6s ease-in-out infinite; will-change: transform; }
              .anim-page-top { animation: float-3 5s ease-in-out infinite; will-change: transform; }
              .anim-laser { animation: scan-laser 9s ease-in-out infinite; will-change: top, opacity; }
              .anim-user-bubble { animation: seq-user 9s ease-in-out infinite; will-change: transform, opacity; }
              .anim-highlight-1 { animation: seq-highlight 9s ease-in-out infinite; }
              .anim-highlight-2 { animation: seq-highlight 9s ease-in-out infinite; }
              .anim-typing-bubble { animation: seq-typing 9s ease-in-out infinite; will-change: transform, opacity; }
              .anim-answer-card { animation: seq-answer 9s ease-in-out infinite; will-change: transform, opacity; }
            `}</style>

            <div className="relative w-[340px] h-[300px] flex items-center justify-center scale-[0.70] sm:scale-[0.85] md:scale-100 origin-center shrink-0">
              <div className="relative w-[185px] h-[280px] mr-14 my-auto">
                <div className="absolute inset-0 bg-white rounded-xl shadow-md border border-gray-300 anim-page-bottom origin-bottom-left"></div>
                <div className="absolute inset-0 bg-white rounded-xl shadow-md border border-gray-300 anim-page-middle origin-bottom-right"></div>
                <div className="absolute inset-0 bg-white rounded-xl shadow-xl border border-gray-300 anim-page-top overflow-hidden flex flex-col p-3.5 justify-between">
                  <div className="absolute left-0 right-0 h-[2.5px] bg-[#007AFF] shadow-[0_0_14px_4px_rgba(0,122,255,0.5)] anim-laser z-20"></div>

                  <div className="flex items-center justify-between">
                    <span className="bg-[#E53935] text-white text-[8px] font-bold px-1.5 py-0.5 rounded shadow-sm">PDF</span>
                    <span className="text-[9px] font-semibold text-gray-400">1 / 4</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-full"></div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-11/12"></div>
                    <div className="flex gap-1">
                      <div className="h-2 anim-highlight-1 rounded-sm w-3/4"></div>
                      <div className="h-2 bg-[#D1D5DB] rounded-sm w-1/5"></div>
                    </div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-4/5"></div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-full"></div>
                    <div className="flex gap-1">
                      <div className="h-2 bg-[#D1D5DB] rounded-sm w-1/2"></div>
                      <div className="h-2 anim-highlight-2 rounded-sm w-2/5"></div>
                    </div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-5/6"></div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-3/4"></div>
                  </div>

                  <div className="space-y-1.5 pb-0.5">
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-full"></div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-11/12"></div>
                    <div className="h-1.5 bg-[#D1D5DB] rounded-full w-4/5"></div>
                  </div>
                </div>
              </div>

              <div className="absolute top-16 right-4 bg-[#007AFF] text-white px-3.5 py-2 rounded-2xl rounded-br-[4px] shadow-lg anim-user-bubble z-30">
                <p className="text-[11px] font-semibold leading-snug whitespace-nowrap">What is the summary?</p>
              </div>

              <div className="absolute bottom-4 left-4 bg-[#1C1C1E] text-white px-3.5 py-2 rounded-2xl rounded-tl-[4px] shadow-2xl border border-gray-700 w-[64px] h-[32px] flex items-center justify-center anim-typing-bubble z-40 origin-bottom-left">
                <div className="flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 bg-[#1C1C1E] text-white p-3 rounded-2xl rounded-tl-[4px] shadow-2xl border border-gray-700 w-[240px] anim-answer-card z-40 origin-bottom-left">
                <p className="text-[11px] font-medium text-gray-100 leading-snug mb-2">
                  This document provides a complete overview of key findings<span className="text-[#007AFF] font-bold text-[8px] align-super ml-0.5">1</span>, core topics, and essential guidelines<span className="text-[#007AFF] font-bold text-[8px] align-super ml-0.5">2</span>.
                </p>

                <div className="border-t border-gray-800 pt-1.5 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="bg-[#007AFF] text-white text-[7px] font-bold w-3 h-3 flex items-center justify-center rounded-full">1</span>
                    <span className="text-[9px] text-gray-400 font-medium">Document.pdf, p. 1</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="bg-[#007AFF] text-white text-[7px] font-bold w-3 h-3 flex items-center justify-center rounded-full">2</span>
                    <span className="text-[9px] text-gray-400 font-medium">Document.pdf, p. 3</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-[24px] sm:text-[28px] md:text-[36px] font-semibold text-[#1D1D1F] tracking-tight leading-[1.18] mb-2 md:mb-3">
              <>Welcome to <br className="hidden sm:inline" /> your workspace.</>
            </h2>
            <p className="text-[14px] sm:text-[15px] md:text-[16px] text-[#86868B] leading-relaxed max-w-[340px] font-medium">
              Ask anything about your documents and get answers backed by exact page citations.
            </p>
          </div>
        </div>

        <div className="w-full md:w-[52%] p-6 sm:p-8 md:p-14 flex flex-col justify-center bg-white">
          <div className="mb-6 md:mb-10">
            <h1 className="text-[24px] sm:text-[28px] font-semibold text-[#1D1D1F] tracking-tight mb-1.5 sm:mb-2">
              Sign in
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#86868B]">
              Welcome back! Please enter your details.
            </p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} {...formProps} noValidate className="flex flex-col gap-4 sm:gap-6">
            <div className="flex flex-col">
              <label htmlFor="login-email" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1.5 sm:mb-2.5 ml-1">Email</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  const value = e.target.value;
                  setEmail(value);
                  setEmailError(getEmailError(value));
                  setNotice({ type: '', text: '' });
                }}
                autoComplete="email"
                autoFocus={shouldAutoFocus}
                enterKeyHint="next"
                placeholder="name@example.com"
                className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 py-3 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] appearance-none max-md:scroll-mt-24 max-md:scroll-mb-40"
              />
              {emailError && <p className="mt-1 text-xs text-red-600">{emailError}</p>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="login-password" className="text-[14px] sm:text-[15px] font-semibold text-[#1D1D1F] mb-1.5 sm:mb-2.5 ml-1">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  autoComplete="current-password"
                  enterKeyHint="go"
                  onChange={(e) => {
                    const value = e.target.value;
                    setPassword(value);
                    if (passwordError && value) setPasswordError('');
                    setNotice({ type: '', text: '' });
                  }}
                  placeholder="Enter your password"
                  className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 pr-12 py-3 sm:py-3.5 rounded-xl border border-transparent focus:bg-white focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] appearance-none max-md:scroll-mt-24 max-md:scroll-mb-40"
                />
                <PasswordVisibilityButton visible={showPassword} onToggle={() => setShowPassword((visible) => !visible)} className="absolute right-2 top-1/2 -translate-y-1/2" />
              </div>
              {passwordError && <p className="mt-1 text-xs text-red-600">{passwordError}</p>}
            </div>

            {notice.text && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
              >
                {notice.text}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#007AFF] hover:bg-[#0069D9] text-white rounded-full py-3.5 text-[15px] sm:text-[16px] font-semibold mt-1 sm:mt-2 active:scale-[0.98] transition-all duration-200 shadow-sm"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 md:mt-8">
            <p className="text-[13px] sm:text-[14px] text-[#86868B] text-center font-medium">
              Don't have an account? <Link to="/signup" className="text-[#007AFF] font-semibold hover:text-[#0056B3] transition-colors">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer className="w-full text-center text-[11px] sm:text-[12px] text-[#6E6E73] mt-4 sm:mt-6" />
    </div>
  );
}
