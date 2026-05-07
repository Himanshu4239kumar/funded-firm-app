// src/dashboard/Home.tsx
import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonIcon
} from '@ionic/react';
import {
  menuOutline,
  notificationsOutline,
  bagHandleOutline,
  chevronDownOutline,
  pulseOutline, // For equity
  trendingUpOutline, // For P&L
  scaleOutline, // For profit factor
  swapVerticalOutline, // For trades
  home,
  personOutline,
  addOutline,
  ribbonOutline,
  cashOutline
} from 'ionicons/icons';
import './Home.css';

const Home: React.FC = () => {
  const [userName, setUserName] = useState('Trader');
  const [greeting, setGreeting] = useState('Good evening');
  useEffect(() => {
    // 1. Dynamic Greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    // 2. Fetch User Name from LocalStorage
    const userDataStr = localStorage.getItem('user');

    if (userDataStr) {
      const userData = JSON.parse(userDataStr);
      console.log("User Data in Home:", userData); // Inspect > Console me check karne ke liye

      // Agar firstName available hai
      if (userData.firstName) {
        // Naam ka pehla akshar Capital karne ke liye (e.g., himanshu -> Himanshu)
        const capitalizedName = userData.firstName.charAt(0).toUpperCase() + userData.firstName.slice(1);
        setUserName(capitalizedName);
      }
      // Agar kisi wajah se firstName na mile, par username ho
      else if (userData.username) {
        setUserName(userData.username);
      }
    }
  }, []); F

  return (
    <IonPage>
      <IonContent className="home-page" scrollY={true}>

        {/* Top Header */}
        <div className="top-header">
          <div className="icon-btn">
            <IonIcon icon={menuOutline} />
          </div>

          <div className="account-selector">
            Select Account <IonIcon icon={chevronDownOutline} />
          </div>

          <div className="right-icons">
            <div className="icon-btn">
              <IonIcon icon={notificationsOutline} />
            </div>
            <div className="icon-btn">
              <IonIcon icon={bagHandleOutline} />
            </div>
          </div>
        </div>

        {/* Greeting & Balance */}
        <div className="greeting-section">
          <p className="greeting-text">{greeting}, {userName}</p>
          <h1 className="balance-text">$0.00</h1>
        </div>

        {/* 2x2 Stats Grid */}
        <div className="stats-grid">

          {/* Equity Card */}
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark">
              <IonIcon icon={pulseOutline} />
            </div>
            <div>
              <h2 className="stat-value">-</h2>
              <p className="stat-label">EQUITY</p>
            </div>
          </div>

          {/* Today P&L Card */}
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-green-dark">
              <IonIcon icon={trendingUpOutline} />
            </div>
            <div>
              <h2 className="stat-value positive">+$0.00</h2>
              <p className="stat-label">TODAY P&L</p>
            </div>
          </div>

          {/* Profit Factor Card */}
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-yellow-dark">
              <IonIcon icon={scaleOutline} />
            </div>
            <div>
              <h2 className="stat-value">-</h2>
              <p className="stat-label">PROFIT FACTOR</p>
            </div>
          </div>

          {/* Trades Card */}
          <div className="stat-card">
            <div className="stat-icon-wrapper bg-purple-dark">
              <IonIcon icon={swapVerticalOutline} />
            </div>
            <div>
              <h2 className="stat-value">-</h2>
              <p className="stat-label">TRADES</p>
            </div>
          </div>

        </div>

        {/* Chart Section */}
        <div className="chart-section">
          <h2 className="section-title">Account Balance</h2>
          <div className="chart-card">
            <IonIcon icon={trendingUpOutline} className="chart-placeholder-icon" />
            <h3>No chart data yet</h3>
            <p>Start trading to see your equity curve</p>
          </div>
        </div>

      </IonContent>

      {/* Custom Bottom Tab Bar (Can be separated into BottomTabs.tsx later) */}
      <div className="custom-bottom-bar">
        <button className="nav-item active">
          <IonIcon icon={home} className="nav-icon" />
          <span>Home</span>
        </button>
        <button className="nav-item">
          <IonIcon icon={personOutline} className="nav-icon" />
          <span>Account</span>
        </button>

        {/* Floating Center Button */}
        <div className="center-fab">
          <IonIcon icon={addOutline} />
        </div>

        <button className="nav-item">
          <IonIcon icon={ribbonOutline} className="nav-icon" />
          <span>Leader</span>
        </button>
        <button className="nav-item">
          <IonIcon icon={cashOutline} className="nav-icon" />
          <span>Payout</span>
        </button>
      </div>

    </IonPage>
  );
};

export default Home;
