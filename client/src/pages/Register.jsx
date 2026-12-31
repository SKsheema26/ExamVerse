import React, { useState } from 'react';
import { fetchApi, saveToken, saveUser } from '../utils/api.js';
import { User, Mail, Lock, Key, Eye, EyeOff, GraduationCap, CreditCard, Shield, ArrowRight } from 'lucide-react';

export default function Register({ onRegisterSuccess, onSwitchToLogin }) {
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regdNo, setRegdNo] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role, adminCode, regd_no: regdNo })
      });

      saveToken(data.token);
      saveUser(data.user);
      onRegisterSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{
        background: '#ffffff',
        border: '2px solid #F9E076',
        borderRadius: '24px',
        padding: '2.25rem 2.85rem',
        boxShadow: '0 14px 36px rgba(137, 81, 41, 0.12)',
        transition: 'all 0.35s ease'
      }}>
        {/* Top Header & Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            display: 'inline-flex',
            padding: '0.75rem',
            background: 'linear-gradient(135deg, #FFC107, #895129)',
            color: '#ffffff',
            borderRadius: '16px',
            marginBottom: '0.6rem',
            boxShadow: '0 4px 12px rgba(137, 81, 41, 0.22)'
          }}>
            <GraduationCap size={34} />
          </div>

          <h1 style={{ fontSize: '1.85rem', color: '#895129', fontWeight: 800, marginBottom: '0.2rem' }}>
            ExamVerse Registration
          </h1>
          <p style={{ color: '#895129', fontSize: '0.92rem', fontWeight: 600 }}>
            Create Candidate Account — Select portal to register
          </p>
        </div>

        {/* Role Selector Tabs - Smooth Transition */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.5rem',
          background: '#fef9e7',
          padding: '0.35rem',
          borderRadius: '14px',
          marginBottom: '1.4rem',
          border: '1.5px solid #f3e5ab'
        }}>
          <button
            type="button"
            onClick={() => { setRole('student'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.65rem 0.5rem',
              borderRadius: '10px',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: role === 'student' ? '#ffffff' : 'transparent',
              color: '#895129',
              opacity: role === 'student' ? 1 : 0.7,
              transform: role === 'student' ? 'scale(1.01)' : 'scale(0.99)',
              boxShadow: role === 'student' ? '0 3px 10px rgba(137, 81, 41, 0.14)' : 'none',
              border: role === 'student' ? '1.5px solid #F9E076' : '1.5px solid transparent',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            <User size={17} /> Student Candidate
          </button>

          <button
            type="button"
            onClick={() => { setRole('admin'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.65rem 0.5rem',
              borderRadius: '10px',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: role === 'admin' ? '#ffffff' : 'transparent',
              color: '#895129',
              opacity: role === 'admin' ? 1 : 0.7,
              transform: role === 'admin' ? 'scale(1.01)' : 'scale(0.99)',
              boxShadow: role === 'admin' ? '0 3px 10px rgba(137, 81, 41, 0.14)' : 'none',
              border: role === 'admin' ? '1.5px solid #F9E076' : '1.5px solid transparent',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            <Shield size={17} /> Administrator
          </button>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '0.85rem 1.1rem', borderRadius: '12px', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.1rem', marginBottom: '1.15rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.4rem', color: '#895129' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="e.g. SK. Sheema Firdouse"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem 0.75rem 2.75rem',
                    fontSize: '0.95rem',
                    background: '#ffffff',
                    border: '1.5px solid #f3e5ab',
                    borderRadius: '12px',
                    outline: 'none',
                    color: '#895129'
                  }}
                />
                <User size={18} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.4rem', color: '#895129' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  placeholder="e.g. sheema.firdouse@examverse.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem 0.75rem 2.75rem',
                    fontSize: '0.95rem',
                    background: '#ffffff',
                    border: '1.5px solid #f3e5ab',
                    borderRadius: '12px',
                    outline: 'none',
                    color: '#895129'
                  }}
                />
                <Mail size={18} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.1rem', marginBottom: '1.15rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.4rem', color: '#895129' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 2.75rem 0.75rem 2.75rem',
                    fontSize: '0.95rem',
                    background: '#ffffff',
                    border: '1.5px solid #f3e5ab',
                    borderRadius: '12px',
                    outline: 'none',
                    color: '#895129'
                  }}
                />
                <Lock size={18} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.95rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#895129' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {role === 'student' ? (
              <div>
                <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.4rem', color: '#895129' }}>
                  Registration Number
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="e.g. 25091F0025"
                    value={regdNo}
                    onChange={e => setRegdNo(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem 0.75rem 2.75rem',
                      fontSize: '0.95rem',
                      background: '#ffffff',
                      border: '1.5px solid #f3e5ab',
                      borderRadius: '12px',
                      outline: 'none',
                      color: '#895129'
                    }}
                  />
                  <CreditCard size={18} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
                </div>
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.4rem', color: '#895129' }}>
                  Admin Security Code
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    placeholder="Required code (ADMIN2026)"
                    value={adminCode}
                    onChange={e => setAdminCode(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem 0.75rem 2.75rem',
                      fontSize: '0.95rem',
                      background: '#ffffff',
                      border: '1.5px solid #f3e5ab',
                      borderRadius: '12px',
                      outline: 'none',
                      color: '#895129'
                    }}
                  />
                  <Key size={18} style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.85rem 1.25rem',
              background: '#895129',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 14px rgba(137, 81, 41, 0.22)',
              marginTop: '0.35rem',
              transition: 'all 0.25s ease'
            }}
          >
            {loading ? 'Creating Account...' : 'Register Account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1.5px solid #f3e5ab', fontSize: '0.9rem', color: '#895129' }}>
          Already registered?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            style={{
              background: 'none',
              border: 'none',
              color: '#895129',
              fontWeight: 800,
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Sign In Here
          </button>
        </div>
      </div>
    </div>
  );
}
