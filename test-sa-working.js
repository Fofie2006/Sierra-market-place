const sql = require('mssql');

const config = {
    user: 'sa',
    password: 'YourStrongPassword123',
    server: 'FOFIE\\SQLEXPRESS',
    database: 'master',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        connectTimeout: 30000
    },
    port: 1433
};

console.log('🔍 Testing sa login...');
console.log('Server:', config.server);
console.log('User:', config.user);

async function test() {
    try {
        const pool = await sql.connect(config);
        console.log('✅ SA LOGIN SUCCESSFUL!');
        
        // Fixed query - don't use "user" as alias since it's a reserved keyword
        const result = await pool.request().query('SELECT SYSTEM_USER as current_user, DB_NAME() as current_db, @@VERSION as sql_version');
        console.log('Connected as:', result.recordset[0].current_user);
        console.log('Database:', result.recordset[0].current_db);
        console.log('SQL Server:', result.recordset[0].sql_version.substring(0, 50) + '...');
        
        await pool.close();
    } catch (err) {
        console.log('❌ SA login failed:', err.message);
    }
}

test();