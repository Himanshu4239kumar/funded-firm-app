// src/components/SideMenu.tsx
import React, { useEffect, useState } from 'react';
import {
  IonMenu,
  IonContent,
  IonIcon,
  IonToggle
} from '@ionic/react';
import axios from 'axios';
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
  homeOutline, // <-- Yahan Home ka icon import kiya hai
  close
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import './SideMenu.css';
import CouponCodes from './couponCodes';

const SideMenu: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState({ name: 'Trader', email: '', initials: 'TR' });

  // Naya State: Check karne ke liye ki user ke paas account hai ya nahi
  const [hasAccount, setHasAccount] = useState<boolean>(false);

  // Component load hone par user data fetch karna
  // Component load hone par user data fetch karna
  useEffect(() => {
    // UI mein naam dikhane ke liye basic data local se le rahe hain
    const userDataStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (userDataStr) {
      const parsedUser = JSON.parse(userDataStr);
      const fName = parsedUser.firstName || '';
      const lName = parsedUser.lastName || '';
      const fullName = `${fName} ${lName}`.trim() || 'Trader';

      let initials = 'TR';
      if (fName && lName) initials = (fName[0] + lName[0]).toUpperCase();
      else if (fName) initials = fName.substring(0, 2).toUpperCase();

      setUser({
        name: fullName,
        email: parsedUser.email || parsedUser.username || '',
        initials: initials
      });

      // 🚨 ASLI JADOO YAHAN HAI: Vercel API se data lana 🚨
      const fetchFreshData = async () => {
        try {
          // User ID nikalna (JSON data se)
          const userId = parsedUser.id || parsedUser._id;

          // Tumhari Vercel wali API (Dynamic ID ke sath)
          const apiUrl = `https://backend-server-snowy.vercel.app/api/payments/user/${userId}`;

          const response = await axios.get(apiUrl, {
            headers: {
              'Authorization': `Bearer ${token}` // Agar backend token mangta hai toh
            }
          });

          const paymentsData = response.data; // Yeh wo array hai jo screenshot mein dikh raha hai

          // Logic: Agar array hai aur usme kuch data hai (length > 0), toh account hai!
          if (Array.isArray(paymentsData) && paymentsData.length > 0) {
            console.log("Account mil gaya! Total Payments:", paymentsData.length);
            setHasAccount(true); // Terminal Show hoga
          } else {
            console.log("Koi payment nahi mili, naya user hai.");
            setHasAccount(false); // Terminal Hide rahega
          }

        } catch (error) {
          console.error("Backend se data lane mein error:", error);
          setHasAccount(false); // Error aaye toh hide hi rakhna safe hai
        }
      };

      if (token) {
        fetchFreshData(); // API call function ko run kiya
      }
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
          <button className="menu-item" onClick={() => {
            closeMenu();
            history.push('/couponcodes');
          }}>
            <IonIcon icon={pricetagOutline} className="menu-icon" />
            <span className="menu-text">Coupon Codes</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
        </div>

        {/* ACCOUNT SECTION */}
        <div className="menu-section-title">Account</div>
        <div className="menu-list">
          <button className="menu-item" onClick={()=>{closeMenu();history.push('/editprofile')}}>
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
          <button className="menu-item" onClick={() => {
            closeMenu();
            history.push('/helpsupport');
          }}>
            <IonIcon icon={helpCircleOutline} className="menu-icon" />
            <span className="menu-text">Help & Support</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={()=>{ closeMenu(); history.push('/terms');}}>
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