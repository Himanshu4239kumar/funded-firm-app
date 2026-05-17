// src/components/PayoutRequest.tsx
import React, { useState } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonIcon, IonTitle } from '@ionic/react';
import { chevronBackOutline, notificationsOutline, bagHandleOutline, walletOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './PayoutRequest.css';

const PayoutRequest: React.FC = () => {
  const history = useHistory();

  // Naya State: Track karne ke liye ki Step 1 select hai ya Step 2
  const [activeStep, setActiveStep] = useState<number>(1);

  // DUMMY LOGIC
  const [userProfit, setUserProfit] = useState<number>(0); // Ise 500 karke test kar sakte hain
  const dummyAccountId = "30189370";

  const notes = [
    "Payouts can be requested on monthly basis.",
    "ALL TRADES MUST BE CLOSED INCLUDING PENDING ORDERS.",
    "Please wait for at least 15 mins after you close your latest trade to request a payout.",
    "Minimum amount for an eligible payout is 1% of initial balance.",
    "Payouts below $500 will be processed via crypto.",
    "Payouts above $500 will be processed via Bank transfer.",
    "If Bank transfer does not support the country, the payout will be processed through crypto."
  ];

  return (
    <IonPage>
      {/* === HEADER === */}
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button className="back-icon-btn" onClick={() => history.goBack()}>
              <IonIcon icon={chevronBackOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title">Request A New...</IonTitle>
          <div slot="end" className="right-icons-container">
            <button className="header-icon-btn"><IonIcon icon={notificationsOutline} /></button>
            <button className="header-icon-btn"><IonIcon icon={bagHandleOutline} /></button>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payout-req-page" scrollY={true}>
        
        {/* === STEPS ROW (Clickable Tabs) === */}
        <div className="steps-container">
          <div 
            className={`step-badge ${activeStep === 1 ? 'active-step' : 'inactive-step'}`}
            onClick={() => setActiveStep(1)}
            style={{ cursor: 'pointer' }}
          >
            Step 1
          </div>
          <div 
            className={`step-badge ${activeStep === 2 ? 'active-step' : 'inactive-step'}`}
            onClick={() => setActiveStep(2)}
            style={{ cursor: 'pointer' }}
          >
            Step 2
          </div>
        </div>

        {/* === SECTION HEADING === */}
        <div className="section-heading-container">
          <h2 className="stylized-heading">Choose Account</h2>
        </div>

        {/* === CONDITIONAL ACCOUNT RENDER LOGIC BASED ON ACTIVE STEP === */}
        {activeStep === 1 ? (
          // --- STEP 1 UI ---
          userProfit >= 500 ? (
            <div className="active-account-card">
              <IonIcon icon={walletOutline} className="acc-icon" />
              <div>
                <h3>Account: #{dummyAccountId}</h3>
                <p className="green-txt">Eligible for Payout</p>
              </div>
            </div>
          ) : (
            <div className="empty-account-state">
              <IonIcon icon={walletOutline} className="empty-wallet-icon" />
              <p className="empty-wallet-text">No accounts available</p>
            </div>
          )
        ) : (
          // --- STEP 2 UI (Currently empty as per your requirement) ---
          <div className="empty-account-state">
            <IonIcon icon={walletOutline} className="empty-wallet-icon" />
            <p className="empty-wallet-text">No accounts available</p>
          </div>
        )}

        {/* === NOTES SECTION === */}
        <div className="notes-card">
          <h3 className="stylized-heading notes-title">Note</h3>
          <ul className="notes-list">
            {notes.map((note, index) => (
              <li key={index}>
                <span className="bullet-dot">•</span>
                <span className="note-text">{note}</span>
              </li>
            ))}
          </ul>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default PayoutRequest;