import React, { useState, useEffect, useCallback } from 'react';
import { getToken, getUser, removeToken, removeUser } from './utils/api.js';

import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import StudentDashboard from './pages/StudentDashboard.jsx';
import TakeExam from './pages/TakeExam.jsx';
import ExamResultView from './pages/ExamResultView.jsx';
import MyResults from './pages/MyResults.jsx';

import AdminDashboard from './pages/AdminDashboard.jsx';
import ExamBuilder from './pages/ExamBuilder.jsx';
import AdminResults from './pages/AdminResults.jsx';
import UserDirectory from './pages/UserDirectory.jsx';

function buildPath(view, currentUser) {
  if (!currentUser) {
    return view.authMode === 'register' ? '/register' : '/login';
  }
  if (currentUser.role === 'admin') {
    switch (view.activeTab) {
      case 'create-exam':
        return view.selectedExamId ? `/admin/exam/${encodeURIComponent(view.selectedExamId)}` : '/admin/create-exam';
      case 'admin-results':
        return '/admin/results';
      case 'admin-view-result':
        return view.selectedResultId ? `/admin/result/${encodeURIComponent(view.selectedResultId)}` : '/admin/results';
      case 'user-directory':
        return '/admin/users';
      case 'admin-dashboard':
      default:
        return '/admin/dashboard';
    }
  }
  switch (view.activeTab) {
    case 'take-exam':
      return view.selectedExamId ? `/student/exam/${encodeURIComponent(view.selectedExamId)}` : '/student/dashboard';
    case 'my-results':
      return '/student/results';
    case 'view-result':
      if (view.selectedResultId) return `/student/result/${encodeURIComponent(view.selectedResultId)}`;
      if (view.selectedExamId) return `/student/exam/${encodeURIComponent(view.selectedExamId)}/result`;
      return '/student/results';
    case 'student-dashboard':
    default:
      return '/student/dashboard';
  }
}

function parsePath(pathname, currentUser) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';

  if (!currentUser) {
    return {
      authMode: clean === '/register' ? 'register' : 'login',
      activeTab: 'dashboard',
      selectedExamId: null,
      selectedResultId: null
    };
  }

  if (currentUser.role === 'admin') {
    if (clean === '/admin/create-exam') {
      return { authMode: 'login', activeTab: 'create-exam', selectedExamId: null, selectedResultId: null };
    }
    const examMatch = clean.match(/^\/admin\/exam\/([^/]+)$/);
    if (examMatch) {
      return { authMode: 'login', activeTab: 'create-exam', selectedExamId: decodeURIComponent(examMatch[1]), selectedResultId: null };
    }
    if (clean === '/admin/results') {
      return { authMode: 'login', activeTab: 'admin-results', selectedExamId: null, selectedResultId: null };
    }
    const resMatch = clean.match(/^\/admin\/result\/([^/]+)$/);
    if (resMatch) {
      return { authMode: 'login', activeTab: 'admin-view-result', selectedExamId: null, selectedResultId: decodeURIComponent(resMatch[1]) };
    }
    if (clean === '/admin/users') {
      return { authMode: 'login', activeTab: 'user-directory', selectedExamId: null, selectedResultId: null };
    }
    return { authMode: 'login', activeTab: 'admin-dashboard', selectedExamId: null, selectedResultId: null };
  }

  // Student routes
  const examResMatch = clean.match(/^\/student\/exam\/([^/]+)\/result$/);
  if (examResMatch) {
    return { authMode: 'login', activeTab: 'view-result', selectedExamId: decodeURIComponent(examResMatch[1]), selectedResultId: null };
  }
  const takeMatch = clean.match(/^\/student\/exam\/([^/]+)$/);
  if (takeMatch) {
    return { authMode: 'login', activeTab: 'take-exam', selectedExamId: decodeURIComponent(takeMatch[1]), selectedResultId: null };
  }
  const stuResMatch = clean.match(/^\/student\/result\/([^/]+)$/);
  if (stuResMatch) {
    return { authMode: 'login', activeTab: 'view-result', selectedExamId: null, selectedResultId: decodeURIComponent(stuResMatch[1]) };
  }
  if (clean === '/student/results') {
    return { authMode: 'login', activeTab: 'my-results', selectedExamId: null, selectedResultId: null };
  }
  return { authMode: 'login', activeTab: 'student-dashboard', selectedExamId: null, selectedResultId: null };
}

