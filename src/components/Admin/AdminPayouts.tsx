import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon, useIonToast } from '@ionic/react';
import { checkmarkOutline, closeOutline, menuOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { useHistory } from 'react-router-dom';
import axios from 'axios'; // 👈 Naya Import API ke liye
import './AdminPayouts.css';
import { useSelector } from 'react-redux';

const AdminPayouts: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();
  
  // Naya State jisme API se data aayega
  const [payouts, setPayouts] = useState<any[]>([]);

  // 1. TOP LEVEL PAR HOOKS
  const { user: currentUser } = useSelector((state: any) => state.auth);

  // 2. SECURITY GUARD (URL Protection & Role Check)
  useEffect(() => {
    if (!currentUser) {
      presentToast({ message: 'Please login first', duration: 2000, color: 'warning' });
      history.replace("/login");
      return;
    }

    const userData = currentUser.user || currentUser;
    const roles = userData.roles || [];

    const isAdmin = roles.some((role: any) =>
      role === "69fb49d0e3f5fe8133be262e" ||
      role._id === "69fb49d0e3f5fe8133be262e" ||
      role.name === "ROLE_ADMIN" ||
      role === "ROLE_ADMIN"
    );

    if (!isAdmin) {
      presentToast({ message: 'Access Denied: You are not an Admin!', duration: 3000, color: 'danger' });
      history.replace("/app/home");
    } else {
      // 🚨 AGAR ADMIN HAI TOH API CALL KAREGA
      fetchAdminPayouts();
    }
  }, [currentUser, history, presentToast]);


  // 🚨 API CALL: Saare Payouts MongoDB se nikalna (LocalStorage hataya)
  const fetchAdminPayouts = () => {
    axios.get('https://backend-server-snowy.vercel.app/api/payouts')
      .then(res => {
        if (res.data) setPayouts(res.data);
      })
      .catch(err => console.error("Admin Fetch Error:", err));
  };


  // 🚨 API CALL: Status update karna database mein
  const handleAction = async (payoutId: string, action: 'Approved' | 'Rejected') => {
    let reason = '';
    if (action === 'Rejected') {
      const input = prompt("Enter rejection reason (e.g., Rule Violated):");
      if (input === null) return;
      reason = input;
    } else {
       reason = 'Passed all rules';
    }

    try {
      // Backend ko PUT request bhejna MongoDB update karne ke liye
      await axios.put(`https://backend-server-snowy.vercel.app/api/payouts/${payoutId}/status`, {
        status: action,
        remarks: reason
      });

      // Agar API chal gayi toh Frontend (UI) ko turant update karna
      setPayouts(prev => prev.map(p => 
        p._id === payoutId ? { ...p, status: action, remarks: reason } : p
      ));

      presentToast({
        message: `Request has been ${action}!`,
        duration: 2000,
        color: action === 'Approved' ? 'success' : 'danger',
        position: 'top'
      });
      
    } catch (error) {
      console.error("Update Action Error:", error);
      presentToast({ message: 'Error updating status', duration: 2000, color: 'danger' });
    }
  };

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button
              onClick={() => menuController.open('admin-menu')}
              style={{
                background: 'transparent',
                color: '#ffffff',
                border: 'none',
                fontSize: '28px',
                marginTop: '5px',
                cursor: 'pointer',
                paddingLeft: '10px'
              }}
            >
              <IonIcon icon={menuOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title">Admin - Payout Requests</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="admin-page" scrollY={true}>
        <div className="admin-container">

          <div className="admin-stats-row">
            <div className="admin-stat-box">
              <h4>{payouts.filter(p => p.status === 'Pending').length}</h4>
              <p>Pending Requests</p>
            </div>
            <div className="admin-stat-box">
              <h4 className="green-txt">${payouts.filter(p => p.status === 'Approved').reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</h4>
              <p>Total Paid Out</p>
            </div>
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User / MT5 ID</th>
                  <th>Method & Address</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payouts.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                      No payout requests found.
                    </td>
                  </tr>
                ) : (
                  payouts.map((req, index) => (
                    // 🚨 ARRAY KEY UPDATED: MongoDB ki _id use ki hai
                    <tr key={req._id || index}>
                      {/* DATE FORMAT FIX */}
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td>
                        <strong>{req.userName}</strong><br />
                        <span className="text-muted">ID: {req.userId?.substring(0,8)}</span>
                      </td>
                      <td>
                        <span className="method-badge">{req.method}</span><br />
                        <span className="wallet-address">{req.walletAddress}</span>
                      </td>
                      <td className="amount-col">${req.amount?.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge status-${(req.status || 'pending').toLowerCase()}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'Pending' ? (
                          <div className="action-btns">
                            {/* 🚨 ACTION FIX: Index ki jagah MongoDB _id pass kiya hai */}
                            <button className="approve-btn" onClick={() => handleAction(req._id, 'Approved')}>
                              <IonIcon icon={checkmarkOutline} /> Approve
                            </button>
                            <button className="reject-btn" onClick={() => handleAction(req._id, 'Rejected')}>
                              <IonIcon icon={closeOutline} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted" style={{ fontStyle: 'italic' }}>
                            {req.status} {req.remarks && req.remarks !== 'Passed all rules' ? `(${req.remarks})` : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminPayouts;