import React, { useState } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon } from '@ionic/react';
import { menuOutline, checkmarkCircle, timeOutline, arrowForwardOutline, cashOutline,  } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { useHistory } from 'react-router-dom';
import './Payouts.css';
import { MdFilterAltOff } from "react-icons/md";

const Payouts: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const history = useHistory();

  const filters = ['All', 'Approved', 'Pending', 'Rejected'];

  // Dynamic Class generator based on filter state
  const getFilterClass = (filter: string) => {
    if (activeFilter !== filter) return '';
    if (filter === 'All' || filter === 'Approved') return 'active-green';
    if (filter === 'Pending') return 'active-yellow';
    if (filter === 'Rejected') return 'active-red';
    return '';
  };

const handleRequestPayout = () => {
    // Ye line user ko naye Request page par le jayegi
    history.push('/request-payout'); 
  };

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button className="header-icon-btn" onClick={() => menuController.open('main-menu')}>
              <IonIcon icon={menuOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title" style={{ textAlign: 'center' }}>Payouts</IonTitle>
          <div slot="end" style={{ width: '40px' }}></div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payouts-page" scrollY={true}>
        
        {/* === TOTAL EARNED CARD === */}
        <div className="total-earned-card">
          <p className="earned-label">TOTAL EARNED</p>
          <h1 className="earned-amount">$0.00</h1>
          <div className="earned-accent-line"></div>
        </div>

        {/* Note: Instant & Regular toggle row is removed as requested */}

        {/* === TOTAL DISBURSED CARD === */}
        <div className="disbursed-card">
          <div className="disbursed-header">
            <div className="check-icon-wrapper">
              <IonIcon icon={checkmarkCircle} />
            </div>
            <div className="disbursed-title-group">
              <h3 className="disbursed-title">Total Disbursed</h3>
              <p className="disbursed-subtitle">Successfully paid out</p>
            </div>
          </div>

          <h2 className="disbursed-amount">$0.00</h2>

          <div className="disbursed-stats-row">
            <div className="stat-box">
              <p className="stat-label">
                <IonIcon icon={cashOutline} className="stat-icon-green" /> APPROVED
              </p>
              <h4 className="stat-value">0</h4>
            </div>
            <div className="stat-separator"></div>
            <div className="stat-box">
              <p className="stat-label">
                <IonIcon icon={timeOutline} className="stat-icon-yellow" /> PENDING
              </p>
              <h4 className="stat-value">$0.00</h4>
            </div>
          </div>

          <button className="request-payout-btn" onClick={handleRequestPayout}>
            <IonIcon icon={cashOutline} className="btn-left-icon" /> 
            Request Payout <IonIcon icon={arrowForwardOutline} className="btn-right-icon" />
          </button>
        </div>

        {/* === PAYOUT HISTORY SECTION === */}
        <div className="history-header">
          <h3 className="history-title">Payout History</h3>
          <span className="history-count">0 of 0</span>
        </div>

        {/* Filters */}
        <div className="payout-filters-container">
          {filters.map(filter => (
            <button 
              key={filter} 
              className={`payout-filter-btn ${getFilterClass(filter)}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* === EMPTY STATE (No Results) === */}
        {/* === EMPTY STATE (No Results) === */}
        <div className="empty-state-container">
          
          {/* Exact MdFilterAltOff Icon */}
          <svg className="empty-funnel-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.79 5.61C20.3 4.95 19.83 4 19 4H6.83l7.97 7.97 4.99-6.36zM2.81 2.81L1.39 4.22 10 13v6c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.17l5.78 5.78 1.41-1.41L2.81 2.81z"/>
          </svg>

          <h2 className="empty-title">No Results</h2>
          <p className="empty-subtitle">
            No payouts match your current filters. Try adjusting your selection.
          </p>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Payouts;