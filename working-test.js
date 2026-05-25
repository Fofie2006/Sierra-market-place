const sql = require('mssql');

// This is the EXACT configuration that matches your working sqlcmd connection
const config = {
    server: 'FOFIE\\SQLEXPRESS',  // Your server name from sqlcmd
    database: 'master',            // Connect to master first
    options: {
        trustedConnection: true,    // Use Windows Authentication (same as -E flag in sqlcmd)
        encrypt: false,             // No encryption for local dev
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 30000,
        instanceName: 'SQLEXPRESS'  // Explicitly specify instance
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

console.log('🔍 Testing Node.js connection to SQL Server...');
console.log('Server:', config.server);
console.log('Authentication: Windows Authentication');
console.log('----------------------------------------');

async function testConnection() {
    try {
        // Try to connect
        const pool = await sql.connect(config);
        console.log('✅ CONNECTED TO SQL SERVER!');
        
        // Run a test query
        const result = await pool.request()
            .query('SELECT @@SERVERNAME as ServerName, SYSTEM_USER as UserName, DB_NAME() as DatabaseName');
        
        console.log('\n📊 Query Results:');
        console.log('   Server:', result.recordset[0].ServerName);
        console.log('   Connected as:', result.recordset[0].UserName);
        console.log('   Current Database:', result.recordset[0].DatabaseName);
        
        // Close connection
        await pool.close();
        console.log('\n✅ Test completed successfully!');
        
    } catch (err) {
        console.log('❌ CONNECTION FAILED!');
        console.log('Error Code:', err.code);
        console.log('Error Message:', err.message);
        console.log('\n💡 Troubleshooting:');
        console.log('1. Make sure mssql package is installed: npm install mssql');
        console.log('2. Check if the server name is exactly: FOFIE\\SQLEXPRESS');
        console.log('3. Try running as Administrator');
    }
}

testConnection();