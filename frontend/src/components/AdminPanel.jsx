import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('projects');

  // Projects State
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);

  // Client Requests State
  const [clientRequests, setClientRequests] = useState([]);

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Global Messages
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchClientRequests();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
    }
  };

  const fetchClientRequests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/client-requests');
      setClientRequests(res.data);
    } catch (err) {
      console.error('Error fetching requests:', err);
    }
  };

  // Helper function to format phone number for WhatsApp URL
  const formatWhatsapp = (number) => {
    if (!number) return '';
    let cleaned = number.toString().replace(/\D/g, ''); // Digits clear karta hai
    if (cleaned.startsWith('0')) {
      cleaned = '92' + cleaned.substring(1); // 0300... ko 92300... convert karta hai
    }
    return cleaned;
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setMsg({ type: 'error', text: 'Please select an image file!' });
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('description', description);
    formData.append('image', imageFile);

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMsg({ type: 'success', text: 'Project uploaded successfully!' });
      setTitle('');
      setCategory('');
      setDescription('');
      setImageFile(null);
      fetchProjects();
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to upload project.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`);
      setMsg({ type: 'success', text: 'Project deleted successfully!' });
      fetchProjects();
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to delete project.' });
    }
  };

  const handleDeleteClientRequest = async (id) => {
    if (!window.confirm('Delete this client inquiry permanently?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/client-requests/${id}`);
      setMsg({ type: 'success', text: 'Client request deleted!' });
      fetchClientRequests();
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to delete request.' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: 'New password and Confirm password do not match!' });
      return;
    }
    if (newPassword.length < 6) {
      setMsg({ type: 'error', text: 'Password must be at least 6 characters long.' });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/admin/change-password', {
        currentPassword,
        newPassword
      });
      setMsg({ type: 'success', text: res.data.message || 'Password updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Password change failed!' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
        
        {/* Header with Direct Working Back Button */}
        <header className="admin-header">
          <div className="header-left">
            <button 
              className="back-btn" 
              onClick={() => window.location.href = '/'}
            >
              ⬅️ Back to Portfolio
            </button>
            <h2>⚙️ Admin Panel</h2>
          </div>

          <nav className="tab-navigation">
            <button 
              className={activeTab === 'projects' ? 'active' : ''} 
              onClick={() => { setActiveTab('projects'); setMsg({ type: '', text: '' }); }}
            >
              📁 Manage Projects
            </button>
            <button 
              className={activeTab === 'clients' ? 'active' : ''} 
              onClick={() => { setActiveTab('clients'); setMsg({ type: '', text: '' }); }}
            >
              📬 Client Inquiries <span className="count-badge">{clientRequests.length}</span>
            </button>
            <button 
              className={activeTab === 'password' ? 'active' : ''} 
              onClick={() => { setActiveTab('password'); setMsg({ type: '', text: '' }); }}
            >
              🔒 Security & Password
            </button>
          </nav>
        </header>

        {/* Global Notifications */}
        {msg.text && (
          <div className={`alert-box ${msg.type}`}>
            {msg.text}
          </div>
        )}

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="tab-content">
            <section className="form-section">
              <h3>➕ Add New Portfolio Project</h3>
              <form onSubmit={handleAddProject} className="admin-form">
                <input 
                  type="text" 
                  placeholder="Project Title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Category (e.g. Web Development, UI/UX Design)" 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)} 
                  required 
                />
                <textarea 
                  placeholder="Project Description..." 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                />
                <div className="file-input-container">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => setImageFile(e.target.files[0])} 
                    required 
                  />
                </div>
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? 'Uploading...' : 'Publish Project'}
                </button>
              </form>
            </section>

            <section className="list-section">
              <h3>🖼️ Published Projects ({projects.length})</h3>
              <div className="projects-grid">
                {projects.map((item) => (
                  <div key={item.id} className="project-card">
                    <img src={item.image_url} alt={item.title} />
                    <div className="card-info">
                      <span className="badge">{item.category}</span>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                      <button onClick={() => handleDeleteProject(item.id)} className="delete-btn">
                        🗑️ Delete Project
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: CLIENT INQUIRIES WITH DELETE BUTTON & DIRECT WHATSAPP LINK */}
        {activeTab === 'clients' && (
          <div className="tab-content">
            <h3>📬 Client Orders & Inquiries</h3>
            {clientRequests.length === 0 ? (
              <p className="no-data">No client inquiries received yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>#ID</th>
                      <th>Client Name</th>
                      <th>Email</th>
                      <th>WhatsApp</th>
                      <th>Type</th>
                      <th>Budget</th>
                      <th>Details</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientRequests.map((req) => (
                      <tr key={req.id}>
                        <td>#{req.id}</td>
                        <td className="client-name">{req.clientName}</td>
                        <td>{req.clientEmail}</td>
                        
                        {/* 🟢 DIRECT WHATSAPP CLICKABLE FEATURE ADDED HERE */}
                        <td>
                          {req.clientWhatsapp ? (
                            <a 
                              href={`https://wa.me/${formatWhatsapp(req.clientWhatsapp)}?text=${encodeURIComponent(`Hi ${req.clientName}, I saw your inquiry for ${req.projectType || 'a design project'}.`)}`}
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{ color: '#25D366', fontWeight: 'bold', textDecoration: 'none' }}
                              title="Click to open WhatsApp chat"
                            >
                              💬 {req.clientWhatsapp}
                            </a>
                          ) : (
                            'N/A'
                          )}
                        </td>

                        <td><span className="tag">{req.projectType || 'General'}</span></td>
                        <td className="budget-tag">{req.budget || 'N/A'}</td>
                        <td className="details-cell">{req.details}</td>
                        <td>
                          <button 
                            onClick={() => handleDeleteClientRequest(req.id)} 
                            className="delete-icon-btn"
                            title="Delete Request"
                          >
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PASSWORD CHANGE */}
        {activeTab === 'password' && (
          <div className="tab-content password-container">
            <h3>🔒 Change Admin Password</h3>
            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="input-group">
                <label>Current Password</label>
                <div className="password-wrapper">
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    required
                  />
                  <span className="eye-icon" onClick={() => setShowCurrentPass(!showCurrentPass)}>
                    {showCurrentPass ? '👁️' : '🙈'}
                  </span>
                </div>
              </div>

              <div className="input-group">
                <label>New Password</label>
                <div className="password-wrapper">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                  <span className="eye-icon" onClick={() => setShowNewPass(!showNewPass)}>
                    {showNewPass ? '👁️' : '🙈'}
                  </span>
                </div>
              </div>

              <div className="input-group">
                <label>Confirm New Password</label>
                <div className="password-wrapper">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                  />
                  <span className="eye-icon" onClick={() => setShowConfirmPass(!showConfirmPass)}>
                    {showConfirmPass ? '👁️' : '🙈'}
                  </span>
                </div>
              </div>

              <button type="submit" className="primary-btn" disabled={loading}>
                {loading ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminPanel;