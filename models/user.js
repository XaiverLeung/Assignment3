let mongoose = require('mongoose');

let User = mongoose.Schema({
    username: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    displayName: { type: String, default: "", trim: true },
    googleId: { type: String },
    githubId: { type: String },
    created: { type: Date, default: Date.now },
    updated: { type: Date, default: Date.now }
}, { Collection: 'user' });

module.exports.User = mongoose.model('User', User);