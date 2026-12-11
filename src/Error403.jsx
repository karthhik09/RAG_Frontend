import logo from './assets/rag-logo.svg';

export default function Error403({ statusCode = 403 }) {
  const VECTOR_NODES = [
    { id: 1, cx: 70, cy: 90, val: 'deny' },
    { id: 2, cx: 240, cy: 80, val: 'deny' },
    { id: 3, cx: 160, cy: 40, val: 'deny' },
    { id: 4, cx: 60, cy: 220, val: 'deny' },
    { id: 5, cx: 250, cy: 230, val: 'deny' },
    { id: 6, cx: 40, cy: 150, val: 'deny' },
    { id: 7, cx: 270, cy: 160, val: 'deny' },
    { id: 8, cx: 110, cy: 130, val: 'deny' },
    { id: 9, cx: 200, cy: 140, val: 'deny' },
    { id: 10, cx: 120, cy: 240, val: 'deny' },
    { id: 11, cx: 200, cy: 250, val: 'deny' },
    { id: 14, cx: 30, cy: 110, val: 'deny' },
    { id: 15, cx: 260, cy: 100, val: 'deny' },
    { id: 16, cx: 90, cy: 190, val: 'deny' },
    { id: 19, cx: 180, cy: 220, val: 'deny' },
    { id: 22, cx: 160, cy: 270, val: 'deny' },
    { id: 24, cx: 140, cy: 80, val: 'deny' },
    { id: 27, cx: 230, cy: 120, val: 'deny' }
  ];

  const CENTER_X = 150;
  const CENTER_Y = 150;
  const MAX_RADIUS = 180;

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] font-sans flex flex-col items-center justify-center p-6 selection:bg-[#007AFF] selection:text-white">
      <style>
        {`
          @keyframes radar-pulse-red {
            0% { r: 0; opacity: 1; stroke-width: 2.5; }
            100% { r: ${MAX_RADIUS}px; opacity: 0; stroke-width: 0.5; }
          }

          @keyframes activate-node-red {
            0% { fill: #D1D1D6; transform: scale(1); }
            5% { fill: #FF3B30; transform: scale(2.2); }
            20% { fill: #FF3B30; transform: scale(1.6); }
            40%, 100% { fill: #D1D1D6; transform: scale(1); }
          }

          @keyframes activate-text-red {
            0%, 2% { opacity: 0; transform: translateY(0px); }
            8%, 25% { opacity: 1; transform: translateY(-5px); }
            35%, 100% { opacity: 0; transform: translateY(0px); }
          }
        `}
      </style>

      <div className="absolute top-6 left-6 flex items-center">
        <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 object-contain -mr-1" />
        <span className="text-[21px] sm:text-[22px] font-semibold tracking-tight text-[#1D1D1F] leading-none">DocLens</span>
      </div>

      <div className="w-full max-w-[600px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-700 px-4 sm:px-6">
        <h1 className="text-[52px] sm:text-[64px] md:text-[72px] font-bold text-[#FF3B30] leading-none tracking-tight mb-2 sm:mb-4 drop-shadow-sm">
          {statusCode}
        </h1>

        <div className="relative w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] md:w-[320px] md:h-[320px] my-2 sm:my-4 flex items-center justify-center scale-90 sm:scale-100 origin-center">
          <svg width="320" height="320" viewBox="0 0 300 300" className="absolute inset-0 overflow-visible">
            <defs>
              <filter id="red-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="12" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <circle cx={CENTER_X} cy={CENTER_Y} fill="none" stroke="#FF3B30" className="animate-[radar-pulse-red_8s_linear_infinite]" />
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              fill="none"
              stroke="#FF3B30"
              className="animate-[radar-pulse-red_8s_linear_infinite]"
              style={{ animationDelay: '4s' }}
            />

            {VECTOR_NODES.map((node) => {
              const dist = Math.sqrt(Math.pow(node.cx - CENTER_X, 2) + Math.pow(node.cy - CENTER_Y, 2));
              const hitDelay = (dist / MAX_RADIUS) * 8;

              return (
                <circle
                  key={`node-${node.id}`}
                  cx={node.cx}
                  cy={node.cy}
                  r="4.5"
                  fill="#D1D1D6"
                  style={{
                    animation: 'activate-node-red 4s infinite',
                    animationDelay: `${hitDelay}s`,
                    transformOrigin: `${node.cx}px ${node.cy}px`
                  }}
                />
              );
            })}

            {VECTOR_NODES.map((node) => {
              const dist = Math.sqrt(Math.pow(node.cx - CENTER_X, 2) + Math.pow(node.cy - CENTER_Y, 2));
              const hitDelay = (dist / MAX_RADIUS) * 8;

              return (
                <text
                  key={`text-${node.id}`}
                  x={node.cx + 8}
                  y={node.cy - 8}
                  fill="#FF3B30"
                  fontSize="11"
                  fontWeight="bold"
                  style={{
                    opacity: 0,
                    animation: 'activate-text-red 4s infinite',
                    animationDelay: `${hitDelay}s`,
                    transformOrigin: `${node.cx}px ${node.cy}px`
                  }}
                >
                  {node.val}
                </text>
              );
            })}

            <g className="origin-center" style={{ transformOrigin: `${CENTER_X}px ${CENTER_Y}px` }}>
              <circle cx={CENTER_X} cy={CENTER_Y} r="14" fill="#FF3B30" opacity="0.3" filter="url(#red-glow)" />
              <circle cx={CENTER_X} cy={CENTER_Y} r="8" fill="#FF3B30" />
            </g>
          </svg>
        </div>

        <div className="mb-6 flex items-center justify-center">
          <span className="text-[15px] text-[#86868B] font-mono tracking-tight">
            access_level: <span className="text-[#FF3B30] font-bold ml-1">{statusCode === 401 ? 'sign_in_required' : 'denied'}</span>
          </span>
        </div>

        <div className="flex flex-col items-center mb-8 sm:mb-10 space-y-2.5 sm:space-y-3">
          <h2 className="text-[24px] sm:text-[28px] md:text-[34px] text-[#1D1D1F] font-bold tracking-tight leading-snug max-w-[500px]">
            {statusCode === 401 ? 'Sign in to continue.' : 'Context found. Permission lost.'}
          </h2>
          <p className="text-[14px] sm:text-[15px] md:text-[16px] text-[#86868B] max-w-[460px] text-center font-medium leading-relaxed">
            {statusCode === 401
              ? 'Your session is missing or expired. Sign in again to return to your workspace.'
              : 'The document was retrieved, but authorization blocked. Looks like this chunk isn’t yours!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.location.assign('/')}
          className="h-10 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#007AFF] hover:bg-[#0069D9] text-white text-[14px] font-semibold shadow-[0_2px_8px_rgba(0,122,255,0.22)] active:scale-[0.98] transition-all duration-200"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back to Workspace
        </button>
      </div>
    </div>
  );
}
