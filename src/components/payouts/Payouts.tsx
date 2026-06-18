import React, { useState } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon, useIonViewWillEnter } from '@ionic/react';
import { menuOutline, checkmarkCircle, timeOutline, arrowForwardOutline, cashOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LocalNotifications } from '@capacitor/local-notifications';
import axios from 'axios';
import './Payouts.css';

const Payouts: React.FC = () => {
  const { user: currentUser } = useSelector((state: any) => state.auth);
  const [activeFilter, setActiveFilter] = useState('All');
  const [requests, setRequests] = useState<any[]>([]); 
  const history = useHistory();

  const filters = ['All', 'Approved', 'Pending', 'Rejected'];

  // 🚨 API: Page open hote hi Database se Payout history load karna
useIonViewWillEnter(() => {
    if (currentUser) {
      const userId = currentUser.id || currentUser._id;
      
      axios.get(`https://backend-server-snowy.vercel.app/api/payouts/user/${userId}`)
        .then(async (res) => {
          if (res.data) {
            setRequests(res.data);

            // 🔔 APPROVAL NOTIFICATION LOGIC
            // Check karte hain ki konsi requests Approved hain
            const approvedRequests = res.data.filter((r: any) => r.status === 'Approved');
            
            // LocalStorage se purani notified requests nikalte hain taaki baar-baar notification na aaye
            const notifiedList = JSON.parse(localStorage.getItem('notifiedPayouts') || '[]');

            for (let req of approvedRequests) {
              // Agar is ID ka notification pehle nahi diya hai
              if (!notifiedList.includes(req._id)) {
                
                // Permission Check
                let permStatus = await LocalNotifications.checkPermissions();
                if (permStatus.display !== 'granted') await LocalNotifications.requestPermissions();

                // Notification Fire
                await LocalNotifications.schedule({
                  notifications: [
                    {
                      id: Math.floor(Math.random() * 100000), // Random ID
                      title: "Payout Approved! 🎉",
                      body: `Your payout of $${req.amount.toFixed(2)} has been approved and sent to your wallet.`,
                      schedule: { at: new Date(Date.now() + 1000) }
                    }
                  ]
                });

                // Notified list mein ID save kar do
                notifiedList.push(req._id);
              }
            }
            // Updated list ko wapas localStorage mein save kar do
            localStorage.setItem('notifiedPayouts', JSON.stringify(notifiedList));
          }
        })
        .catch(err => console.error("History fetch error:", err));
    }
  });

  const getFilterClass = (filter: string) => {
    if (activeFilter !== filter) return '';
    if (filter === 'All' || filter === 'Approved') return 'active-green';
    if (filter === 'Pending') return 'active-yellow';
    if (filter === 'Rejected') return 'active-red';
    return '';
  };

  const handleRequestPayout = () => {
    history.push('/request-payout'); 
  };

  const displayedRequests = requests.filter(r => {
    if (activeFilter === 'All') return true;
    return r.status === activeFilter;
  });

  const totalPending = requests.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.amount, 0);
  const approvedRequests = requests.filter(r => r.status === 'Approved');
  const totalApprovedAmount = approvedRequests.reduce((sum, r) => sum + r.amount, 0);
  const totalApprovedCount = approvedRequests.length;

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button className="header-icon-btn" onClick={() => menuController.open('main-menu')}>
              <IonIcon icon={menuOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title" style={{ textAlign: 'center' }}>Payouts</IonTitle>
          <div slot="end" style={{ width: '40px' }}></div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payouts-page" scrollY={true}>
        
        <div className="total-earned-card">
          <p className="earned-label">TOTAL EARNED</p>
          <h1 className="earned-amount">${totalApprovedAmount.toFixed(2)}</h1>
          <div className="earned-accent-line"></div>
        </div>

        <div className="disbursed-card">
          <div className="disbursed-header">
            <div className="check-icon-wrapper">
              <IonIcon icon={checkmarkCircle} />
            </div>
            <div className="disbursed-title-group">
              <h3 className="disbursed-title">Total Disbursed</h3>
              <p className="disbursed-subtitle">Successfully paid out</p>
            </div>
          </div>

          <h2 className="disbursed-amount">${totalApprovedAmount.toFixed(2)}</h2>

          <div className="disbursed-stats-row">
            <div className="stat-box">
              <p className="stat-label">
                <IonIcon icon={cashOutline} className="stat-icon-green" /> APPROVED
              </p>
              <h4 className="stat-value">{totalApprovedCount}</h4>
            </div>
            <div className="stat-separator"></div>
            <div className="stat-box">
              <p className="stat-label">
                <IonIcon icon={timeOutline} className="stat-icon-yellow" /> PENDING
              </p>
              <h4 className="stat-value">${totalPending.toFixed(2)}</h4>
            </div>
          </div>

          <button className="request-payout-btn" onClick={handleRequestPayout}>
            <IonIcon icon={cashOutline} className="btn-left-icon" /> 
            Request Payout <IonIcon icon={arrowForwardOutline} className="btn-right-icon" />
          </button>
        </div>

        <div className="history-header">
          <h3 className="history-title">Payout History</h3>
          <span className="history-count">{displayedRequests.length} of {requests.length}</span>
        </div>

        <div className="payout-filters-container">
          {filters.map(filter => (
            <button 
              key={filter} 
              className={`payout-filter-btn ${getFilterClass(filter)}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {displayedRequests.length > 0 ? (
          <div className="payout-list">
            {displayedRequests.map((req, idx) => (
              <div key={idx} className="payout-card">
                 <div className="payout-card-header">
                    <span className="payout-id">Method: {req.method}</span>
                    <span className={`payout-status status-${(req.status || 'pending').toLowerCase()}`}>{req.status || 'Pending'}</span>
                 </div>
                 <div className="payout-card-body">
                    <div className="payout-detail">
                       <span className="detail-label">Amount</span>
                       <span className="detail-value green-txt">${req.amount.toFixed(2)}</span>
                    </div>
                    <div className="payout-detail">
                       <span className="detail-label">Wallet</span>
                       <span className="detail-value">{req.walletAddress.substring(0,8)}...</span>
                    </div>
                    <div className="payout-detail">
                       <span className="detail-label">Date</span>
                       <span className="detail-value">{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                 </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-container">
            <h2 className="empty-title">No Results</h2>
          </div>
        )}

      </IonContent>
    </IonPage>
  );
};

export default Payouts;