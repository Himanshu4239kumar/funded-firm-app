// src/components/AdminMenu.tsx
import React, { useEffect, useState } from 'react';
import {
  IonMenu,
  IonContent,
  IonIcon
} from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { 
  arrowBackOutline,
  chevronForwardOutline,
  peopleOutline,
  cashOutline,
  desktopOutline,
  logOutOutline,
  trendingUpOutline,
  ticketOutline,
  helpCircleOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './AdminMenu.css'; // Hum user wala hi CSS use karenge taaki design same rahe!

const AdminMenu: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState({ name: 'Admin', email: '', initials: 'AD' });

  // Admin ki details fetch karna
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const parsedUser = JSON.parse(userDataStr);
      const fName = parsedUser.firstName || '';
      const lName = parsedUser.lastName || '';
      const fullName = `${fName} ${lName}`.trim() || 'Admin';
      
      let initials = 'AD';
      if (fName && lName) initials = (fName[0] + lName[0]).toUpperCase();
      else if (fName) initials = fName.substring(0, 2).toUpperCase();

      setUser({
        name: fullName,
        email: parsedUser.email || parsedUser.username || '',
        initials: initials
      });
    }
  }, []);

  const closeMenu = async () => {
    await menuController.close('admin-menu');
  };

  const handleLogout = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    await closeMenu();
    history.push('/login');
  };

  return (
    // contentId="main" rakhna zaroori hai tabhi menu slide hoga
    <IonMenu type="overlay" contentId="main" menuId="admin-menu" side="start" className="custom-side-menu">
      
      <div className="menu-header">
        <button className="menu-back-btn" onClick={closeMenu}>
          <IonIcon icon={arrowBackOutline} />
        </button>
        <div className="menu-title">Admin Menu</div>
      </div>

      <IonContent className="custom-side-menu" scrollY={true}>
        
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-initials">{user.initials}</div>
          <div className="profile-info">
            <h3 className="profile-name">{user.name}</h3>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        {/* MANAGEMENT SECTION */}
        <div className="menu-section-title">Management</div>
        <div className="menu-list">
          
          <button className="menu-item" onClick={() => { closeMenu(); history.push('/admin/users'); }}>
            <IonIcon icon={peopleOutline} className="menu-icon" />
            <span className="menu-text">Registered Users</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          
          <button className="menu-item" onClick={() => { closeMenu(); history.push('/admin/payouts'); }}>
            <IonIcon icon={cashOutline} className="menu-icon" />
            <span className="menu-text">Payout Requests</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>

          <button className="menu-item" onClick={() => { closeMenu(); history.push('/admin/trades'); }}>
            <IonIcon icon={trendingUpOutline} className="menu-icon" />
            <span className="menu-text">User Trades</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={() => { closeMenu(); history.push('/admin/coupons'); }}>
            <IonIcon icon={ticketOutline} className="menu-icon" />
            <span className="menu-text">Manage Coupons</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>
          <button className="menu-item" onClick={() => { closeMenu(); history.push('/admin/support'); }}>
            <IonIcon icon={helpCircleOutline} className="menu-icon" />
            <span className="menu-text">AdminSupport</span>
            <IonIcon icon={chevronForwardOutline} className="menu-right-icon" />
          </button>

        </div>

        {/* SESSION SECTION */}
        <div className="menu-section-title">Session</div>
        <div className="menu-list" style={{ paddingBottom: '30px' }}>
          
          <button className="menu-item" onClick={() => { closeMenu(); history.push('/app/home'); }}>
            <IonIcon icon={desktopOutline} className="menu-icon" />
            <span className="menu-text">Switch to User View</span>
          </button>

          <button className="menu-item" onClick={handleLogout}>
            <IonIcon icon={logOutOutline} className="menu-icon" style={{color: '#ef4444'}} />
            <span className="menu-text" style={{color: '#ef4444'}}>Logout</span>
          </button>

        </div>

      </IonContent>
    </IonMenu>
  );
};

export default AdminMenu;