const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const DB_PATH = path.join(__dirname, 'campus.db');

if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('已刪除舊資料庫');
}

const db = new sqlite3.Database(DB_PATH);

function createTables() {
    return new Promise((resolve) => {
        db.serialize(() => {
            db.run(`CREATE TABLE courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                學院 TEXT, 系所 TEXT, 學期別 TEXT, 課號 TEXT,
                永久課號 TEXT, 摘要 TEXT, 課程名稱 TEXT,
                英文課程名稱 TEXT, 人數上限 INTEGER, 修課人數 INTEGER,
                上課時間及教室 TEXT, 學分 REAL, 時數 REAL,
                開課教師 TEXT, 選別 TEXT
            )`);
            
            db.run(`CREATE TABLE events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                標題 TEXT, 時間 TEXT, 地點 TEXT, 連結 TEXT
            )`);
            
            db.run(`CREATE TABLE faculties (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                系所 TEXT, 教師姓名 TEXT
            )`);
            
            db.run(`CREATE TABLE dept_buildings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                系所名稱 TEXT, 系館建築 TEXT
            )`);
            
            db.run(`CREATE TABLE buildings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE, lon REAL, lat REAL
            )`);
            
            db.run(`CREATE TABLE roads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                start_lat REAL, start_long REAL,
                end_lat REAL, end_long REAL
            )`);
            
            db.run(`CREATE TABLE spots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT, osm_id TEXT, lat REAL, lon REAL
            )`, resolve);
        });
    });
}

function importCSV(tableName, csvPath) {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(csvPath)
            .pipe(csv())
            .on('data', (data) => {
                const clean = {};
                for (let key in data) {
                    clean[key.replace(/^\ufeff/, '').trim()] = data[key];
                }
                results.push(clean);
            })
            .on('end', () => {
                if (results.length === 0) { resolve(); return; }
                const columns = Object.keys(results[0]);
                const placeholders = columns.map(() => '?').join(',');
                const sql = `INSERT INTO ${tableName} (${columns.join(',')}) VALUES (${placeholders})`;
                const stmt = db.prepare(sql);
                let count = 0;
                results.forEach((row) => {
                    stmt.run(Object.values(row), (err) => {
                        if (!err) count++;
                    });
                });
                stmt.finalize(() => {
                    console.log(`✓ ${tableName}: ${count} 筆`);
                    resolve();
                });
            })
            .on('error', reject);
    });
}

async function init() {
    console.log('初始化資料庫...\n');
    await createTables();
    console.log('✓ 資料表已建立\n');
    console.log('匯入 CSV...');
    await importCSV('courses', path.join(__dirname, '../data/courses.csv'));
    await importCSV('events', path.join(__dirname, '../data/events.csv'));
    await importCSV('faculties', path.join(__dirname, '../data/faculties.csv'));
    await importCSV('dept_buildings', path.join(__dirname, '../data/dept_buildings.csv'));
    await importCSV('buildings', path.join(__dirname, '../data/buildings.csv'));
    await importCSV('roads', path.join(__dirname, '../data/roads.csv'));
    await importCSV('spots', path.join(__dirname, '../data/spots.csv'));
    console.log('\n✅ 完成！');
    setTimeout(() => db.close(() => process.exit(0)), 1000);
}

init().catch(console.error);
