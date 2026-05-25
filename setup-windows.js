const sql = require('mssql');

const config = {
    server: 'FOFIE\\SQLEXPRESS',
    database: 'master',
    options: {
        trustedConnection: true,
        encrypt: false,
        trustServerCertificate: true
    }
};

async function setupDatabase() {
    try {
        console.log('🔍 Connecting to FOFIE\\SQLEXPRESS with Windows Authentication...');
        const pool = await sql.connect(config);
        
        console.log('✅ Connected to master database');
        
        // Create database if it doesn't exist
        const result = await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SierraLeoneMarketplace')
            BEGIN
                CREATE DATABASE SierraLeoneMarketplace;
                SELECT 'Database created' as message;
            END
            ELSE
            BEGIN
                SELECT 'Database already exists' as message;
            END
        `);
        
        console.log(`📊 ${result.recordset[0].message}`);
        
        // Switch to SierraLeoneMarketplace database
        const dbConfig = {
            ...config,
            database: 'SierraLeoneMarketplace'
        };
        
        const dbPool = await sql.connect(dbConfig);
        
        // Create tables
        console.log('Creating tables...');
        
        await dbPool.request().query(`
            -- Users table
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
            CREATE TABLE Users (
                id INT IDENTITY(1,1) PRIMARY KEY,
                name NVARCHAR(100) NOT NULL,
                email NVARCHAR(100) UNIQUE NOT NULL,
                password NVARCHAR(255) NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            );

            -- Products table
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Products' AND xtype='U')
            CREATE TABLE Products (
                id INT IDENTITY(1,1) PRIMARY KEY,
                title NVARCHAR(200) NOT NULL,
                description NVARCHAR(MAX),
                price DECIMAL(10, 2) NOT NULL,
                image_url NVARCHAR(500),
                seller_id INT NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            );

            -- Services table
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Services' AND xtype='U')
            CREATE TABLE Services (
                id INT IDENTITY(1,1) PRIMARY KEY,
                title NVARCHAR(200) NOT NULL,
                description NVARCHAR(MAX),
                price DECIMAL(10, 2) NOT NULL,
                provider_id INT NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            );

            -- Messages table
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Messages' AND xtype='U')
            CREATE TABLE Messages (
                id INT IDENTITY(1,1) PRIMARY KEY,
                sender_id INT NOT NULL,
                receiver_id INT NOT NULL,
                message NVARCHAR(MAX) NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            );
        `);
        
        console.log('✅ Tables created successfully');
        
        // Verify tables
        const tables = await dbPool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
            ORDER BY TABLE_NAME
        `);
        
        console.log('\n📊 Tables in database:');
        tables.recordset.forEach(table => {
            console.log(`   - ${table.TABLE_NAME}`);
        });
        
        await dbPool.close();
        await pool.close();
        
        console.log('\n✅ Database setup complete!');
        console.log('You can now run: npm run dev');
        
    } catch (err) {
        console.error('❌ Error:', err);
    }
}

setupDatabase();