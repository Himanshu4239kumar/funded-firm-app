import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { IonPage, IonContent } from '@ionic/react';

const AdminSupport: React.FC = () => {
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get('https://backend-server-snowy.vercel.app/api/tickets/all');
      setTickets(response.data.data);
    } catch (error) {
      console.error("Error fetching tickets");
    }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': '#0b1014', color: 'white', padding: '20px' }}>
        <h2 style={{ padding: '20px', color: '#00f38d' }}>Support Tickets</h2>
        
        <div style={{ overflowX: 'auto', padding: '0 20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#12161b' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #2a3441', textAlign: 'left', color: '#94a3b8' }}>
                <th style={{ padding: '15px' }}>Date</th>
                <th>User Name</th>
                <th>Mobile</th>
                <th>MT5 ID</th>
                <th>Category</th>
                <th>Issue Details</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #2a3441' }}>
                  <td style={{ padding: '15px' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 'bold', color: '#00f38d' }}>{t.userName}</td>
                  <td>{t.mobile}</td>
                  <td>{t.mt5Id}</td>
                  <td><span style={{ background: '#2a3441', padding: '4px 8px', borderRadius: '4px' }}>{t.category}</span></td>
                  <td style={{ maxWidth: '250px' }}>{t.description}</td>
                  <td>
                    {/* 🚨 YAHAN SE DIRECT MAIL HOGA */}
                    <a 
                      href={`mailto:${t.email}?subject=Reply to your Support Ticket (MT5 ID: ${t.mt5Id})&body=Hello ${t.userName},%0D%0A%0D%0AWe received your issue regarding: "${t.category}".%0D%0A%0D%0AOur Solution:%0D%0A`}
                      style={{
                        background: '#0ea5e9',
                        color: 'white',
                        padding: '8px 12px',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        display: 'inline-block'
                      }}
                    >
                      Mail Solution
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminSupport;