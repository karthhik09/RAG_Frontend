import logo from './assets/rag-logo.svg';

export default function Error500() {
  const handleRetry = () => {
    if (window.location.pathname === '/500') {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.assign(localStorage.getItem('token') ? '/chat' : '/');
      }
    } else {
      window.location.reload();
    }
  };

  return (
    <main className="relative min-h-screen min-h-dvh w-full bg-[#F5F5F7] font-sans flex flex-col items-center justify-center px-4 pt-20 pb-8 sm:p-6 selection:bg-[#007AFF] selection:text-white overflow-x-hidden">
      <style>{`
        @keyframes doc-pulse { 0%,100% { transform: scale(1) } 12% { transform: scale(.95) } 20% { transform: scale(1.02) } 28% { transform: scale(1) } }
        @keyframes chunk-flow {
          0%,8% { transform: translate(0,0) scale(.4); opacity: 0 }
          14% { transform: translate(0,0) scale(1); opacity: 1 }
          39% { transform: translate(118px,0) scale(1); opacity: 1 }
          49% { transform: translate(134px,18px) rotate(35deg); opacity: 1 }
          64% { transform: translate(140px,65px) rotate(110deg) scale(.5); opacity: 0 }
          100% { opacity: 0 }
        }
        @keyframes pipe-drop {
          0%,38% { transform: translate(0,0) rotate(0) }
          46% { transform: translate(-3px,4px) rotate(-14deg) }
          84% { transform: translate(-4px,5px) rotate(-16deg) }
          96%,100% { transform: translate(0,0) rotate(0) }
        }
        @keyframes server-alert {
          0%,42%,96%,100% { border-color: #93C5FD; box-shadow: 0 8px 22px rgba(0,122,255,.12) }
          48%,86% { border-color: rgba(255,59,48,.65); box-shadow: 0 8px 24px rgba(255,59,48,.18) }
        }
        @keyframes wait-dots { 0%,42%,96%,100% { opacity: 1 } 48%,88% { opacity: 0 } }
        @keyframes error-badge { 0%,44%,92%,100% { opacity: 0; transform: scale(.6) } 50%,86% { opacity: 1; transform: scale(1) } }
        @media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important } }
      `}</style>

      <div className="absolute top-6 left-6 flex items-center">
        <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 object-contain -mr-1" />
        <span className="text-[21px] sm:text-[22px] font-semibold tracking-tight text-[#1D1D1F] leading-none">DocLens</span>
      </div>

      <div className="w-full max-w-[540px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-700 px-4 sm:px-6">
        <h1 className="text-[52px] sm:text-[64px] md:text-[72px] font-bold text-[#F59E0B] leading-none tracking-tight mb-2 sm:mb-4">500</h1>

        <div className="relative w-full max-w-[340px] sm:max-w-[400px] h-[140px] sm:h-[185px] mb-4 sm:mb-5 flex items-center justify-center select-none" aria-label="Document pipeline disconnected from server">
          <div className="relative w-[368px] h-[150px] shrink-0 flex items-center scale-[0.76] min-[400px]:scale-[0.85] sm:scale-100 origin-center">
            <div className="relative z-30 w-[58px] h-[74px] shrink-0 rounded-[9px] border-[1.5px] border-[#93C5FD] bg-gradient-to-b from-white to-[#F0F7FF] p-2.5 flex flex-col justify-between shadow-[0_6px_14px_rgba(0,122,255,.12)]" style={{ animation: 'doc-pulse 5.2s ease-in-out infinite' }}>
              <span className="w-fit rounded-[4px] bg-gradient-to-r from-[#FF3B30] to-[#FF2D55] px-1.5 py-0.5 text-[8px] font-extrabold tracking-wider text-white">PDF</span>
              <div className="space-y-1.5"><div className="h-[3px] rounded-full bg-[#CBD5E1]"/><div className="h-[3px] w-4/5 rounded-full bg-[#CBD5E1]"/><div className="h-[3px] w-3/5 rounded-full bg-[#007AFF]/75"/></div>
              <span className="self-end text-[7px] font-mono font-semibold text-[#505055]">48p</span>
            </div>
            <div className="relative z-10 h-7 w-[92px] border-y border-[#7DD3FC] bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD]" />
            <div className="relative z-20 h-11 w-3.5 shrink-0 rounded-[4px] border border-[#7DD3FC] bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD] flex flex-col items-center justify-between py-1.5"><i className="h-1 w-1 rounded-full bg-[#0284C7]/60"/><i className="h-1 w-1 rounded-full bg-[#0284C7]/60"/></div>
            <span className="absolute left-[112px] top-[67px] z-20 h-4 w-4 rounded-[4px] border border-white/80 bg-[#007AFF] shadow-[0_2px_8px_rgba(0,122,255,.45)]" style={{ animation: 'chunk-flow 5.2s cubic-bezier(.4,0,.2,1) infinite' }}/>
            <span className="absolute left-[112px] top-[67px] z-20 h-3.5 w-3.5 rotate-45 rounded-[3px] border border-white/80 bg-[#AF52DE] shadow-[0_2px_8px_rgba(175,82,222,.45)]" style={{ animation: 'chunk-flow 5.2s cubic-bezier(.4,0,.2,1) infinite', animationDelay: '1.1s' }}/>
            <div className="relative z-10 flex origin-right items-center" style={{ animation: 'pipe-drop 5.2s cubic-bezier(.34,1.45,.64,1) infinite' }}>
              <div className="relative z-20 h-11 w-3.5 shrink-0 rounded-[4px] border border-[#7DD3FC] bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD] flex flex-col items-center justify-between py-1.5"><i className="h-1 w-1 rounded-full bg-[#0284C7]/60"/><i className="h-1 w-1 rounded-full bg-[#0284C7]/60"/></div>
              <div className="h-7 w-[92px] border-y border-[#7DD3FC] bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD]" />
            </div>
            <div className="relative z-30 h-[76px] w-[76px] shrink-0 rounded-2xl border-2 bg-gradient-to-b from-white to-[#F0F7FF] p-2 flex flex-col items-center justify-center gap-2.5" style={{ animation: 'server-alert 5.2s ease-in-out infinite' }}>
              <span className="text-[12px] font-extrabold tracking-wider text-[#1D1D1F] select-none leading-none">SERVER</span>
              <div className="relative flex h-3 items-center justify-center w-full">
                <span className="flex h-3 items-center gap-1" style={{ animation: 'wait-dots 5.2s ease-in-out infinite' }}>
                  <i className="h-1 w-1 animate-bounce rounded-full bg-[#007AFF]"/>
                  <i className="h-1 w-1 animate-bounce rounded-full bg-[#007AFF] [animation-delay:120ms]"/>
                  <i className="h-1 w-1 animate-bounce rounded-full bg-[#007AFF] [animation-delay:240ms]"/>
                </span>
                <span className="absolute inset-0 flex items-center justify-center gap-1 text-[8px] font-bold uppercase tracking-wider text-[#FF3B30] pointer-events-none" style={{ animation: 'error-badge 5.2s ease-in-out infinite' }}>
                  <i className="h-1.5 w-1.5 rounded-full bg-[#FF3B30] shrink-0"/>
                  <span>ERR</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-center"><span className="text-[15px] font-mono tracking-tight text-[#86868B]">pipeline_status: <strong className="text-[#FF3B30]">broken</strong></span></div>
        <div className="mb-8 sm:mb-10 flex flex-col items-center space-y-2.5 sm:space-y-3">
          <h2 className="text-[24px] sm:text-[28px] md:text-[34px] font-bold leading-snug tracking-tight text-[#1D1D1F]">Something went wrong.</h2>
          <p className="max-w-[440px] text-center text-[14px] sm:text-[15px] md:text-[16px] font-medium text-[#86868B] leading-relaxed">Our server hit an unexpected error while processing your request. Please try again.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={handleRetry} className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-full border border-[#D1D1D6] bg-white text-[14px] font-semibold text-[#1D1D1F] shadow-sm transition-all duration-200 hover:bg-[#EAEAEB] active:scale-[0.98]">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 17a9 9 0 1 1-7-14c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>Try Again
          </button>
          <button type="button" onClick={() => window.location.assign(localStorage.getItem('token') ? '/chat' : '/') } className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#007AFF] text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(0,122,255,.22)] transition-all duration-200 hover:bg-[#0069D9] active:scale-[0.98]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>Back to Workspace
          </button>
        </div>
      </div>
    </main>
  );
}
