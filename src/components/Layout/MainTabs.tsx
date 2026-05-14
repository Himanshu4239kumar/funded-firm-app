// src/components/MainTabs.tsx
import React from 'react';
import {
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
} from '@ionic/react';
import { Route, Redirect } from 'react-router-dom';
import { 
  home, 
  personOutline, 
  addOutline, 
  ribbonOutline, 
  cashOutline 
} from 'ionicons/icons';

// Aapke pages import karein (Paths apne project ke hisaab se check kar lein)
// import Leaderboard from './Leaderboard'; // Jab ban jayega tab un-comment karein
// import Payout from './Payout';         // Jab ban jayega tab un-comment karein

import './MainTabs.css';
import Home from '../Home';
import AccountOverview from '../AccountDetailes/AccountOverview';

const MainTabs: React.FC = () => {
  return (
    <IonTabs>
      {/* 1. Yahan decide hota hai ki kaunsa tab kaunsa page kholega */}
      <IonRouterOutlet>
        <Route exact path="/app/home">
          <Home/>
        </Route>
        <Route exact path="/app/account">
          <AccountOverview />
        </Route>
        {/* Jab baaki pages ban jayein toh yahan add karein */}
        {/* <Route exact path="/app/leaderboard"><Leaderboard /></Route> */}
        {/* <Route exact path="/app/payout"><Payout /></Route> */}
        
        {/* Default redirect agar koi sirf /app type kare */}
        <Route exact path="/app">
          <Redirect to="/app/home" />
        </Route>
      </IonRouterOutlet>

      {/* 2. Ye aapka fixed Bottom Bar hai */}
      <IonTabBar slot="bottom" className="custom-ionic-tab-bar">
        
        <IonTabButton tab="home" href="/app/home">
          <IonIcon icon={home} />
          <IonLabel>Home</IonLabel>
        </IonTabButton>

        <IonTabButton tab="account" href="/app/account">
          <IonIcon icon={personOutline} />
          <IonLabel>Account</IonLabel>
        </IonTabButton>

        {/* Center Floating Button */}
        <IonTabButton tab="add" href="/buy-challenge" className="center-fab-tab">
          <div className="center-fab-wrapper">
             <IonIcon icon={addOutline} />
          </div>
        </IonTabButton>

        <IonTabButton tab="leaderboard" href="/app/leaderboard">
          <IonIcon icon={ribbonOutline} />
          <IonLabel>Leader</IonLabel>
        </IonTabButton>

        <IonTabButton tab="payout" href="/app/payout">
          <IonIcon icon={cashOutline} />
          <IonLabel>Payout</IonLabel>
        </IonTabButton>

      </IonTabBar>
    </IonTabs>
  );
};

export default MainTabs;