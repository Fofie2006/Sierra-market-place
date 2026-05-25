const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'YourStrongPassword123',
    server: process.env.DB_SERVER || 'FOFIE\\SQLEXPRESS',
    database: process.env.DB_NAME || 'SierraLeoneMarketplace',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function setupTables() {
    try {
        console.log('Connecting to database...');
        const pool = await sql.connect(config);
        
        console.log('Creating tables...');
        
        // Create Users table
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
            CREATE TABLE Users (
                id INT IDENTITY(1,1) PRIMARY KEY,
                name NVARCHAR(100) NOT NULL,
                email NVARCHAR(100) UNIQUE NOT NULL,
                password NVARCHAR(255) NOT NULL,
                created_at DATETIME DEFAULT GETDATE()
            )
        `);
        console.log('✅ Users table created');

        // Create Products table
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Products' AND xtype='U')
            CREATE TABLE Products (
                id INT IDENTITY(1,1) PRIMARY KEY,
                title NVARCHAR(200) NOT NULL,
                description NVARCHAR(MAX),
                price DECIMAL(10, 2) NOT NULL,
                image_url NVARCHAR(500),
                seller_id INT NOT NULL,
                category NVARCHAR(50),
                location NVARCHAR(100),
                condition NVARCHAR(50),
                created_at DATETIME DEFAULT GETDATE(),
                FOREIGN KEY (seller_id) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Products table created');

        // Create Services table
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Services' AND xtype='U')
            CREATE TABLE Services (
                id INT IDENTITY(1,1) PRIMARY KEY,
                title NVARCHAR(200) NOT NULL,
                description NVARCHAR(MAX),
                price DECIMAL(10, 2) NOT NULL,
                provider_id INT NOT NULL,
                category NVARCHAR(50),
                created_at DATETIME DEFAULT GETDATE(),
                FOREIGN KEY (provider_id) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Services table created');

        // Create Messages table
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Messages' AND xtype='U')
            CREATE TABLE Messages (
                id INT IDENTITY(1,1) PRIMARY KEY,
                sender_id INT NOT NULL,
                receiver_id INT NOT NULL,
                message NVARCHAR(MAX) NOT NULL,
                created_at DATETIME DEFAULT GETDATE(),
                FOREIGN KEY (sender_id) REFERENCES Users(id),
                FOREIGN KEY (receiver_id) REFERENCES Users(id)
            )
        `);
        console.log('✅ Messages table created');

        console.log('\n✅ All tables created successfully!');
        
        // Show all tables
        const tables = await pool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
        `);
        
        console.log('\n📊 Tables in database:');
        tables.recordset.forEach(table => {
            console.log(`   - ${table.TABLE_NAME}`);
        });

        await pool.close();
        
    } catch (err) {
        console.error('❌ Error:', err);
    }
}

setupTables();