export default function App() {
  const initialUser = getToken() ? getUser() : null;
  const initialView = parsePath(window.location.pathname, initialUser);

  const [user, setUserState] = useState(initialUser);
  const [authMode, setAuthMode] = useState(initialView.authMode);
  const [activeTab, setActiveTab] = useState(initialView.activeTab);
  const [selectedExamId, setSelectedExamId] = useState(initialView.selectedExamId);
  const [selectedResultId, setSelectedResultId] = useState(initialView.selectedResultId);
  const [builderResetKey, setBuilderResetKey] = useState(0);

  const applyView = useCallback((nextView, targetUser, { replace = false, resetBuilder = false } = {}) => {
    setAuthMode(nextView.authMode || 'login');
    setActiveTab(nextView.activeTab || 'dashboard');
    setSelectedExamId(nextView.selectedExamId ?? null);
    setSelectedResultId(nextView.selectedResultId ?? null);
    if (resetBuilder) {
      setBuilderResetKey(k => k + 1);
    }

    const nextPath = buildPath(nextView, targetUser);
    const statePayload = {
      authMode: nextView.authMode || 'login',
      activeTab: nextView.activeTab || 'dashboard',
      selectedExamId: nextView.selectedExamId ?? null,
      selectedResultId: nextView.selectedResultId ?? null
    };

    if (replace || window.location.pathname === nextPath) {
      window.history.replaceState(statePayload, '', nextPath);
    } else {
      window.history.pushState(statePayload, '', nextPath);
    }
  }, []);

  // Ensure initial URL & history state are normalized on mount
  useEffect(() => {
    const canonicalPath = buildPath(initialView, initialUser);
    window.history.replaceState(initialView, '', canonicalPath);
  }, []);

  // Listen to browser Back / Forward arrows (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parsePath(window.location.pathname, user);
      setAuthMode(parsed.authMode);
      setActiveTab(parsed.activeTab);
      setSelectedExamId(parsed.selectedExamId);
      setSelectedResultId(parsed.selectedResultId);
      if (parsed.activeTab === 'create-exam' && !parsed.selectedExamId) {
        setBuilderResetKey(k => k + 1);
      }

      const canonicalPath = buildPath(parsed, user);
      if (window.location.pathname !== canonicalPath) {
        window.history.replaceState(parsed, '', canonicalPath);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [user]);

  const handleLoginSuccess = (userObj) => {
    setUserState(userObj);
    const defaultTab = userObj.role === 'admin' ? 'admin-dashboard' : 'student-dashboard';
    applyView(
      { authMode: 'login', activeTab: defaultTab, selectedExamId: null, selectedResultId: null },
      userObj,
      { replace: true }
    );
  };

  const handleLogout = () => {
    removeToken();
    removeUser();
    setUserState(null);
    applyView(
      { authMode: 'login', activeTab: 'dashboard', selectedExamId: null, selectedResultId: null },
      null,
      { replace: true }
    );
  };

  const handleStartExam = (examId) => {
    applyView(
      { authMode: 'login', activeTab: 'take-exam', selectedExamId: examId, selectedResultId: null },
      user
    );
  };

  const handleExamComplete = (resultObj) => {
    // Replace live-exam entry so browser Back returns cleanly to Student Dashboard
    applyView(
      { authMode: 'login', activeTab: 'view-result', selectedExamId: null, selectedResultId: resultObj.id },
      user,
      { replace: true }
    );
  };

  const handleViewResult = (examId) => {
    applyView(
      { authMode: 'login', activeTab: 'view-result', selectedExamId: examId, selectedResultId: null },
      user
    );
  };

  const handleCreateExam = () => {
    applyView(
      { authMode: 'login', activeTab: 'create-exam', selectedExamId: null, selectedResultId: null },
      user,
      { resetBuilder: true }
    );
  };

  const handleManageQuestions = (examId) => {
    applyView(
      { authMode: 'login', activeTab: 'create-exam', selectedExamId: examId, selectedResultId: null },
      user
    );
  };

  if (!user) {
    return (
      <div className="app-container" style={{ background: '#FFFDD0' }}>
        {authMode === 'login' ? (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() =>
              applyView({ authMode: 'register', activeTab: 'dashboard', selectedExamId: null, selectedResultId: null }, null)
            }
          />
        ) : (
          <Register
            onRegisterSuccess={handleLoginSuccess}
            onSwitchToLogin={() =>
              applyView({ authMode: 'login', activeTab: 'dashboard', selectedExamId: null, selectedResultId: null }, null)
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar
        user={user}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={tab => {
          applyView(
            { authMode: 'login', activeTab: tab, selectedExamId: null, selectedResultId: null },
            user,
            { resetBuilder: tab === 'create-exam' }
          );
        }}
      />

      <main className="main-content">
        {user.role === 'student' && (
          <>
            {activeTab === 'student-dashboard' && (
              <StudentDashboard
                onStartExam={handleStartExam}
                onViewResult={handleViewResult}
              />
            )}

            {activeTab === 'take-exam' && selectedExamId && (
              <TakeExam
                examId={selectedExamId}
                onCompleteExam={handleExamComplete}
                onCancel={() =>
                  applyView({ authMode: 'login', activeTab: 'student-dashboard', selectedExamId: null, selectedResultId: null }, user)
                }
              />
            )}

            {activeTab === 'view-result' && (
              <ExamResultView
                resultId={selectedResultId}
                examId={selectedExamId}
                onBack={() =>
                  applyView({ authMode: 'login', activeTab: 'student-dashboard', selectedExamId: null, selectedResultId: null }, user)
                }
              />
            )}

            {activeTab === 'my-results' && (
              <MyResults
                onViewResultDetail={(resId) => {
                  applyView({ authMode: 'login', activeTab: 'view-result', selectedExamId: null, selectedResultId: resId }, user);
                }}
              />
            )}
          </>
        )}

        {user.role === 'admin' && (
          <>
            {activeTab === 'admin-dashboard' && (
              <AdminDashboard
                onCreateExam={handleCreateExam}
                onManageQuestions={handleManageQuestions}
                onAddQuestions={handleManageQuestions}
                onViewResults={() =>
                  applyView({ authMode: 'login', activeTab: 'admin-results', selectedExamId: null, selectedResultId: null }, user)
                }
              />
            )}

            {activeTab === 'create-exam' && (
              <ExamBuilder
                key={`${selectedExamId || 'new-exam'}-${builderResetKey}`}
                examId={selectedExamId}
                selectedExamId={selectedExamId}
                onExamCreated={(newId) => {
                  const nextView = { authMode: 'login', activeTab: 'create-exam', selectedExamId: newId, selectedResultId: null };
                  setSelectedExamId(newId);
                  window.history.replaceState(nextView, '', buildPath(nextView, user));
                }}
                onDone={() =>
                  applyView({ authMode: 'login', activeTab: 'admin-dashboard', selectedExamId: null, selectedResultId: null }, user)
                }
                onBack={() =>
                  applyView({ authMode: 'login', activeTab: 'admin-dashboard', selectedExamId: null, selectedResultId: null }, user)
                }
                onExamSaved={() =>
                  applyView({ authMode: 'login', activeTab: 'admin-dashboard', selectedExamId: null, selectedResultId: null }, user)
                }
              />
            )}

            {activeTab === 'admin-results' && (
              <AdminResults
                onViewResultDetail={(resId) => {
                  applyView({ authMode: 'login', activeTab: 'admin-view-result', selectedExamId: null, selectedResultId: resId }, user);
                }}
              />
            )}

            {activeTab === 'admin-view-result' && selectedResultId && (
              <ExamResultView
                resultId={selectedResultId}
                onBack={() =>
                  applyView({ authMode: 'login', activeTab: 'admin-results', selectedExamId: null, selectedResultId: null }, user)
                }
              />
            )}

            {activeTab === 'user-directory' && (
              <UserDirectory />
            )}
          </>
        )}
      </main>

      <footer style={{ borderTop: '1px solid #f3e5ab', background: '#ffffff', padding: '1.25rem 0', textAlign: 'center', fontSize: '0.9rem', color: '#895129', marginTop: 'auto' }}>
        <strong>ExamVerse</strong> — The Battle Begins Here &copy; {new Date().getFullYear()} Online Examination Management Platform
      </footer>
    </div>
  );
}
