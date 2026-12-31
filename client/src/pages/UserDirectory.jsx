import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { Users, Search, GraduationCap, Shield, Mail, Calendar } from 'lucide-react';

export default function UserDirectory() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/auth/users');
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'US';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.regd_no && u.regd_no.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
        color: 'white',
        padding: '2rem 2.25rem',
        borderRadius: '18px',
        marginBottom: '2rem',
        border: '2px solid #F9E076',
        boxShadow: '0 10px 25px rgba(137, 81, 41, 0.25)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#FFC107', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          <Users size={18} /> Administrative User Management
        </div>
        <h1 style={{ color: 'white', marginBottom: '0.4rem' }}>User Directory</h1>
        <p style={{ color: '#FFFDD0', fontSize: '1.05rem', maxWidth: '680px' }}>
          Registered student candidates and administrator credentials stored in PostgreSQL database.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <input type="text" className="form-input" placeholder="Search by name, email, regd. no..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
        </div>
        <div style={{ fontSize: '0.95rem', color: '#895129', fontWeight: 600 }}>
          Total Accounts: <strong>{filteredUsers.length}</strong>
        </div>
      </div>

      {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading user directory...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No Users Found</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Role</th>
                <th>Registration No</th>
                <th>Email Address</th>
                <th>Account Created</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      {/* Perfectly centered profile initial avatar */}
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        lineHeight: '1',
                        letterSpacing: '0.5px',
                        flexShrink: 0,
                        border: '1.5px solid #F9E076',
                        boxShadow: '0 2px 6px rgba(137, 81, 41, 0.2)'
                      }}>
                        {getInitials(u.name)}
                      </div>
                      <strong style={{ color: '#895129', fontSize: '0.95rem' }}>{u.name}</strong>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>
                      {u.role === 'admin' ? 'ADMINISTRATOR' : 'STUDENT'}
                    </span>
                  </td>
                  <td>{u.regd_no ? <strong>{u.regd_no}</strong> : <span style={{ color: '#895129' }}>N/A (Admin)</span>}</td>
                  <td>{u.email}</td>
                  <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Active'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
