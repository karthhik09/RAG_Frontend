import { Component, useEffect } from 'react';
import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import Account from './Account';
import Chat from './Chat';
import Error404 from './Error404';
import Error403 from './Error403';
import Error401 from './Error401';
import Error500 from './Error500';
import About from './About';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <Error500 />;
    }
    return this.props.children;
  }
}

function PageTitleUpdater() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'DocLens',
      '/signup': 'Sign Up - DocLens',
      '/about': 'About Us - DocLens',
      '/account': 'Account - DocLens',
      '/chat': 'Chat - DocLens',
      '/401': '401 Unauthorized - DocLens',
      '/403': '403 Forbidden - DocLens',
      '/404': '404 Not Found - DocLens',
      '/500': '500 Server Error - DocLens',
    };
    document.title = titles[location.pathname] || 'DocLens';
  }, [location.pathname]);

  return null;
}

function ProtectedRoute({ children }) {
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  return isAuthenticated ? children : <Navigate to="/" replace />;
}


export default function App() {
  return (
    <ErrorBoundary>
      <PageTitleUpdater />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/about" element={<About />} />
        <Route path="/401" element={<Error401 />} />
        <Route path="/403" element={<Error403 />} />
        <Route path="/404" element={<Error404 />} />
        <Route path="/500" element={<Error500 />} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><Chat key={localStorage.getItem('userId') || localStorage.getItem('email')} /></ProtectedRoute>} />
        <Route path="*" element={<Error404 />} />
      </Routes>
    </ErrorBoundary>
  );
}
