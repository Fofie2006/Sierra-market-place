const sql = require('mssql');

// Use your exact Windows username
const config = {
    server: 'FOFIE\\SQLEXPRESS',
    database: 'master',
    options: {
        trustedConnection: true,
        trustServerCertificate: true,
        encrypt: false,
        enableArithAbort: true,
        // Explicitly set authentication
        authentication: {
            type: 'ntlm',
            options: {
                userName: 'dell i7',  // Your username
                domain: 'fofie',       // Your domain
                password: ''            // Empty uses current session
            }
        }
    }
};

console.log('🔍 Testing connection with Windows Authentication...');
console.log('Server:', config.server);
console.log('Domain: fofie');
console.log('Username: dell i7');

async function test() {
    try {
        const pool = await sql.connect(config);
        console.log('✅ CONNECTION SUCCESSFUL!');
        
        const result = await pool.request().query('SELECT SYSTEM_USER as user, DB_NAME() as db');
        console.log('Connected as:', result.recordset[0].user);
        console.log('Database:', result.recordset[0].db);
        
        await pool.close();
    } catch (err) {
        console.log('❌ Connection failed:', err.message);
        
        // Try alternative method
        try {
            console.log('\n🔄 Trying alternative method...');
            const altConfig = {
                server: 'FOFIE\\SQLEXPRESS',
                database: 'master',
                options: {
                    trustedConnection: true,
                    trustServerCertificate: true,
                    encrypt: false
                }
            };
            const pool2 = await sql.connect(altConfig);
            console.log('✅ Alternative successful!');
            await pool2.close();
        } catch (err2) {
            console.log('❌ Alternative failed:', err2.message);
            
            // Try connection string
            try {
                console.log('\n🔄 Trying connection string...');
                const connStr = 'Server=FOFIE\\SQLEXPRESS;Database=master;Trusted_Connection=True;TrustServerCertificate=True;';
                const pool3 = await sql.connect(connStr);
                console.log('✅ Connection string successful!');
                await pool3.close();
            } catch (err3) {
                console.log('❌ Connection string failed:', err3.message);
            }
        }
    }
}

test();