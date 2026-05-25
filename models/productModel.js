const { getPool, sql } = require('../config/db');

const Product = {
    // Create a new product
    async create(productData) {
        const pool = getPool();
        const { title, description, price, image_url, seller_id } = productData;
        
        const result = await pool.request()
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal, price)
            .input('image_url', sql.NVarChar, image_url)
            .input('seller_id', sql.Int, seller_id)
            .query(`
                INSERT INTO Products (title, description, price, image_url, seller_id)
                OUTPUT INSERTED.*
                VALUES (@title, @description, @price, @image_url, @seller_id)
            `);
        
        return result.recordset[0];
    },

    // Get all products
    async findAll() {
        const pool = getPool();
        const result = await pool.request()
            .query(`
                SELECT p.*, u.name as seller_name, u.email as seller_email 
                FROM Products p
                JOIN Users u ON p.seller_id = u.id
                ORDER BY p.created_at DESC
            `);
        
        return result.recordset;
    },

    // Get product by ID
    async findById(id) {
        const pool = getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query(`
                SELECT p.*, u.name as seller_name, u.email as seller_email 
                FROM Products p
                JOIN Users u ON p.seller_id = u.id
                WHERE p.id = @id
            `);
        
        return result.recordset[0];
    },

    // Update product
    async update(id, productData) {
        const pool = getPool();
        const { title, description, price, image_url } = productData;
        
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal, price)
            .input('image_url', sql.NVarChar, image_url)
            .query(`
                UPDATE Products
                SET title = @title, description = @description, 
                    price = @price, image_url = @image_url
                OUTPUT INSERTED.*
                WHERE id = @id
            `);
        
        return result.recordset[0];
    },

    // Delete product
    async delete(id) {
        const pool = getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Products WHERE id = @id');
        
        return result.rowsAffected[0] > 0;
    },

    // Check if user is seller of product
    async isSeller(productId, userId) {
        const pool = getPool();
        const result = await pool.request()
            .input('productId', sql.Int, productId)
            .input('userId', sql.Int, userId)
            .query('SELECT id FROM Products WHERE id = @productId AND seller_id = @userId');
        
        return result.recordset.length > 0;
    }
};

module.exports = Product;