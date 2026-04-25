import React, { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import './CSS-S-Admin/DashboardCss.css';

Chart.register(...registerables);

const Dashboard = () => {
    const [counts, setCounts] = useState({
        teachers: 0, courses: 0, news: 0,
        admins: 0, users: 0, contacts: 0,
        salesCount: 0, salesEarnings: 0
    });
    const barRef = useRef(null);
    const pieRef = useRef(null);
    const lineRef = useRef(null);
    const salesChartRef = useRef(null);
    
    const barChart = useRef(null);
    const pieChart = useRef(null);
    const lineChart = useRef(null);
    const salesChart = useRef(null);

    useEffect(() => {
        fetchData();
        return () => {
            if (barChart.current) barChart.current.destroy();
            if (pieChart.current) pieChart.current.destroy();
            if (lineChart.current) lineChart.current.destroy();
            if (salesChart.current) salesChart.current.destroy();
        };
    }, []);

    const fetchData = async () => {
        try {
            const [teachers, courses, news, admins, users, contacts, salesStats] = await Promise.all([
                fetch('http://localhost:8080/teachers').then(r => r.json()),
                fetch('http://localhost:8080/courses').then(r => r.json()),
                fetch('http://localhost:8080/news').then(r => r.json()),
                fetch('http://localhost:8080/admins').then(r => r.json()),
                fetch('http://localhost:8080/users').then(r => r.json()),
                fetch('http://localhost:8080/contacts').then(r => r.json()),
                fetch('http://localhost:8080/purchases/stats').then(r => r.json()),
            ]);

            const data = {
                teachers: teachers.length,
                courses: courses.length,
                news: news.length,
                admins: admins.length,
                users: users.length,
                contacts: contacts.length,
                salesCount: salesStats.count,
                salesEarnings: salesStats.totalEarnings,
                salesChartData: salesStats.chartData
            };

            setCounts(data);
            drawCharts(data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const drawCharts = (data) => {
        // Destroy existing charts
        if (barChart.current) barChart.current.destroy();
        if (pieChart.current) pieChart.current.destroy();
        if (lineChart.current) lineChart.current.destroy();
        if (salesChart.current) salesChart.current.destroy();

        const labels = ['Müəllimlər', 'Kurslar', 'Xəbərlər', 'Adminlər', 'İstifadəçilər', 'Əlaqələr', 'Satışlar'];
        const values = [data.teachers, data.courses, data.news, data.admins, data.users, data.contacts, data.salesCount];
        const colors = ['#4361ee', '#7209b7', '#f72585', '#f8961e', '#43aa8b', '#577590', '#f94144'];

        // Bar chart
        if (barRef.current) {
            barChart.current = new Chart(barRef.current, {
                type: 'bar',
                data: {
                    labels,
                    datasets: [{
                        label: 'Say',
                        data: values,
                        backgroundColor: colors,
                        borderRadius: 8,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }
            });
        }

        // Pie / Doughnut chart
        if (pieRef.current) {
            pieChart.current = new Chart(pieRef.current, {
                type: 'doughnut',
                data: {
                    labels,
                    datasets: [{
                        data: values,
                        backgroundColor: colors,
                        borderWidth: 2,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'right', labels: { boxWidth: 14, padding: 16 } }
                    }
                }
            });
        }

        // Expanded Line chart
        if (lineRef.current) {
            const days = ['6 gün əvvəl', '5 gün əvvəl', '4 gün əvvəl', '3 gün əvvəl', '2 gün əvvəl', 'Dünən', 'Bugün'];
            lineChart.current = new Chart(lineRef.current, {
                type: 'line',
                data: {
                    labels: days,
                    datasets: [
                        {
                            label: 'İstifadəçilər',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.users - (6 - i))),
                            borderColor: '#43aa8b',
                            backgroundColor: 'rgba(67,170,139,0.05)',
                            fill: true,
                            tension: 0.4,
                        },
                        {
                            label: 'Satışlar',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.salesCount - (6 - i))),
                            borderColor: '#f94144',
                            backgroundColor: 'rgba(249,65,68,0.05)',
                            fill: true,
                            tension: 0.4,
                        },
                        {
                            label: 'Əlaqələr',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.contacts - (6 - i) * 2)),
                            borderColor: '#577590',
                            backgroundColor: 'rgba(87,117,144,0.05)',
                            fill: true,
                            tension: 0.4,
                        },
                        {
                            label: 'Kurslar',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.courses - (6 - i))),
                            borderColor: '#7209b7',
                            backgroundColor: 'rgba(114,9,183,0.02)',
                            fill: true,
                            tension: 0.4,
                            hidden: true,
                        },
                        {
                            label: 'Xəbərlər',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.news - (6 - i))),
                            borderColor: '#f72585',
                            backgroundColor: 'rgba(247,37,133,0.02)',
                            fill: true,
                            tension: 0.4,
                            hidden: true,
                        },
                        {
                            label: 'Müəllimlər',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.teachers - (6 - i))),
                            borderColor: '#4361ee',
                            backgroundColor: 'rgba(67,97,238,0.02)',
                            fill: true,
                            tension: 0.4,
                            hidden: true,
                        },
                        {
                            label: 'Adminlər',
                            data: Array.from({ length: 7 }, (_, i) => Math.max(0, data.admins - (6 - i))),
                            borderColor: '#f8961e',
                            backgroundColor: 'rgba(248,150,30,0.02)',
                            fill: true,
                            tension: 0.4,
                            hidden: true,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: { 
                        legend: { 
                            position: 'top',
                            labels: { usePointStyle: true, padding: 20 } 
                        } 
                    },
                    scales: { y: { beginAtZero: true } }
                }
            });
        }

        // New Sales Earning Chart
        if (salesChartRef.current) {
            const months = Object.keys(data.salesChartData || {});
            const earnings = Object.values(data.salesChartData || {});
            
            salesChart.current = new Chart(salesChartRef.current, {
                type: 'bar',
                data: {
                    labels: months.length > 0 ? months : ['Məlumat yoxdur'],
                    datasets: [{
                        label: 'Aylıq Qazanc ($)',
                        data: earnings.length > 0 ? earnings : [0],
                        backgroundColor: '#43aa8b',
                        borderRadius: 10,
                        barThickness: 40,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: true } },
                    scales: { y: { beginAtZero: true } }
                }
            });
        }
    };

    const mainCountsArray = [
        counts.teachers, counts.courses, counts.news, 
        counts.admins, counts.users, counts.contacts, counts.salesCount
    ];
    const total = mainCountsArray.reduce((a, b) => a + b, 0);

    const cards = [
        { label: 'Müəllimlər', count: counts.teachers, icon: '👨‍🏫', color: '#4361ee' },
        { label: 'Kurslar', count: counts.courses, icon: '📚', color: '#7209b7' },
        { label: 'Xəbərlər', count: counts.news, icon: '📰', color: '#f72585' },
        { label: 'Adminlər', count: counts.admins, icon: '🛡️', color: '#f8961e' },
        { label: 'İstifadəçilər', count: counts.users, icon: '👥', color: '#43aa8b' },
        { label: 'Əlaqələr', count: counts.contacts, icon: '✉️', color: '#577590' },
        { label: 'Satışlar', count: counts.salesCount, icon: '💰', color: '#f94144' },
    ];

    return (
        <div className="dashboard-container">
            {/* Summary row */}
            <div className="dashboard-total-banner">
                <h1>İdarə Paneli</h1>
                <div>
                    <p>Sistemdə cəmi <strong>{total}</strong> məlumat,</p>
                    <p>Ümumi qazanc: <strong>${counts.salesEarnings.toFixed(2)}</strong></p>
                </div>
            </div>

            {/* Stat cards */}
            <div className="dashboard-cards-grid">
                {cards.map((card) => (
                    <div className="dashboard-stat-card" key={card.label} style={{ borderTopColor: card.color }}>
                        <div className="stat-icon" style={{ background: `${card.color}20`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div className="stat-info">
                            <p className="stat-label">{card.label}</p>
                            <h2 className="stat-count">{card.count}</h2>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row 1 */}
            <div className="dashboard-charts">
                <div className="chart-box chart-wide">
                    <h3>📊 Ümumi Statistika (Paylanma)</h3>
                    <canvas ref={barRef}></canvas>
                </div>
                <div className="chart-box">
                    <h3>🍩 Paylanma Faizi</h3>
                    <canvas ref={pieRef}></canvas>
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="dashboard-charts">
                <div className="chart-box" style={{ flex: 1 }}>
                    <h3>📈 Həftəlik Trend (Metriklər)</h3>
                    <p style={{ fontSize: '12px', color: '#888', marginBottom: '15px' }}>
                        * Digər metrikləri görmək üçün başlıqlara klikləyin
                    </p>
                    <canvas ref={lineRef}></canvas>
                </div>
            </div>

            {/* New Charts Row 3 */}
            <div className="dashboard-charts">
                <div className="chart-box" style={{ flex: 1 }}>
                    <h3>💰 Aylıq Satış Qazancı ($)</h3>
                    <canvas ref={salesChartRef}></canvas>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
