import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FaTrashAlt } from 'react-icons/fa';
import Chart from 'chart.js/auto';
import ConfirmModal from '../../components/client/ConfirmModal';
import './CSS-S-Admin/Admin.css';

const PurchasesAdmin = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [purchases, setPurchases] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const chartRef = useRef(null);
    const chartInstance = useRef(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [purchaseToDelete, setPurchaseToDelete] = useState(null);

    const fetchData = async () => {
        try {
            const [purRes, statsRes] = await Promise.all([
                fetch('http://localhost:8080/purchases'),
                fetch('http://localhost:8080/purchases/stats')
            ]);
            if (purRes.ok && statsRes.ok) {
                const purData = await purRes.json();
                const statsData = await statsRes.json();
                setPurchases(purData);
                setStats(statsData);
            }
        } catch (error) {
            console.error('Error fetching purchase data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPurchases = purchases.filter(p => {
        const titleMatch = typeof p.courseTitle === 'object' 
            ? Object.values(p.courseTitle).some(val => val?.toLowerCase().includes(searchTerm.toLowerCase()))
            : p.courseTitle?.toLowerCase().includes(searchTerm.toLowerCase());
            
        return p.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               p.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               titleMatch ||
               p.price?.toString().includes(searchTerm);
    });

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteClick = (purchase) => {
        setPurchaseToDelete(purchase);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!purchaseToDelete) return;
        try {
            const response = await fetch(`http://localhost:8080/purchases/${purchaseToDelete._id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                fetchData(); // Refresh table and stats
                setShowDeleteModal(false);
                setPurchaseToDelete(null);
            }
        } catch (error) {
            console.error('Error deleting purchase:', error);
        }
    };

    useEffect(() => {
        if (stats && chartRef.current) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            const months = Object.keys(stats.chartData);
            const data = Object.values(stats.chartData);

            chartInstance.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [{
                        label: t('admin.earnings', { defaultValue: 'Qazanc ($)' }),
                        data: data,
                        backgroundColor: 'rgba(52, 152, 219, 0.6)',
                        borderColor: 'rgba(52, 152, 219, 1)',
                        borderWidth: 1,
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true }
                    },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }
    }, [stats]);

    if (loading) return <div id="admin"><p>{t('common.loading')}</p></div>;

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.sales', { defaultValue: 'Satışlar' })}</h2>
                    <p>{t('admin.salesDesc', { defaultValue: 'Platformada baş verən bütün alış-veriş əməliyyatları və ümumi qazanc.' })}</p>
                </div>
            </div>

            <div className="admin-stats-cards">
                <div className="admin-stat-card primary">
                    <h3>{t('admin.totalEarnings', { defaultValue: 'Ümumi Qazanc' })}</h3>
                    <p className="stat-value">${stats?.totalEarnings || 0}</p>
                </div>
                <div className="admin-stat-card info">
                    <h3>{t('admin.totalSales', { defaultValue: 'Cəmi Satış' })}</h3>
                    <p className="stat-value">{stats?.count || 0}</p>
                </div>
            </div>

            <div className="admin-chart-card">
                <h3>{t('admin.earningsChart', { defaultValue: 'Aylıq Qazanc Qrafiki' })}</h3>
                <div style={{ height: '300px' }}>
                    <canvas ref={chartRef}></canvas>
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchPurchase') || 'Satışlarda axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th>{t('admin.user', { defaultValue: 'İstifadəçi' })}</th>
                            <th>{t('admin.course', { defaultValue: 'Kurs' })}</th>
                            <th>{t('common.price', { defaultValue: 'Qiymət' })}</th>
                            <th>{t('admin.date', { defaultValue: 'Tarix' })}</th>
                            <th>{t('admin.actions', { defaultValue: 'Əməliyyat' })}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPurchases.map((p) => (
                            <tr key={p._id}>
                                <td>
                                    <strong 
                                        className="course-title-click"
                                        onClick={() => navigate('/73QmFV5$1cNlDzO!S6p9oWvXr8Kt2yG3JhU*AqIbR7dExP4gTfHnZsYwMeCaB0iL/adminusers', { state: { openUserId: p.userId } })}
                                    >
                                        {p.userName}
                                    </strong>
                                    <br />
                                    <small style={{ color: '#888' }}>{p.userEmail}</small>
                                </td>
                                <td>{typeof p.courseTitle === 'object' ? (p.courseTitle[i18n.language] || p.courseTitle.az || "") : p.courseTitle} (x{p.count || 1})</td>
                                <td>
                                    <span style={{ color: '#27ae60', fontWeight: 'bold' }}>
                                        ${p.price}
                                    </span>
                                </td>
                                <td>{new Date(p.date).toLocaleString()}</td>
                                <td>
                                    <button className="btn-delete" style={{ padding: '8px' }} onClick={() => handleDeleteClick(p)}>
                                        <FaTrashAlt />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <ConfirmModal 
                isOpen={showDeleteModal}
                title={t('admin.deleteConfirmTitle', { defaultValue: 'Satışı Silmək' })}
                message={
                    <span>
                        <strong style={{ color: '#1a1a2e' }}>{purchaseToDelete?.userName}</strong> 
                        {" adlı istifadəçiyə "}
                        <strong style={{ color: '#1a1a2e' }}>{purchaseToDelete?.price}$</strong> 
                        {" məbləğ geri qaytarılacaq. Silmək istədiyinizə əminsiniz?"}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
                confirmText="Bəli, sil və məbləği geri qaytar"
                cancelText="Xeyr, silmə"
            />
        </div>
    );
};

export default PurchasesAdmin;
