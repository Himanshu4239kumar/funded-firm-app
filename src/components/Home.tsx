import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonIcon, useIonViewWillEnter } from '@ionic/react';
import { menuController } from '@ionic/core/components';
import {
  menuOutline, notificationsOutline, chevronDownOutline,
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
  const safeValue = Math.min(100, Math.max(0, isNaN(value) ? 0 : value));
  const strokeDashoffset = circumference - (safeValue / 100) * circumference;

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
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [showAccountPopover, setShowAccountPopover] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const [closedTrades, setClosedTrades] = useState<any[]>([]);
  const [realizedPnl, setRealizedPnl] = useState(0);
  const [withdrawnAmount, setWithdrawnAmount] = useState(0);
  const [tradeStats, setTradeStats] = useState({
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    winRate: 0,
    avgWin: 0,
    avgLoss: 0,
    profitFactor: 0
  });

  useEffect(() => {
    const checkNetwork = async () => {
      const status = await Network.getStatus();
      setIsOnline(status.connected);
    };
    checkNetwork();
    const setupListener = async () => {
      const listener = await Network.addListener('networkStatusChange', status => {
        setIsOnline(status.connected);
      });
      return listener;
    };
    const listenerPromise = setupListener();
    return () => {
      listenerPromise.then(listener => listener.remove());
    };
  }, []);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const fetchDashboardStats = (userId: string, mt5Id: string) => {
    // 1. Fetch Payouts (Withdrawn Amount)
    axios.get(`https://backend-server-snowy.vercel.app/api/payouts/user/${userId}`)
      .then(res => {
        if (res.data) {
          const totalWithdrawn = res.data
            .filter((r: any) => r.status !== 'Rejected' && r.mt5Id === mt5Id)
            .reduce((sum: number, req: any) => sum + (Number(req.amount) || 0), 0);
          setWithdrawnAmount(totalWithdrawn);
        }
      }).catch(err => console.log("Payout Error:", err));

    // 2. Fetch Closed Trades (Profit, Chart & Risk Stats)
    axios.get(`https://backend-server-snowy.vercel.app/api/trades/closed/${userId}/${mt5Id}`)
      .then(res => {
        if (res.data && res.data.success) {
          const trades = res.data.trades || [];
          setClosedTrades(trades);

          let totalPnl = 0;
          let wins = 0;
          let losses = 0;
          let grossProfit = 0;
          let grossLoss = 0;

          trades.forEach((t: any) => {
            const pnl = Number(t.pnl) || 0;
            totalPnl += pnl;
            if (pnl > 0) {
              wins++;
              grossProfit += pnl;
            } else if (pnl < 0) {
              losses++;
              grossLoss += Math.abs(pnl);
            }
          });

          setRealizedPnl(totalPnl);

          const total = trades.length;
          setTradeStats({
            totalTrades: total,
            winningTrades: wins,
            losingTrades: losses,
            winRate: total > 0 ? (wins / total) * 100 : 0,
            avgWin: wins > 0 ? grossProfit / wins : 0,
            avgLoss: losses > 0 ? grossLoss / losses : 0,
            profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit
          });
        }
      }).catch(err => console.log("Trades Error:", err));
  };

  useIonViewWillEnter(() => {
    if (currentUser) {
      const userId = currentUser.id || currentUser._id || currentUser.user?.id;
      if (userId) {
        axios.get(`https://backend-server-snowy.vercel.app/api/payments/user/${userId}`)
          .then(res => {
            if (res.data && res.data.length > 0) {
              const accountsWithMT5 = res.data.map((acc: any) => ({
                ...acc,
                mt5Id: generateMT5Id(acc._id || acc.id)
              }));
              setAccounts(accountsWithMT5);

              const activeId = localStorage.getItem('activeMt5Id') || accountsWithMT5[0].mt5Id;
              const activeAcc = accountsWithMT5.find((a: any) => a.mt5Id === activeId) || accountsWithMT5[0];
              setSelectedAccount(activeAcc);
              localStorage.setItem('activeMt5Id', activeAcc.mt5Id);

              fetchDashboardStats(userId, activeAcc.mt5Id);
            } else {
              const dummyFallback = { mt5Id: "No Account", challengeSize: 0, challengeType: "" };
              setAccounts([dummyFallback]);
              setSelectedAccount(dummyFallback);
            }
          })
          .catch(err => console.error("Accounts Fetch Error", err));
      }
    }
  });

  const handleAccountSelect = (acc: any) => {
    setSelectedAccount(acc);
    localStorage.setItem('activeMt5Id', acc.mt5Id);
    setShowAccountPopover(false);
    const userId = currentUser?.id || currentUser?._id || currentUser?.user?.id;
    if (userId) {
      fetchDashboardStats(userId, acc.mt5Id);
    }
  };

  // --- LIVE BALANCE & DYNAMIC RISK RULES ---
  const baseAccountSize = Number(selectedAccount?.challengeSize) || 0;
  const currentBalance = baseAccountSize + realizedPnl - withdrawnAmount;
  const todayPnL = realizedPnl;

  // Prop-Firm Rule Percentages (zaroorat ho toh yahan change kar lena)
  const profitTargetAmount = baseAccountSize * 0.08; // 8% Profit Target
  const dailyLossLimit = baseAccountSize * 0.05;     // 5% Daily Loss Limit
  const overallLossLimit = baseAccountSize * 0.10;   // 10% Overall Loss Limit

  // Profit Target Progress
  const profitTargetPercent = profitTargetAmount > 0
    ? Math.min(100, Math.max(0, (realizedPnl / profitTargetAmount) * 100))
    : 0;
  const profitRemaining = Math.max(0, profitTargetAmount - realizedPnl);

  // Daily Loss Used (Aaj ki date ke closed trades se)
  const todayStr = new Date().toDateString();
  const todayNetPnl = closedTrades.reduce((sum, t) => {
    const tradeDate = t.closedAt || t.updatedAt || t.createdAt;
    if (tradeDate && new Date(tradeDate).toDateString() === todayStr) {
      return sum + (Number(t.pnl) || 0);
    }
    return sum;
  }, 0);
  const dailyLossAmount = todayNetPnl < 0 ? Math.abs(todayNetPnl) : 0;
  const dailyLossPercent = dailyLossLimit > 0
    ? Math.min(100, (dailyLossAmount / dailyLossLimit) * 100)
    : 0;

  // Overall Loss Used (Starting balance se total drawdown)
  const overallLossAmount = realizedPnl < 0 ? Math.abs(realizedPnl) : 0;
  const overallLossPercent = overallLossLimit > 0
    ? Math.min(100, (overallLossAmount / overallLossLimit) * 100)
    : 0;

  // Dynamic Performance Gauge Ratios
  const avgTotal = tradeStats.avgWin + tradeStats.avgLoss;
  const avgWinGauge = avgTotal > 0 ? (tradeStats.avgWin / avgTotal) * 100 : 0;
  const avgLossGauge = avgTotal > 0 ? (tradeStats.avgLoss / avgTotal) * 100 : 0;

  // --- DYNAMIC EQUITY CURVE CHART ---
  const sortedTrades = [...closedTrades].sort((a, b) => {
    const dateA = new Date(a.closedAt || a.updatedAt || a.createdAt || 0).getTime();
    const dateB = new Date(b.closedAt || b.updatedAt || b.createdAt || 0).getTime();
    return dateA - dateB;
  });

  let runningBalance = baseAccountSize;
  const equityLabels: string[] = ['Start'];
  const equityPoints: number[] = [baseAccountSize];

  sortedTrades.forEach((t, idx) => {
    runningBalance += Number(t.pnl) || 0;
    const d = t.closedAt || t.updatedAt || t.createdAt;
    const label = d
      ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : `T${idx + 1}`;
    equityLabels.push(label);
    equityPoints.push(Number(runningBalance.toFixed(2)));
  });

  if (sortedTrades.length === 0) {
    equityLabels.push('Now');
    equityPoints.push(baseAccountSize);
  }

  const chartData = {
    labels: equityLabels,
    datasets: [
      {
        fill: true,
        label: 'Equity',
        data: equityPoints,
        borderColor: '#52b788',
        backgroundColor: 'rgba(82, 183, 136, 0.1)',
        tension: 0.4,
        pointRadius: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: true, color: '#1a222d', borderDash: [5, 5] }, ticks: { color: '#64748b' } },
      y: { grid: { display: true, color: '#1a222d', borderDash: [5, 5] }, ticks: { color: '#64748b' } },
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
                            ${(selectedAccount?.mt5Id === acc.mt5Id
                              ? currentBalance
                              : Number(acc.challengeSize || 0)
                            ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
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
          <div style={{ backgroundColor: '#ef4444', color: '#fff', textAlign: 'center', padding: '10px', fontSize: '14px', fontWeight: 'bold', position: 'sticky', top: 0, zIndex: 100 }}>
            ⚠️ No Internet Connection. Data may not be up to date.
          </div>
        )}

        <div className="greeting-section">
          <div className="greeting-flex">
            <div>
              <p className="greeting-text">{greeting}, {currentUser ? currentUser.firstName : "Trader"}</p>
              <h1 className="balance-text">${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h1>
              <p className="account-badge">
                {selectedAccount?.challengeSize ? `${selectedAccount.challengeSize / 1000}K ${selectedAccount.challengeType}` : 'No active challenge'} • Student
              </p>
            </div>
            <div className="status-badge"><span className="dot"></span> Student</div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark"><IonIcon icon={pulseOutline} /></div>
            <div>
              <h2 className="stat-value">${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
              <p className="stat-label">EQUITY</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark"><IonIcon icon={trendingUpOutline} /></div>
            <div>
              <h2 className={`stat-value ${todayPnL >= 0 ? 'positive' : 'negative'}`} style={{ color: todayPnL >= 0 ? '#4ade80' : '#ef4444' }}>
                {todayPnL >= 0 ? '+' : ''}${todayPnL.toFixed(2)}
              </h2>
              <p className="stat-label">TOTAL P&L</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-yellow-dark"><IonIcon icon={scaleOutline} /></div>
            <div>
              <h2 className="stat-value">{tradeStats.profitFactor.toFixed(2)}</h2>
              <p className="stat-label">PROFIT FACTOR</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-purple-dark"><IonIcon icon={swapVerticalOutline} /></div>
            <div>
              <h2 className="stat-value">{tradeStats.totalTrades}</h2>
              <p className="stat-label">TRADES</p>
            </div>
          </div>
        </div>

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
            <SemiCircleGauge value={tradeStats.winRate} color="#facc15" label={`${tradeStats.winRate.toFixed(1)}%`} subLabel="WIN RATE" />
            <SemiCircleGauge value={avgWinGauge} color="#4ade80" label={`$${tradeStats.avgWin.toFixed(2)}`} subLabel="AVG WIN" />
            <SemiCircleGauge value={avgLossGauge} color="#f43f5e" label={`$${tradeStats.avgLoss.toFixed(2)}`} subLabel="AVG LOSS" />
          </div>
        </div>

        <div className="section-container">
          <h2 className="section-title">Trade Summary</h2>
          <div className="trade-summary-card">
            <div className="summary-numbers">
              <div className="num-box"><h2>{tradeStats.winningTrades}</h2><p>WINNING</p></div>
              <div className="num-box"><h2 className="red-text">{tradeStats.losingTrades}</h2><p className="red-text">LOSING</p></div>
              <div className="num-box"><h2>{tradeStats.totalTrades}</h2><p>TOTAL</p></div>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div className="progress-win" style={{ width: `${tradeStats.winRate}%` }}></div>
                <div className="progress-loss" style={{ width: `${100 - tradeStats.winRate}%` }}></div>
              </div>
              <div className="progress-labels">
                <span>{tradeStats.winRate.toFixed(1)}% wins</span>
                <span>{(100 - tradeStats.winRate).toFixed(1)}% losses</span>
              </div>
            </div>
          </div>
        </div>

        {/* DYNAMIC ACCOUNT PROGRESS */}
        <div className="section-container" style={{ paddingBottom: '100px' }}>
          <h2 className="section-title">Account Progress</h2>
          <div className="progress-card">
            <div className="prog-item">
              <div className="prog-header">
                <span><IonIcon icon={locateOutline} className="green-text" /> Profit Target</span>
                <span className="green-text">{profitTargetPercent.toFixed(1)}%</span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-green" style={{ width: `${profitTargetPercent}%` }}></div></div>
              <div className="prog-footer">
                <span>{profitRemaining === 0 && profitTargetAmount > 0 ? 'Target Achieved!' : `$${profitRemaining.toFixed(2)} remaining`}</span>
                <span>Target: ${profitTargetAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="prog-item mt-3">
              <div className="prog-header">
                <span><IonIcon icon={shieldCheckmarkOutline} className="red-text" /> Daily Loss Used</span>
                <span className={dailyLossPercent >= 100 ? 'red-text' : 'yellow-text'}>
                  {dailyLossPercent.toFixed(1)}%{dailyLossPercent >= 100 ? ' (BREACHED)' : ''}
                </span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-yellow" style={{ width: `${dailyLossPercent}%` }}></div></div>
              <div className="prog-footer">
                <span>Used: ${dailyLossAmount.toFixed(2)}</span>
                <span>Limit: ${dailyLossLimit.toFixed(2)}</span>
              </div>
            </div>

            <div className="prog-item mt-3">
              <div className="prog-header">
                <span><IonIcon icon={shieldCheckmarkOutline} className="yellow-text" /> Overall Loss Used</span>
                <span className={overallLossPercent >= 100 ? 'red-text' : 'yellow-text'}>
                  {overallLossPercent.toFixed(1)}%{overallLossPercent >= 100 ? ' (BREACHED)' : ''}
                </span>
              </div>
              <div className="bar-bg"><div className="bar-fill bg-orange" style={{ width: `${overallLossPercent}%` }}></div></div>
              <div className="prog-footer">
                <span>Used: ${overallLossAmount.toFixed(2)}</span>
                <span>Limit: ${overallLossLimit.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Home;