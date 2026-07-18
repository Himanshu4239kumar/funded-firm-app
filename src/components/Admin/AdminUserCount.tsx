import React, { useState, useEffect } from 'react';
import {
    IonPage,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonIcon,
    useIonToast,
    IonMenuButton,
    IonMenuToggle
} from '@ionic/react';
import { chevronBackOutline, personOutline, menuOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';

import { useHistory } from 'react-router-dom';
import axios from 'axios';
import './AdminUserCount.css'; // Styling file

const AdminUserCount: React.FC = () => {
    const history = useHistory();
    const [presentToast] = useIonToast();
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // API se Users ka Data Fetch karna
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('https://backend-server-snowy.vercel.app/api/auth/users', {
                }); // axios.get ('http://localhost:8090/api/auth/users')

                const data = Array.isArray(response.data) ? response.data : (response.data.users || []);
                if (data == data) {
                    console.log("Backend se aane wala Total Users Data:", data);
                    setUsers(data);
                }

            } catch (error) {
                console.error('Error fetching users:', error);
                presentToast({
                    message: 'Failed to load users data.',
                    duration: 1000,
                    color: 'danger',
                    position: 'top'
                });
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [presentToast]);


    return (
        <IonPage>
            {/* Header Section */}
            <IonHeader className="custom-header ion-no-border">
                <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
                    <IonButtons slot="start">
                        <button
                            onClick={() => menuController.open('admin-menu')}
                            style={{
                                background: 'transparent',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: '28px',
                                marginTop: '5px',
                                cursor: 'pointer',
                                paddingLeft: '10px'
                            }}
                        >
                            <IonIcon icon={menuOutline} />
                        </button>
                    </IonButtons>
                    <IonTitle className="header-title">Admin - Registered Users</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="admin-users-page" scrollY={true}>
                <div className="admin-users-container">

                    {/* Total Counter Box */}
                    <div className="admin-stats-row">
                        <div className="admin-stat-box">
                            <div className="stat-icon-title">
                                <IonIcon icon={personOutline} className="stat-icon" />
                                <p>Total Registered Users</p>
                            </div>
                            <h4>{loading ? '...' : users.length}</h4>
                        </div>
                    </div>

                    {/* Responsive Users Table */}
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>Name</th>
                                    <th>Mobile</th>
                                    <th>Email</th>
                                    <th>Permission</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#8b9bb4' }}>
                                            Loading users data...
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#8b9bb4' }}>
                                            No registered users found.
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user, index) => {
                                        // Permission Logic: Agar user active hai ya uska status block nahi hai
                                        // Aap apne backend property ke hisaab se check kar sakte ho (e.g., user.isActive)
                                        const isUserActive = user.isActive !== false;

                                        return (
                                            <tr key={user._id || index}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <strong>{user.firstName} {user.lastName}</strong>
                                                </td>
                                                <td>{user.username || 'N/A'}</td>
                                                <td className="email-col">{user.email}</td>
                                                <td>
                                                    <span className={`status-badge ${isUserActive ? 'status-active' : 'status-deactive'}`}>
                                                        {isUserActive ? 'Active' : 'Deactive'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                </div>
            </IonContent>
        </IonPage>
    );
};

export default AdminUserCount;