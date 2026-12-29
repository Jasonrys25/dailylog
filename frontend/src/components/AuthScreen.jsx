import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Film, X } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function AuthScreen({ onClose, initialMode = 'login', message = '' }) {
  const [authMode, setAuthMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      return alert('Please enter both an email and a password.');
    }
    if (password.length < 6) {
      return alert('Password must be at least 6 characters.');
    }

    setAuthLoading(true);

    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });
      setAuthLoading(false);

      if (error) {
        alert(error.message);
      } else if (data.user && data.user.identities?.length === 0) {
        alert('This email is already registered. Please log in.');
        setAuthMode('login');
      } else if (onClose) {
        onClose();
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      setAuthLoading(false);

      if (error) alert(error.message);
      else if (onClose) onClose();
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="auth-box"
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        {onClose && (
          <button type="button" className="auth-close" onClick={onClose}>
            <X size={18} />
          </button>
        )}

        <div className="auth-header">
          <img src="/logow.png" alt="DailyLog" className="auth-logo" />
          <h1>DailyLog</h1>
        </div>

        <h2 className="auth-subtitle">
          {authMode === 'login' ? 'Welcome Back' : 'Create an Account'}
        </h2>

        {message && <p className="auth-message">{message}</p>}

        <AnimatePresence mode="wait">
          <motion.form
            key={authMode}
            onSubmit={handleAuthSubmit}
            initial={{ opacity: 0, x: authMode === 'signup' ? 18 : -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: authMode === 'signup' ? -18 : 18 }}
            transition={{ duration: 0.2 }}
            className="auth-form"
          >
            <input
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder={
                authMode === 'signup' ? 'Create a password (min 6 chars)' : 'Password'
              }
              autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={authLoading} className="primary-btn">
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          </motion.form>
        </AnimatePresence>

        <p className="auth-switch">
          {authMode === 'login' ? (
            <>
              Don't have an account?{' '}
              <button type="button" onClick={() => setAuthMode('signup')}>
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => setAuthMode('login')}>
                Log In
              </button>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
}