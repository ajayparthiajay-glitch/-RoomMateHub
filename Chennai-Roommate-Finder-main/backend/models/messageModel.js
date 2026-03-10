const db = require('../database/db');

const Message = {
    create: (data, callback) => {
        const query = `INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (?, ?, ?)`;
        db.run(query, [data.sender_id, data.receiver_id, data.message_text], callback);
    },
    findByUser: (userId, callback) => {
        const query = `
            SELECT DISTINCT 
                CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as other_user_id,
                CASE WHEN m.sender_id = ? THEN u2.name ELSE u1.name END as other_user_name,
                MAX(m.message_text) as latest_message,
                MAX(m.timestamp) as latest_timestamp
            FROM messages m
            JOIN users u1 ON m.sender_id = u1.id
            JOIN users u2 ON m.receiver_id = u2.id
            WHERE m.sender_id = ? OR m.receiver_id = ?
            GROUP BY other_user_id
            ORDER BY latest_timestamp DESC
        `;
        db.all(query, [userId, userId, userId, userId], callback);
    },
    findConversation: (userId, otherUserId, callback) => {
        const query = `
            SELECT m.*, u1.name as sender_name, u2.name as receiver_name
            FROM messages m
            JOIN users u1 ON m.sender_id = u1.id
            JOIN users u2 ON m.receiver_id = u2.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.timestamp ASC
        `;
        db.all(query, [userId, otherUserId, otherUserId, userId], callback);
    },
    findUsersWithRequests: (userId, callback) => {
        const query = `
            SELECT DISTINCT 
                CASE WHEN rr.owner_id = ? THEN rr.requester_id ELSE rr.owner_id END as user_id,
                CASE WHEN rr.owner_id = ? THEN u2.name ELSE u1.name END as user_name
            FROM roommate_requests rr
            LEFT JOIN users u1 ON rr.requester_id = u1.id
            LEFT JOIN users u2 ON rr.owner_id = u2.id
            WHERE rr.owner_id = ? OR rr.requester_id = ?
        `;
        db.all(query, [userId, userId, userId, userId], callback);
    }
};

module.exports = Message;
