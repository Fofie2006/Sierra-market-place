const { getPool, sql } = require('../config/db');

const Service = {
    // Create a new service
    async create(serviceData) {
        const pool = getPool();
        const { title, description, price, provider_id } = serviceData;
        
        const result = await pool.request()
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal, price)
            .input('provider_id', sql.Int, provider_id)
            .query(`
                INSERT INTO Services (title, description, price, provider_id)
                OUTPUT INSERTED.*
                VALUES (@title, @description, @price, @provider_id)
            `);
        
        return result.recordset[0];
    },

    // Get all services
    async findAll() {
        const pool = getPool();
        const result = await pool.request()
            .query(`
                SELECT s.*, u.name as provider_name, u.email as provider_email 
                FROM Services s
                JOIN Users u ON s.provider_id = u.id
                ORDER BY s.created_at DESC
            `);
        
        return result.recordset;
    },

    // Get service by ID
    async findById(id) {
        const pool = getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query(`
                SELECT s.*, u.name as provider_name, u.email as provider_email 
                FROM Services s
                JOIN Users u ON s.provider_id = u.id
                WHERE s.id = @id
            `);
        
        return result.recordset[0];
    },

    // Update service
    async update(id, serviceData) {
        const pool = getPool();
        const { title, description, price } = serviceData;
        
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal, price)
            .query(`
                UPDATE Services
                SET title = @title, description = @description, price = @price
                OUTPUT INSERTED.*
                WHERE id = @id
            `);
        
        return result.recordset[0];
    },

    // Delete service
    async delete(id) {
        const pool = getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Services WHERE id = @id');
        
        return result.rowsAffected[0] > 0;
    },

    // Check if user is provider of service
    async isProvider(serviceId, userId) {
        const pool = getPool();
        const result = await pool.request()
            .input('serviceId', sql.Int, serviceId)
            .input('userId', sql.Int, userId)
            .query('SELECT id FROM Services WHERE id = @serviceId AND provider_id = @userId');
        
        return result.recordset.length > 0;
    }
};

module.exports = Service;