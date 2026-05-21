import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon, IonMenuToggle, useIonToast, IonMenuButton } from '@ionic/react';
import { chevronBackOutline, checkmarkOutline, closeOutline,menuOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './AdminPayouts.css';
import { useSelector } from 'react-redux';

const AdminPayouts: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();
  const [payouts, setPayouts] = useState<any[]>([]);

  // 1. TOP LEVEL PAR HOOKS (Inko function ke andar nahi dalte)
  const { user: currentUser } = useSelector((state: any) => state.auth);

  // 2. SECURITY GUARD (URL Protection & Role Check)
  // 2. SECURITY GUARD (URL Protection & Role Check)
  useEffect(() => {
    if (!currentUser) {
      presentToast({ message: 'Please login first', duration: 2000, color: 'warning' });
      history.replace("/login");
      return;
    }

    // YEH HAI FIX: Redux state mein data direct ya nested ho sakta hai
    const userData = currentUser.user || currentUser;
    const roles = userData.roles || [];

    // Bulletproof Admin Check (Jo har format ko samajh lega)
    const isAdmin = roles.some((role: any) =>
      role === "69fb49d0e3f5fe8133be262e" ||
      role._id === "69fb49d0e3f5fe8133be262e" ||
      role.name === "ROLE_ADMIN" ||
      role === "ROLE_ADMIN"
    );

    if (!isAdmin) {
      presentToast({ message: 'Access Denied: You are not an Admin!', duration: 3000, color: 'danger' });
      // Galti se Home par bhej raha tha, ab wapas home route par jayega
      history.replace("/app/home");
    }
  }, [currentUser, history, presentToast]);


  // Page load hote hi LocalStorage se saari requests nikalna
  useEffect(() => {
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    setPayouts(savedRequests);
  }, []);

  // Action Handler (Approve ya Reject)
  const handleAction = (requestIndex: number, action: 'Approved' | 'Rejected') => {
    let reason = '';
    if (action === 'Rejected') {
      const input = prompt("Enter rejection reason (e.g., Rule Violated):");
      if (input === null) return;
      reason = input;
    }

    // State aur LocalStorage dono update karo
    const updatedPayouts = [...payouts];
    updatedPayouts[requestIndex].status = action;
    if (reason) updatedPayouts[requestIndex].reason = reason;

    setPayouts(updatedPayouts);
    localStorage.setItem('payoutRequests', JSON.stringify(updatedPayouts));

    // Success Message
    presentToast({
      message: `Request has been ${action}!`,
      duration: 2000,
      color: action === 'Approved' ? 'success' : 'danger',
      position: 'top'
    });
  };

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <IonMenuToggle menu="admin-menu" autoHide={false}>
                            <button style={{ 
                                background: 'transparent', 
                                color: '#ffffff', 
                                border: 'none', 
                                fontSize: '28px', 
                                marginTop: '5px',
                                cursor: 'pointer' 
                            }}>
                                <IonIcon icon={menuOutline} />
                            </button>
                        </IonMenuToggle>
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
                    <tr key={index}>
                      <td>{req.requestDate}</td>
                      <td>
                        <strong>{req.userName}</strong><br />
                        <span className="text-muted">MT5: {req.id}</span>
                      </td>
                      <td>
                        <span className="method-badge">{req.method}</span><br />
                        <span className="wallet-address">{req.walletAddress}</span>
                      </td>
                      <td className="amount-col">${req.amount.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge status-${req.status.toLowerCase()}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'Pending' ? (
                          <div className="action-btns">
                            <button className="approve-btn" onClick={() => handleAction(index, 'Approved')}>
                              <IonIcon icon={checkmarkOutline} /> Approve
                            </button>
                            <button className="reject-btn" onClick={() => handleAction(index, 'Rejected')}>
                              <IonIcon icon={closeOutline} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted" style={{ fontStyle: 'italic' }}>
                            {req.status} {req.reason && `(${req.reason})`}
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