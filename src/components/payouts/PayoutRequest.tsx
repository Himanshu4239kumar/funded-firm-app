// src/components/PayoutRequest.tsx
import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonIcon, IonTitle, IonInput, useIonToast } from '@ionic/react';
import { chevronBackOutline, notificationsOutline, bagHandleOutline, walletOutline, checkmarkCircleOutline, chevronDownOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './PayoutRequest.css';

const PayoutRequest: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();

  const [activeStep, setActiveStep] = useState<number>(1);
  
  // Asli user ID store karne ke liye state
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Component load hote hi LocalStorage se user nikal lenge
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      setCurrentUser(JSON.parse(userDataStr));
    }
  }, []);

  // --- DUMMY USER ACCOUNT LOGIC (Baad me API se aayega) ---
  const userAccount = {
    id: "30189370", // Yahi MT5 ID hai jo backend me jayegi
    initialBalance: 10000,
    currentBalance: 10174.24,
    stepType: 1, 
  };
  
  const profit = userAccount.currentBalance - userAccount.initialBalance; // Profit: $174.24
  const minRequiredProfit = userAccount.initialBalance * 0.01; // 1% = $100

  // Eligible tabhi hoga jab profit 1% se zyada ho
  const isEligible = profit >= minRequiredProfit;

  // --- FORM STATES ---
  const [method, setMethod] = useState<string>('');
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  // Dynamic Payout Options
  const payoutOptions = ["Crypto (USDT TRC20)", "Crypto (BTC)"];
  if (profit >= 500) payoutOptions.push("Bank Transfer");

  const notes = [
    "Payouts can be requested on monthly basis.",
    "ALL TRADES MUST BE CLOSED INCLUDING PENDING ORDERS.",
    "Please wait for at least 15 mins after you close your latest trade to request a payout.",
    "Minimum amount for an eligible payout is 1% of initial balance.",
    "Payouts below $500 will be processed via crypto.",
    "Payouts above $500 will be processed via Bank transfer.",
    "If Bank transfer does not support the country, the payout will be processed through crypto."
  ];

  const handleSubmit = () => {
    if (!method || !walletAddress) {
      presentToast({ message: 'Please select a method and enter details', duration: 2000, color: 'danger', position: 'top' });
      return;
    }

    if (!currentUser?.id) {
      presentToast({ message: 'User session not found. Please login again.', duration: 3000, color: 'danger', position: 'top' });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    
    // NAYA PAYLOAD: Asli User ID aur MT5 ID ke sath
    const payload = {
      id: userAccount.id, // <-- Yahan MT5 ID dal diya ("30189370")
      userId: currentUser.id, // <-- Asli User ID jo login se mili (e.g. "69ff4a219f...")
      userName: currentUser.firstName ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() : "Trader",
      amount: parseFloat(profit.toFixed(2)),
      method: method,
      walletAddress: walletAddress,
      status: "Pending", // Status abhi pending hi rahega
      requestDate: today
    };

    console.log("PAYOUT REQUEST SUBMITTED:", JSON.stringify(payload, null, 2));
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    savedRequests.unshift(payload); // Nayi request ko list me sabse upar dalo
    localStorage.setItem('payoutRequests', JSON.stringify(savedRequests));

    // Jab submit karega toh Pending ka message aayega Amount aur Address ke sath
    presentToast({ 
      message: `Pending: $${profit.toFixed(2)} payout requested to ${walletAddress.substring(0, 8)}...`, 
      duration: 4000, 
      color: 'warning', // Warning color (Yellow) taaki Pending jaisa feel aaye
      position: 'top' 
    });
    
    setMethod('');
    setWalletAddress('');
    
    // Submit hone ke 1.5 second baad wapas Payouts page pe bhej do
    setTimeout(() => history.goBack(), 1500);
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
          <IonTitle className="header-title">Request A New...</IonTitle>
          <div slot="end" className="right-icons-container">
            <button className="header-icon-btn"><IonIcon icon={notificationsOutline} /></button>
            <button className="header-icon-btn"><IonIcon icon={bagHandleOutline} /></button>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payout-req-page" scrollY={true}>
        
        {/* STEPS ROW */}
        <div className="steps-container">
          <div className={`step-badge ${activeStep === 1 ? 'active-step' : 'inactive-step'}`} onClick={() => setActiveStep(1)} style={{ cursor: 'pointer' }}>Step 1</div>
          <div className={`step-badge ${activeStep === 2 ? 'active-step' : 'inactive-step'}`} onClick={() => setActiveStep(2)} style={{ cursor: 'pointer' }}>Step 2</div>
        </div>

        <div className="section-heading-container">
          <h2 className="stylized-heading">Choose Account</h2>
        </div>

        {/* --- DYNAMIC RENDERING --- */}
        {activeStep === userAccount.stepType ? (
          isEligible ? (
            // Form UI (If Eligible)
            <div className="payout-form-wrapper">
              
              <div className="active-account-card eligible-card">
                <IonIcon icon={checkmarkCircleOutline} className="acc-icon green-txt" />
                <div className="acc-details-flex">
                  <div className="acc-row"><span>Account ID:</span> <strong>#{userAccount.id}</strong></div>
                  <div className="acc-row"><span>Total Balance:</span> <strong>${userAccount.currentBalance.toLocaleString()}</strong></div>
                  <div className="acc-row payout-amt"><span>Eligible Payout:</span> <strong>${profit.toFixed(2)}</strong></div>
                </div>
              </div>

              {/* CUSTOM DARK DROPDOWN FOR METHOD */}
              <div className="input-group">
                <label>Payout Method</label>
                <div className="custom-input dropdown-trigger" onClick={() => setShowDropdown(!showDropdown)}>
                  <span style={{ color: method ? '#ffffff' : '#8b9bb4' }}>
                    {method || 'Select withdrawal method'}
                  </span>
                  <IonIcon icon={chevronDownOutline} />
                </div>

                {/* Dropdown Menu List */}
                {showDropdown && (
                  <div className="custom-dropdown-menu">
                    {payoutOptions.map((opt) => (
                      <div 
                        key={opt} 
                        className="dropdown-menu-item" 
                        onClick={() => { setMethod(opt); setShowDropdown(false); }}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="input-group" style={{ marginTop: '5px' }}>
                <label>{method === 'Bank Transfer' ? 'Bank Account Details' : 'Wallet Address'}</label>
                <IonInput 
                  className="custom-input" 
                  placeholder={method === 'Bank Transfer' ? "Enter IBAN / Acc Number" : "Enter crypto address"}
                  value={walletAddress}
                  onIonInput={(e) => setWalletAddress(e.detail.value!)}
                />
              </div>

              <button className="submit-payout-btn" onClick={handleSubmit}>Submit Payout Request</button>

            </div>
          ) : (
            // Not Eligible UI
            <div className="empty-account-state">
              <IonIcon icon={walletOutline} className="empty-wallet-icon" />
              <p className="empty-wallet-text">No eligible accounts</p>
              <p className="sub-text">Profit must be at least 1% (${minRequiredProfit}) to request payout.</p>
            </div>
          )
        ) : (
          // Empty State if user clicked the wrong step tab
          <div className="empty-account-state">
            <IonIcon icon={walletOutline} className="empty-wallet-icon" />
            <p className="empty-wallet-text">No accounts available in Step {activeStep}</p>
          </div>
        )}

        {/* NOTES SECTION */}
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