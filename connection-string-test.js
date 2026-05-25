const sql = require('mssql');

// Try different connection string formats
const connections = [
    {
        name: 'Connection String with Integrated Security',
        connectionString: 'Server=FOFIE\\SQLEXPRESS;Database=SierraLeoneMarketplace;Trusted_Connection=True;TrustServerCertificate=True;'
    },
    {
        name: 'Connection String with master DB',
        connectionString: 'Server=FOFIE\\SQLEXPRESS;Database=master;Trusted_Connection=True;TrustServerCertificate=True;'
    },
    {
        name: 'Object config with integratedSecurity',
        config: {
            server: 'FOFIE\\SQLEXPRESS',
            database: 'master',
            options: {
                trustedConnection: true,
                integratedSecurity: true,
                trustServerCertificate: true,
                encrypt: false
            }
        }
    }
];

async function testConnections() {
    for (const conn of connections) {
        try {
            console.log(`\n🔄 Testing: ${conn.name}`);
            
            let pool;
            if (conn.connectionString) {
                pool = await sql.connect(conn.connectionString);
            } else {
                pool = await sql.connect(conn.config);
            }
            
            const result = await pool.request().query('SELECT SYSTEM_USER as user');
            console.log('✅ SUCCESS!');
            console.log('Connected as:', result.recordset[0].user);
            await pool.close();
        } catch (err) {
            console.log('❌ Failed:', err.message);
        }
    }
}

testConnections();