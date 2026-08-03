import React, { useState } from 'react';
import Header from './components/Header';
import Body from './components/Body';
import AdminPanel from './components/AdminPanel';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  const handleAdminTrigger = async () => {
    const inputPass = prompt("Enter Admin Secret Password:");
    if (!inputPass) return;

    try {
      fetch('https://portfolio-production-8370.up.railway.app/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: inputPass })
      });
      const data = await res.json();

      if (data.success) {
        setIsAdmin(true);
      } else {
        alert("Wrong Password!");
      }
    } catch (err) {
      alert("Server connection error!");
    }
  };

  return (
    <div>
      {isAdmin ? (
        <AdminPanel onBack={() => setIsAdmin(false)} />
      ) : (
        <>
          <Header />
          <Body />
          
          <footer style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            <p>© 2026 Muhammad Burhan Anayat 
              <span 
                onClick={handleAdminTrigger} 
                style={{ cursor: 'pointer', opacity: 0.3, marginLeft: '6px' }}
                title="Admin Access"
              >
                @
              </span>
            </p>
          </footer>
        </>
      )}
    </div>
  );
}

export default App;