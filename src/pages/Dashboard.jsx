import React, { useState, useEffect } from 'react';
import { Package, FileText, User, LogOut, Download, Clock, CheckCircle, ChevronRight, Truck, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, downloadAuthorizedFile } from '../api/client';
import './pages.css';
import './Dashboard.css';

const Dashboard = ({ user, onUserUpdate, onLogout }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, inTransit: 0 });
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllOrders, setShowAllOrders] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    company_name: user?.company_name || user?.company || '',
    phone: user?.phone || '',
    billing_address: user?.billing_address || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [showSupportForm, setShowSupportForm] = useState(false);
  const [supportForm, setSupportForm] = useState({ subject: '', message: '' });
  const [supportSending, setSupportSending] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      company_name: user?.company_name || user?.company || '',
      phone: user?.phone || '',
      billing_address: user?.billing_address || '',
    });
  }, [user]);

  useEffect(() => {
    Promise.all([
      apiRequest('/orders').catch(() => ({ data: { orders: [], stats: { totalOrders: 0, inTransit: 0 } } })),
      apiRequest('/documents').catch(() => ({ data: { documents: [] } })),
    ])
      .then(([ordersRes, docsRes]) => {
        setOrders(ordersRes.data?.orders || []);
        setStats(ordersRes.data?.stats || { totalOrders: 0, inTransit: 0 });
        setDocuments(docsRes.data?.documents || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setStatusMsg('');
    try {
      const res = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: profileForm,
      });
      if (onUserUpdate) onUserUpdate(res.data.user);
      setEditingProfile(false);
      setStatusMsg('Profile updated successfully.');
    } catch (err) {
      setStatusMsg(err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    setSupportSending(true);
    setStatusMsg('');
    try {
      await apiRequest('/support', {
        method: 'POST',
        body: supportForm,
      });
      setSupportForm({ subject: '', message: '' });
      setShowSupportForm(false);
      setStatusMsg('Message sent to your account manager.');
    } catch (err) {
      setStatusMsg(err.message || 'Failed to send support message.');
    } finally {
      setSupportSending(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      await downloadAuthorizedFile(`/documents/${doc.id}/download`, doc.file_name);
    } catch (err) {
      setStatusMsg(err.message || 'Download failed.');
    }
  };

  const getStatusClass = (s) => {
    if (s === 'Processing' || s === 'Pending' || s === 'Confirmed') return 'status--orange';
    if (s === 'Shipped') return 'status--blue';
    return 'status--green';
  };

  const visibleOrders = showAllOrders ? orders : orders.slice(0, 5);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="dashboard">
      <div className="container">

        {/* Header */}
        <div className="db-header card">
          <div className="db-header__user">
            <div className="db-header__avatar">
              <span>{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
            </div>
            <div>
              <h1 className="db-header__name">Welcome back, {user?.name ? user.name.charAt(0).toUpperCase() + user.name.slice(1) : 'User'}!</h1>
              <p className="db-header__email">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogoutClick} className="db-logout-btn">
            <LogOut size={18} style={{ marginRight: 8 }} /> Sign Out
          </button>
        </div>

        {statusMsg && (
          <div className="card" style={{ padding: '12px 20px', marginBottom: 20, color: 'var(--green-800)' }}>
            {statusMsg}
          </div>
        )}

        {/* Main grid */}
        <div className="db-grid">

          <div className="db-main">
            {/* Orders table */}
            <div className="card db-orders-card">
              <div className="db-orders-card__header">
                <div>
                  <h2 className="db-section-title">Recent Bulk Orders</h2>
                  <p className="db-section-sub">Track your active shipments and history</p>
                </div>
                {orders.length > 5 && (
                  <button className="db-view-all" onClick={() => setShowAllOrders((prev) => !prev)}>
                    {showAllOrders ? 'Show recent' : 'View full history'} <ChevronRight size={18} />
                  </button>
                )}
              </div>
              <div className="db-table-wrap">
                {loading ? (
                  <p style={{ padding: '20px 0', color: 'var(--earth-500)' }}>Loading orders…</p>
                ) : orders.length === 0 ? (
                  <p style={{ padding: '20px 0', color: 'var(--earth-500)' }}>No bulk orders placed yet.</p>
                ) : (
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Details</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleOrders.map((o) => {
                        const firstItem = o.items?.[0];
                        return (
                          <tr key={o.id} className="db-table__row">
                            <td>
                              <span className="db-order-id">{o.order_number}</span>
                              <span className="db-order-date">{formatDate(o.created_at)}</span>
                            </td>
                            <td>
                              <span className="db-order-product">
                                {firstItem?.product_name || 'Bulk Order'}
                                {o.items?.length > 1 ? ` (+${o.items.length - 1} more)` : ''}
                              </span>
                              <span className="db-order-qty">{firstItem?.quantity_label || ''}</span>
                            </td>
                            <td>
                              <span className={`db-status ${getStatusClass(o.status)}`}>
                                {(o.status === 'Processing' || o.status === 'Pending' || o.status === 'Confirmed') && <Clock size={12} style={{ marginRight: 4 }} />}
                                {o.status === 'Shipped' && <Truck size={12} style={{ marginRight: 4 }} />}
                                {o.status === 'Delivered' && <CheckCircle size={12} style={{ marginRight: 4 }} />}
                                {o.status === 'Cancelled' && <XCircle size={12} style={{ marginRight: 4 }} />}
                                {o.status}
                              </span>
                            </td>
                            <td className="db-order-amount">₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Invoices */}
            <div className="db-invoices">
              <div className="db-invoices__bg"><FileText size={192} /></div>
              <h2 className="db-section-title" style={{ color: '#fff' }}>Invoices &amp; Documentation</h2>
              <p className="db-invoices__desc">Download your tax invoices, quality certificates, and lab reports for recent batches.</p>
              <div className="db-docs">
                {documents.length === 0 ? (
                  <p style={{ color: 'var(--green-200)', fontSize: '0.875rem' }}>No documents issued yet.</p>
                ) : (
                  documents.map((d) => (
                    <div key={d.id} className="db-doc" onClick={() => handleDownload(d)} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <FileText size={18} style={{ color: 'var(--green-300)', marginRight: 12 }} />
                        <div>
                          <p className="db-doc__name">{d.file_name}</p>
                          <p className="db-doc__date">{formatDate(d.issued_date)}</p>
                        </div>
                      </div>
                      <Download size={18} className="db-doc__dl" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="db-sidebar">
            <div className="db-stats">
              <div className="card db-stat-card">
                <Package size={32} style={{ color: 'var(--green-500)', marginBottom: 16 }} />
                <h3 className="db-stat-num">{stats.totalOrders}</h3>
                <p className="db-stat-label">Total Orders</p>
              </div>
              <div className="card db-stat-card">
                <Truck size={32} style={{ color: '#3b82f6', marginBottom: 16 }} />
                <h3 className="db-stat-num">{stats.inTransit}</h3>
                <p className="db-stat-label">In Transit</p>
              </div>
            </div>

            <div className="card db-profile">
              <h2 className="db-section-title" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <User size={22} style={{ color: 'var(--green-600)' }} /> Account Details
              </h2>

              {editingProfile ? (
                <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label className="db-profile__label">Company Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileForm.company_name}
                      onChange={(e) => setProfileForm({ ...profileForm, company_name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="db-profile__label">Primary Contact</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="db-profile__label">Phone</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="db-profile__label">Billing Address</label>
                    <textarea
                      rows={3}
                      className="form-input"
                      value={profileForm.billing_address}
                      onChange={(e) => setProfileForm({ ...profileForm, billing_address: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" disabled={profileSaving} className="btn-green" style={{ flex: 1 }}>
                      {profileSaving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setEditingProfile(false)} className="db-edit-btn" style={{ flex: 1 }}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {[
                    { label: 'Company Name', val: user?.company_name || user?.company || 'Not specified' },
                    { label: 'Primary Contact', val: user?.name || 'Client Contact' },
                    { label: 'Phone', val: user?.phone || 'Not specified' },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ marginBottom: 20 }}>
                      <label className="db-profile__label">{label}</label>
                      <p className="db-profile__val">{val}</p>
                    </div>
                  ))}
                  <div style={{ marginBottom: 20 }}>
                    <label className="db-profile__label">Billing Address</label>
                    <p className="db-profile__val" style={{ lineHeight: 1.6 }}>
                      {user?.billing_address || 'No billing address saved yet.'}
                    </p>
                  </div>
                  <button className="db-edit-btn" onClick={() => setEditingProfile(true)}>Edit Profile</button>
                </>
              )}
            </div>

            <div className="db-support">
              <h3 className="db-support__title">Need Help?</h3>
              <p className="db-support__desc">Our support team is available 24/7 for export documentation and tracking queries.</p>
              {showSupportForm ? (
                <form onSubmit={handleSupportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Subject"
                    className="form-input"
                    required
                    value={supportForm.subject}
                    onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                  />
                  <textarea
                    rows={3}
                    placeholder="Write your query…"
                    className="form-input"
                    required
                    value={supportForm.message}
                    onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                  />
                  <button type="submit" disabled={supportSending} className="db-support__btn">
                    {supportSending ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              ) : (
                <button className="db-support__btn" onClick={() => setShowSupportForm(true)}>
                  Contact Account Manager
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
