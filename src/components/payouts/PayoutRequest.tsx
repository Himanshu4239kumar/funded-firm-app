// src/components/PayoutRequest.tsx
import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonIcon, IonTitle, IonInput, useIonToast } from '@ionic/react';
import { chevronBackOutline, notificationsOutline, bagHandleOutline, walletOutline, checkmarkCircleOutline, chevronDownOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import './PayoutRequest.css';

// --- MT5 ID Generator (Same as Home.tsx) ---
const generateMT5Id = (accountId: string) => {
  if (!accountId) return "30189370";
  let hash = 0;
  for (let i = 0; i < accountId.length; i++) {
      hash = accountId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return '3' + Math.abs(hash).toString().substring(0, 7).padStart(7, '0');
}

const PayoutRequest: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();

  const [activeStep, setActiveStep] = useState<number>(1);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);

  // 1. User aur uske Accounts Database se fetch karna
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const user = JSON.parse(userDataStr);
      setCurrentUser(user);

      // Backend API call accounts fetch karne ke liye
      axios.get(`https://crawling-deafness-colony.ngrok-free.dev
/api/payments/user/${user.id}`, {headers: {
            'ngrok-skip-browser-warning': 'true'}
          })
        .then(res => {
          if (res.data && res.data.length > 0) {
            const mappedAccounts = res.data.map((acc: any) => ({
              ...acc,
              mt5Id: generateMT5Id(acc._id || acc.id)
            }));
            setAccounts(mappedAccounts);
          }
        })
        .catch(err => console.error("Failed to fetch accounts", err));
    }
  }, []);

  // 2. Active Tab (Step 1 / Step 2) ke hisaab se Account select karna
  const stepTypeStr = activeStep === 1 ? '1 Step' : '2 Step';
  const currentAccount = accounts.find(acc => acc.challengeType === stepTypeStr);

  // 3. Dynamic Balance, Profit aur Eligibility Logic
  let initialBalance = 0;
  let currentBalance = 0;
  let profit = 0;
  let minRequiredProfit = 0;
  let isEligible = false;
  let mt5Id = "";

  if (currentAccount) {
    initialBalance = Number(currentAccount.challengeSize); // 5000 ya 10000 (Dynamic)
    mt5Id = currentAccount.mt5Id;

    // Is specific account ka kitna payout pehle hi nikal chuka hai?
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    const totalDeducted = savedRequests
      .filter((req: any) => req.id === mt5Id) // Sirf is account ke minus karo
      .reduce((sum: number, req: any) => sum + req.amount, 0);

    // Dummy Trade Profit (1% of account + $74.24 extra) taaki testing ke liye hamesha eligible rahe
    const dummyTradeProfit = (initialBalance * 0.01) + 74.24; 
    
    // Asli available profit = Total Profit - Pehle nikal chuka profit
    profit = Math.max(0, dummyTradeProfit - totalDeducted);
    currentBalance = initialBalance + profit;
    
    // 1% Rule Check
    minRequiredProfit = initialBalance * 0.01;
    isEligible = profit >= minRequiredProfit;
  }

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

    const today = new Date().toISOString().split('T')[0];
    
    // FINAL PAYLOAD
    const payload = {
      id: mt5Id,
      userId: currentUser.id,
      userName: currentUser.firstName ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() : "Trader",
      amount: parseFloat(profit.toFixed(2)),
      method: method,
      walletAddress: walletAddress,
      status: "Pending",
      requestDate: today
    };

    console.log("PAYOUT REQUEST SUBMITTED:", JSON.stringify(payload, null, 2));

    // Save to LocalStorage
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    savedRequests.unshift(payload);
    localStorage.setItem('payoutRequests', JSON.stringify(savedRequests));

    presentToast({ 
      message: `Pending: $${profit.toFixed(2)} payout requested to ${walletAddress.substring(0, 8)}...`, 
      duration: 4000, color: 'warning', position: 'top' 
    });
    
    setMethod('');
    setWalletAddress('');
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
        {currentAccount ? (
          isEligible ? (
            // Form UI (If Eligible)
            <div className="payout-form-wrapper">
              
              <div className="active-account-card eligible-card">
                <IonIcon icon={checkmarkCircleOutline} className="acc-icon green-txt" />
                <div className="acc-details-flex">
                  <div className="acc-row"><span>Account ID:</span> <strong>#{mt5Id}</strong></div>
                  <div className="acc-row">
                    <span>Total Balance:</span> 
                    <strong>${currentBalance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong>
                  </div>
                  <div className="acc-row payout-amt">
                    <span>Eligible Payout:</span> 
                    <strong>${profit.toFixed(2)}</strong>
                  </div>
                </div>
              </div>

              {/* CUSTOM DARK DROPDOWN */}
              <div className="input-group">
                <label>Payout Method</label>
                <div className="custom-input dropdown-trigger" onClick={() => setShowDropdown(!showDropdown)}>
                  <span style={{ color: method ? '#ffffff' : '#8b9bb4' }}>
                    {method || 'Select withdrawal method'}
                  </span>
                  <IonIcon icon={chevronDownOutline} />
                </div>

                {showDropdown && (
                  <div className="custom-dropdown-menu">
                    {payoutOptions.map((opt) => (
                      <div key={opt} className="dropdown-menu-item" onClick={() => { setMethod(opt); setShowDropdown(false); }}>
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
            // Not Eligible UI (e.g., Profit is zero after withdraw)
            <div className="empty-account-state">
              <IonIcon icon={walletOutline} className="empty-wallet-icon" />
              <p className="empty-wallet-text">No eligible accounts</p>
              <p className="sub-text">Profit must be at least 1% (${minRequiredProfit.toFixed(2)}) to request payout.</p>
            </div>
          )
        ) : (
          // Empty State if no account bought for this step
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