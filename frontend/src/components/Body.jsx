import React, { useState, useEffect } from 'react';
import './Body.css';

const Body = () => {
  const [projects, setProjects] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientWhatsapp: '',
    projectType: 'Logo Designs',
    customProjectType: '', // 🟢 "Others" ke liye custom value hold karega
    budget: '',
    details: ''
  });

  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    fetch('https://portfolio-production-8370.up.railway.app/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error("Error fetching projects:", err));
  }, []);

  const categories = [
    'All',
    'Logo Designs',
    'Social Media Posts',
    'Flyers',
    'Mascot Logo',
    'Business Card Designs'
  ];

  const filteredProjects = selectedCategory === 'All' 
    ? projects 
    : projects.filter(p => {
        if (!p.category) return false;
        const dbCat = p.category.toLowerCase().trim();
        const selectedCat = selectedCategory.toLowerCase().trim();
        return dbCat === selectedCat || dbCat.includes(selectedCat.replace(/s$/, '')) || selectedCat.includes(dbCat.replace(/s$/, ''));
      });

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // 🟢 Dynamic logic: Agar "Others" selected hai toh custom text backend ko jaye
    const finalProjectType = 
      formData.projectType === 'Others' 
        ? formData.customProjectType || 'Other' 
        : formData.projectType;

    const payload = {
      clientName: formData.clientName,
      clientEmail: formData.clientEmail,
      clientWhatsapp: formData.clientWhatsapp,
      projectType: finalProjectType,
      budget: formData.budget,
      details: formData.details
    };

    try {
      fetch('https://portfolio-production-8370.up.railway.app/api/client-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setFormMsg('✅ Your request has been submitted successfully!');
        setFormData({
          clientName: '',
          clientEmail: '',
          clientWhatsapp: '',
          projectType: 'Logo Designs',
          customProjectType: '',
          budget: '',
          details: ''
        });
      } else {
        setFormMsg('❌ ' + (data.error || 'Submission failed!'));
      }
    } catch (err) {
      setFormMsg('❌ Server connection error!');
    }
  };

  const closeModals = () => {
    setSelectedProject(null);
    setIsFullScreen(false);
  };

  return (
    <div className="portfolio-body">
      
      {/* HERO SECTION */}
      <section className="intro-section" id="about">
        <h2 className="designer-tag">Graphic & Brand Identity Designer</h2>
        <h1 className="designer-name">Muhammad Burhan Anayat</h1>
        <p className="designer-bio">
          Passionate graphic designer specializing in visual branding, social media posts, mascot logos, and print media.
        </p>

        <div className="contact-badges">
          {/* PERFECT VECTOR WHATSAPP ICON BADGE */}
          <a 
            href="https://wa.me/923444330178" 
            target="_blank" 
            rel="noreferrer" 
            className="contact-card whatsapp-badge"
          >
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 448 512" 
              fill="currentColor"
            >
              <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
            </svg>
            <span>WhatsApp: 03444330178</span>
          </a>

          <a href="mailto:bunnygraphics2@gmail.com" className="contact-card email-badge">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
            </svg>
            <span>Email: bunnygraphics2@gmail.com</span>
          </a>
        </div>
      </section>

      {/* CATEGORY FILTERS */}
      <div className="category-filters" id="work">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* PROJECTS GRID */}
      {filteredProjects.length === 0 ? (
        <div className="no-posts">
          No posts found in <strong>"{selectedCategory}"</strong> category.
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map(proj => (
            <div 
              key={proj.id} 
              className="project-card" 
              onClick={() => setSelectedProject(proj)}
            >
              <img src={proj.image_url} alt={proj.title} />
              <div className="card-content">
                <h3 className="card-title">{proj.title}</h3>
                <span className="card-category">{proj.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CLIENT INQUIRY FORM */}
      <section className="client-section" id="contact">
        <h2 className="section-title">📩 Hire Me / Request a Project</h2>
        <p className="section-subtitle">Fill in the details below to start working together!</p>

        {formMsg && <div className="form-alert">{formMsg}</div>}

        <form onSubmit={handleFormSubmit} className="client-form">
          <div className="form-group-row">
            <input 
              type="text" 
              placeholder="Your Full Name" 
              value={formData.clientName} 
              onChange={(e) => setFormData({...formData, clientName: e.target.value})} 
              required 
            />
            <input 
              type="email" 
              placeholder="Your Email Address" 
              value={formData.clientEmail} 
              onChange={(e) => setFormData({...formData, clientEmail: e.target.value})} 
              required 
            />
          </div>

          <div className="form-group-row">
            <input 
              type="text" 
              placeholder="WhatsApp Number (e.g. 03444330178)" 
              value={formData.clientWhatsapp} 
              onChange={(e) => setFormData({...formData, clientWhatsapp: e.target.value})} 
              required 
            />
            <select 
              value={formData.projectType} 
              onChange={(e) => setFormData({...formData, projectType: e.target.value})}
            >
              <option value="Logo Designs">Logo Designs</option>
              <option value="Social Media Posts">Social Media Posts</option>
              <option value="Flyers">Flyers</option>
              <option value="Mascot Logo">Mascot Logo</option>
              <option value="Business Card Designs">Business Card Designs</option>
              <option value="Others">Others</option> {/* 🟢 Added Others Option */}
            </select>
          </div>

          {/* 🟢 Conditional Custom Input Field: Sirf tab dikhega jab "Others" select hoga */}
          {formData.projectType === 'Others' && (
            <div className="form-group-row">
              <input 
                type="text" 
                placeholder="Please specify your project requirement..." 
                value={formData.customProjectType} 
                onChange={(e) => setFormData({...formData, customProjectType: e.target.value})} 
                required 
              />
            </div>
          )}

          <div className="form-group-row">
            <input 
              type="text" 
              placeholder="Estimated Budget ($ / PKR)" 
              value={formData.budget} 
              onChange={(e) => setFormData({...formData, budget: e.target.value})} 
            />
          </div>

          <textarea 
            placeholder="Describe your project requirement in detail..." 
            rows="4" 
            value={formData.details} 
            onChange={(e) => setFormData({...formData, details: e.target.value})} 
            required 
          ></textarea>

          <button type="submit" className="submit-request-btn">Submit Request</button>
        </form>
      </section>

      {/* POPUP MODAL */}
      {selectedProject && !isFullScreen && (
        <div className="compact-popup-overlay" onClick={closeModals}>
          <div className="compact-popup-box" onClick={(e) => e.stopPropagation()}>
            <button className="compact-close-btn" onClick={closeModals}>&times;</button>
            
            <div className="popup-img-wrapper" onClick={() => setIsFullScreen(true)} title="Click to view full size">
              <img src={selectedProject.image_url} alt={selectedProject.title} className="compact-popup-img" />
              <div className="zoom-hint-badge">🔍 Click to Expand</div>
            </div>
            
            <div className="compact-popup-info">
              <h3>{selectedProject.title}</h3>
              <span className="popup-cat-badge">{selectedProject.category}</span>
              {selectedProject.description && (
                <p className="popup-description">{selectedProject.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN ZOOM */}
      {selectedProject && isFullScreen && (
        <div className="fullscreen-modal-overlay" onClick={() => setIsFullScreen(false)}>
          <span className="fullscreen-close-btn" onClick={() => setIsFullScreen(false)}>&times;</span>
          <img src={selectedProject.image_url} alt={selectedProject.title} className="fullscreen-modal-img" />
        </div>
      )}

    </div>
  );
};

export default Body;