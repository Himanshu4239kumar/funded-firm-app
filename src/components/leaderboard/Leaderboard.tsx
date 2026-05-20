// src/components/Leaderboard.tsx
import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonIcon, IonSpinner } from '@ionic/react';
import { menuOutline, trophyOutline, trendingUpOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import './Leaderboard.css';
import { useSelector } from 'react-redux';

import { useHistory } from "react-router-dom";

// --- DUMMY DATA (No Backend API Needed) ---
const DUMMY_LEADERBOARD_DATA = {
  podium: [
    { rank: 2, name: "Atharv Phad...", initials: "AP", profit: 12288.10, avatarColor: "#ffffff" },
    { rank: 1, name: "Abhishek Bh...", initials: "AB", profit: 14809.57, avatarColor: "#facc15" },
    { rank: 3, name: "Sachin Tomar", initials: "ST", profit: 9653.32, avatarColor: "#d97706" }
  ],
  payoutLeader: {
    name: "Abhishek kumar",
    accountSize: "$100000",
    percentage: "22.15%"
  },
  accountsInProfit: [
    { rank: 1, name: "Kuma...", initials: "KM", size: 100000, profit: 81760.53, percentage: 81.76, type: "Challenge", sizeLabel: "100K" },
    { rank: 2, name: "Harsh ...", initials: "HD", size: 25000, profit: 24741.74, percentage: 98.97, type: "Real", sizeLabel: "25K" },
    { rank: 3, name: "Veda...", initials: "VC", size: 100000, profit: 17066.00, percentage: 17.07, type: "Challenge", sizeLabel: "100K" },
    { rank: 4, name: "Deepak..", initials: "DG", size: 100000, profit: 6871.01, percentage: 6.87, type: "Instant", sizeLabel: "100K" },
    { rank: 5, name: "Arpita ...", initials: "AK", size: 100000, profit: 6861.30, percentage: 6.86, type: "Challenge", sizeLabel: "100K" },
    { rank: 6, name: "Parde...", initials: "PY", size: 100000, profit: 5350.49, percentage: 5.35, type: "Real", sizeLabel: "100K" },
    { rank: 7, name: "Prane...", initials: "PD", size: 100000, profit: 4970.94, percentage: 4.97, type: "Challenge", sizeLabel: "100K" },
    { rank: 8, name: "Ravin...", initials: "RK", size: 100000, profit: 4026.60, percentage: 4.03, type: "Instant", sizeLabel: "100K" },
    { rank: 9, name: "Faizan...", initials: "FM", size: 50000, profit: 3520.84, percentage: 7.04, type: "Challenge", sizeLabel: "50K" },
    { rank: 10, name: "Right T..", initials: "RT", size: 50000, profit: 3455.30, percentage: 6.91, type: "Real", sizeLabel: "50K" }
  ]
};

const Leaderboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const history=useHistory();
  
  // Filters State
  const [activeType, setActiveType] = useState('All');
  const [activeSize, setActiveSize] = useState('All');

  const types = ['All', 'Challenge', 'Real', 'Instant'];
  const sizes = ['All', '$5K', '$10K', '$15K', '$25K', '$50K', '$100K'];
  //  const { user: currentUser } = useSelector((state: any) => state.auth);
  // //  console.log(currentUser);
  // useEffect(()=>{
  //   if(!currentUser)
  //   {
  //     history.push("/login");
  //   }
  // else if(currentUser.roles[0]!="ROLE-ADMIN"){
  //   history.push('/app/home');
  //   console.log(currentUser);
  // }
  //   else{
  //     console.log(currentUser);
  //   }
  // },[])

  useEffect(() => {
    // Bina API ke loader ka effect dene ke liye 500ms ka timeout
    setTimeout(() => {
      setData(DUMMY_LEADERBOARD_DATA);
      setLoading(false);
    }, 500);
  }, []);

  const filteredList = data?.accountsInProfit.filter((user: any) => {
    const matchesType = activeType === 'All' || user.type === activeType;
    const cleanSizeLabel = activeSize.replace('$', '');
    const matchesSize = activeSize === 'All' || user.sizeLabel === cleanSizeLabel;
    return matchesType && matchesSize;
  });

  if (loading) {
    return <IonPage><IonContent className="leader-page"><div className="loader-box"><IonSpinner color="success"/></div></IonContent></IonPage>;
  }

  const rank2 = data?.podium.find((p: any) => p.rank === 2);
  const rank1 = data?.podium.find((p: any) => p.rank === 1);
  const rank3 = data?.podium.find((p: any) => p.rank === 3);

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button className="header-icon-btn" onClick={() => menuController.open('main-menu')}>
              <IonIcon icon={menuOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title" style={{ textAlign: 'center' }}>Leaderboard</IonTitle>
          <div slot="end" style={{ width: '40px' }}></div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="leader-page" scrollY={true}>
        
        {/* === PODIUM SECTION === */}
        <div className="podium-container">
          {rank2 && (
            <div className="podium-user rank-2-wrapper">
              <div className="avatar-circle" style={{ borderColor: rank2.avatarColor }}>{rank2.initials}</div>
              <h4 className="user-name">{rank2.name}</h4>
              <p className="profit-text green-txt">${rank2.profit.toLocaleString()}</p>
              <div className="podium-block rank-2">2</div>
            </div>
          )}

          {rank1 && (
            <div className="podium-user rank-1-wrapper">
              <IonIcon icon={trophyOutline} className="crown-gold" />
              <div className="avatar-circle active-crown" style={{ borderColor: rank1.avatarColor }}>{rank1.initials}</div>
              <h4 className="user-name">{rank1.name}</h4>
              <p className="profit-text green-txt">${rank1.profit.toLocaleString()}</p>
              <div className="podium-block rank-1">1</div>
            </div>
          )}

          {rank3 && (
            <div className="podium-user rank-3-wrapper">
              <div className="avatar-circle" style={{ borderColor: rank3.avatarColor }}>{rank3.initials}</div>
              <h4 className="user-name">{rank3.name}</h4>
              <p className="profit-text green-txt">${rank3.profit.toLocaleString()}</p>
              <div className="podium-block rank-3">3</div>
            </div>
          )}
        </div>

        {/* === PAYOUT LEADER CARD === */}
        <div className="payout-card">
          <div className="card-header-flex">
            <span className="payout-title-lbl"><IonIcon icon={trendingUpOutline} className="green-txt"/> PAYOUT LEADER</span>
            <span className="payout-pct-badge">{data?.payoutLeader.percentage}</span>
          </div>
          <h2 className="payout-usr-name">{data?.payoutLeader.name}</h2>
          <p className="payout-acc-size">{data?.payoutLeader.accountSize}</p>
        </div>

        {/* === FILTERS === */}
        <div className="filter-section">
          <h3 className="section-heading">Accounts In Profit</h3>
          
          <p className="filter-lbl">ACCOUNT TYPE</p>
          <div className="scroll-filter-row">
            {types.map(t => (
              <button key={t} className={`filter-btn ${activeType === t ? 'active' : ''}`} onClick={() => setActiveType(t)}>{t}</button>
            ))}
          </div>

          <p className="filter-lbl mt-2">ACCOUNT SIZE</p>
          <div className="scroll-filter-row">
            {sizes.map(s => (
              <button key={s} className={`filter-btn ${activeSize === s ? 'active' : ''}`} onClick={() => setActiveSize(s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* === TABLE HEADERS === */}
        <div className="table-header-labels">
          <span className="col-rank">RANK</span>
          <span className="col-user">USER</span>
          <span className="col-size">SIZE</span>
          <span className="col-profit">PROFIT</span>
        </div>

        {/* === MAIN LIST === */}
        <div className="leaders-list-container">
          {filteredList?.map((user: any) => (
            <div className="leader-row-card" key={user.rank}>
              
              <div className="col-rank">
                <span className={`rank-badge-num r-${user.rank}`}>{user.rank}</span>
              </div>

              <div className="col-user user-cell-flex">
                <div className={`row-avatar r-bg-${user.rank}`}>{user.initials}</div>
                <span className="row-name-txt">{user.name}</span>
              </div>

              <div className="col-size text-muted-lbl">
                ${user.size.toLocaleString()}
              </div>

              <div className="col-profit text-right-align">
                <div className="row-profit-val">+${user.profit.toLocaleString()}</div>
                <div className="row-profit-pct">{user.percentage}%</div>
              </div>

            </div>
          ))}

          {filteredList?.length === 0 && (
            <p className="no-data-msg">No accounts found.</p>
          )}
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Leaderboard;