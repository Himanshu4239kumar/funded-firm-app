// src/components/AdminMenu.tsx
import React from 'react';
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonIcon,
  IonLabel,
  IonMenuToggle
} from '@ionic/react';
import {
  peopleOutline,
  cashOutline,
  shieldCheckmarkOutline,
  logOutOutline,
  desktopOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import './AdminMenu.css'; // <-- Yeh zaroori tha premium look ke liye

const AdminMenu: React.FC = () => {
  const history = useHistory();

  return (
    <IonMenu menuId="admin-menu" contentId="main-content">
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonTitle style={{ fontWeight: 'bold' }}>
            <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#22c55e', marginRight: '8px', verticalAlign: 'middle' }}/>
            Admin Menu
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ '--background': '#151a21' }}>
        <IonList style={{ background: 'transparent', padding: '10px 0' }}>
          
          {/* IonMenuToggle automatically click par menu close karega */}
          <IonMenuToggle autoHide={false}>
            
            {/* Payouts Page Link */}
            <IonItem className="admin-menu-item" button onClick={() => history.push('/admin/payouts')}>
              <IonIcon slot="start" icon={cashOutline} style={{ color: '#22c55e' }} />
              <IonLabel>Payout Requests</IonLabel>
            </IonItem>

            {/* Users Page Link */}
            <IonItem className="admin-menu-item" button onClick={() => history.push('/admin/users')}>
              <IonIcon slot="start" icon={peopleOutline} style={{ color: '#3b82f6' }} />
              <IonLabel>Registered Users</IonLabel>
            </IonItem>

            <div className="admin-menu-divider"></div>

            {/* Switch to User View */}
            <IonItem className="admin-menu-item" button onClick={() => history.push('/app/home')}>
              <IonIcon slot="start" icon={desktopOutline} style={{ color: '#f59e0b' }} />
              <IonLabel>Switch to User View</IonLabel>
            </IonItem>

            {/* Logout */}
            <IonItem className="admin-menu-item" button onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}>
              <IonIcon slot="start" icon={logOutOutline} style={{ color: '#ef4444' }} />
              <IonLabel style={{ color: '#ef4444' }}>Logout</IonLabel>
            </IonItem>

          </IonMenuToggle>
          
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default AdminMenu;