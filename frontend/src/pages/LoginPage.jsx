import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const toggleMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isRegister) {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
          name,
          email,
          password,
          phone,
        });

        if (res.data?.success) {
          setSuccessMsg('Account created successfully! You can now log in.');
          setIsRegister(false);
          setPassword('');
        } else {
          setError(res.data?.message || 'Registration failed');
        }
      } else {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, {
          email,
          password,
        });

        if (res.data?.success) {
          login(res.data.token, res.data.role);
          navigate('/my-appointments');
        } else {
          setError(res.data?.message || 'Login failed');
        }
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      setError(
        Array.isArray(serverMsg)
          ? serverMsg.join(', ')
          : serverMsg || (isRegister ? 'Registration failed' : 'Invalid email or password')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => toggleMode(false)}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => toggleMode(true)}
          >
            Sign Up
          </button>
        </div>

        <h1>{isRegister ? 'Create Patient Account' : 'MediSlot Login'}</h1>
        <p className="subtitle">
          {isRegister
            ? 'Register a new patient account to book appointments'
            : 'Sign in to book and manage clinic appointments'}
        </p>

        {successMsg && <div className="alert-success">{successMsg}</div>}
        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegister && (
            <>
              <label className="form-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Savan Patel"
                  required
                />
              </label>

              <label className="form-field">
                <span>Phone (10 digits)</span>
                <input
                  type="tel"
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                />
              </label>
            </>
          )}

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create Account'
                : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
