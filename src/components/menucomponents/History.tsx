import React from 'react';
import { IonPage, IonContent } from '@ionic/react';

const History: React.FC = () => {
  return (
    <IonPage>
      <IonContent style={{ '--background': '#000', color: 'white', padding: '20px' }}>
        <h2>Closed History (Coming Soon...)</h2>
        {/* Yahan hum purane profit/loss banayenge */}
      </IonContent>
    </IonPage>
  );
};
export default History;