import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, formatDisplayName } from './api';
import MarkdownMath from './MarkdownMath';
import useMobileChatViewport from './useMobileChatViewport';
import logo from './assets/rag-logo.svg';

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function displayDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

const ACTIVE_DOC_STORAGE_KEY = 'doclens_active_document';
const ACTIVE_SESSION_STORAGE_KEY = 'doclens_active_session_id';
const DRAFT_QUERY_PREFIX = 'doclens_draft_';

function getStoredActiveDocument() {
  try {
    const raw = localStorage.getItem(ACTIVE_DOC_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredActiveDocument(doc) {
  try {
    if (doc) {
      localStorage.setItem(ACTIVE_DOC_STORAGE_KEY, JSON.stringify(doc));
    } else {
      localStorage.removeItem(ACTIVE_DOC_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function getStoredActiveSessionId() {
  try {
    const raw = sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    return raw ? (Number(raw) || raw) : null;
  } catch {
    return null;
  }
}

function setStoredActiveSessionId(sessionId) {
  try {
    if (sessionId !== null && !String(sessionId).startsWith('pending-')) {
      sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, String(sessionId));
    } else {
      sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage unavailable errors
  }
}

function getDraftStorageKey(sessionId, documentId) {
  if (sessionId !== null && !String(sessionId).startsWith('pending-')) {
    return `${DRAFT_QUERY_PREFIX}session_${sessionId}`;
  }
  if (documentId) {
    return `${DRAFT_QUERY_PREFIX}doc_${documentId}`;
  }
  return null;
}

function ScrollingDocName({ name, isHovered, isBold = false }) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [translateX, setTranslateX] = useState(0);
  const [transition, setTransition] = useState('none');
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    if (!isHovered || !containerRef.current || !textRef.current) {
      setTranslateX(0);
      setTransition('transform 0.4s ease-out');
      const resetTimer = setTimeout(() => {
        setIsScrolling(false);
      }, 400);
      return () => clearTimeout(resetTimer);
    }

    const diff = textRef.current.scrollWidth - containerRef.current.clientWidth;
    if (diff <= 4) {
      setTranslateX(0);
      setTransition('none');
      setIsScrolling(false);
      return undefined;
    }

    const maxScroll = diff + 10;
    const scrollDuration = Math.max(3.2, maxScroll / 18);
    const returnDuration = Math.max(1.4, maxScroll / 45);
    const startDelay = 600;
    const endPause = 1400;

    setIsScrolling(true);
    setTranslateX(0);
    setTransition('none');

    // After startDelay, slowly scroll to the end
    const timer1 = setTimeout(() => {
      setTranslateX(-maxScroll);
      setTransition(`transform ${scrollDuration.toFixed(2)}s linear`);
    }, startDelay);

    // After reaching the end and pausing, smoothly scroll back to the start
    const returnDelay = startDelay + (scrollDuration * 1000) + endPause;
    const timer2 = setTimeout(() => {
      setTranslateX(0);
      setTransition(`transform ${returnDuration.toFixed(2)}s cubic-bezier(0.25, 1, 0.5, 1)`);
    }, returnDelay);

    // Mark scrolling finished after arriving back at the start
    const finishDelay = returnDelay + (returnDuration * 1000);
    const timer3 = setTimeout(() => {
      setIsScrolling(false);
    }, finishDelay);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isHovered, name]);

  return (
    <span
      ref={containerRef}
      className="block overflow-hidden whitespace-nowrap min-w-0 w-full relative"
      title={name}
    >
      <span
        ref={textRef}
        style={{
          transform: `translateX(${translateX}px)`,
          transition: transition
        }}
        className={`inline-block ${isBold ? 'font-semibold' : ''} ${isScrolling ? 'pr-4' : 'truncate max-w-full'}`}
      >
        {name}
      </span>
    </span>
  );
}

function SessionRow({ session, isSelected, onOpen, onDelete, isDeleting, isRecent = false, isPending = false }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group flex items-center gap-1 rounded-lg border transition-all duration-200 pr-1 ${isSelected ? 'border-[#D1D1D6] bg-[#EAEAEB]' : 'border-transparent hover:border-[#D1D1D6] hover:bg-[#EAEAEB]'
        }`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-[13.5px] font-medium text-[#1D1D1F] transition-colors"
      >
        <div className="transition-transform duration-200 ease-out group-hover:translate-x-1.5 w-full min-w-0">
          <ScrollingDocName name={session.documentName || 'Document chat'} isHovered={isHovered} isBold={isRecent} />
          {isPending ? (
            <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#007AFF] font-medium">
              <span className="h-2 w-2 rounded-full border-[1.5px] border-[#007AFF] border-t-transparent animate-spin inline-block shrink-0" />
              {session.status === 'UPLOADING' ? 'Uploading…' : 'Processing…'}
            </span>
          ) : (
            <span className="mt-0.5 block text-[11px] text-[#86868B]">{displayDate(session.createdAt)}</span>
          )}
        </div>
      </button>
      {!isPending && (
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          aria-label={`Delete chat ${session.documentName || ''}`}
          title="Delete chat"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#86868B] transition-colors hover:bg-red-50 hover:text-[#D92D20] focus:outline-none focus:ring-2 focus:ring-red-300 disabled:cursor-wait disabled:opacity-40"
        >
          {isDeleting ? (
            <span className="text-[10px]">…</span>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}

export default function Chat() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email') || '';
  const rawName = localStorage.getItem('name') || (email ? email.split('@')[0] : '') || 'there';
  const userName = formatDisplayName(rawName) || 'there';
  const [greeting, setGreeting] = useState(getTimeGreeting);

  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(() => getStoredActiveSessionId());
  const [lastChattedSessionId, setLastChattedSessionId] = useState(() => {
    const saved = localStorage.getItem('lastChattedSessionId');
    return saved ? (Number(saved) || saved) : null;
  });
  const [messages, setMessages] = useState([]);
  const [pendingDocument, setPendingDocument] = useState(() => getStoredActiveDocument());
  const [document, setDocument] = useState(() => {
    const initSessionId = getStoredActiveSessionId();
    if (initSessionId) return null;
    return getStoredActiveDocument();
  });
  const [query, setQuery] = useState(() => {
    const initSessionId = getStoredActiveSessionId();
    const activeDoc = getStoredActiveDocument();
    const key = getDraftStorageKey(initSessionId, initSessionId ? null : activeDoc?.id);
    if (!key) return '';
    try {
      return sessionStorage.getItem(key) || '';
    } catch {
      return '';
    }
  });
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [deletingSessionId, setDeletingSessionId] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [deleteSessionError, setDeleteSessionError] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [isSourcesOpen, setIsSourcesOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return false;
  });
  const [citationSources, setCitationSources] = useState(null);
  const [highlightedCitation, setHighlightedCitation] = useState(null);
  const fileInputRef = useRef(null);
  const chatInputRef = useRef(null);
  const messageLoadRef = useRef(0);
  const interactionRef = useRef(0);
  const uploadControllerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const sourcesPanelRef = useRef(null);
  const chatScrollRef = useRef(null);
  const isInitialSessionLoadRef = useRef(false);
  const pendingDocumentRef = useRef(pendingDocument);

  const updateQuery = (text, currentSessionId = selectedSessionId, currentDocId = document?.id) => {
    setQuery(text);
    const key = getDraftStorageKey(currentSessionId, currentDocId);
    if (!key) return;
    try {
      if (text) {
        sessionStorage.setItem(key, text);
      } else {
        sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore storage unavailable errors
    }
  };

  useEffect(() => {
    pendingDocumentRef.current = pendingDocument;
  }, [pendingDocument]);

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getTimeGreeting()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const clearAuth = useCallback(() => {
    ['token', 'email', 'name', 'userId'].forEach((key) => localStorage.removeItem(key));
    navigate('/401', { replace: true });
  }, [navigate]);

  const showRequestError = useCallback((requestError) => {
    if (requestError.status === 401) {
      clearAuth();
      return;
    }
    setError(requestError.message || 'Something went wrong. Please try again.');
  }, [clearAuth]);

  const dismissPendingUpload = useCallback(() => {
    interactionRef.current += 1;
    uploadControllerRef.current?.abort();
    uploadControllerRef.current = null;
    setPendingDocument(null);
    setStoredActiveDocument(null);
    setDocument(null);
    setUploadStatus('');
    setUploadError('');
    setIsUploading(false);
  }, []);

  const startNewChat = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    interactionRef.current += 1;
    uploadControllerRef.current?.abort();
    uploadControllerRef.current = null;
    messageLoadRef.current += 1;
    setSelectedSessionId(null);
    setStoredActiveSessionId(null);
    setMessages([]);
    setDocument(null);
    setQuery('');
    setUploadStatus('');
    setUploadError('');
    setError('');
    setHistoryError('');
    setIsSourcesOpen(false);
    setIsUploading(false);
    setIsSending(false);
    setCitationSources(null);
    setHighlightedCitation(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openSession = async (session) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    interactionRef.current += 1;
    uploadControllerRef.current?.abort();
    uploadControllerRef.current = null;
    setIsUploading(false);
    setIsSending(false);

    if (String(session.id).startsWith('pending-')) {
      setSelectedSessionId(null);
      setStoredActiveSessionId(null);
      const activeDoc = pendingDocumentRef.current || getStoredActiveDocument();
      setDocument(activeDoc);
      setMessages([]);
      setCitationSources(null);
      setHighlightedCitation(null);
      setLoadingMessages(false);
      const draftKey = getDraftStorageKey(null, activeDoc?.id);
      setQuery(draftKey ? (sessionStorage.getItem(draftKey) || '') : '');
      return;
    }

    const requestId = ++messageLoadRef.current;
    setSelectedSessionId(session.id);
    setStoredActiveSessionId(session.id);
    setDocument({
      id: session.documentId,
      fileName: session.documentName,
      status: 'INDEXED'
    });
    setMessages([]);
    const draftKey = getDraftStorageKey(session.id, session.documentId);
    setQuery(draftKey ? (sessionStorage.getItem(draftKey) || '') : '');
    setError('');
    setCitationSources(null);
    setHighlightedCitation(null);
    setLoadingMessages(true);
    isInitialSessionLoadRef.current = true;

    try {
      const data = await apiRequest(`/chat/sessions/${session.id}/messages`);
      if (requestId === messageLoadRef.current) {
        setMessages(Array.isArray(data) ? data : []);
      }
    } catch (requestError) {
      if (requestId === messageLoadRef.current) {
        showRequestError(requestError);
      }
    } finally {
      if (requestId === messageLoadRef.current) setLoadingMessages(false);
    }
  };

  const openSessionRef = useRef(openSession);
  useEffect(() => {
    openSessionRef.current = openSession;
  });

  const deleteSession = (session) => {
    setDeleteSessionError('');
    setSessionToDelete(session);
  };

  const confirmDeleteSession = async () => {
    if (!sessionToDelete || deletingSessionId !== null) return;
    const sessionId = sessionToDelete.id;
    if (String(sessionId).startsWith('pending-')) {
      dismissPendingUpload();
      setSessionToDelete(null);
      return;
    }
    setDeletingSessionId(sessionId);
    setDeleteSessionError('');
    try {
      await apiRequest(`/chat/sessions/${sessionId}`, { method: 'DELETE' });
      setSessions((current) => current.filter((item) => item.id !== sessionId));
      if (String(lastChattedSessionId) === String(sessionId)) {
        localStorage.removeItem('lastChattedSessionId');
        setLastChattedSessionId(null);
      }
      if (String(selectedSessionId) === String(sessionId)) {
        startNewChat();
      }
      setSessionToDelete(null);
    } catch (requestError) {
      if (requestError.status === 401) clearAuth();
      else setDeleteSessionError(requestError.message || 'Could not delete this chat. Please try again.');
    } finally {
      setDeletingSessionId(null);
    }
  };

  useEffect(() => {
    let active = true;

    if (!token) {
      clearAuth();
      return () => { active = false; };
    }

    apiRequest('/chat/sessions')
      .then((data) => {
        if (active) {
          const list = Array.isArray(data) ? data : [];
          setSessions(list);
          setHistoryError('');
          const activeId = getStoredActiveSessionId();
          if (activeId) {
            const found = list.find((s) => String(s.id) === String(activeId));
            if (found) {
              openSessionRef.current(found);
            }
          }
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) clearAuth();
        else setHistoryError(requestError.message || 'Could not load chat history.');
      })
      .finally(() => {
        if (active) setLoadingSessions(false);
      });

    return () => { active = false; };
  }, [token, clearAuth]);

  useEffect(() => {
    let active = true;
    if (!pendingDocument?.id || pendingDocument.status === 'INDEXED' || pendingDocument.status === 'FAILED') {
      return undefined;
    }

    const pollStatus = async () => {
      for (let attempt = 0; active && attempt < 90; attempt += 1) {
        try {
          const updatedDoc = await apiRequest(`/documents/${pendingDocument.id}/status`);
          if (!active) return;
          setPendingDocument(updatedDoc);
          setStoredActiveDocument(updatedDoc);
          if (selectedSessionId === null) {
            setDocument(updatedDoc);
          }
          if (updatedDoc.status === 'INDEXED') {
            if (selectedSessionId === null) {
              setUploadStatus('Ready to chat');
              setIsUploading(false);
            }
            return;
          }
          if (updatedDoc.status === 'FAILED') {
            setPendingDocument(null);
            setStoredActiveDocument(null);
            if (selectedSessionId === null) {
              setUploadError(updatedDoc.errorMessage || 'The document could not be processed.');
              setUploadStatus('Upload failed');
              setIsUploading(false);
            }
            return;
          }
          if (selectedSessionId === null) {
            setUploadStatus(updatedDoc.status === 'PROCESSING' ? 'Processing document…' : 'Uploaded · queued for processing');
          }
        } catch (err) {
          if (!active) return;
          if (err.status === 401) {
            showRequestError(err);
            return;
          }
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
    };

    pollStatus();
    return () => { active = false; };
  }, [pendingDocument?.id, pendingDocument?.status, selectedSessionId, showRequestError]);

  const scrollToBottom = useCallback((smooth = true) => {
    if (chatScrollRef.current) {
      const { scrollHeight, clientHeight } = chatScrollRef.current;
      if (scrollHeight > clientHeight) {
        chatScrollRef.current.scrollTo({
          top: scrollHeight,
          behavior: smooth ? 'smooth' : 'auto'
        });
      } else {
        chatScrollRef.current.scrollTop = 0;
      }
    }
  }, []);

  const messagesCountRef = useRef(0);
  useEffect(() => {
    messagesCountRef.current = messages.length;
  }, [messages.length]);

  const handleMobileKeyboardOpen = useCallback(() => {
    if (messagesCountRef.current > 0 && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, []);

  const mobileViewportStyle = useMobileChatViewport(handleMobileKeyboardOpen);

  useEffect(() => {
    if (messages.length > 0) {
      if (isInitialSessionLoadRef.current) {
        isInitialSessionLoadRef.current = false;
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
        requestAnimationFrame(() => {
          if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
          }
        });
      } else {
        requestAnimationFrame(() => {
          scrollToBottom(true);
        });
      }
    }
  }, [messages.length, isSending, scrollToBottom]);

  useEffect(() => {
    if (highlightedCitation === null) return undefined;
    const timer = setTimeout(() => setHighlightedCitation(null), 2000);
    return () => clearTimeout(timer);
  }, [highlightedCitation]);

  useEffect(() => {
    if (document?.fileName) {
      window.document.title = `${document.fileName} - DocLens`;
    } else {
      window.document.title = 'Chat - DocLens';
    }
  }, [document?.fileName]);

  const activeSession = useMemo(
    () => sessions.find((session) => session.id === selectedSessionId) || null,
    [sessions, selectedSessionId]
  );

  const activeUnsavedSession = useMemo(() => {
    if (!pendingDocument || pendingDocument.status === 'FAILED') return null;
    if (pendingDocument.id) {
      const exists = sessions.some((s) => s.documentId === pendingDocument.id);
      if (exists) return null;
    }
    return {
      id: pendingDocument.id ? `pending-${pendingDocument.id}` : 'pending-uploading',
      documentId: pendingDocument.id || null,
      documentName: pendingDocument.fileName,
      createdAt: pendingDocument.createdAt || new Date().toISOString(),
      isPending: pendingDocument.status !== 'INDEXED',
      status: pendingDocument.status
    };
  }, [pendingDocument, sessions]);

  const allSessions = useMemo(() => {
    if (activeUnsavedSession) {
      return [activeUnsavedSession, ...sessions];
    }
    return sessions;
  }, [activeUnsavedSession, sessions]);

  const recentSession = useMemo(() => {
    if (!allSessions.length) return null;
    if (activeUnsavedSession) return activeUnsavedSession;
    if (lastChattedSessionId) {
      const found = allSessions.find((session) => String(session.id) === String(lastChattedSessionId));
      if (found) return found;
    }
    return allSessions[0];
  }, [allSessions, activeUnsavedSession, lastChattedSessionId]);

  const historySessions = useMemo(() => {
    if (!recentSession) return allSessions;
    return allSessions.filter((session) => session.id !== recentSession.id);
  }, [allSessions, recentSession]);
  const latestSources = [...messages].reverse().find((message) => message.sources?.length)?.sources || [];

  const handleCitationClick = (sources, citationNumber) => {
    if (window.innerWidth < 768) {
      chatInputRef.current?.blur();
    }
    setCitationSources(sources);
    setHighlightedCitation((current) => ({
      number: citationNumber,
      sequence: (current?.sequence || 0) + 1
    }));
    setIsSourcesOpen(true);
  };

  const sourcesToDisplay = citationSources || latestSources;

  useEffect(() => {
    if (!isSourcesOpen || highlightedCitation === null) return undefined;
    const frame = requestAnimationFrame(() => {
      const sourceCard = sourcesPanelRef.current?.querySelector(`[data-citation-index="${highlightedCitation.number}"]`);
      sourceCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [isSourcesOpen, highlightedCitation, sourcesToDisplay]);

  useEffect(() => {
    if (document?.status === 'INDEXED' && !loadingMessages) {
      if (typeof window !== 'undefined' && window.innerWidth >= 768) {
        const timer = setTimeout(() => {
          chatInputRef.current?.focus();
        }, 50);
        return () => clearTimeout(timer);
      }
    }
    return undefined;
  }, [document?.status, selectedSessionId, loadingMessages]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadError('');
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Please choose a PDF file.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setUploadError('The PDF must be 50 MB or smaller.');
      event.target.value = '';
      return;
    }

    startNewChat();
    const operationId = interactionRef.current;
    const uploadController = new AbortController();
    uploadControllerRef.current = uploadController;
    setIsUploading(true);
    const initialDoc = { fileName: file.name, status: 'UPLOADING' };
    setDocument(initialDoc);
    setPendingDocument(initialDoc);
    setStoredActiveDocument(initialDoc);
    setUploadStatus('Uploading to document storage…');

    try {
      const formData = new FormData();
      formData.append('file', file);
      let uploadedDocument = await apiRequest('/documents/upload', {
        method: 'POST',
        body: formData,
        signal: uploadController.signal
      });
      if (operationId !== interactionRef.current) return;
      setDocument(uploadedDocument);
      setPendingDocument(uploadedDocument);
      setStoredActiveDocument(uploadedDocument);
      setUploadStatus(uploadedDocument.status === 'PROCESSING'
        ? 'Processing document…'
        : uploadedDocument.status === 'INDEXED'
          ? 'Ready to chat'
          : 'Uploaded · queued for processing');

      for (let attempt = 0; operationId === interactionRef.current && attempt < 90 && !['INDEXED', 'FAILED'].includes(uploadedDocument.status); attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        if (operationId !== interactionRef.current) return;
        uploadedDocument = await apiRequest(`/documents/${uploadedDocument.id}/status`, {
          signal: uploadController.signal
        });
        if (operationId !== interactionRef.current) return;
        setPendingDocument(uploadedDocument);
        setStoredActiveDocument(uploadedDocument);
        if (selectedSessionId === null) {
          setDocument(uploadedDocument);
          setUploadStatus(uploadedDocument.status === 'PROCESSING'
            ? 'Processing document…'
            : uploadedDocument.status === 'INDEXED'
              ? 'Ready to chat'
              : 'Uploaded · queued for processing');
        }
      }

      if (uploadedDocument.status === 'FAILED') {
        setPendingDocument(null);
        setStoredActiveDocument(null);
        throw new Error(uploadedDocument.errorMessage || 'The document could not be processed.');
      }
      if (uploadedDocument.status !== 'INDEXED') {
        throw new Error('Document processing is taking longer than expected. Please try again later.');
      }
      setUploadStatus('Ready to chat');
    } catch (requestError) {
      if (operationId !== interactionRef.current) return;
      setPendingDocument(null);
      setStoredActiveDocument(null);
      if (requestError.status === 401) {
        showRequestError(requestError);
      } else {
        const message = requestError.message || 'The upload failed. Please try again.';
        setUploadError(message);
        setDocument((current) => current
          ? { ...current, status: 'FAILED', errorMessage: message }
          : { fileName: file.name, status: 'FAILED', errorMessage: message });
        setUploadStatus('Upload failed');
      }
    } finally {
      if (operationId === interactionRef.current) {
        uploadControllerRef.current = null;
        setIsUploading(false);
      }
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const text = query.trim();
    if (!text || isSending || !document?.id || document.status !== 'INDEXED') return;

    const pendingId = `pending-${Date.now()}`;
    const operationId = interactionRef.current;
    const message = { id: pendingId, userQuery: text, aiResponse: null, sources: [] };
    setMessages((current) => [...current, message]);
    updateQuery('');
    setError('');
    setIsSending(true);

    requestAnimationFrame(() => {
      chatInputRef.current?.focus();
    });

    const payload = { query: text };
    if (selectedSessionId !== null && !String(selectedSessionId).startsWith('pending-')) {
      payload.sessionId = selectedSessionId;
    } else {
      payload.documentId = document.id;
    }

    try {
      const response = await apiRequest('/chat/ask', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (operationId !== interactionRef.current) return;
      setSelectedSessionId(response.sessionId);
      setStoredActiveSessionId(response.sessionId);
      setLastChattedSessionId(response.sessionId);
      localStorage.setItem('lastChattedSessionId', String(response.sessionId));
      setPendingDocument(null);
      setStoredActiveDocument(null);
      const draftKey = getDraftStorageKey(selectedSessionId, document?.id);
      if (draftKey) {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          // Ignore storage unavailable errors
        }
      }
      setMessages((current) => current.map((item) => (
        item.id === pendingId
          ? { ...item, aiResponse: response.answer, sources: response.sources || [] }
          : item
      )));

      try {
        const updatedSessions = await apiRequest('/chat/sessions');
        if (operationId !== interactionRef.current) return;
        setSessions(Array.isArray(updatedSessions) ? updatedSessions : []);
        setHistoryError('');
      } catch (refreshError) {
        if (refreshError.status === 401) showRequestError(refreshError);
        else setHistoryError(refreshError.message || 'Could not refresh chat history.');
      }
    } catch (requestError) {
      if (operationId !== interactionRef.current) return;
      setMessages((current) => current.filter((item) => item.id !== pendingId));
      updateQuery(text);
      showRequestError(requestError);
    } finally {
      if (operationId === interactionRef.current) {
        setIsSending(false);
        requestAnimationFrame(() => {
          chatInputRef.current?.focus();
        });
      }
    }
  };

  const processingStep = ({ UPLOADING: 1, PENDING: 2, PROCESSING: 3, INDEXED: 4 })[document?.status] || 0;
  const progress = document?.status === 'INDEXED' ? 100 : 0;

  return (
    <div
      className="h-screen supports-[height:100dvh]:h-[100dvh] w-full bg-white flex font-sans text-[#1D1D1F] selection:bg-[#007AFF] selection:text-white overflow-hidden"
      style={mobileViewportStyle}
    >
      <style>{`
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E5E5EA; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #D1D1D6; }
        @keyframes drop-pdf-seq {
          0% { transform: translate3d(0, -65px, 0) scale(0.9); opacity: 0; }
          12% { transform: translate3d(0, -65px, 0) scale(1); opacity: 1; }
          28% { transform: translate3d(0, 10px, 0) scale(1); opacity: 1; }
          38%, 100% { transform: translate3d(0, 28px, 0) scale(0.4); opacity: 0; }
        }
        @keyframes bucket-seq {
          0%, 10% { transform: translate3d(0, 8px, 0) scale(0.85); opacity: 0; }
          20% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
          28% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
          34% { transform: translate3d(0, 5px, 0) scale(1.12, 0.88); opacity: 1; }
          42% { transform: translate3d(0, -3px, 0) scale(0.94, 1.06); opacity: 1; }
          50%, 82% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
          92%, 100% { transform: translate3d(0, 8px, 0) scale(0.85); opacity: 0; }
        }
        @keyframes chunk-seq-1 {
          0%, 34% { transform: translate3d(0, 0, 0) scale(0.2); opacity: 0; }
          37% { transform: translate3d(0, 0, 0) scale(0.6); opacity: 0.9; }
          52% { transform: translate3d(-34px, -62px, 0) scale(1.25) rotate(-15deg); opacity: 1; }
          72% { transform: translate3d(-46px, -82px, 0) scale(0.8) rotate(-30deg); opacity: 0; }
          100% { transform: translate3d(-46px, -82px, 0) scale(0.2); opacity: 0; }
        }
        @keyframes chunk-seq-2 {
          0%, 36% { transform: translate3d(0, 0, 0) scale(0.2); opacity: 0; }
          39% { transform: translate3d(0, 0, 0) scale(0.6); opacity: 0.9; }
          54% { transform: translate3d(36px, -58px, 0) scale(1.25); opacity: 1; }
          74% { transform: translate3d(48px, -76px, 0) scale(0.8); opacity: 0; }
          100% { transform: translate3d(48px, -76px, 0) scale(0.2); opacity: 0; }
        }
        @keyframes chunk-seq-3 {
          0%, 38% { transform: translate3d(0, 0, 0) scale(0.2) rotate(45deg); opacity: 0; }
          41% { transform: translate3d(0, 0, 0) scale(0.6) rotate(60deg); opacity: 0.9; }
          56% { transform: translate3d(0, -78px, 0) scale(1.3) rotate(90deg); opacity: 1; }
          76% { transform: translate3d(0, -98px, 0) scale(0.8) rotate(135deg); opacity: 0; }
          100% { transform: translate3d(0, -98px, 0) scale(0.2) rotate(180deg); opacity: 0; }
        }
        @keyframes upload-progress { 0% { transform: translateX(-120%); } 100% { transform: translateX(320%); } }
      `}</style>

      {isSidebarOpen && <button type="button" aria-label="Close navigation" onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/30 md:hidden backdrop-blur-[1px] transition-opacity" />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-[min(85vw,300px)] flex flex-col justify-between flex-shrink-0 bg-[#F9F9FB] border-r border-[#D1D1D6] shadow-[2px_0_12px_rgba(0,0,0,0.03)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width,transform] transform-gpu overflow-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:inset-auto md:z-10 md:translate-x-0 ${isSidebarOpen ? 'md:w-[260px] md:opacity-100' : 'md:w-0 md:opacity-0 md:pointer-events-none md:border-r-0'}`}>
        <div className="p-4 flex flex-col h-full overflow-hidden w-[min(85vw,300px)] md:w-[260px]">
          <div className="mb-6">
            <div className="flex items-center justify-between px-2 mb-6 mt-2">
              <div className="flex items-center">
                <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 object-contain -mr-1" />
                <span className="text-[21px] sm:text-[22px] font-semibold tracking-tight text-[#1D1D1F] leading-none">DocLens</span>
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setIsSidebarOpen(false);
                  requestAnimationFrame(() => chatInputRef.current?.focus());
                }}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#86868B] hover:bg-[#EAEAEB] hover:text-[#1D1D1F] transition-all active:scale-95"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9 3v18" />
                </svg>
              </button>
            </div>
            <button
              type="button"
              onClick={startNewChat}
              className="w-full h-10 bg-[#007AFF] hover:bg-[#0069D9] text-white shadow-[0_2px_8px_rgba(0,122,255,0.25)] rounded-full px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {recentSession && (
              <div className="mb-6">
                <h3 className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider mb-2 px-3">Recent</h3>
                <SessionRow
                  session={recentSession}
                  isSelected={selectedSessionId === recentSession.id || (String(recentSession.id).startsWith('pending-') && selectedSessionId === null)}
                  onOpen={() => openSession(recentSession)}
                  onDelete={() => deleteSession(recentSession)}
                  isDeleting={deletingSessionId === recentSession.id}
                  isRecent={true}
                  isPending={recentSession.isPending}
                />
              </div>
            )}
            <div>
              <h3 className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider mb-2 px-3">Chat History</h3>
              {historyError && <p role="alert" className="px-3 py-2 text-xs leading-5 text-[#B42318]">{historyError}</p>}
              {loadingSessions ? (
                <p className="px-3 py-2 text-xs text-[#86868B]">Loading chats…</p>
              ) : historySessions.length === 0 ? (
                !historyError && <p className="px-3 py-2 text-xs text-[#86868B]">{recentSession ? 'No older chats' : 'No previous chats'}</p>
              ) : (
                <ul className="space-y-1">
                  {historySessions.map((session) => (
                    <li key={session.id}>
                      <SessionRow
                        session={session}
                        isSelected={selectedSessionId === session.id}
                        onOpen={() => openSession(session)}
                        onDelete={() => deleteSession(session)}
                        isDeleting={deletingSessionId === session.id}
                        isRecent={false}
                        isPending={session.isPending}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 mb-2">
          <button type="button" onClick={() => navigate('/account')} className="w-full flex items-center gap-3 p-2.5 bg-white border border-[#D1D1D6] shadow-sm rounded-2xl text-left transition-colors hover:bg-[#F5F5F7] focus:outline-none focus:ring-0 active:scale-[0.99] [-webkit-tap-highlight-color:transparent]">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#34C759] flex items-center justify-center text-white font-semibold text-[14px] shadow-sm flex-shrink-0">{userName.charAt(0).toUpperCase()}</div>
            <div className="flex flex-col overflow-hidden"><span className="text-[14px] font-semibold text-[#1D1D1F] truncate">{userName}</span><span className="text-xs text-[#86868B] truncate">{email}</span></div>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative h-full bg-white z-0 min-w-0 overflow-x-hidden">
        <header className="h-14 flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 md:px-6 flex-shrink-0 w-full bg-white md:bg-white/90 md:backdrop-blur-xl border-b border-[#E5E5EA]/70 md:border-b-0 z-20 sticky top-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div
              className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden shrink-0 flex items-center ${isSidebarOpen
                ? 'w-0 opacity-0 -translate-x-3 pointer-events-none'
                : 'w-[86px] sm:w-[90px] opacity-100 translate-x-0 sm:mr-2'
                }`}
            >
              <button
                type="button"
                onMouseDown={(e) => {
                  if (window.innerWidth >= 768) e.preventDefault();
                }}
                onClick={() => {
                  if (window.innerWidth < 768) {
                    chatInputRef.current?.blur();
                  }
                  setIsSidebarOpen(true);
                  if (window.innerWidth >= 768) {
                    requestAnimationFrame(() => chatInputRef.current?.focus());
                  }
                }}
                aria-label="Open chat history"
                title="Open chat history"
                className="h-9 w-[86px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D1D1D6] bg-white text-[#1D1D1F] shadow-sm hover:bg-[#F5F5F7] active:scale-95 transition-transform duration-150 focus:outline-none focus:ring-0 active:ring-0 [-webkit-tap-highlight-color:transparent] outline-none shrink-0 select-none"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9 3v18" />
                </svg>
                <span className="text-[13.5px] font-semibold text-[#1D1D1F] whitespace-nowrap">Chats</span>
              </button>
            </div>
            {document && document.status === 'INDEXED' && (
              <div className="flex items-center gap-1.5 sm:gap-2 bg-[#F5F5F7] border border-[#E5E5EA] px-2.5 sm:px-3.5 py-1.5 rounded-full min-w-0 max-w-full sm:max-w-[320px] md:max-w-[420px] animate-in fade-in duration-300">
                <div className="bg-[#FF3B30] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm shrink-0">PDF</div>
                <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#1D1D1F] truncate" title={document.fileName}>{document.fileName}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {document?.status === 'INDEXED' && (
              <div
                className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden shrink-0 flex items-center ${isSourcesOpen
                  ? 'w-0 opacity-0 translate-x-3 pointer-events-none'
                  : 'w-[98px] opacity-100 translate-x-0'
                  }`}
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    if (window.innerWidth >= 768) e.preventDefault();
                  }}
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      chatInputRef.current?.blur();
                    }
                    setIsSourcesOpen(true);
                    if (window.innerWidth >= 768) {
                      requestAnimationFrame(() => chatInputRef.current?.focus());
                    }
                  }}
                  aria-label="Open sources"
                  title="Open sources"
                  className="h-9 w-[94px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D1D1D6] bg-white text-[#1D1D1F] shadow-sm hover:bg-[#F5F5F7] active:scale-95 transition-transform duration-150 focus:outline-none focus:ring-0 active:ring-0 [-webkit-tap-highlight-color:transparent] outline-none shrink-0 select-none"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                  </svg>
                  <span className="text-[13.5px] font-semibold text-[#1D1D1F] whitespace-nowrap">Sources</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <section ref={chatScrollRef} className="flex-1 min-h-0 flex flex-col pt-3 sm:pt-8 md:pt-9 px-3 md:px-4 lg:px-5 pb-4 md:pb-32 overflow-y-auto overflow-x-hidden">
          <div className="w-full min-w-0">
            {error && <div role="alert" className="mb-5 bg-[#FFF0F0] border border-[#FF3B30]/20 rounded-xl p-4 text-[#D70015] text-[13px] font-medium">{error}</div>}
            {(uploadError && !document) && <div role="alert" className="mb-5 bg-[#FFF0F0] border border-[#FF3B30]/20 rounded-xl p-4 text-[#D70015] text-[13px] font-medium">{uploadError}</div>}

            {!document && !loadingMessages && <div className="w-full max-w-[520px] mx-auto flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-[26px] sm:text-[34px] md:text-[38px] font-bold tracking-tight text-[#007AFF] mb-1 sm:mb-2">{greeting}, {userName}</h1>
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#1D1D1F] mb-1 sm:mb-2">Start with a document</h2>
              <p className="text-[13.5px] sm:text-[15px] text-[#86868B] mb-4 sm:mb-8">Upload a file to ask questions and get answers based on its content.</p>
              <button type="button" onClick={() => fileInputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (event.dataTransfer.files?.length) handleFileChange({ target: { files: event.dataTransfer.files, value: '' } }); }} className="w-full py-5 sm:py-10 px-4 sm:px-6 rounded-[24px] border-2 border-dashed border-[#D1D1D6] hover:border-[#007AFF] bg-white hover:bg-[#F4F9FF] shadow-[0_2px_12px_rgba(0,0,0,0.02)] transition-all cursor-pointer flex flex-col items-center justify-center group mb-2 sm:mb-0">
                <div className="relative w-36 h-32 mb-3 flex justify-center items-end pointer-events-none select-none">
                  <div className="absolute inset-0 flex justify-center items-end">
                    <div className="absolute bottom-[56px] w-[64px] h-[14px] rounded-[50%] border-t-2 border-[#007AFF]/60 bg-gradient-to-b from-[#007AFF]/25 to-transparent z-10 animate-[bucket-seq_4s_ease-in-out_infinite] [will-change:transform,opacity]" />
                    <div className="absolute bottom-[24px] z-20 animate-[drop-pdf-seq_4s_ease-in-out_infinite] [will-change:transform,opacity]">
                      <div className="w-10 h-12 bg-gradient-to-br from-[#FF4B40] to-[#E53935] rounded shadow-md flex flex-col items-center justify-center gap-1.5 border border-[#D70015]">
                        <span className="text-white text-[11px] font-bold tracking-wide">PDF</span>
                        <span className="w-5 h-0.5 bg-white/80 rounded-full" />
                        <span className="w-3 h-0.5 bg-white/80 rounded-full" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 w-[64px] h-[64px] z-30 animate-[bucket-seq_4s_ease-in-out_infinite] [will-change:transform,opacity]">
                      <div className="w-full h-full bg-gradient-to-b from-[#007AFF]/25 to-[#007AFF]/5 rounded-b-[20px] border-x border-b-2 border-[#007AFF]/50 relative flex justify-center shadow-[0_0_15px_rgba(0,122,255,0.15)] overflow-hidden">
                        <div className="absolute -top-[7px] left-[-1px] right-[-1px] h-[14px] border-b-2 border-[#007AFF]/70 rounded-[50%]" />
                        <div className="absolute top-[40%] w-full h-[1px] bg-[#007AFF]/30" />
                        <div className="absolute top-[70%] w-full h-[1px] bg-[#007AFF]/30" />
                      </div>
                    </div>
                    <div className="absolute bottom-[24px] w-3 h-3 bg-[#007AFF] rounded-[3px] shadow-[0_2px_8px_rgba(0,122,255,0.4)] z-40 animate-[chunk-seq-1_4s_cubic-bezier(0.2,0.8,0.2,1)_infinite] [will-change:transform,opacity]" />
                    <div className="absolute bottom-[24px] w-3 h-3 bg-[#34C759] rounded-full shadow-[0_2px_8px_rgba(52,199,89,0.4)] z-40 animate-[chunk-seq-2_4s_cubic-bezier(0.2,0.8,0.2,1)_infinite] [will-change:transform,opacity]" />
                    <div className="absolute bottom-[24px] w-2.5 h-2.5 bg-[#AF52DE] shadow-[0_2px_8px_rgba(175,82,222,0.4)] z-40 animate-[chunk-seq-3_4s_cubic-bezier(0.2,0.8,0.2,1)_infinite] [will-change:transform,opacity]" />
                  </div>
                </div>
                <p className="text-[15px] font-medium text-[#1D1D1F] mb-1.5 mt-2">Drop your document here or <span className="text-[#007AFF] group-hover:underline">browse files</span></p>
                <p className="text-[13px] text-[#86868B]">PDF only · Up to 50 MB</p>
              </button>
            </div>}

            {document && document.status !== 'INDEXED' && <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-[560px] mx-auto">
              <div className="text-[#007AFF] font-bold text-[20px] sm:text-[22px] mb-1 text-center">{greeting}, {userName}</div>
              <h2 className="text-[24px] sm:text-[32px] font-bold text-[#1D1D1F] mb-2 tracking-tight text-center leading-tight">{document.status === 'FAILED' ? 'We couldn’t process this document' : document.status === 'UPLOADING' ? 'Uploading your document' : 'Reading your document'}</h2>
              <p className="text-[#86868B] text-[14px] sm:text-[15px] mb-6 sm:mb-8 font-medium text-center">{document.status === 'FAILED' ? 'The upload or processing did not complete.' : 'This takes few moments.'}</p>
              <div className="bg-white border border-[#E5E5EA] rounded-[24px] w-full p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] text-left">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="bg-[#FF3B30] text-white w-12 h-10 rounded-lg flex items-center justify-center font-bold text-[14px] shadow-sm shrink-0">PDF</div>
                    <div className="min-w-0"><div className="font-semibold text-[15px] text-[#1D1D1F] mb-0.5 truncate">{document.fileName}</div><div className="text-[#86868B] text-[13px]">PDF Document</div></div>
                  </div>
                  <button type="button" onClick={dismissPendingUpload} aria-label="Dismiss upload" className="w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-[#EAEAEB] flex items-center justify-center text-[#86868B] shrink-0">×</button>
                </div>
                {document.status === 'FAILED' ? (
                  <div role="alert" className="mb-5 rounded-xl border border-[#FF3B30]/20 bg-[#FFF0F0] p-4 text-[13px] leading-5 text-[#B42318]">
                    <p className="font-semibold">Upload failed</p>
                    <p className="mt-1 break-words">{uploadError || document.errorMessage || 'The server could not store or process this PDF. Please try again.'}</p>
                    <button type="button" onClick={() => { dismissPendingUpload(); requestAnimationFrame(() => fileInputRef.current?.click()); }} className="mt-3 font-semibold text-[#007AFF] hover:underline">Choose a file and retry</button>
                  </div>
                ) : (
                  <>
                    <div className="w-full h-1.5 bg-[#E5E5EA] rounded-full mb-3 overflow-hidden">
                      <div className={`h-full rounded-full ${document.status === 'INDEXED' ? 'bg-[#34C759]' : 'w-1/3 bg-[#007AFF] animate-[upload-progress_1.8s_ease-in-out_infinite]'}`} style={document.status === 'INDEXED' ? { width: `${progress}%` } : undefined} />
                    </div>
                    <div className="flex justify-between items-center text-[13px] mb-8"><span className="text-[#86868B] font-medium">{uploadStatus || document.status}</span><span className="text-[#86868B]">{document.status === 'INDEXED' ? '100%' : 'In progress'}</span></div>
                    <div className="space-y-4 pl-1">{[
                      { active: 'Uploading to storage', done: 'Uploaded to storage' },
                      { active: 'Queuing for processing', done: 'Queued for processing' },
                      { active: 'Extracting and indexing', done: 'Extracted and indexed' },
                      { active: 'Getting ready to chat', done: 'Ready to chat' }
                    ].map((step, index) => {
                      const isComplete = document.status === 'INDEXED' || processingStep > index + 1;
                      const isCurrent = processingStep === index + 1 && isUploading;
                      return <div key={step.active} className="flex items-center gap-4"><div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isComplete ? 'bg-[#007AFF] text-white' : isCurrent ? 'border-[2.5px] border-[#007AFF] border-t-transparent animate-spin' : 'border-[2.5px] border-[#D1D1D6]'}`}>{isComplete && <span>✓</span>}</div><span className={`text-[15px] font-medium ${isComplete || isCurrent ? 'text-[#1D1D1F]' : 'text-[#86868B]'}`}>{isComplete ? step.done : step.active}{isCurrent ? '…' : ''}</span></div>;
                    })}</div>
                  </>
                )}
              </div>
            </div>}

            {document?.status === 'INDEXED' && (loadingMessages ? <p className="py-16 text-center text-[#86868B]">Loading conversation…</p> : messages.length ? <div className="w-full flex flex-col gap-6 sm:gap-8 pt-2 pb-10">{messages.map((message, index) => <Fragment key={message.id ?? `${message.userQuery}-${index}`}><div className="flex w-full justify-end"><div className="ml-auto max-w-[85%] sm:max-w-[75%] md:max-w-[65%] lg:max-w-[55%] bg-[#007AFF] text-white rounded-[22px] rounded-tr-[6px] px-5 py-3.5 shadow-[0_2px_10px_rgba(0,122,255,0.2)]"><p className="text-[15.5px] leading-relaxed font-medium whitespace-pre-wrap">{message.userQuery}</p></div></div><div className="flex w-full justify-start"><div className="mr-auto w-fit min-w-0 max-w-[95%] sm:max-w-[90%] md:max-w-[85%] lg:max-w-[80%] bg-white border border-[#D1D1D6] rounded-[22px] rounded-tl-[6px] px-6 py-5 shadow-[0_4px_16px_rgba(0,0,0,0.04)]"><div className="text-[15.5px] leading-relaxed text-[#1D1D1F]"><MarkdownMath content={message.aiResponse || (isSending && index === messages.length - 1 ? 'Thinking…' : '')} sources={message.sources || []} onCitationClick={handleCitationClick} highlightedCitation={highlightedCitation?.number} /></div></div></div></Fragment>)}<div ref={messagesEndRef} className="h-px shrink-0" /></div> : <div className="w-full max-w-[520px] mx-auto flex flex-col items-center text-center pt-10"><div className="text-[#007AFF] font-bold text-[22px] mb-2">{greeting}, {userName}</div><h2 className="text-[24px] font-semibold">Your document is ready</h2><p className="text-[15px] text-[#86868B] mt-2">Ask anything about {document.fileName}.</p></div>)}
          </div>
        </section>

        <form onSubmit={handleSendMessage} className="shrink-0 w-full px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-[#E5E5EA]/70 md:border-t-0 md:absolute md:bottom-0 md:left-0 md:right-0 md:px-4 lg:px-5 md:pb-6 md:pt-4 md:bg-gradient-to-t md:from-white md:via-white md:to-white/0 md:pointer-events-none">
          <div className="max-w-4xl w-full mx-auto pointer-events-auto min-w-0">
            <div onClick={() => chatInputRef.current?.focus()} className={`bg-white border-[1.5px] rounded-full p-1.5 flex items-center gap-2 sm:gap-3 transition-[border-color,box-shadow] duration-200 relative cursor-text min-w-0 ${document?.status !== 'INDEXED' ? 'border-[#D1D1D6] bg-[#F9F9FB] opacity-95' : 'border-[#007AFF]/40 shadow-[0_4px_20px_rgba(0,122,255,0.08)] focus-within:border-[#007AFF] focus-within:shadow-[0_4px_24px_rgba(0,122,255,0.15)]'}`}>
              <div className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3 pl-3 sm:pl-4">{document?.status !== 'INDEXED' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#86868B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>}<input ref={chatInputRef} type="text" value={document?.status === 'INDEXED' ? query : ''} onChange={(event) => updateQuery(event.target.value)} placeholder={document?.status === 'INDEXED' ? (activeSession ? 'Ask a follow-up question…' : 'Ask anything about your document…') : 'Upload a document to start chatting'} disabled={document?.status !== 'INDEXED'} className={`w-full min-w-0 bg-transparent text-[16px] md:text-[15px] text-[#1D1D1F] placeholder:text-[#86868B] font-medium focus:outline-none py-1.5 sm:py-2 ${document?.status !== 'INDEXED' ? 'cursor-not-allowed' : ''}`} /></div>
              <button type="submit" disabled={document?.status !== 'INDEXED' || !query.trim() || isSending} className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all duration-200 ${query.trim() && document?.status === 'INDEXED' ? 'bg-[#007AFF] text-white shadow-md hover:bg-[#0069D9]' : 'bg-[#EAEAEB] text-[#A1A1A6] cursor-not-allowed'}`}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="-translate-x-[1px] translate-y-[1px]"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg></button>
            </div>
            <p className="text-center text-[11px] sm:text-[12px] leading-snug text-[#86868B] mt-2 sm:mt-3 px-2 tracking-tight">DocLens can make mistakes. Check the cited pages for anything important.</p>
          </div>
        </form>
      </main>

      {document?.status === 'INDEXED' && (
        <>
          {isSourcesOpen && (
            <button
              type="button"
              aria-label="Close sources"
              onClick={() => setIsSourcesOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 md:hidden backdrop-blur-[1px] transition-opacity"
            />
          )}
          <aside
            className={`fixed inset-y-0 right-0 z-50 w-[min(90vw,340px)] flex flex-col flex-shrink-0 bg-[#F9F9FB] border-l border-[#D1D1D6] shadow-[-8px_0_30px_rgba(0,0,0,0.08)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${isSourcesOpen ? 'translate-x-0 visible' : 'translate-x-full max-md:invisible pointer-events-none'
              } md:relative md:inset-auto md:z-10 md:translate-x-0 md:transition-all md:will-change-[width,transform] md:transform-gpu ${isSourcesOpen
                ? 'md:w-[320px] lg:w-[340px] md:opacity-100'
                : 'md:w-0 md:opacity-0 md:pointer-events-none md:border-l-0'
              }`}
          >
            <div className="flex flex-col h-full overflow-hidden w-[min(90vw,340px)] md:w-[320px] lg:w-[340px]">
              <header className="py-4 sm:py-5 px-5 sm:px-6 flex items-start justify-between gap-3 border-b border-[#E5E5EA] bg-white shrink-0">
                <div className="min-w-0">
                  <h2 className="text-[15px] sm:text-[18px] font-bold text-[#1D1D1F] tracking-tight leading-tight">Sources</h2>
                  <p className="mt-1 truncate text-[13px] font-medium text-[#86868B]" title={document.fileName}>{document.fileName || 'Document evidence'}</p>
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setIsSourcesOpen(false);
                    requestAnimationFrame(() => chatInputRef.current?.focus());
                  }}
                  aria-label="Close sources"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#86868B] hover:bg-[#EAEAEB] hover:text-[#1D1D1F] transition-all active:scale-95 text-lg mt-0.5 focus:outline-none focus:ring-0 active:ring-0 [-webkit-tap-highlight-color:transparent]"
                >×</button>
              </header>
              <div ref={sourcesPanelRef} className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
                {sourcesToDisplay.length ? sourcesToDisplay.map((source, index) => {
                  const citationNumber = Number(source.citationIndex ?? index + 1);
                  const isHighlighted = highlightedCitation?.number === citationNumber;

                  return (
                    <article key={`${source.fileName}-${source.pageNumber}-${index}`} data-citation-index={citationNumber} className={`overflow-hidden rounded-xl border bg-white shadow-sm transition-colors duration-300 ${isHighlighted ? 'border-yellow-400 bg-yellow-50 ring-2 ring-yellow-300' : 'border-[#E5E5EA] hover:border-[#007AFF]/30'}`}>
                      <div className="flex items-start gap-3 px-3.5 py-3">
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold transition-colors duration-300 ${isHighlighted ? 'bg-yellow-300 text-amber-900' : 'bg-[#007AFF]/10 text-[#007AFF]'}`}>{citationNumber}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-[#1D1D1F]" title={document.fileName || source.fileName || 'Document'}>{document.fileName || source.fileName || 'Document'}</p>
                          {source.pageNumber && <p className="mt-1 text-[11px] font-medium text-[#86868B]">Page {source.pageNumber}</p>}
                        </div>
                      </div>
                      <div className="mx-3.5 mb-3.5 rounded-lg border border-[#E5E5EA] bg-[#F7F8FA] p-3 text-[12.5px] leading-relaxed text-[#505055]"><MarkdownMath content={source.text || 'No excerpt provided.'} variant="source" /></div>
                    </article>
                  );
                }) : <p className="rounded-xl border border-dashed border-[#D1D1D6] bg-white p-4 text-sm leading-6 text-[#86868B]">Sources for the latest answer will appear here.</p>}
              </div>
            </div>
          </aside>
        </>
      )}

      {sessionToDelete && (
        <div
          role="presentation"
          onClick={() => {
            if (deletingSessionId === null) {
              setSessionToDelete(null);
              setDeleteSessionError('');
            }
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1D1D1F]/30 p-4 backdrop-blur-[3px] animate-in fade-in duration-150"
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-chat-title"
            aria-describedby="delete-chat-description"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[390px] rounded-[24px] border border-white/70 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,.18)] animate-in zoom-in-95 duration-150"
          >
            <h2 id="delete-chat-title" className="text-[19px] font-semibold tracking-tight text-[#1D1D1F]">Delete this chat?</h2>
            <p id="delete-chat-description" className="mt-2 break-words text-[14px] leading-6 text-[#6E6E73]">
              “{sessionToDelete.documentName || 'Document chat'}” and its messages will be permanently deleted.
            </p>
            {deleteSessionError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">{deleteSessionError}</p>}
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSessionToDelete(null);
                  setDeleteSessionError('');
                }}
                disabled={deletingSessionId !== null}
                className="rounded-xl border border-[#D1D1D6] bg-white px-4 py-2.5 text-[14px] font-medium text-[#3A3A3C] transition hover:bg-[#F5F5F7] disabled:opacity-50"
              >Cancel</button>
              <button
                type="button"
                onClick={confirmDeleteSession}
                disabled={deletingSessionId !== null}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#B42318] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
              >
                {deletingSessionId !== null && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
                {deletingSessionId !== null ? 'Deleting…' : 'Delete chat'}
              </button>
            </div>
          </section>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
