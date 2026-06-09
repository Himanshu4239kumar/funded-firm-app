import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast, useIonViewWillEnter } from '@ionic/react';
import { menuOutline, swapVerticalOutline, addOutline, closeCircleOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { useSelector } from 'react-redux'; // 👈 Naya Import User ke liye
import axios from 'axios';

const Trade: React.FC = () => {
  // 1. Redux se Current User ka data nikalna
  const { user: currentUser } = useSelector((state: any) => state.auth);

  const [openTrades, setOpenTrades] = useState<any[]>([]);
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  
  // 🚨 Naye States: Asli Balance ke liye
  const [baseBalance, setBaseBalance] = useState<number>(0); 
  const [realizedPnl, setRealizedPnl] = useState<number>(0); 
  
  const [presentToast] = useIonToast();

  useEffect(() => {
    // 1. User ka asli kharida hua Account Size mangwana
    if (currentUser) {
      const userId = currentUser.id || currentUser._id || currentUser.user?.id;
      if (userId) {
        axios.get(`https://backend-server-snowy.vercel.app/api/payments/user/${userId}`)
          .then(res => {
            if (res.data && res.data.length > 0) {
              // Jo challenge user ne kharida hai, wo yahan aayega (e.g., 5000, 10000)
              setBaseBalance(Number(res.data[0].challengeSize) || 0);
            }
          })
          .catch(err => console.error("Balance Fetch Error", err));
      }
    }

    // 2. Open aur Closed Trades dono mangwana
    fetchOpenTrades();
    fetchClosedTrades();
  }, [currentUser]);
  // 🚨 NAYA LOGIC: Jab bhi Trade tab khulega, data turant refresh hoga
  useIonViewWillEnter(() => {
    fetchOpenTrades();
    fetchClosedTrades();
  });

  const fetchOpenTrades = () => {
    axios.get('https://backend-server-snowy.vercel.app/api/trades/open')
      .then((res) => {
        if (res.data && res.data.success) {
          setOpenTrades(res.data.trades);
        }
      })
      .catch(err => console.error("Trade Fetch Error:", err));
  };

  const fetchClosedTrades = () => {
    axios.get('https://backend-server-snowy.vercel.app/api/trades/closed')
      .then((res) => {
        if (res.data && res.data.success) {
          // Saari purani trades ka profit/loss jod rahe hain
          const totalRealized = res.data.trades.reduce((sum: number, t: any) => sum + (t.pnl || 0), 0);
          setRealizedPnl(totalRealized);
        }
      })
      .catch(err => console.error("Closed Trade Fetch Error:", err));
  };

  // Binance WebSocket
  useEffect(() => {
    if (openTrades.length === 0) return;

    const uniqueSymbols = Array.from(new Set(openTrades.map(t => t.symbol.toLowerCase())));
    const streams = uniqueSymbols.map(s => `${s}@ticker`).join('/');
    
    const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const ticker = message.data;
      if (ticker && ticker.s) {
        setLivePrices(prev => ({
          ...prev,
          [ticker.s]: parseFloat(ticker.c)
        }));
      }
    };

    return () => {
      if (ws.readyState === 1) ws.close();
    };
  }, [openTrades]); 

  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  const calculateTradePnl = (trade: any) => {
    const currentPrice = livePrices[trade.symbol];
    if (!currentPrice) return 0.00;

    let pnl = 0;
    if (trade.tradeType === 'BUY') {
      pnl = (currentPrice - trade.openPrice) * trade.lotSize;
    } else {
      pnl = (trade.openPrice - currentPrice) * trade.lotSize;
    }
    return pnl;
  };

  // 🚨 FINAL CALCULATIONS (MT5 LOGIC) 🚨
  // Balance = Kharida hua Account + Purana Profit/Loss
  const balance = baseBalance + realizedPnl;
  // Equity = Asli Balance + Abhi chalne wali trades ka Profit/Loss
  const totalLivePnl = openTrades.reduce((sum, trade) => sum + calculateTradePnl(trade), 0);
  const equity = balance + totalLivePnl;
  const freeMargin = equity;

  const handleCloseTrade = async (trade: any) => {
    const currentPrice = livePrices[trade.symbol] || trade.openPrice;
    const finalPnl = calculateTradePnl(trade);

    try {
      const response = await axios.post(`https://backend-server-snowy.vercel.app/api/trades/close/${trade._id}`, {
        closePrice: currentPrice.toFixed(2),
        pnl: finalPnl.toFixed(2)
      });

      if (response.data.success) {
        // 1. Position list se hatayenge
        setOpenTrades(prev => prev.filter(t => t._id !== trade._id));
        
        // 2. 🚨 Live Balance mein turant PnL jodenge 🚨
        setRealizedPnl(prev => prev + finalPnl);

        presentToast({
          message: `Position Closed! PnL: $${finalPnl.toFixed(2)}`,
          duration: 2000,
          position: 'bottom',
          color: finalPnl >= 0 ? 'success' : 'danger'
        });
      }
    } catch (error) {
      console.error("Trade Close Error:", error);
      presentToast({
        message: "Failed to close trade.",
        duration: 2000,
        color: 'dark'
      });
    }
  };

  return (
    <IonPage>
      <style>{`
        .trade-header { display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #000; color: white; border-bottom: 1px solid #1a1a1a; }
        .trade-header-left { display: flex; align-items: center; gap: 15px; font-size: 20px; font-weight: 500; }
        .summary-box { padding: 15px; background: #000; border-bottom: 2px solid #333; }
        .summary-row { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; color: white; font-size: 16px; font-weight: bold; }
        .dots { flex-grow: 1; border-bottom: 1px dotted #444; margin: 0 10px; position: relative; top: -5px; }
        .trade-item { padding: 12px 15px; background: #000; border-bottom: 1px solid #111; display: flex; justify-content: space-between; align-items: center; }
        .trade-sym { font-size: 16px; font-weight: bold; color: white; }
        .trade-type-lot { font-size: 14px; margin-left: 5px; }
        .type-buy { color: #3b82f6; }
        .type-sell { color: #ef4444; }
        .trade-prices { font-size: 14px; color: #9ca3af; margin-top: 4px; }
        .trade-pnl { font-size: 18px; font-weight: bold; }
        .close-btn { background: #1f1f1f; color: white; border: 1px solid #333; padding: 4px 10px; border-radius: 4px; display: flex; align-items: center; gap: 5px; margin-top: 8px; cursor: pointer; font-size: 12px; }
      `}</style>

      <IonContent style={{ '--background': '#000' }}>
        
        <div className="trade-header">
          <div className="trade-header-left">
            <IonIcon icon={menuOutline} onClick={openMenu} />
            <span>Trade</span>
          </div>
          <div style={{ display: 'flex', gap: '20px', fontSize: '22px' }}>
            <IonIcon icon={swapVerticalOutline} />
            <IonIcon icon={addOutline} />
          </div>
        </div>

        {/* 🚨 DYNAMIC BALANCE & EQUITY SUMMARY 🚨 */}
        <div className="summary-box">
          <div className="summary-row">
            <span>Balance:</span><div className="dots"></div><span>{balance.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Equity:</span><div className="dots"></div><span>{equity.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Free margin:</span><div className="dots"></div><span>{freeMargin.toFixed(2)}</span>
          </div>
        </div>

        {/* OPEN TRADES LIST */}
        <div>
          {openTrades.length === 0 ? (
            <div style={{ color: '#666', textAlign: 'center', marginTop: '30px' }}>No open positions</div>
          ) : (
            openTrades.map((trade, idx) => {
              const currentPrice = livePrices[trade.symbol];
              const pnl = calculateTradePnl(trade);
              const isProfit = pnl >= 0;

              return (
                <div className="trade-item" key={trade._id || idx}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline' }}>
                      <span className="trade-sym">{trade.symbol}</span>
                      <span className={`trade-type-lot ${trade.tradeType === 'BUY' ? 'type-buy' : 'type-sell'}`}>
                        {trade.tradeType.toLowerCase()} {trade.lotSize}
                      </span>
                    </div>
                    <div className="trade-prices">
                      {trade.openPrice} → {currentPrice ? currentPrice.toFixed(2) : 'Loading...'}
                    </div>
                    <button className="close-btn" onClick={() => handleCloseTrade(trade)}>
                      <IonIcon icon={closeCircleOutline} style={{ color: '#ef4444' }}/> Close
                    </button>
                  </div>
                  
                  <div className={`trade-pnl ${isProfit ? 'type-buy' : 'type-sell'}`}>
                    {pnl ? pnl.toFixed(2) : '0.00'}
                  </div>
                </div>
              );
            })
          )}
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Trade;