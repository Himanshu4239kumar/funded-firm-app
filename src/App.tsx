import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import axios from 'axios';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';

import Onboarding from './Public/Onboarding';
import Login from './Public/Login';
import Register from './Public/Register';

import Accounts from './components/challenges/Accounts';
import BillingDetails from './components/challenges/BillingDetails';
import PaymentPage from './components/challenges/PaymentPage';
import SideMenu from './components/menucomponents/SideMenu';
import TradingRules from './Public/TradingRules';

// NAYA IMPORT: Aapka tab wala main component
import MainTabs from './components/Layout/MainTabs';
import Leaderboard from './components/leaderboard/Leaderboard';
import PayoutRequest from './components/payouts/PayoutRequest';
import AdminPayouts from './components/Admin/AdminPayouts';
import AdminUserCount from './components/Admin/AdminUserCount';
import AdminMenu from './components/Admin/AdminMenu/AdminMenu';
import Terminal from './components/menucomponents/Terminal';
import TerminalTabs from './components/menucomponents/TerminalTabs';
import AdminTrades from './components/Admin/AdminTrades';
import CouponCodes from './components/menucomponents/couponCodes';
import AdminCoupons from './components/Admin/AdminCoupons';
import HelpSupport from './components/menucomponents/help&support/HelpSupport';
import AdminSupport from './components/Admin/AdminSupport';
import TermsAndConditions from './components/menucomponents/Terms & Conditions/TermsAndConditions';
import EditProfile from './components/menucomponents/profile/EditProfile';

axios.defaults.withCredentials = true;

setupIonicReact();

const App: React.FC = () => {
  // 👇 YAHAN HUMNE CONDITION LAGA DI (GitHub ke liye rasta set kar diya)
  const baseRasta = import.meta.env.PROD ? '/funded-firm-app/' : '/';

  return (
    <IonApp>
      {/* 👇 Yahan Router me 'basename' daal diya */}
      <IonReactRouter basename={baseRasta}>

        <SideMenu />
        <AdminMenu />

        <IonRouterOutlet id="main">
          {/* Default Route */}
          <Route exact path="/">
            <Redirect to="/onboarding" />
          </Route>

          {/* Public Pages (Without Tabs) */}
          <Route exact path="/onboarding">
            <Onboarding />
          </Route>
          <Route exact path="/login">
            <Login />
          </Route>
          <Route exact path="/register">
            <Register />
          </Route>

          {/* 🌟 TAB WALE PAGES (Home, Account, etc.) YAHAN HANDLE HONGE 🌟 */}
          <Route path="/app" component={MainTabs} />

          {/* Full Screen Private Pages (Without Tabs) */}
          <Route exact path="/buy-challenge">
            <Accounts />
          </Route>
          <Route exact path="/billing">
            <BillingDetails />
          </Route>
          <Route exact path="/payment">
            <PaymentPage />
          </Route>
          <Route exact path="/trading-rules">
            <TradingRules />
          </Route>
          <Route exact path="/couponcodes">
            <CouponCodes />
          </Route>
          <Route exact path="/helpsupport">
            <HelpSupport/>
          </Route>
          <Route exact path="/terms">
            <TermsAndConditions/>
          </Route>
          <Route exact path="/editprofile">
            <EditProfile/>
          </Route>
          <Route exact path="/request-payout">
            <PayoutRequest />
          </Route>
          <Route exact path="/admin/payouts">
            <AdminPayouts />
          </Route>
          <Route exact path="/admin/users">
            <AdminUserCount />
          </Route>
          <Route exact path="/admin/trades">
            <AdminTrades/>
          </Route>
          <Route exact path="/admin/coupons">
            <AdminCoupons/>
          </Route>
          <Route exact path="/admin/support">
            <AdminSupport/>
          </Route>
          {/* 🌟 TERMINAL TAB WALE PAGES YAHAN HANDLE HONGE 🌟 */}
          <Route path="/terminal" component={TerminalTabs} />
          
        </IonRouterOutlet>

      </IonReactRouter>
    </IonApp>
  );
};

export default App;