import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon, useIonToast } from '@ionic/react';
import { chevronBackOutline, checkmarkOutline, closeOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './AdminPayouts.css';

const AdminPayouts: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();
  const [payouts, setPayouts] = useState<any[]>([]);

  // Page load hote hi LocalStorage se saari requests nikalna
  useEffect(() => {
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    setPayouts(savedRequests);
  }, []);

  // Action Handler (Approve ya Reject)
  const handleAction = (requestIndex: number, action: 'Approved' | 'Rejected') => {
    // 1. Agar Reject kar rahe hain, toh admin se reason pucho (Optional)
    let reason = '';
    if (action === 'Rejected') {
      const input = prompt("Enter rejection reason (e.g., Rule Violated):");
      if (input === null) return; // Agar cancel dabaya toh ruk jao
      reason = input;
    }

    // 2. State aur LocalStorage dono update karo
    const updatedPayouts = [...payouts];
    updatedPayouts[requestIndex].status = action;
    if (reason) updatedPayouts[requestIndex].reason = reason;

    setPayouts(updatedPayouts);
    localStorage.setItem('payoutRequests', JSON.stringify(updatedPayouts));

    // 3. Success Message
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
            <button className="back-icon-btn" onClick={() => history.goBack()}>
              <IonIcon icon={chevronBackOutline} />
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