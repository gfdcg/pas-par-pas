const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, 'test_output.txt');

function log(msg) {
    fs.appendFileSync(logFile, msg + '\n');
    console.log(msg);
}

log('Starting connection test...');

try {
    const db = require('./db');
    log('Module imported successfully.');

    db.query('SELECT 1').then(() => {
        log('SUCCESS: Connected to DB.');
        process.exit(0);
    }).catch(err => {
        log('ERROR: Connection failed: ' + err.message);
        process.exit(1);
    });
} catch (err) {
    log('FATAL: ' + err.message);
    process.exit(1);
}
