import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonIcon } from '@ionic/react';
import { menuController } from '@ionic/core/components'; // Menu open karne ke liye import kiya
import { io } from 'socket.io-client';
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

const Terminal: React.FC = () => {
  // States
  const [livePrice, setLivePrice] = useState<number>(4526.61);
  const [lotSize, setLotSize] = useState<number>(0.08);
  const [activeTimeframe, setActiveTimeframe] = useState<string>('H1'); // Default H1 kar diya
  const [showDropdown, setShowDropdown] = useState<boolean>(false); 

  const timeframes = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN'];

  // Socket.io connection for Live Prices
//   useEffect(() => {
//     const socket = io('http://localhost:5000');//random number api
    
//     socket.on('priceUpdate', (data) => {
//       setLivePrice(parseFloat(data.price));
//     });
    
//     return () => {
//       socket.disconnect();
//     };
//   }, []);

  const sellPrice = livePrice.toFixed(2);
  const buyPrice = (livePrice + 0.17).toFixed(2);

  // Menu Open karne ka function
  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  return (
    <IonPage>
      <IonContent className="mt5-terminal-bg" scrollY={false}>
        
        {/* TOP TOOLBAR */}
        <div className="top-toolbar">
          {/* 3-Line Menu Icon - Click hone par SideMenu khulega */}
          <IonIcon 
            icon={menuOutline} 
            className="toolbar-icon" 
            onClick={openMenu} 
          />
          
          <div className="toolbar-right-icons">
            {/* Sirf Active Timeframe Button rakha hai, baaki hata diye */}
            <div 
              className={`timeframe-trigger ${showDropdown ? 'active-tf-trigger' : ''}`} 
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {activeTimeframe}
            </div>
          </div>
        </div>

        {/* TIMEFRAME DROPDOWN MENU */}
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
          
          <div className="trade-btn sell-btn">
            <div className="btn-label">SELL</div>
            <div className="btn-price">{sellPrice}</div>
          </div>
          
          <div className="lot-selector">
            <IonIcon 
              icon={caretDownOutline} 
              className="lot-arrow" 
              onClick={() => setLotSize(prev => Math.max(0.01, parseFloat((prev - 0.01).toFixed(2))))} 
            />
            <span className="lot-value">{lotSize.toFixed(2)}</span>
            <IonIcon 
              icon={caretUpOutline} 
              className="lot-arrow" 
              onClick={() => setLotSize(prev => parseFloat((prev + 0.01).toFixed(2)))} 
            />
          </div>
          
          <div className="trade-btn buy-btn">
            <div className="btn-label">BUY</div>
            <div className="btn-price">{buyPrice}</div>
          </div>
          
        </div>

        {/* CHART AREA */}
        <div className="chart-area" onClick={() => setShowDropdown(false)}>
          <div className="watermark">
            <h3>XAUUSD <span>▼ {activeTimeframe}</span></h3>
            <p>Gold vs US Dollar / Spot</p>
          </div>
          <div className="dummy-chart-text">
             Chart Library will be placed here
          </div>
        </div>

        {/* BOTTOM TABS */}
        <div className="mt5-bottom-tabs">
          <div className="tab-item"><IonIcon icon={swapVerticalOutline} /><span>Quotes</span></div>
          <div className="tab-item active-tab"><IonIcon icon={barChartOutline} /><span>Charts</span></div>
          <div className="tab-item"><IonIcon icon={timeOutline} /><span>Trade</span></div>
          <div className="tab-item"><IonIcon icon={listOutline} /><span>History</span></div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Terminal;