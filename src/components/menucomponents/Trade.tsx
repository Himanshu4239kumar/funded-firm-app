import React from 'react';
import { IonPage, IonContent } from '@ionic/react';

const Trade: React.FC = () => {
  return (
    <IonPage>
      <IonContent style={{ '--background': '#000', color: 'white', padding: '20px' }}>
        <h2>Live Trades (Coming Soon...)</h2>
        {/* Yahan hum balance aur live profit/loss banayenge */}
      </IonContent>
    </IonPage>
  );
};
export default Trade;