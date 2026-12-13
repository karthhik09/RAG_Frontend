import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, formatDisplayName } from './api';
import PasswordVisibilityButton from './PasswordVisibilityButton';
import useAuthFormNavigation from './useAuthFormNavigation';
import logo from './assets/rag-logo.svg';
import { AboutSections } from './About';
import Footer from './Footer';

function getPasswordError(password) {
  if (password.length < 6 || password.length > 13) {
    return 'Password must be between 6 and 13 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return '';
}

export default function Account() {
  const email = useMemo(() => localStorage.getItem('email') || '', []);
  const [currentView, setCurrentView] = useState('main');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
    server: ''
  });

  const navigate = useNavigate();
  const { formRef, containerStyle, formProps } = useAuthFormNavigation();

  useEffect(() => {
    if (currentView === 'about') {
      window.document.title = 'About Us - DocLens';
    } else if (currentView === 'password') {
      window.document.title = 'Change Password - DocLens';
    } else if (currentView === 'delete') {
      window.document.title = 'Delete Account - DocLens';
    } else {
      window.document.title = 'Account - DocLens';
    }
  }, [currentView]);

  useEffect(() => {
    if (!showDeleteModal) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        setShowDeleteModal(false);
        setDeleteConfirmText('');
        setDeleteError('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDeleteModal, isDeleting]);

  const userName = useMemo(() => {
    const savedName = localStorage.getItem('name');
    if (savedName?.trim()) return formatDisplayName(savedName);
    if (!email) return 'User';
    const raw = email.split('@')[0];
    return formatDisplayName(raw) || 'User';
  }, [email]);

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
      server: ''
    };

    let isValid = true;

    if (!currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
      isValid = false;
    }

    if (!newPassword) {
      nextErrors.newPassword = 'Password is required.';
      isValid = false;
    } else if (currentPassword && newPassword === currentPassword) {
      nextErrors.newPassword = 'New password must be different from your current password.';
      isValid = false;
    } else if (getPasswordError(newPassword)) {
      nextErrors.newPassword = getPasswordError(newPassword);
      isValid = false;
    }

    if (!confirmNewPassword) {
      nextErrors.confirmNewPassword = 'Please confirm your password.';
      isValid = false;
    } else if (newPassword !== confirmNewPassword) {
      nextErrors.confirmNewPassword = 'Passwords do not match.';
      isValid = false;
    }

    setErrors(nextErrors);
    setSuccessMessage('');

    if (!isValid) return;

    setIsSubmitting(true);

    try {
      await apiRequest('/users/change-password', {
        method: 'PATCH',
        skipHttpErrorRouting: true,
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setErrors({ currentPassword: '', newPassword: '', confirmNewPassword: '', server: '' });
      setSuccessMessage('Password updated successfully.');
    } catch (error) {
      const serverMessage = error.message || '';
      const isWrongCurrentPassword =
        error.status === 401 ||
        error.status === 400 ||
        error.status === 403 ||
        error.status === 422 ||
        /current password|does not match|incorrect|invalid password/i.test(serverMessage);
      const message = isWrongCurrentPassword
        ? 'Current password is not correct.'
        : (serverMessage && !serverMessage.startsWith('Request failed')
          ? serverMessage
          : 'Could not reach the server. Please try again.');

      setErrors({
        ...nextErrors,
        currentPassword: isWrongCurrentPassword ? message : '',
        server: isWrongCurrentPassword ? '' : message
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE' || isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      await apiRequest('/users/delete-account', { method: 'DELETE' });
      ['token', 'email', 'name', 'userId'].forEach((key) => localStorage.removeItem(key));
      navigate('/', { replace: true });
    } catch (requestError) {
      if (requestError.status === 401) {
        ['token', 'email', 'name', 'userId'].forEach((key) => localStorage.removeItem(key));
        navigate('/401', { replace: true });
        return;
      }

      setDeleteError(requestError.message || 'Could not delete the account. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('email');
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    localStorage.removeItem('userId');
    navigate('/');
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col bg-[#F5F5F7] font-sans text-[#1D1D1F] selection:bg-[#007AFF] selection:text-white relative"
      style={containerStyle}
    >
      <header className="w-full flex items-center justify-between px-6 pt-6 pb-2 bg-[#F5F5F7] sticky top-0 z-10">
        <div className="flex items-center">
          <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 object-contain -mr-1" />
          <span className="text-[21px] sm:text-[22px] font-semibold tracking-tight text-[#1D1D1F] leading-none">DocLens</span>
        </div>

        <Link
          to="/chat"
          className="h-9 px-4 text-[13.5px] sm:text-[14px] font-semibold text-[#007AFF] hover:text-[#0056B3] bg-[#007AFF]/10 hover:bg-[#007AFF]/20 transition-colors rounded-full inline-flex items-center gap-1.5 active:scale-[0.98]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back to Chat
        </Link>
      </header>

      <main className={`w-full mx-auto pb-24 px-5 sm:px-8 ${currentView === 'about' ? 'max-w-[1000px] pt-6 sm:pt-8' : 'max-w-4xl pt-6 sm:pt-8 lg:px-10'}`}>
        {currentView === 'main' && (
          <div className="animate-in fade-in slide-in-from-left-4 duration-300">
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] mb-5 sm:mb-8">Account</h1>

            <div className="space-y-5 sm:space-y-8">
              <div className="bg-white border border-[#D1D1D6] rounded-[20px] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center gap-3.5 sm:gap-5">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#34C759] flex items-center justify-center text-white font-bold text-[20px] sm:text-[24px] shadow-sm flex-shrink-0">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[17px] sm:text-[20px] font-bold text-[#1D1D1F] tracking-tight truncate">{userName}</h2>
                  <p className="text-[13.5px] sm:text-[15px] font-medium text-[#86868B] mt-0.5 truncate">{email || 'Email not available. Please log in again.'}</p>
                </div>
              </div>

              <div>
                <h3 className="text-[12px] sm:text-[13px] font-semibold text-[#86868B] uppercase tracking-wider mb-2.5 sm:mb-3 ml-3 sm:ml-4">Security</h3>
                <div className="bg-white border border-[#D1D1D6] rounded-[20px] sm:rounded-[2.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => setCurrentView('password')}
                    className="w-full flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 hover:bg-[#F9F9FB] focus:bg-[#F9F9FB] focus:outline-none transition-colors cursor-pointer active:bg-[#F5F5F7] group [-webkit-tap-highlight-color:transparent]"
                  >
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#1D1D1F]">Change Password</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C7C7CC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>

                  <div className="h-[1px] bg-[#C7C7CC] mx-4 sm:mx-6"></div>

                  <button
                    type="button"
                    onClick={() => setCurrentView('delete')}
                    className="w-full flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 hover:bg-[#F9F9FB] focus:bg-[#F9F9FB] focus:outline-none transition-colors cursor-pointer active:bg-[#F5F5F7] group [-webkit-tap-highlight-color:transparent]"
                  >
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#1D1D1F]">Delete Account</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C7C7CC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-[12px] sm:text-[13px] font-semibold text-[#86868B] uppercase tracking-wider mb-2.5 sm:mb-3 ml-3 sm:ml-4">About</h3>
                <div className="bg-white border border-[#D1D1D6] rounded-[20px] sm:rounded-[2.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => setCurrentView('about')}
                    className="w-full flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 hover:bg-[#F9F9FB] focus:bg-[#F9F9FB] focus:outline-none transition-colors cursor-pointer active:bg-[#F5F5F7] group text-left [-webkit-tap-highlight-color:transparent]"
                  >
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#1D1D1F]">About DocLens</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C7C7CC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full bg-[#FF3B30] hover:bg-[#D70015] text-white rounded-full py-3.5 text-[16px] font-semibold shadow-sm active:scale-[0.98] transition-all duration-200 text-center"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        )}

        {currentView === 'password' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button
              type="button"
              onClick={() => setCurrentView('main')}
              className="h-9 px-3.5 text-[14px] font-medium text-[#007AFF] hover:text-[#0056B3] hover:bg-[#007AFF]/10 rounded-full transition-colors mb-4 -ml-2 inline-flex items-center gap-1.5 active:scale-95 w-fit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              Back to Account
            </button>

            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] mb-5 sm:mb-8">Password</h1>

            <form ref={formRef} onSubmit={handlePasswordChange} {...formProps} noValidate>
              <h3 className="text-[12px] sm:text-[13px] font-semibold text-[#86868B] uppercase tracking-wider mb-2 sm:mb-2.5 ml-3 sm:ml-4">Change Password</h3>

              <div className="bg-white border border-[#D1D1D6] rounded-[20px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                <div className="flex items-center justify-between px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#C7C7CC] bg-white group focus-within:bg-[#F9F9FB] transition-colors">
                  <label htmlFor="current-password" className="text-[15px] sm:text-[16px] text-[#1D1D1F] font-medium whitespace-nowrap">Current</label>
                  <div className="ml-4 flex min-w-0 flex-1 items-center">
                    <input
                      id="current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      placeholder="Required"
                      autoComplete="current-password"
                      enterKeyHint="next"
                      value={currentPassword}
                      onChange={(event) => {
                        const value = event.target.value;
                        setCurrentPassword(value);
                        setErrors((previous) => ({
                          ...previous,
                          currentPassword: '',
                          newPassword: !newPassword
                            ? ''
                            : value === newPassword
                              ? 'New password must be different from your current password.'
                              : getPasswordError(newPassword),
                          server: ''
                        }));
                      }}
                      className="min-w-0 flex-1 bg-transparent text-right text-[16px] text-[#1D1D1F] placeholder-[#86868B] outline-none"
                    />
                    <PasswordVisibilityButton visible={showCurrentPassword} onToggle={() => setShowCurrentPassword((visible) => !visible)} className="ml-2 h-8 w-8 shrink-0" />
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#C7C7CC] bg-white group focus-within:bg-[#F9F9FB] transition-colors">
                  <label htmlFor="new-password" className="text-[15px] sm:text-[16px] text-[#1D1D1F] font-medium whitespace-nowrap">New</label>
                  <div className="ml-4 flex min-w-0 flex-1 items-center">
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Required"
                      autoComplete="new-password"
                      enterKeyHint="next"
                      value={newPassword}
                      onChange={(event) => {
                        const value = event.target.value;
                        setNewPassword(value);
                        setErrors((previous) => ({
                          ...previous,
                          newPassword: value && value === currentPassword
                            ? 'New password must be different from your current password.'
                            : value ? getPasswordError(value) : '',
                          confirmNewPassword: confirmNewPassword && value !== confirmNewPassword
                            ? 'Passwords do not match.'
                            : '',
                          server: ''
                        }));
                      }}
                      className="min-w-0 flex-1 bg-transparent text-right text-[16px] text-[#1D1D1F] placeholder-[#86868B] outline-none"
                    />
                    <PasswordVisibilityButton visible={showNewPassword} onToggle={() => setShowNewPassword((visible) => !visible)} className="ml-2 h-8 w-8 shrink-0" />
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-3.5 sm:px-5 sm:py-4 bg-white group focus-within:bg-[#F9F9FB] transition-colors">
                  <label htmlFor="confirm-new-password" className="text-[15px] sm:text-[16px] text-[#1D1D1F] font-medium whitespace-nowrap">Confirm</label>
                  <div className="ml-4 flex min-w-0 flex-1 items-center">
                    <input
                      id="confirm-new-password"
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      placeholder="Re-enter"
                      autoComplete="new-password"
                      enterKeyHint="go"
                      value={confirmNewPassword}
                      onChange={(event) => {
                        const value = event.target.value;
                        setConfirmNewPassword(value);
                        setErrors((previous) => ({
                          ...previous,
                          confirmNewPassword: value && value !== newPassword
                            ? 'Passwords do not match.'
                            : '',
                          server: ''
                        }));
                      }}
                      className="min-w-0 flex-1 bg-transparent text-right text-[16px] text-[#1D1D1F] placeholder-[#86868B] outline-none"
                    />
                    <PasswordVisibilityButton visible={showConfirmNewPassword} onToggle={() => setShowConfirmNewPassword((visible) => !visible)} className="ml-2 h-8 w-8 shrink-0" />
                  </div>
                </div>
              </div>

              {errors.currentPassword && (
                <p className="mt-3 ml-1 text-sm font-medium text-red-600">{errors.currentPassword}</p>
              )}
              {errors.newPassword && (
                <p className="mt-2 ml-1 text-sm font-medium text-red-600">{errors.newPassword}</p>
              )}
              {errors.confirmNewPassword && (
                <p className="mt-2 ml-1 text-sm font-medium text-red-600">{errors.confirmNewPassword}</p>
              )}

              {errors.server && (
                <p role="alert" className="mt-3 ml-1 text-sm font-medium text-red-600">
                  {errors.server}
                </p>
              )}

              {successMessage && (
                <p role="status" className="mt-3 ml-1 text-sm font-medium text-green-600">
                  {successMessage}
                </p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#007AFF] hover:bg-[#0069D9] text-white rounded-full py-3.5 text-[16px] font-semibold shadow-sm active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? 'Updating password…' : 'Update password'}
                </button>
              </div>
            </form>
          </div>
        )}

        {currentView === 'delete' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button
              type="button"
              onClick={() => {
                setCurrentView('main');
                setDeleteConfirmText('');
                setShowDeleteModal(false);
              }}
              className="h-9 px-3.5 text-[14px] font-medium text-[#007AFF] hover:text-[#0056B3] hover:bg-[#007AFF]/10 rounded-full transition-colors mb-4 -ml-2 inline-flex items-center gap-1.5 active:scale-95 w-fit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              Back to Account
            </button>

            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] mb-5 sm:mb-6">Delete Account</h1>

            <div className="bg-white border border-[#D1D1D6] rounded-[20px] sm:rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-5 sm:space-y-6">
              <div className="text-[15px] text-[#505055] leading-relaxed font-medium px-1 space-y-3">
                <p>When you delete your account the following will be deleted from our database and server:</p>
                <ul className="list-disc pl-5 space-y-1.5 text-[#1D1D1F] marker:text-[#FF3B30]">
                  <li>Your account information</li>
                  <li>Uploaded pdf documents</li>
                  <li>Chat sessions and histories</li>
                  <li>All other relevant database records</li>
                </ul>
                <p className="text-[#FF3B30] font-semibold pt-2">This action is permanent and cannot be undone.</p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="w-full bg-[#FF3B30] hover:bg-[#D70015] text-white rounded-full py-3.5 text-[16px] font-semibold shadow-sm active:scale-[0.98] transition-all duration-200 text-center"
                >
                  Delete account
                </button>
              </div>
            </div>
          </div>
        )}

        {currentView === 'about' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button
              type="button"
              onClick={() => setCurrentView('main')}
              className="h-9 px-3.5 text-[14px] font-medium text-[#007AFF] hover:text-[#0056B3] hover:bg-[#007AFF]/10 rounded-full transition-colors mb-4 -ml-2 inline-flex items-center gap-1.5 active:scale-95 w-fit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              Back to Account
            </button>
            <AboutSections />
            <div className="mt-6 sm:mt-8 pt-5 border-t border-[#D2D2D7] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left">
              <div>
                <h3 className="text-[17px] font-semibold text-[#1D1D1F]">Done exploring?</h3>
                <p className="mt-0.5 text-[14px] text-[#6E6E73]">Return to your account page.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentView('main');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#007AFF] text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(0,122,255,.22)] hover:bg-[#0069D9] active:scale-[.98] transition shrink-0"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                Back to Account
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />

      {showDeleteModal && (
        <div
          role="presentation"
          onClick={() => {
            if (isDeleting) return;
            setShowDeleteModal(false);
            setDeleteConfirmText('');
            setDeleteError('');
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            onClick={(event) => event.stopPropagation()}
            className="bg-white w-full max-w-[400px] rounded-[1.5rem] shadow-2xl p-6 mx-4 animate-in zoom-in-95 duration-200"
          >
            <h2 id="delete-account-title" className="text-[20px] font-bold text-[#1D1D1F] text-center mb-6 tracking-tight">Confirm account deletion</h2>

            <div className="flex flex-col text-left w-full">
              <label htmlFor="delete-account-confirmation" className="text-[14px] text-[#505055] mb-2 font-medium ml-1">
                Type <strong className="text-[#1D1D1F]">DELETE</strong> to confirm
              </label>

              <input
                id="delete-account-confirmation"
                type="text"
                value={deleteConfirmText}
                onChange={(event) => {
                  setDeleteConfirmText(event.target.value);
                  setDeleteError('');
                }}
                disabled={isDeleting}
                placeholder="Type DELETE"
                className="w-full bg-[#F5F5F7] text-[#1D1D1F] px-4 py-3 rounded-xl border-2 border-[#D1D1D6] focus:bg-white focus:border-[#FF3B30] focus:ring-4 focus:ring-[#FF3B30]/10 focus:outline-none transition-all duration-200 text-[16px] placeholder:text-[#86868B] mb-6"
              />
            </div>

            {deleteError && <p role="alert" className="mb-4 ml-1 text-sm font-medium text-red-600">{deleteError}</p>}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                className={`w-full font-semibold py-3.5 rounded-xl transition-all active:scale-95 text-[15px] ${deleteConfirmText === 'DELETE'
                  ? 'bg-[#FF3B30] hover:bg-[#D70015] text-white shadow-sm disabled:cursor-wait disabled:opacity-70'
                  : 'bg-[#FFE5E5] text-[#FF3B30]/50 cursor-not-allowed'
                  }`}
              >
                {isDeleting ? 'Deleting account…' : 'Permanently delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
