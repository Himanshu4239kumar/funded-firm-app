// src/components/AccountOverview.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonIcon
} from '@ionic/react';
import { 
  menuOutline, 
  personOutline, 
  fileTrayOutline // Box jaisa icon empty state ke liye
} from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import './AccountOverview.css';

const AccountOverview: React.FC = () => {
  // State to track which tab is active
  const [activeTab, setActiveTab] = useState('Active');

  // Tabs list
  const tabs = ['Active', 'Inactive', 'Breached', 'Pending'];

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          
          {/* Hamburger Menu Icon */}
          <IonButtons slot="start">
            <button className="header-icon-btn" onClick={() => menuController.open('main-menu')}>
              <IonIcon icon={menuOutline} />
            </button>
          </IonButtons>

          <IonTitle className="header-title" style={{ textAlign: 'center' }}>Accounts</IonTitle>
          
          {/* Profile Icon */}
          <IonButtons slot="end">
            <button className="header-icon-btn">
              <IonIcon icon={personOutline} />
            </button>
          </IonButtons>

        </IonToolbar>
      </IonHeader>

      <IonContent className="accounts-page" scrollY={true}>
        <div className="accounts-container">
          
          <div className="page-title-section">
            <h1 className="page-title">My Accounts</h1>
            {/* Dynamic challenge count text based on active tab */}
            <p className="page-subtitle">0 {activeTab.toLowerCase()} challenges</p>
          </div>

          {/* Horizontal Scrollable Tabs */}
          <div className="tabs-scroll-container">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Empty State UI */}
          <div className="empty-state-container">
            <div className="empty-icon-wrapper">
              <IonIcon icon={fileTrayOutline} className="empty-icon" />
            </div>
            <h2 className="empty-title">No accounts found</h2>
            {/* Dynamic subtitle based on active tab */}
            <p className="empty-subtitle">
              You don't have any {activeTab.toLowerCase()} challenges yet.
            </p>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default AccountOverview;