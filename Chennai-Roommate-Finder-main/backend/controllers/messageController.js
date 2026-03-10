const Message = require('../models/messageModel');

exports.getMessages = (req, res) => {
    Message.findByUser(req.user.id, (err, conversations) => {
        if (err) return res.status(500).json({ message: 'Error fetching conversations', error: err.message });
        
        // If no conversations, check for users with active requests
        if (!conversations || conversations.length === 0) {
            Message.findUsersWithRequests(req.user.id, (err, users) => {
                if (err) return res.status(500).json({ message: 'Error fetching request users', error: err.message });
                return res.json(users || []);
            });
        } else {
            return res.json(conversations);
        }
    });
};

exports.getConversation = (req, res) => {
    const { userId } = req.params;
    Message.findConversation(req.user.id, userId, (err, messages) => {
        if (err) return res.status(500).json({ message: 'Error fetching conversation', error: err.message });
        res.json(messages || []);
    });
};

exports.sendMessage = (req, res) => {
    const { receiver_id, message_text } = req.body;
    const sender_id = req.user.id;

    if (!receiver_id || !message_text) {
        return res.status(400).json({ message: 'Please provide receiver and message text' });
    }

    Message.create({ sender_id, receiver_id, message_text }, function (err) {
        if (err) return res.status(500).json({ message: 'Error sending message', error: err.message });
        res.status(201).json({ message: 'Message sent', message_id: this.lastID, timestamp: new Date() });
    });
};

