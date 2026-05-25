const sql = require('mssql');

const config = {
    user: 'sa',
    password: 'YourStrongPassword123',
    server: 'FOFIE\\SQLEXPRESS',
    database: 'master',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function setup() {
    try {
        console.log('🔧 Setting up database...');
        const pool = await sql.connect(config);
        
        // Create database
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SierraLeoneMarketplace')
            BEGIN
                CREATE DATABASE SierraLeoneMarketplace;
                PRINT 'Database created';
            END
        `);
        console.log('✅ Database SierraLeoneMarketplace ready');
        
        // Switch to the new database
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

setup();