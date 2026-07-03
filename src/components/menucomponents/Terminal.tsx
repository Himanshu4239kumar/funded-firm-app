import React, { useEffect, useState, useRef } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast } from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { useSelector } from 'react-redux';
import { Preferences } from '@capacitor/preferences';
import { createChart, ColorType, LineStyle, Time } from 'lightweight-charts';
import {
  barChartOutline,
  swapVerticalOutline,
  timeOutline,
  listOutline,
  caretUpOutline,
  caretDownOutline,
  menuOutline
} from 'ionicons/icons';
import './Terminal.css';
import axios from 'axios';

// 🚨 BINANCE TIMEFRAME MAPPING 🚨
// Binance API ko timeframes is format mein chahiye hote hain
const BINANCE_TIMEFRAMES: { [key: string]: string } = {
  'M1': '1m',
  'M5': '5m',
  'M15': '15m',
  'M30': '30m',
  'H1': '1h',
  'H4': '4h',
  'D1': '1d',
  'W1': '1w',
  'MN': '1M'
};

const Terminal: React.FC = () => {
  const { user: currentUser } = useSelector((state: any) => state.auth);
  const [livePrice, setLivePrice] = useState<number>(0);
  const [lotSize, setLotSize] = useState<number>(0.08);
  const [activeTimeframe, setActiveTimeframe] = useState<string>('M15');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [candleCountdown, setCandleCountdown] = useState<string>('00:00');

  const timeframes = Object.keys(BINANCE_TIMEFRAMES);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  // 🚨 Toast Notification ke liye
  const [presentToast] = useIonToast();

  // 🟢 Trade Open Karne ka Logic
  const handleTrade = async (type: string) => {
    // Agar BUY hai toh buyPrice bhejo, SELL hai toh sellPrice bhejo
    const currentTradePrice = type === 'BUY' ? buyPrice : sellPrice;
    const activeMt5Id = localStorage.getItem('activeMt5Id');
    const userId = currentUser?.id || currentUser?._id;

    if (!activeMt5Id || !userId) {
      presentToast({ message: "Error: No Account Selected!", duration: 2000, color: 'danger' });
      return;
    }

    try {
      // Yahan apna backend link daalo. Agar local test kar rahe ho toh http://localhost:PORT/api... daalna
      const response = await axios.post('https://backend-server-snowy.vercel.app/api/trades/open', { // PORT apna dekh lena (jaise 8000/8080)
        userId: userId,
        mt5Id: activeMt5Id,
        symbol: "BTCUSDT",
        tradeType: type,
        lotSize: lotSize,
        openPrice: parseFloat(currentTradePrice)

      });


      if (response.data.success) {
        // MT5 jaisa success popup dikhao
        presentToast({
          message: `${type} ${lotSize} BTCUSDT Placed at ${currentTradePrice}`,
          duration: 2000,
          position: 'bottom',
          color: type === 'BUY' ? 'success' : 'danger',
          cssClass: 'custom-toast' // Agar custom design karna ho
        });
      }
    } catch (error) {
      console.error("Trade fail ho gayi:", error);
      presentToast({
        message: "Order Failed! Check Console.",
        duration: 2000,
        color: 'dark',
        position: 'bottom'
      });
    }
  };

  // 🚨 ASLI BINANCE DATA + MT5 UI LOGIC 🚨
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // 1. Chart Banaiye (MT5 Dark Theme with Dashed Lines)
    const chart = createChart(chartContainerRef.current, {
      autoSize: true, // Auto-size on kiya taaki black screen na aaye
      layout: {
        background: { type: ColorType.Solid, color: '#000000' },
        textColor: '#D9D9D9',
      },
      grid: {
        vertLines: { color: '#2b2b2b', style: LineStyle.Dashed },
        horzLines: { color: '#2b2b2b', style: LineStyle.Dashed },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00bfa5',
      downColor: '#ff5252',
      borderVisible: false,
      wickUpColor: '#00bfa5',
      wickDownColor: '#ff5252',
    });

    const binanceInterval = BINANCE_TIMEFRAMES[activeTimeframe];

    // 2. Binance se History Fetch Karo (Purani Candles)
    fetch(`https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=${binanceInterval}&limit=1000`)
      .then((res) => res.json())
      .then((data) => {
        const formattedData = data.map((d: any) => ({
          time: d[0] / 1000, // Seconds mein convert
          open: parseFloat(d[1]),
          high: parseFloat(d[2]),
          low: parseFloat(d[3]),
          close: parseFloat(d[4]),
        }));
        candlestickSeries.setData(formattedData);
        setLivePrice(parseFloat(data[data.length - 1][4])); // Last price set karo
      })
      .catch((err) => console.error("History Fetch Error:", err));

    // 3. Binance WebSocket for LIVE TICKS (Super Fast Live Data)
    const ws = new WebSocket(`wss://stream.binance.com:9443/ws/btcusdt@kline_${binanceInterval}`);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const kline = message.k; // Kline (Candle) ka data

      const updatedCandle = {
        time: Math.floor(kline.t / 1000) as Time,
        open: parseFloat(kline.o),
        high: parseFloat(kline.h),
        low: parseFloat(kline.l),
        close: parseFloat(kline.c),
      };

      // Chart aur Live Price update karo
      candlestickSeries.update(updatedCandle);
      setLivePrice(parseFloat(kline.c));

      // Countdown Timer Logic
      const isCandleClosed = kline.x; // Binance batata hai candle close hui ya nahi
      if (!isCandleClosed) {
        const remainingTimeMs = kline.T - Date.now(); // T = candle close time
        if (remainingTimeMs > 0) {
          const mins = Math.floor(remainingTimeMs / 60000);
          const secs = Math.floor((remainingTimeMs % 60000) / 1000);
          setCandleCountdown(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
        }
      }
    };

    // Cleanup: Jab user page se jaye, chart aur connection band kar do
    return () => {
      ws.close();
      chart.remove();
    };
  }, [activeTimeframe]);

  const sellPrice = livePrice.toFixed(2);
  const buyPrice = (livePrice + 0.50).toFixed(2); // Spread add kiya

  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  return (
    <IonPage>
      <IonContent className="mt5-terminal-bg" scrollY={false}>

        {/* TOP TOOLBAR */}
        <div className="top-toolbar">
          <IonIcon icon={menuOutline} className="toolbar-icon" onClick={openMenu} />
          <div className="toolbar-right-icons">
            <div
              className={`timeframe-trigger ${showDropdown ? 'active-tf-trigger' : ''}`}
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {activeTimeframe}
            </div>
          </div>
        </div>

        {/* TIMEFRAME DROPDOWN */}
        {showDropdown && (
          <div className="timeframe-dropdown">
            {timeframes.map((tf) => (
              <div
                key={tf}
                className={`dropdown-item ${activeTimeframe === tf ? 'active-tf' : ''}`}
                onClick={() => {
                  setActiveTimeframe(tf);
                  setShowDropdown(false);
                }}
              >
                {tf}
              </div>
            ))}
          </div>
        )}


        {/* ORDER BAR - SELL, LOT, BUY */}
        <div className="order-panel">

          {/* SELL BUTTON */}
          <div className="trade-btn sell-btn" onClick={() => handleTrade('SELL')}>
            <div className="btn-label">SELL</div>
            <div className="btn-price">{sellPrice}</div>
          </div>

          <div className="lot-selector">
            <IonIcon icon={caretDownOutline} className="lot-arrow" onClick={() => setLotSize(prev => Math.max(0.01, parseFloat((prev - 0.01).toFixed(2))))} />
            <span className="lot-value">{lotSize.toFixed(2)}</span>
            <IonIcon icon={caretUpOutline} className="lot-arrow" onClick={() => setLotSize(prev => parseFloat((prev + 0.01).toFixed(2)))} />
          </div>

          {/* BUY BUTTON */}
          <div className="trade-btn buy-btn" onClick={() => handleTrade('BUY')}>
            <div className="btn-label">BUY</div>
            <div className="btn-price">{buyPrice}</div>
          </div>

        </div>

        {/* CHART AREA */}
        <div className="chart-area" onClick={() => setShowDropdown(false)}>
          <div className="watermark" style={{ pointerEvents: 'none', zIndex: 1 }}>
            {/* Symbol change karke BTCUSDT kar diya hai taaki data se match ho */}
            <h3>BTCUSDT <span>▼ {activeTimeframe}</span> <span style={{ color: '#00bfa5', marginLeft: '8px' }}>({candleCountdown})</span></h3>
            <p>Bitcoin vs US Dollar / Spot</p>
          </div>

          <div
            ref={chartContainerRef}
            style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}
          />
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Terminal;