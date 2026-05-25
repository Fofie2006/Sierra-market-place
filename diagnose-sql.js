const { exec } = require('child_process');
const sql = require('mssql');
require('dotenv').config();

console.log('🔍 SQL Server Diagnostic Tool');
console.log('=============================\n');

// Check if SQL Server is running
exec('sc query MSSQLSERVER', (error, stdout) => {
    if (stdout.includes('RUNNING')) {
        console.log('✅ SQL Server (MSSQLSERVER) is running');
    } else {
        console.log('❌ SQL Server (MSSQLSERVER) is NOT running');
    }
});

exec('sc query MSSQL$SQLEXPRESS', (error, stdout) => {
    if (stdout.includes('RUNNING')) {
        console.log('✅ SQL Server Express (SQLEXPRESS) is running');
    } else {
        console.log('ℹ️  SQL Server Express not found or not running');
    }
});

// Test various connection methods
const connectionTests = [
    {
        name: 'Windows Auth - localhost',
        config: {
            server: 'localhost',
            database: 'master',
            options: {
                trustedConnection: true,
                trustServerCertificate: true,
                encrypt: false,
                connectTimeout: 5000
            }
        }
    },
    {
        name: 'Windows Auth - .',
        config: {
            server: '.',
            database: 'master',
            options: {
                trustedConnection: true,
                trustServerCertificate: true,
                encrypt: false,
                connectTimeout: 5000
            }
        }
    },
    {
        name: 'SQL Auth - sa@localhost',
        config: {
            user: 'sa',
            password: 'YourStrongPassword123',
            server: 'localhost',
            database: 'master',
            options: {
                encrypt: false,
                trustServerCertificate: true,
                connectTimeout: 5000
            }
        }
    },
    {
        name: 'SQL Auth - sa@.\\SQLEXPRESS',
        config: {
            user: 'sa',
            password: 'YourStrongPassword123',
            server: '.\\SQLEXPRESS',
            database: 'master',
            options: {
                encrypt: false,
                trustServerCertificate: true,
                connectTimeout: 5000
            }
        }
    }
];

async function runConnectionTests() {
    console.log('\n🔄 Testing connections...\n');
    
    for (const test of connectionTests) {
        try {
            console.log(`Testing: ${test.name}`);
            const pool = await sql.connect(test.config);
            const result = await pool.request().query('SELECT @@VERSION as version, SYSTEM_USER as user');
            console.log(`✅ SUCCESS - Connected as: ${result.recordset[0].user}`);
            await pool.close();
        } catch (err) {
            console.log(`❌ FAILED - ${err.message}`);
        }
        console.log('---');
    }
}

// Run tests after a short delay
setTimeout(() => {
    runConnectionTests().catch(console.error);
}, 1000);