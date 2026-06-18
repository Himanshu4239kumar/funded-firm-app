import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonButtons, IonIcon, IonTitle, IonInput, useIonToast } from '@ionic/react';
import { chevronBackOutline, notificationsOutline, bagHandleOutline, walletOutline, checkmarkCircleOutline, chevronDownOutline } from 'ionicons/icons';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import './PayoutRequest.css';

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
  const [withdrawnAmount, setWithdrawnAmount] = useState<number>(0);
  
  // 🚨 NAYA STATE: Asli PnL (Profit) store karne ke liye
  const [realizedPnl, setRealizedPnl] = useState<number>(0);

  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const user = JSON.parse(userDataStr);
      setCurrentUser(user);

      // 1. API: User ke Account ka Size mangwana
      axios.get(`https://backend-server-snowy.vercel.app/api/payments/user/${user.id}`)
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

      // 2. API: Pehle se nikale hue paise (Withdrawn Amount) check karna
      axios.get(`https://backend-server-snowy.vercel.app/api/payouts/user/${user.id}`)
        .then(res => {
           if (res.data && res.data.length > 0) {
              const total = res.data
                .filter((r: any) => r.status !== 'Rejected')
                .reduce((sum: number, req: any) => sum + req.amount, 0);
              setWithdrawnAmount(total);
           }
        }).catch(err => console.log("Failed to fetch previous payouts", err));

      // 3. 🚨 API: User ka Asli Trade Profit mangwana (Dummy Hataya)
      axios.get('https://backend-server-snowy.vercel.app/api/trades/closed')
        .then(res => {
           if (res.data && res.data.success) {
              const totalPnl = res.data.trades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
              setRealizedPnl(totalPnl);
           }
        }).catch(err => console.log("Failed to fetch closed trades", err));
    }
  }, []);

  const stepTypeStr = activeStep === 1 ? '1 Step' : '2 Step';
  const currentAccount = accounts.find(acc => acc.challengeType === stepTypeStr);

  let initialBalance = 0;
  let currentBalance = 0;
  let profit = 0;
  let minRequiredProfit = 0;
  let isEligible = false;
  let mt5Id = "";

  if (currentAccount) {
    initialBalance = Number(currentAccount.challengeSize); 
    mt5Id = currentAccount.mt5Id;

    // 🚨 REAL CALCULATION: Asli Profit - Jo paisa nikal liya gaya
    profit = Math.max(0, realizedPnl - withdrawnAmount);
    currentBalance = initialBalance + profit;
    
    // 1% Rule Check
    minRequiredProfit = initialBalance * 0.01;
    isEligible = profit >= minRequiredProfit;
  }

  const [method, setMethod] = useState<string>('');
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const payoutOptions = ["Crypto (USDT TRC20)", "Crypto (BTC)"];
  if (profit >= 500) payoutOptions.push("Bank Transfer");

  const notes = [
    "Payouts can be requested on monthly basis.",
    "ALL TRADES MUST BE CLOSED INCLUDING PENDING ORDERS.",
    "Please wait for at least 15 mins after you close your latest trade to request a payout.",
    "Minimum amount for an eligible payout is 1% of initial balance.",
    "Payouts below $500 will be processed via crypto.",
    "Payouts above $500 will be processed via Bank transfer."
  ];

const handleSubmit = async () => {
    if (!method || !walletAddress) {
      presentToast({ message: 'Please select a method and enter details', duration: 2000, color: 'danger', position: 'top' });
      return;
    }

    // Payout request ke permission maangna (Android 13+ ke liye zaroori hai)
    let permStatus = await LocalNotifications.checkPermissions();
    if (permStatus.display !== 'granted') {
      await LocalNotifications.requestPermissions();
    }

    const payload = {
      userId: currentUser.id || currentUser._id,
      userName: currentUser.firstName ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() : "Trader",
      amount: parseFloat(profit.toFixed(2)),
      method: method,
      walletAddress: walletAddress
    };

    try {
      // 1. API Call
      await axios.post('https://backend-server-snowy.vercel.app/api/payouts', payload);

      // 2. 🔔 LOCAL NOTIFICATION FIRE KARNA
      await LocalNotifications.schedule({
        notifications: [
          {
            id: new Date().getTime(),
            title: "Payout Requested! 💸",
            body: `Your request for $${profit.toFixed(2)} has been submitted successfully.`,
            schedule: { at: new Date(Date.now() + 1000) }, // 1 second baad aayega
            sound: "beep.wav", 
          }
        ]
      });

      presentToast({ 
        message: `Pending: $${profit.toFixed(2)} payout requested!`, 
        duration: 3000, color: 'success', position: 'top' 
      });
      
      setMethod('');
      setWalletAddress('');
      setTimeout(() => history.goBack(), 1500);

    } catch (error) {
      console.error("Payout Submit Error:", error);
      presentToast({ message: 'Failed to submit payout. Try again.', duration: 2000, color: 'danger' });
    }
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
        </IonToolbar>
      </IonHeader>

      <IonContent className="payout-req-page" scrollY={true}>
        
        <div className="steps-container">
          <div className={`step-badge ${activeStep === 1 ? 'active-step' : 'inactive-step'}`} onClick={() => setActiveStep(1)}>Step 1</div>
          <div className={`step-badge ${activeStep === 2 ? 'active-step' : 'inactive-step'}`} onClick={() => setActiveStep(2)}>Step 2</div>
        </div>

        <div className="section-heading-container">
          <h2 className="stylized-heading">Choose Account</h2>
        </div>

        {currentAccount ? (
          isEligible ? (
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
            <div className="empty-account-state">
              <IonIcon icon={walletOutline} className="empty-wallet-icon" />
              <p className="empty-wallet-text">No eligible accounts</p>
              <p className="sub-text">Realized profit must be at least 1% (${minRequiredProfit.toFixed(2)})</p>
            </div>
          )
        ) : (
          <div className="empty-account-state">
            <IonIcon icon={walletOutline} className="empty-wallet-icon" />
            <p className="empty-wallet-text">No accounts available in Step {activeStep}</p>
          </div>
        )}

      </IonContent>
    </IonPage>
  );
};

export default PayoutRequest;