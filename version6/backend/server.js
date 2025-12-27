const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const courseRoutes = require('./routes/courses');
const eventRoutes = require('./routes/events');
const buildingRoutes = require('./routes/buildings');
const navigationRoutes = require('./routes/navigation');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api/courses', courseRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/navigation', navigationRoutes);

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'NYCU Campus System',
        features: ['活動查詢', '課程查詢', '建築查詢', '系所導航']
    });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════╗
║   🎓 NYCU 校園查詢系統                 ║
║   📍 http://localhost:${PORT}           ║
╠═══════════════════════════════════════╣
║   ✓ 活動查詢（含地圖點擊）             ║
║   ✓ 課程查詢（已修正bug）              ║
║   ✓ 建築查詢（含地圖點擊）             ║
║   ✓ 系所導航（Dijkstra演算法）         ║
╚═══════════════════════════════════════╝
    `);
});
