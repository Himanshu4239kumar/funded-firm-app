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
  barChartOutline, 
  swapVerticalOutline, 
  timeOutline, 
  listOutline 
} from 'ionicons/icons';

// Tumhare alag-alag pages import honge yahan
import Terminal from './Terminal'; // Tumhara current Chart wala page
import Trade from './Trade';       // Naya Live Trade page (Balance/Equity wala)
import History from './History';   // Naya History page (Closed trades wala)
import Quotes from './Quotes';

const TerminalTabs: React.FC = () => {
  return (
    <IonTabs>
      <IonRouterOutlet>
        {/* 1. Quotes Tab (Abhi ke liye Chart par bhej dete hain) */}
        <Route exact path="/terminal/quotes">
          <Quotes/>
        </Route>

        {/* 2. Asli Chart Tab */}
        <Route exact path="/terminal/charts">
          <Terminal />
        </Route>

        {/* 3. Live Trade & Balance Tab */}
        <Route exact path="/terminal/trade">
          <Trade />
        </Route>

        {/* 4. History Tab */}
        <Route exact path="/terminal/history">
          <History />
        </Route>

        {/* Default Redirect: Agar koi sirf /terminal khele toh seedha Charts par jaye */}
        <Route exact path="/terminal">
          <Redirect to="/terminal/charts" />
        </Route>
      </IonRouterOutlet>

      {/* BOTTOM TAB BAR (MT5 Style) */}
      <IonTabBar slot="bottom" style={{ '--background': '#0a0a0a', borderTop: '1px solid #1f1f1f' }}>
        
        <IonTabButton tab="quotes" href="/terminal/quotes" style={{ '--color': '#808080', '--color-selected': '#00bfa5' }}>
          <IonIcon icon={swapVerticalOutline} />
          <IonLabel style={{ fontSize: '10px' }}>Quotes</IonLabel>
        </IonTabButton>

        <IonTabButton tab="charts" href="/terminal/charts" style={{ '--color': '#808080', '--color-selected': '#00bfa5' }}>
          <IonIcon icon={barChartOutline} />
          <IonLabel style={{ fontSize: '10px' }}>Charts</IonLabel>
        </IonTabButton>

        <IonTabButton tab="trade" href="/terminal/trade" style={{ '--color': '#808080', '--color-selected': '#00bfa5' }}>
          <IonIcon icon={timeOutline} />
          <IonLabel style={{ fontSize: '10px' }}>Trade</IonLabel>
        </IonTabButton>

        <IonTabButton tab="history" href="/terminal/history" style={{ '--color': '#808080', '--color-selected': '#00bfa5' }}>
          <IonIcon icon={listOutline} />
          <IonLabel style={{ fontSize: '10px' }}>History</IonLabel>
        </IonTabButton>

      </IonTabBar>
    </IonTabs>
  );
};

export default TerminalTabs;