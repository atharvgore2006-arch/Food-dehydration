import React, { useState } from 'react';
import { Lock, Mail, User, Building2, Phone, ArrowRight, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import './pages.css';
import './Login.css';

const Signup = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { name, company, email, phone, password, confirmPassword } = formData;

    if (!name.trim() || !company.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: {
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        },
      });
      onLogin(res.data.user, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page page-enter">
      <div className="login-page__bg hero-bg" aria-hidden="true" />
      <div className="login-page__overlay" />

      <div className="login-header">
        <div className="login-icon">
          <UserPlus size={38} color="#fff" />
        </div>
        <h1 className="login-title">Client Portal Sign Up</h1>
        <p className="login-subtitle">Create your account to place bulk orders and access invoices</p>
      </div>

      <div className="login-card-wrap">
        <div className="login-card">
          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error fade-in">
                <p>{error}</p>
              </div>
            )}

            <div className="login-form__group">
              <label htmlFor="name" className="form-label">Full Name</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><User size={18} color="var(--earth-400)" /></div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="Rajesh Sharma"
                />
              </div>
            </div>

            <div className="login-form__group">
              <label htmlFor="company" className="form-label">Company Name</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><Building2 size={18} color="var(--earth-400)" /></div>
                <input
                  id="company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  required
                  value={formData.company}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="Global Spices Ltd"
                />
              </div>
            </div>

            <div className="login-form__group">
              <label htmlFor="email" className="form-label">Email address</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><Mail size={18} color="var(--earth-400)" /></div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="buyer@company.com"
                />
              </div>
            </div>

            <div className="login-form__group">
              <label htmlFor="phone" className="form-label">Phone Number</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><Phone size={18} color="var(--earth-400)" /></div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="login-form__group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><Lock size={18} color="var(--earth-400)" /></div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="login-form__group">
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <div className="login-input-wrap">
                <div className="login-input-icon"><Lock size={18} color="var(--earth-400)" /></div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input login-input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`btn-green${isLoading ? ' btn-green--loading' : ''}`}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              {isLoading ? 'Creating account…' : (<>Create Client Account <ArrowRight size={18} /></>)}
            </button>
          </form>

          <div className="login-footer">
            <p>Already a client?{' '}
              <Link to="/login" className="login-footer__link">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
