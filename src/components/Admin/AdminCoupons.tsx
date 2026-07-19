import React, { useEffect, useState } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonIcon, 
  useIonToast,
  IonSpinner
} from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { 
  menuOutline, 
  ticketOutline, 
  addCircleOutline, 
  calendarOutline,
  layersOutline
} from 'ionicons/icons';
import axios from 'axios';


import './AdminCoupons.css'; 

const AdminCoupons: React.FC = () => {
  const [presentToast] = useIonToast();
  
  // 🚨 Form States
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('');
  const [expiry, setExpiry] = useState('');
  const [size, setSize] = useState('0'); // '0' ka matlab All Accounts
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🚨 Data States
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = () => {
    setLoading(true);
    axios.get('https://backend-server-snowy.vercel.app/api/coupons/all')
      .then((res) => {
        setCoupons(res.data.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch Coupons Error:", err);
        setLoading(false);
      });
  };

  const handleCreateCoupon = async () => {
    if (!code || !discount || !expiry || !size) {
      presentToast({ message: 'Please fill all fields', duration: 2000, color: 'danger', position: 'top' });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        code: code,
        discountPercentage: Number(discount),
        expiryDate: expiry,
        applicableForSize: Number(size) // 0 means All Accounts
      };
      console.log(payload);

      await axios.post('https://backend-server-snowy.vercel.app/api/coupons/create', payload);
      
      presentToast({ message: 'Coupon Created Successfully!', duration: 2000, color: 'success', position: 'top' });
      
      // Form reset karo aur list update karo
      setCode('');
      setDiscount('');
      setExpiry('');
      setSize('0');
      fetchCoupons();

    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to create coupon';
      presentToast({ message: msg, duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openMenu = async () => {
    await menuController.open('admin-menu');
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const isExpired = (dateString: string) => {
    return new Date(dateString) < new Date();
  };

  return (
    <IonPage>
      <IonContent className="admin-page-bg">
        
        <div className="header-bar">
          <IonIcon icon={menuOutline} className="menu-btn" onClick={openMenu} />
          <div className="header-title">Manage Coupons</div>
        </div>

        <div className="dashboard-layout">
          
          {/* 📋 LEFT PANEL: ALL COUPONS TABLE */}
          <div className="left-panel">
            <div className="table-card">
              <div className="table-header">
                <IonIcon icon={layersOutline} style={{ color: '#38bdf8' }} />
                Active & Past Coupons
              </div>
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Discount</th>
                      <th>Valid For</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                          <IonSpinner name="crescent" color="primary" />
                        </td>
                      </tr>
                    ) : coupons.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                          No coupons found. Create your first coupon on the right!
                        </td>
                      </tr>
                    ) : (
                      coupons.map((c, index) => {
                        const expired = isExpired(c.expiryDate);
                        return (
                          <tr key={index}>
                            <td style={{ fontWeight: 'bold', color: '#fff', fontSize: '15px' }}>
                              <IonIcon icon={ticketOutline} style={{ color: '#fbbf24', marginRight: '8px' }} />
                              {c.code}
                            </td>
                            <td style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '15px' }}>
                              {c.discountPercentage}% OFF
                            </td>
                            <td>
                              {/* 🚨 NAYA SMART CHECK: Agar size missing hai, 0 hai, ya purani spelling hai, toh sabko 'ALL ACCOUNTS' dikhao */}
                              {(() => {
                                const size = c.applicableForSize || c.applicableforSize || 0;
                                return size === 0 ? (
                                  <span className="badge badge-purple">ALL ACCOUNTS</span>
                                ) : (
                                  <span className="badge badge-blue">{size / 1000}K Challenge</span>
                                );
                              })()}
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <IonIcon icon={calendarOutline} style={{ color: '#94a3b8' }}/> 
                                {formatDate(c.expiryDate)}
                              </div>
                            </td>
                            <td>
                              {expired || !c.isActive ? (
                                <span className="badge badge-red">EXPIRED</span>
                              ) : (
                                <span className="badge badge-green">ACTIVE</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 🛠️ RIGHT PANEL: CREATE COUPON FORM */}
          <div className="right-panel">
            <div className="form-card">
              <div className="form-title">
                <IonIcon icon={addCircleOutline} />
                Create New Coupon
              </div>
              
              <div className="input-group">
                <label>Coupon Code</label>
                <input 
                  type="text" 
                  className="custom-input" 
                  placeholder="e.g. SUMMER20" 
                  value={code} 
                  onChange={(e) => setCode(e.target.value.toUpperCase())} 
                />
              </div>
              
              <div className="input-group">
                <label>Discount Percentage (%)</label>
                <input 
                  type="number" 
                  className="custom-input" 
                  placeholder="e.g. 20" 
                  value={discount} 
                  onChange={(e) => setDiscount(e.target.value)} 
                />
              </div>

              <div className="input-group">
                <label>Expiry Date</label>
                <input 
                  type="date" 
                  className="custom-input" 
                  value={expiry} 
                  onChange={(e) => setExpiry(e.target.value)} 
                />
              </div>

              <div className="input-group">
                <label>Valid For (Account Size)</label>
                <select className="custom-input" value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="0">ALL ACCOUNTS</option> 
                  <option value="5000">5K Account</option>
                  <option value="10000">10K Account</option>
                </select>
              </div>

              <button className="submit-btn" onClick={handleCreateCoupon} disabled={isSubmitting}>
                {isSubmitting ? <IonSpinner name="crescent" /> : 'Generate Coupon'}
              </button>
            </div>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminCoupons;