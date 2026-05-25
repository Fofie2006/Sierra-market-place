const sql = require('mssql');
const bcrypt = require('bcrypt');
require('dotenv').config();

const config = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'YourStrongPassword123',
    server: process.env.DB_SERVER || 'FOFIE\\SQLEXPRESS',
    database: process.env.DB_NAME || 'master',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function setupDatabase() {
    try {
        console.log('Connecting to SQL Server...');
        const pool = await sql.connect(config);
        
        // Create database if not exists
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SierraLeoneMarketplace')
            BEGIN
                CREATE DATABASE SierraLeoneMarketplace;
                PRINT 'Database created';
            END
        `);
        console.log('✅ Database SierraLeoneMarketplace ready');
        
        // Switch to the database
        const dbConfig = {
            ...config,
            database: 'SierraLeoneMarketplace'
        };
        
        const dbPool = await sql.connect(dbConfig);
        
        // Create tables
        console.log('Creating tables...');
        
        // Users table
        await dbPool.request().query(`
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

        // Products table
        await dbPool.request().query(`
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

        // Services table
        await dbPool.request().query(`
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

        // Messages table
        await dbPool.request().query(`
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

        // Add sample user
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        await dbPool.request()
            .input('name', sql.NVarChar, 'Test User')
            .input('email', sql.NVarChar, 'test@example.com')
            .input('password', sql.NVarChar, hashedPassword)
            .query(`
                IF NOT EXISTS (SELECT * FROM Users WHERE email = 'test@example.com')
                BEGIN
                    INSERT INTO Users (name, email, password) VALUES (@name, @email, @password)
                END
            `);
        console.log('✅ Test user created (test@example.com / password123)');

        // Get user ID
        const userResult = await dbPool.request()
            .query(`SELECT id FROM Users WHERE email = 'test@example.com'`);
        const userId = userResult.recordset[0].id;

        // Add sample products
        const products = [
            ['iPhone 13 Pro Max', 'Latest Apple iPhone with amazing camera', 8500, 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=500', userId, 'Electronics', 'Freetown', 'New'],
            ['Toyota Corolla 2020', 'Well maintained, single owner', 65000, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=500', userId, 'Vehicles', 'Bo', 'Good'],
            ['3-Bedroom House', 'Spacious house in quiet neighborhood', 180000, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500', userId, 'Property', 'Makeni', 'Good'],
            ['Samsung 4K TV', '65-inch Smart TV with HDR', 3200, 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500', userId, 'Electronics', 'Kenema', 'New'],
        ];

        for (const product of products) {
            await dbPool.request()
                .input('title', sql.NVarChar, product[0])
                .input('description', sql.NVarChar, product[1])
                .input('price', sql.Decimal, product[2])
                .input('image_url', sql.NVarChar, product[3])
                .input('seller_id', sql.Int, product[4])
                .input('category', sql.NVarChar, product[5])
                .input('location', sql.NVarChar, product[6])
                .input('condition', sql.NVarChar, product[7])
                .query(`
                    INSERT INTO Products (title, description, price, image_url, seller_id, category, location, condition)
                    VALUES (@title, @description, @price, @image_url, @seller_id, @category, @location, @condition)
                `);
        }
        console.log('✅ Sample products added');

        // Add sample services
        const services = [
            ['Plumbing Services', 'Professional plumbing repair and installation', 50, userId, 'Services'],
            ['Electrical Services', 'Licensed electrician for all electrical work', 45, userId, 'Services'],
            ['Auto Mechanic', 'Expert car repair and maintenance', 60, userId, 'Services'],
            ['Private Tutoring', 'Qualified tutor for all subjects', 25, userId, 'Services'],
        ];

        for (const service of services) {
            await dbPool.request()
                .input('title', sql.NVarChar, service[0])
                .input('description', sql.NVarChar, service[1])
                .input('price', sql.Decimal, service[2])
                .input('provider_id', sql.Int, service[3])
                .input('category', sql.NVarChar, service[4])
                .query(`
                    INSERT INTO Services (title, description, price, provider_id, category)
                    VALUES (@title, @description, @price, @provider_id, @category)
                `);
        }
        console.log('✅ Sample services added');

        console.log('\n✅ Database setup complete!');
        console.log('\n📝 Login credentials:');
        console.log('   Email: test@example.com');
        console.log('   Password: password123');

        await dbPool.close();
        await pool.close();

    } catch (err) {
        console.error('❌ Error:', err);
    }
}

setupDatabase();