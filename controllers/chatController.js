const { getPool, sql } = require('../config/db');
const { validationResult } = require('express-validator');

// @desc    Send a message
// @route   POST /api/chat/send
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { receiver_id, message } = req.body;
        const sender_id = req.user.id;

        const pool = getPool();
        const result = await pool.request()
            .input('sender_id', sql.Int, sender_id)
            .input('receiver_id', sql.Int, receiver_id)
            .input('message', sql.NVarChar, message)
            .query(`
                INSERT INTO Messages (sender_id, receiver_id, message)
                OUTPUT INSERTED.*, 
                    (SELECT name FROM Users WHERE id = sender_id) as sender_name,
                    (SELECT name FROM Users WHERE id = receiver_id) as receiver_name
                VALUES (@sender_id, @receiver_id, @message)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get conversation between users
// @route   GET /api/chat/:userId
// @access  Private
const getConversation = async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const currentUserId = req.user.id;

        const pool = getPool();
        const result = await pool.request()
            .input('user1', sql.Int, currentUserId)
            .input('user2', sql.Int, userId)
            .query(`
                SELECT m.*, 
                    sender.name as sender_name,
                    receiver.name as receiver_name
                FROM Messages m
                JOIN Users sender ON m.sender_id = sender.id
                JOIN Users receiver ON m.receiver_id = receiver.id
                WHERE (m.sender_id = @user1 AND m.receiver_id = @user2)
                   OR (m.sender_id = @user2 AND m.receiver_id = @user1)
                ORDER BY m.created_at ASC
            `);

        res.json(result.recordset);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user's conversations list
// @route   GET /api/chat/conversations/list
// @access  Private
const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        const pool = getPool();
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(`
                SELECT DISTINCT 
                    CASE 
                        WHEN m.sender_id = @userId THEN m.receiver_id
                        ELSE m.sender_id
                    END as user_id,
                    u.name as user_name,
                    u.email as user_email,
                    (SELECT TOP 1 message FROM Messages 
                     WHERE (sender_id = @userId AND receiver_id = u.id)
                        OR (sender_id = u.id AND receiver_id = @userId)
                     ORDER BY created_at DESC) as last_message,
                    (SELECT TOP 1 created_at FROM Messages 
                     WHERE (sender_id = @userId AND receiver_id = u.id)
                        OR (sender_id = u.id AND receiver_id = @userId)
                     ORDER BY created_at DESC) as last_message_time
                FROM Messages m
                JOIN Users u ON u.id IN (m.sender_id, m.receiver_id)
                WHERE m.sender_id = @userId OR m.receiver_id = @userId
                AND u.id != @userId
                ORDER BY last_message_time DESC
            `);

        res.json(result.recordset);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    sendMessage,
    getConversation,
    getConversations
};