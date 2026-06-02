// src/dashboard/Home.tsx
import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonIcon, useIonViewWillEnter } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { menuController } from '@ionic/core/components';
import {
  menuOutline, notificationsOutline, bagHandleOutline, chevronDownOutline,
  pulseOutline, trendingUpOutline, scaleOutline, swapVerticalOutline,
  shieldCheckmarkOutline, locateOutline, checkmarkOutline
} from 'ionicons/icons';
import { useSelector } from "react-redux";
import axios from 'axios';
import { Network } from '@capacitor/network';

// Chart.js Setup
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import './Home.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

// --- HELPER COMPONENT FOR HALF CIRCLE GAUGE ---
const SemiCircleGauge = ({ value, color, label, subLabel }: { value: number, color: string, label: string, subLabel: string }) => {
  const radius = 40;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="gauge-container">
      <svg width="100" height="55" viewBox="0 0 100 55">
        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#2a3441" strokeWidth="8" strokeLinecap="round" />
        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
      </svg>
      <div className="gauge-text">
        <h3 style={{ color: color }}>{label}</h3>
        <p>{subLabel}</p>
      </div>
    </div>
  );
};

// --- HELPER FUNCTION TO GENERATE DUMMY MT5 ID ---
const generateMT5Id = (accountId: string) => {
  if (!accountId) return "30189370";
  let hash = 0;
  for (let i = 0; i < accountId.length; i++) {
    hash = accountId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return '3' + Math.abs(hash).toString().substring(0, 7).padStart(7, '0');
}

const Home: React.FC = () => {
  const { user: currentUser } = useSelector((state: any) => state.auth);
  const [greeting, setGreeting] = useState('Good evening');
  // const [displayFirstName, setDisplayFirstName] = useState('Trader'); // Naya State Name Ke Liye
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [showAccountPopover, setShowAccountPopover] = useState(false);
  const history = useHistory();
  const [currentProfit, setCurrentProfit] = useState(174.24);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    // Current status check karna
    const checkNetwork = async () => {
      const status = await Network.getStatus();
      setIsOnline(status.connected);
    };
    checkNetwork();

    // Listener lagana jo on/off hone par update kare
    const setupListener = async () => {
      const listener = await Network.addListener('networkStatusChange', status => {
        setIsOnline(status.connected);
      });
      return listener;
    };
    const listenerPromise = setupListener();

    // Cleanup function
    return () => {
      listenerPromise.then(listener => listener.remove());
    };
  }, []);

  // --- BACKEND SE NAAM FETCH & TIME LOGIC ---
  useEffect(() => {
    // 1. Time ke hisab se Greeting set karna
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    // 2. Node.js Backend se Asli Naam Mangna
    // const fetchUserProfile = async () => {
    //   // Redux se User ID nikalo
    //   const userId = currentUser?._id || currentUser?.id || currentUser?.user?.id;

    //   if (!userId) return; // Agar ID nahi hai toh aage mat badho

    //   try {
    //     // Backend API ko call karo (Apne route ke hisaab se URL adjust kar lena)
    //     const res = await axios.get(`https://backend-server-snowy.vercel.app/api/users/${userId}`, {});

    //     // Backend se jo data aaya, usme se naam nikalo
    //     const backendName = res.data.firstName || res.data.name;

    //     if (backendName) {
    //       // Agar backend mein naam save hai, toh usko set kar do
    //       setDisplayFirstName(backendName);
    //     } else {
    //       // Agar database mein naam blank hai, toh email se nikal lo (Backup plan)
    //       const email = res.data.email || currentUser?.email;
    //       if (email) {
    //         let nameFromEmail = email.split('@')[0];
    //         setDisplayFirstName(nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1));
    //       }
    //     }
    //   } catch (error) {
    //     console.error("Backend se naam lane mein error:", error);
    //     // Error aane par fallback naam
    //     setDisplayFirstName("Trader");
    //   }
    // };

    // fetchUserProfile();
    // setDisplayFirstName(currentUser.firstName)
  }, [currentUser]);

  useIonViewWillEnter(() => {
    const savedRequests = JSON.parse(localStorage.getItem('payoutRequests') || '[]');
    const totalDeducted = savedRequests.reduce((sum: number, req: any) => sum + req.amount, 0);
    setCurrentProfit(Math.max(0, 174.24 - totalDeducted));
  });

  useEffect(() => {
    const fetchAccounts = async () => {
      if (currentUser?.id || currentUser?.user?.id || currentUser?._id || currentUser?.user?._id) {
        const userId = currentUser?.id || currentUser?.user?.id || currentUser?._id || currentUser?.user?._id;
        try {
          const res = await axios.get(`https://backend-server-snowy.vercel.app/api/payments/user/${userId}`);
          console.log(res.data)
          if (res.data && res.data.length > 0) {
            const accountsWithMT5 = res.data.map((acc: any) => ({
              ...acc,
              mt5Id: generateMT5Id(acc._id || acc.id)
            }));
            setAccounts(accountsWithMT5);
            setSelectedAccount(accountsWithMT5[0]);
          } else {
            const dummyFallback = { mt5Id: "No Account", challengeSize: 0, challengeType: "" };
            setAccounts([dummyFallback]);
            setSelectedAccount(dummyFallback);
          }
        } catch (err) {
          console.error("Failed to fetch accounts", err);
          const dummyFallback = { mt5Id: "No Account", challengeSize: 0, challengeType: "" };
          setAccounts([dummyFallback]);
          setSelectedAccount(dummyFallback);
        }
      }
    };
    fetchAccounts();
  }, [currentUser]);

  const handleAccountSelect = (acc: any) => {
    setSelectedAccount(acc);
    setShowAccountPopover(false);
  }

  const chartData = {
    labels: ['May-4', 'May-5', 'May-6', 'May-7', 'May-8'],
    datasets: [
      {
        fill: true,
        label: 'Equity',
        data: [33, 8, 100, 12, 8],
        borderColor: '#52b788',
        backgroundColor: 'rgba(82, 183, 136, 0.1)',
        tension: 0.4,
        pointRadius: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: true, color: '#1a222d', borderDash: [5, 5] },
        ticks: { color: '#64748b' }
      },
      y: {
        grid: { display: true, color: '#1a222d', borderDash: [5, 5] },
        ticks: { color: '#64748b', stepSize: 25 }
      },
    },
  };

  return (
    <IonPage>
      <IonContent className="home-page" scrollY={true}>

        <div className="top-header">
          <div className="icon-btn" onClick={() => menuController.open('main-menu')}>
            <IonIcon icon={menuOutline} />
          </div>

          <div className="account-selector-container">
            <div className="account-selector" onClick={() => setShowAccountPopover(!showAccountPopover)}>
              {selectedAccount?.mt5Id}... <IonIcon icon={chevronDownOutline} className="dropdown-icon" />
            </div>

            {showAccountPopover && (
              <>
                <div className="popover-backdrop" onClick={() => setShowAccountPopover(false)}></div>

                <div className="custom-popover">
                  <h4 className="popover-title">Switch Account</h4>
                  <div className="popover-list">
                    {accounts.map((acc, index) => (
                      <div key={index} className="popover-item" onClick={() => handleAccountSelect(acc)}>
                        <div className="popover-item-details">
                          <div className="popover-item-header">
                            <span className="popover-mt5">{acc.mt5Id}</span>
                            <span className="popover-badge">STUDENT</span>
                          </div>
                          <div className="popover-balance">
                            ${acc.challengeSize ? (Number(acc.challengeSize) + currentProfit).toLocaleString() : '0.00'}
                          </div>
                        </div>
                        {selectedAccount?.mt5Id === acc.mt5Id && (
                          <IonIcon icon={checkmarkOutline} className="popover-check" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="right-icons">
            <div className="icon-btn"><IonIcon icon={notificationsOutline} /></div>
          </div>
        </div>
        {!isOnline && (
          <div style={{
            backgroundColor: '#ef4444',
            color: '#fff',
            textAlign: 'center',
            padding: '10px',
            fontSize: '14px',
            fontWeight: 'bold',
            position: 'sticky',
            top: 0,
            zIndex: 100
          }}>
            ⚠️ No Internet Connection. Data may not be up to date.
          </div>
        )}

        <div className="greeting-section">
          <div className="greeting-flex">
            <div>
              {/* ASLI NAAM YAHAN PRINT HOGA */}
              <p className="greeting-text">{greeting}, {currentUser ? currentUser.firstName : "Trader"}</p>
              <h1 className="balance-text">${selectedAccount?.challengeSize ? (Number(selectedAccount.challengeSize) + currentProfit).toLocaleString() : '0.00'}</h1>
              <p className="account-badge">
                {selectedAccount?.challengeSize ? `${selectedAccount.challengeSize / 1000}K ${selectedAccount.challengeType}` : 'No active challenge'} • Student
              </p>
            </div>
            <div className="status-badge"><span className="dot"></span> Student</div>
          </div>
        </div>
        {/* --- PREMIUM CTRADER CONNECT BANNER --- */}
        {/* Isko Greeting Section aur Stats Grid ke beech mein rakhna hai */}
        <div style={{ margin: '0 20px 20px 20px', backgroundColor: '#161d26', borderRadius: '16px', padding: '20px', border: '1px solid #2a3441', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
          <div>
            <h3 style={{ margin: '0 0 5px 0', color: '#fff', fontSize: '16px', fontWeight: 'bold' }}>
              Link Trading Account
            </h3>
            <p style={{ margin: 0, color: '#64748b', fontSize: '12px' }}>
              Connect cTrader to track live equity and performance.
            </p>
          </div>
          <button
            onClick={() => {
              const userId = currentUser?._id || currentUser?.id || currentUser?.user?.id;
              if (!userId) {
                alert("Please login first to connect your account.");
                return;
              }

              // 1. NAYI CLIENT ID (Spotware Portal Se)
              const clientId = "29222_zl1vwZ4uUmwsLMkmjEiVf8jaGwkhBQO6jQWWk2jcTaOkLqXhFM";

              // 2. NGROK URL (Backend)
              const redirectUri = "https://backend-server-snowy.vercel.app/api/ctrader/callback";

              // 3. SCOPE = accounts (Kyunki abhi trading blocked hai)
              const ctraderUrl = `https://connect.spotware.com/apps/auth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=accounts&state=${userId}`;

              window.location.href = ctraderUrl;
            }}
            style={{
              backgroundColor: '#22c55e',
              color: '#000',
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              transition: 'all 0.3s ease'
            }}
          >
            <IonIcon icon={pulseOutline} style={{ fontSize: '18px' }} />
            Connect Now
          </button>
        </div>
        {/* --- END CTRADER BANNER --- */}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark"><IonIcon icon={pulseOutline} /></div>
            <div>
              <h2 className="stat-value">${selectedAccount?.challengeSize ? (Number(selectedAccount.challengeSize) + 75).toLocaleString() : '0'}</h2>
              <p className="stat-label">EQUITY</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark"><IonIcon icon={trendingUpOutline} /></div>
            <div>
              <h2 className="stat-value positive">+$0.00</h2>
              <p className="stat-label">TODAY P&L</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-yellow-dark"><IonIcon icon={scaleOutline} /></div>
            <div>
              <h2 className="stat-value">0.43</h2>
              <p className="stat-label">PROFIT FACTOR</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-purple-dark"><IonIcon icon={swapVerticalOutline} /></div>
            <div>
              <h2 className="stat-value">63</h2>
              <p className="stat-label">TRADES</p>
            </div>
          </div>
        </div>
        {/* cTrader Connect Button */}

        <div className="section-container">
          <h2 className="section-title">Account Balance</h2>
          <div className="chart-card">
            <div style={{ position: 'relative', height: '220px', width: '100%' }}>
              <Line data={chartData} options={chartOptions as any} />
            </div>
          </div>
        </div>

        <div className="section-container">
          <h2 className="section-title">Performance</h2>
          <div className="performance-card">
            <SemiCircleGauge value={60.3} color="#facc15" label="60.3%" subLabel="WIN RATE" />
            <SemiCircleGauge value={75} color="#4ade80" label="$9.15" subLabel="AVG WIN" />
            <SemiCircleGauge value={40} color="#f43f5e" label="$6.38" subLabel="AVG LOSS" />
          </div>
        </div>

        <div className="section-container">
          <h2 className="section-title">Trade Summary</h2>
          <div className="trade-summary-card">
            <div className="summary-numbers">
              <div className="num-box"><h2>38</h2><p>WINNING</p></div>
              <div className="num-box"><h2 className="red-text">25</h2><p className="red-text">LOSING</p></div>
              <div className="num-box"><h2>63</h2><p>TOTAL</p></div>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div className="progress-win" style={{ width: '60.3%' }}></div>
                <div className="progress-loss" style={{ width: '39.7%' }}></div>
              </div>
              <div className="progress-labels">
                <span>60.3% wins</span>
                <span>39.7% losses</span>
              </div>
            </div>
          </div>
        </div>

        <div className="section-container" style={{ paddingBottom: '100px' }}>
          <h2 className="section-title">Account Progress</h2>
          <div className="progress-card">
            <div className="prog-item">
              <div className="prog-header">
                <span><IonIcon icon={locateOutline} className="green-text" /> Profit Target</span>
                <span className="green-text">34.8%</span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-green" style={{ width: '34.8%' }}></div></div>
              <div className="prog-footer"><span>$325.76 remaining</span><span>Target: $500.00</span></div>
            </div>

            <div className="prog-item mt-3">
              <div className="prog-header">
                <span><IonIcon icon={shieldCheckmarkOutline} className="red-text" /> Daily Loss Used</span>
                <span className="yellow-text">69.7%</span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-yellow" style={{ width: '69.7%' }}></div></div>
            </div>

            <div className="prog-item mt-3">
              <div className="prog-header">
                <span><IonIcon icon={shieldCheckmarkOutline} className="yellow-text" /> Overall Loss Used</span>
                <span className="yellow-text">34.8%</span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-orange" style={{ width: '34.8%' }}></div></div>
            </div>
          </div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Home;