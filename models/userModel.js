const { getPool, sql } = require('../config/db');
const bcrypt = require('bcrypt');

const User = {
    // Create a new user
    async create(userData) {
        const pool = getPool();
        const { name, email, password } = userData;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const result = await pool.request()
            .input('name', sql.NVarChar, name)
            .input('email', sql.NVarChar, email)
            .input('password', sql.NVarChar, hashedPassword)
            .query(`
                INSERT INTO Users (name, email, password)
                OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.created_at
                VALUES (@name, @email, @password)
            `);
        
        return result.recordset[0];
    },

    // Find user by email
    async findByEmail(email) {
        const pool = getPool();
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT * FROM Users WHERE email = @email');
        
        return result.recordset[0];
    },

    // Find user by ID
    async findById(id) {
        const pool = getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT id, name, email, created_at FROM Users WHERE id = @id');
        
        return result.recordset[0];
    },

    // Compare password
    async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
};

module.exports = User;