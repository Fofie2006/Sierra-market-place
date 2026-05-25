const sql = require('mssql');
require('dotenv').config();

// Use sa authentication (which we know works)
const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'YourStrongPassword123',
    server: process.env.DB_SERVER || 'FOFIE\\SQLEXPRESS',
    database: process.env.DB_NAME || 'SierraLeoneMarketplace',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 30000,
        requestTimeout: 30000
    },
    port: parseInt(process.env.DB_PORT) || 1433,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let pool = null;

const connectDB = async () => {
    try {
        console.log('🔄 Connecting to SQL Server with sa account...');
        console.log(`Server: ${config.server}`);
        console.log(`Database: ${config.database}`);
        console.log(`User: ${config.user}`);
        
        pool = await sql.connect(config);
        
        // Test the connection
        const result = await pool.request()
            .query('SELECT @@SERVERNAME as server_name, SYSTEM_USER as user_name, DB_NAME() as db_name');
        
        console.log('✅ Connected successfully!');
        console.log(`📊 Server: ${result.recordset[0].server_name}`);
        console.log(`📊 Connected as: ${result.recordset[0].user_name}`);
        console.log(`📊 Database: ${result.recordset[0].db_name}`);
        
        return pool;
    } catch (err) {
        console.error('❌ Database connection failed:');
        console.error('Error:', err.message);
        console.error('Code:', err.code);
        throw err;
    }
};

const getPool = () => {
    if (!pool) {
        throw new Error('Database not initialized. Call connectDB first.');
    }
    return pool;
};

module.exports = { connectDB, getPool, sql };