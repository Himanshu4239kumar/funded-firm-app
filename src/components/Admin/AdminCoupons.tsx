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
  layersOutline,
  trashOutline,
  createOutline,
  saveOutline,
  closeOutline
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

  // 🚨 Data & Edit States
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editExpiry, setEditExpiry] = useState<string>('');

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
        applicableForSize: Number(size),
        isActive: true // Default naya coupon active rahega
      };

      await axios.post('https://backend-server-snowy.vercel.app/api/coupons/create', payload);
      
      presentToast({ message: 'Coupon Created Successfully!', duration: 2000, color: 'success', position: 'top' });
      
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

  // 🚨 SOFT DELETE FUNCTION (DB se nahi hatega, sirf User ke liye disable hoga)
  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm("Are you sure you want to disable this coupon for users? (It will remain in your Admin list)")) return;
    
    try {
      // DELETE ki jagah PUT request bhej rahe hain isActive: false karne ke liye
      await axios.put(`https://backend-server-snowy.vercel.app/api/coupons/${id}`, { isActive: false });
      presentToast({ message: 'Coupon disabled for users!', duration: 2000, color: 'success', position: 'top' });
      fetchCoupons();
    } catch (error) {
      presentToast({ message: 'Failed to disable coupon', duration: 2000, color: 'danger', position: 'top' });
    }
  };

  // 🚨 EDIT FUNCTIONS
  const startEdit = (coupon: any) => {
    const id = coupon._id || coupon.id;
    setEditingId(id);
    
    const d = new Date(coupon.expiryDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    setEditExpiry(`${yyyy}-${mm}-${dd}`);
  };

  const handleUpdateExpiry = async (id: string) => {
    try {
      await axios.put(`https://backend-server-snowy.vercel.app/api/coupons/${id}`, { expiryDate: editExpiry });
      presentToast({ message: 'Expiry Date Updated!', duration: 2000, color: 'success', position: 'top' });
      setEditingId(null);
      fetchCoupons();
    } catch (error) {
      presentToast({ message: 'Failed to update coupon', duration: 2000, color: 'danger', position: 'top' });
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
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                          <IonSpinner name="crescent" color="primary" />
                        </td>
                      </tr>
                    ) : coupons.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                          No coupons found. Create your first coupon on the right!
                        </td>
                      </tr>
                    ) : (
                      coupons.map((c, index) => {
                        const expired = isExpired(c.expiryDate);
                        const rowId = c._id || c.id;
                        const isEditingThisRow = editingId === rowId;
                        
                        // Default true maano agar isActive undefiend ho database mein
                        const isActive = c.isActive !== false; 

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
                              {isEditingThisRow ? (
                                <input 
                                  type="date" 
                                  value={editExpiry} 
                                  onChange={(e) => setEditExpiry(e.target.value)}
                                  style={{ padding: '5px', borderRadius: '5px', background: '#1e293b', color: 'white', border: '1px solid #38bdf8', outline: 'none' }}
                                />
                              ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <IonIcon icon={calendarOutline} style={{ color: '#94a3b8' }}/> 
                                  {formatDate(c.expiryDate)}
                                </div>
                              )}
                            </td>
                            <td>
                              {/* 🚨 NAYA SMART STATUS LOGIC */}
                              {!isActive ? (
                                <span className="badge badge-red" style={{ background: '#7f1d1d' }}>DISABLED</span>
                              ) : expired ? (
                                <span className="badge badge-red">EXPIRED</span>
                              ) : (
                                <span className="badge badge-green">ACTIVE</span>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                {isEditingThisRow ? (
                                  <>
                                    <IonIcon icon={saveOutline} title="Save" style={{ color: '#22c55e', fontSize: '20px', cursor: 'pointer' }} onClick={() => handleUpdateExpiry(rowId)} />
                                    <IonIcon icon={closeOutline} title="Cancel" style={{ color: '#ef4444', fontSize: '22px', cursor: 'pointer' }} onClick={() => setEditingId(null)} />
                                  </>
                                ) : (
                                  <>
                                    <IonIcon icon={createOutline} title="Edit Expiry" style={{ color: '#38bdf8', fontSize: '20px', cursor: 'pointer' }} onClick={() => startEdit(c)} />
                                    {/* Agar pehle se disabled hai toh Trash icon hide kardo */}
                                    {isActive && (
                                      <IonIcon icon={trashOutline} title="Disable Coupon" style={{ color: '#ef4444', fontSize: '20px', cursor: 'pointer' }} onClick={() => handleDeleteCoupon(rowId)} />
                                    )}
                                  </>
                                )}
                              </div>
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