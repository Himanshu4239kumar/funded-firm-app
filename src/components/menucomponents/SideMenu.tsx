// src/components/SideMenu.tsx
import React, { useEffect, useState } from 'react';
import {
  IonMenu,
  IonContent,
  IonIcon,
  IonToggle
} from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { 
  arrowBackOutline,
  chevronForwardOutline,
  pricetagOutline,
  peopleOutline,
  diamondOutline,
  barChartOutline,
  personOutline,
  lockClosedOutline,
  shieldCheckmarkOutline,
  moonOutline,
  notificationsOutline,
  helpCircleOutline,
  documentTextOutline,
  shieldHalfOutline,
  logOutOutline,
  homeOutline // <-- Yahan Home ka icon import kiya hai
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import './SideMenu.css';

const SideMenu: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState({ name: 'Trader', email: '', initials: 'TR' });
  
  // Naya State: Check karne ke liye ki user ke paas account hai ya nahi
  const [hasAccount, setHasAccount] = useState<boolean>(false); 

  // Component load hone par user data fetch karna
 // Component load hone par user data fetch karna
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const parsedUser = JSON.parse(userDataStr);
      const fName = parsedUser.firstName || '';
      const lName = parsedUser.lastName || '';
      const fullName = `${fName} ${lName}`.trim() || 'Trader';
      
      // Initials generate karna
      let initials = 'TR';
      if (fName && lName) initials = (fName[0] + lName[0]).toUpperCase();
      else if (fName) initials = fName.substring(0, 2).toUpperCase();

      setUser({
        name: fullName,
        email: parsedUser.email || parsedUser.username || '',
        initials: initials
      });

      // 🚨 BULLETPROOF LOGIC: Khud dhundega ki account hai ya nahi 🚨
      let accountFound = false;

      // 1. Agar tumne PaymentPage se direct "hasPurchasedAccount" true kiya tha (Pichla logic)
      if (parsedUser.hasPurchasedAccount === true) {
        accountFound = true;
      } 
      else {
        // 2. SMART SEARCH: User ke poore data mein dhundo
        Object.values(parsedUser).forEach((value: any) => {
          // Check karo kya koi List (Array) aayi hai jisme data hai
          if (Array.isArray(value) && value.length > 0) {
            // Check karo kya us list ke pehle item mein 'challengeSize' ya 'method' likha hai
            if (value[0].challengeSize || value[0].amount || value[0].method) {
              accountFound = true; // Proof mil gaya ki isne account liya hai!
            }
          }
        });
      }

      console.log("Kya is user ke paas account hai? ->", accountFound); // Console me check karne ke liye
      setHasAccount(accountFound); // Menu ko update kar do
    }
  }, []);

  // Menu band karne ka function
  const closeMenu = async () => {
    await menuController.close('main-menu');
  };

  // Logout function
  const handleLogout = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    await closeMenu();
    history.push('/login');
  };

  return (
    // contentId="main" is important for Ionic Menu to know where to slide over
    <IonMenu type="overlay" contentId="main" menuId="main-menu" side="start" className="custom-side-menu">
      
      <div className="menu-header">
        <button className="menu-back-btn" onClick={closeMenu}>
          <IonIcon icon={arrowBackOutline} />
        </button>
        <div className="menu-title">Menu</div>
      </div>

      <IonContent className="custom-side-menu" scrollY={true}>
        
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-initials">{user.initials}</div>
          <div className="profile-info">
            <h3 className="profile-name">{user.name}</h3>
            <p className="profile-email">{user.email}</p>
          </div>
          <IonIcon icon={chevronForwardOutline} className="profile-arrow" />
        </div>

        {/* DASHBOARD / HOME SECTION (Naya add kiya hai) */}
        <div className="menu-section-title">Dashboard</div>
        <div className="menu-list">
          <button 
            className="menu-item" 
            onClick={() => {
              closeMenu(); 
              history.push('/app/home'); // Yahan apne home page ka route daal dena (jaise '/dashboard' ya '/home')
            }}
          >
            <IonIcon icon={homeOutline} className="menu-icon" />
            <span className="menu-text">Home</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
        </div>

        {/* REWARDS SECTION */}
        <div className="menu-section-title">Rewards</div>
        <div className="menu-list">
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={pricetagOutline} className="menu-icon" />
            <span className="menu-text">Coupon Codes</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
        </div>

        {/* ACCOUNT SECTION */}
        <div className="menu-section-title">Account</div>
        <div className="menu-list">
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={personOutline} className="menu-icon" />
            <span className="menu-text">Edit Profile</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={lockClosedOutline} className="menu-icon" />
            <span className="menu-text">Change Password</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>

          {/* CONDITIONAL RENDERING: Sirf tab dikhega jab user ke paas account hoga */}
          {hasAccount && (
            <button 
              className="menu-item" 
              onClick={() => {
                closeMenu(); 
                history.push('/terminal'); 
              }}
            >
              <IonIcon icon={barChartOutline} className="menu-icon" style={{ color: '#2196F3' }} />
              <span className="menu-text">Live Terminal</span>
              <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
            </button>
          )}
          
          <button 
            className="menu-item" 
            onClick={() => {
              closeMenu(); 
              history.push('/trading-rules'); 
            }}
          >
            <IonIcon icon={shieldCheckmarkOutline} className="menu-icon" />
            <span className="menu-text">Trading Rules</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
        </div>

        {/* PREFERENCES SECTION */}
        <div className="menu-section-title">Preferences</div>
        <div className="menu-list">
          <div className="menu-item" style={{ cursor: 'default' }}>
            <IonIcon icon={moonOutline} className="menu-icon" />
            <span className="menu-text">Dark Mode</span>
            <IonToggle className="custom-toggle" checked={true} />
          </div>
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={notificationsOutline} className="menu-icon" />
            <span className="menu-text">Notifications</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={helpCircleOutline} className="menu-icon" />
            <span className="menu-text">Help & Support</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={documentTextOutline} className="menu-icon" />
            <span className="menu-text">Terms & Conditions</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={closeMenu}>
            <IonIcon icon={shieldHalfOutline} className="menu-icon" />
            <span className="menu-text">Data & Privacy</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
        </div>

        {/* SESSION SECTION */}
        <div className="menu-section-title">Session</div>
        <div className="menu-list" style={{ paddingBottom: '30px' }}>
          <button className="menu-item" onClick={handleLogout}>
            <IonIcon icon={logOutOutline} className="menu-icon" />
            <span className="menu-text">Logout</span>
          </button>
        </div>

      </IonContent>
    </IonMenu>
  );
};

export default SideMenu;