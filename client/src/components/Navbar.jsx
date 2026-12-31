import React, { useState } from 'react';
import { Shield, BookOpen, Award, PlusCircle, LogOut, User, Mail, GraduationCap, LayoutDashboard, AlertCircle, Users } from 'lucide-react';

export default function Navbar({ user, onLogout, activeTab, setActiveTab }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (!user) return null;

  const initials = user.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'US';

  const confirmLogout = () => {
    setShowLogoutModal(false);
    onLogout();
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-container">
          <div className="brand-logo" onClick={() => setActiveTab(user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard')}>
            <div className="brand-icon-wrapper">
              <GraduationCap size={24} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span className="brand-title">ExamVerse</span>
              <span className="brand-tagline">The Battle Begins Here</span>
            </div>
          </div>

          <div className="nav-actions">
            {user.role === 'admin' ? (
              <>
                <button className={`btn btn-sm ${activeTab === 'admin-dashboard' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('admin-dashboard')}>
                  <LayoutDashboard size={15} /> Exams Overview
                </button>
                <button className={`btn btn-sm ${activeTab === 'create-exam' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('create-exam')}>
                  <PlusCircle size={15} /> Create Exam
                </button>
                <button className={`btn btn-sm ${activeTab === 'admin-results' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('admin-results')}>
                  <Award size={15} /> Student Results
                </button>
                <button className={`btn btn-sm ${activeTab === 'user-directory' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('user-directory')}>
                  <Users size={15} /> User Directory
                </button>
              </>
            ) : (
              <>
                <button className={`btn btn-sm ${activeTab === 'student-dashboard' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('student-dashboard')}>
                  <BookOpen size={15} /> Available Exams
                </button>
                <button className={`btn btn-sm ${activeTab === 'my-results' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('my-results')}>
                  <Award size={15} /> My Attempts
                </button>
              </>
            )}

            <div className="user-profile-hover-wrapper">
              <div className="user-name-trigger">
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#895129', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem' }}>
                  {initials}
                </div>
                <span>{user.name}</span>
              </div>

              <div className="profile-dialogue-box">
                <div className="dialogue-header">
                  <div className="dialogue-avatar">{initials}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="dialogue-name">{user.name}</span>
                    <span className="dialogue-role-badge">
                      {user.role === 'admin' ? 'Administrator' : 'Student Candidate'}
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={15} color="#895129" /> <span><strong>Full Name:</strong> {user.name}</span>
                </div>

                {user.regd_no && (
                  <div style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <GraduationCap size={15} color="#895129" /> <span><strong>Regd. No:</strong> {user.regd_no}</span>
                  </div>
                )}

                <div style={{ fontSize: '0.88rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={15} color="#895129" /> <span><strong>Email:</strong> {user.email}</span>
                </div>
              </div>
            </div>

            <button className="btn btn-sm btn-secondary" onClick={() => setShowLogoutModal(true)} title="Sign Out">
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </header>

      {showLogoutModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '420px', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', padding: '1rem', background: '#fef2f2', color: '#dc2626', borderRadius: '50%', marginBottom: '1rem' }}>
              <AlertCircle size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Confirm Logout</h3>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Are you sure you want to log out of <strong>ExamVerse</strong>?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setShowLogoutModal(false)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmLogout} style={{ flex: 1 }}>Confirm Logout</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
