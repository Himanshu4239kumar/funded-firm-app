
import { IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';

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

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';
import Onboarding from './Public/Onboarding';
import Login from './Public/Login';
import Register from './Public/Register';

import Home from './components/Home';
import Accounts from './components/challenges/Accounts';
import BillingDetails from './components/challenges/BillingDetails';
import PaymentPage from './components/challenges/PaymentPage';
import SideMenu from './components/menucomponents/SideMenu';
import TradingRules from './Public/TradingRules';
import AccountOverview from './components/AccountDetailes/AccountOverview';

setupIonicReact();

const App: React.FC = () => {
  return (
    <IonApp>
      <IonReactRouter>

        <SideMenu />
        <IonRouterOutlet id="main">
          <Route exact path="/">
            <Redirect to="/onboarding" />
          </Route>
          <Route exact path="/onboarding">
            <Onboarding />
          </Route>
          <Route exact path="/login">
            <Login />
          </Route>
          <Route exact path="/register">
            <Register />
          </Route>
          <Route exact path="/home">
            <Home />
          </Route>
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
          <Route exact path="/account">
            <AccountOverview />
          </Route>
        </IonRouterOutlet>

      </IonReactRouter>
    </IonApp>
  );
};

export default App;
