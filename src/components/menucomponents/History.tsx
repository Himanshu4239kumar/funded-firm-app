import React, { useState } from 'react';
import { IonPage, IonContent, IonIcon, useIonViewWillEnter, useIonActionSheet } from '@ionic/react';
import { menuOutline, swapVerticalOutline, calendarOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { useSelector } from 'react-redux';
import axios from 'axios';

const History: React.FC = () => {
  const { user: currentUser } = useSelector((state: any) => state.auth);
  
  // 💾 Backend Data States
  const [closedTrades, setClosedTrades] = useState<any[]>([]);
  const [deposit, setDeposit] = useState<number>(0);

  // 🎛️ UI Control States 
  const [activeTab, setActiveTab] = useState<'POSITIONS' | 'ORDERS'>('POSITIONS');
  const [dateFilter, setDateFilter] = useState<'TODAY' | 'LAST_WEEK' | 'LAST_MONTH' | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'TIME_DESC' | 'TIME_ASC' | 'PROFIT_DESC' | 'PROFIT_ASC' | 'SYMBOL'>('TIME_DESC');

  // ⚡ Ionic Native Menus
  const [presentActionSheet] = useIonActionSheet();

  useIonViewWillEnter(() => {
    fetchAccountSize();
    fetchClosedTrades();
  });

  const fetchAccountSize = () => {
    if (currentUser) {
      const userId = currentUser.id || currentUser._id || currentUser.user?.id;
      if (userId) {
        axios.get(`https://backend-server-snowy.vercel.app/api/payments/user/${userId}`)
          .then(res => {
            if (res.data && res.data.length > 0) {
              // 🚨 NAYA: Sirf selected account ka deposit nikalna
              const activeId = localStorage.getItem('activeMt5Id');
              const activeAcc = res.data.find((a:any) => a.mt5Id === activeId) || res.data[0];
              setDeposit(Number(activeAcc.challengeSize) || 0);
            }
          })
          .catch(err => console.error("Deposit Fetch Error", err));
      }
    }
  };

  const fetchClosedTrades = () => {
    const activeMt5Id = localStorage.getItem('activeMt5Id'); 
    const userId = currentUser?.id || currentUser?._id;
    if (!activeMt5Id || !userId) return;

    axios.get(`https://backend-server-snowy.vercel.app/api/trades/closed/${userId}/${activeMt5Id}`)
      .then((res) => { if (res.data && res.data.success) setClosedTrades(res.data.trades); })
      .catch(err => console.error("Closed Trade Fetch Error:", err));
  };

  // 🚨 FIX: Extra bracket aur duplicate function hata diya gaya hai
  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  // ---------------------------------------------------------
  // 🧠 LOGIC: FILTER (Calendar) AND SORT (Arrows)
  // ---------------------------------------------------------
  const getFilteredAndSortedTrades = () => {
    let filtered = [...closedTrades];
    const now = new Date().getTime();

    // 1. DATE FILTER LAGAO
    if (dateFilter === 'TODAY') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      filtered = filtered.filter(t => new Date(t.closeTime).getTime() >= startOfDay.getTime());
    } else if (dateFilter === 'LAST_WEEK') {
      const lastWeek = now - 7 * 24 * 60 * 60 * 1000;
      filtered = filtered.filter(t => new Date(t.closeTime).getTime() >= lastWeek);
    } else if (dateFilter === 'LAST_MONTH') {
      const lastMonth = now - 30 * 24 * 60 * 60 * 1000;
      filtered = filtered.filter(t => new Date(t.closeTime).getTime() >= lastMonth);
    }

    // 2. SORT LAGAO
    filtered.sort((a, b) => {
      if (sortBy === 'TIME_DESC') return new Date(b.closeTime).getTime() - new Date(a.closeTime).getTime();
      if (sortBy === 'TIME_ASC') return new Date(a.closeTime).getTime() - new Date(b.closeTime).getTime();
      if (sortBy === 'PROFIT_DESC') return b.pnl - a.pnl;
      if (sortBy === 'PROFIT_ASC') return a.pnl - b.pnl;
      if (sortBy === 'SYMBOL') return a.symbol.localeCompare(b.symbol);
      return 0;
    });

    return filtered;
  };

  const displayTrades = getFilteredAndSortedTrades();
  const displayProfit = displayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const displayBalance = deposit + displayProfit;

  // ---------------------------------------------------------
  // 📱 MENUS KHOLNE KE FUNCTIONS
  // ---------------------------------------------------------
  const openSortMenu = () => {
    presentActionSheet({
      header: 'Sort History By',
      buttons: [
        { text: 'Time (Newest First)', handler: () => setSortBy('TIME_DESC') },
        { text: 'Time (Oldest First)', handler: () => setSortBy('TIME_ASC') },
        { text: 'Profit (Highest First)', handler: () => setSortBy('PROFIT_DESC') },
        { text: 'Profit (Lowest First)', handler: () => setSortBy('PROFIT_ASC') },
        { text: 'Symbol (A to Z)', handler: () => setSortBy('SYMBOL') },
        { text: 'Cancel', role: 'cancel' }
      ]
    });
  };

  const openDateMenu = () => {
    presentActionSheet({
      header: 'Select Period',
      buttons: [
        { text: 'Today', handler: () => setDateFilter('TODAY') },
        { text: 'Last Week', handler: () => setDateFilter('LAST_WEEK') },
        { text: 'Last Month', handler: () => setDateFilter('LAST_MONTH') },
        { text: 'All History', handler: () => setDateFilter('ALL') },
        { text: 'Cancel', role: 'cancel' }
      ]
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  return (
    <IonPage>
      <style>{`
        .history-header { display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #000; color: white; border-bottom: 1px solid #1a1a1a; }
        .hist-top-nav { display: flex; justify-content: space-around; background: #000; border-bottom: 2px solid #333; padding: 10px 0; color: #666; font-weight: bold; font-size: 14px; cursor: pointer; }
        .nav-active { color: white; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-bottom: -10px; }
        .summary-box { padding: 15px; background: #000; border-bottom: 1px solid #111; border-left: 3px solid transparent; }
        .summary-row { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; color: white; font-size: 15px; font-weight: bold; }
        .dots { flex-grow: 1; border-bottom: 1px dotted #444; margin: 0 10px; position: relative; top: -5px; }
        .trade-item { padding: 12px 15px; background: #000; border-bottom: 1px solid #111; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid #f97316; }
        .trade-sym { font-size: 16px; font-weight: bold; color: white; }
        .type-buy { color: #3b82f6; }
        .type-sell { color: #ef4444; }
        .trade-time { font-size: 12px; color: #9ca3af; text-align: right; }
        .header-icon { font-size: 22px; cursor: pointer; color: white; }
      `}</style>

      <IonContent style={{ '--background': '#000' }}>
        
        <div className="history-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '20px', fontWeight: 500 }}>
            <IonIcon icon={menuOutline} onClick={openMenu} className="header-icon" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span>History</span>
              <span style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'capitalize' }}>
                {dateFilter === 'ALL' ? 'All symbols' : dateFilter.replace('_', ' ').toLowerCase()}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <IonIcon icon={swapVerticalOutline} onClick={openSortMenu} className="header-icon" />
            <IonIcon icon={calendarOutline} onClick={openDateMenu} className="header-icon" />
          </div>
        </div>

        <div className="hist-top-nav">
          <div className={activeTab === 'POSITIONS' ? 'nav-active' : ''} onClick={() => setActiveTab('POSITIONS')}>POSITIONS</div>
          <div className={activeTab === 'ORDERS' ? 'nav-active' : ''} onClick={() => setActiveTab('ORDERS')}>ORDERS</div>
        </div>

        <div className="summary-box">
          <div className="summary-row">
            <span>Profit:</span><div className="dots"></div>
            <span className={displayProfit >= 0 ? 'type-buy' : 'type-sell'}>
              {displayProfit > 0 ? '+' : ''}{displayProfit.toFixed(2)}
            </span>
          </div>
          <div className="summary-row">
            <span>Deposit:</span><div className="dots"></div><span>{deposit.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Swap:</span><div className="dots"></div><span>0.00</span>
          </div>
          <div className="summary-row">
            <span>Commission:</span><div className="dots"></div><span>0.00</span>
          </div>
          <div className="summary-row">
            <span>Balance:</span><div className="dots"></div>
            <span className={displayBalance >= deposit ? 'type-buy' : 'type-sell'}>
              {displayBalance.toFixed(2)}
            </span>
          </div>
        </div>

        <div>
          {activeTab === 'ORDERS' && (
            <div style={{ color: '#666', textAlign: 'center', marginTop: '40px', fontSize: '14px' }}>
              No pending or cancelled orders
            </div>
          )}

          {activeTab === 'POSITIONS' && displayTrades.length === 0 && (
            <div style={{ color: '#666', textAlign: 'center', marginTop: '40px', fontSize: '14px' }}>
              No history found for selected period
            </div>
          )}

          {activeTab === 'POSITIONS' && displayTrades.map((trade, idx) => (
            <div className="trade-item" key={trade._id || idx}>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span className="trade-sym">{trade.symbol},</span>
                  <span className={trade.tradeType === 'BUY' ? 'type-buy' : 'type-sell'}>
                    {trade.tradeType.toLowerCase()} {trade.lotSize}
                  </span>
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '4px' }}>
                  {trade.openPrice} → {trade.closePrice || 'N/A'}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                <span className="trade-time">{formatTime(trade.closeTime)}</span>
                <span className={`trade-pnl ${trade.pnl >= 0 ? 'type-buy' : 'type-sell'}`} style={{ fontWeight: 'bold', fontSize: '15px' }}>
                  {trade.pnl > 0 ? '+' : ''}{trade.pnl ? trade.pnl.toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          ))}
        </div>

      </IonContent>
    </IonPage>
  );
};

export default History;