const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    role: {type: String, enum: ['student', 'mentor', 'admin'], default: 'student'},
    avatar: {type: String, default: null},
    provider: {type: String, default: 'email'},
    createdAt: {type: Date, default: Date.now}
});

const MongoUser = mongoose.model('user', userSchema);

// Resilient file-based JSON DB fallback
const mockDbPath = path.join(__dirname, '../mock_db.json');

function readMockDb() {
    try {
        if (!fs.existsSync(mockDbPath)) {
            fs.writeFileSync(mockDbPath, JSON.stringify([], null, 2));
        }
        const data = fs.readFileSync(mockDbPath, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        console.error("Error reading mock DB:", err);
        return [];
    }
}

function writeMockDb(data) {
    try {
        fs.writeFileSync(mockDbPath, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing mock DB:", err);
    }
}

const MockUser = {
    async findOne(query) {
        const db = readMockDb();
        if (query.email) {
            const user = db.find(u => u.email.toLowerCase() === query.email.toLowerCase());
            return user ? { ...user, _id: user.id || user._id } : null;
        }
        return null;
    },
    async create(data) {
        const db = readMockDb();
        const newUser = {
            _id: 'usr-' + Math.random().toString(36).substring(2, 11),
            name: data.name,
            email: data.email,
            password: data.password,
            role: data.role || 'student',
            avatar: data.avatar || null,
            provider: data.provider || 'email',
            createdAt: new Date().toISOString()
        };
        db.push(newUser);
        writeMockDb(db);
        return newUser;
    },
    async findOneAndUpdate(query, update, options = {}) {
        const db = readMockDb();
        const email = query.email;
        const index = db.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
        if (index === -1) return null;
        
        // Update user properties
        const updatedUser = { ...db[index], ...update };
        db[index] = updatedUser;
        writeMockDb(db);
        return updatedUser;
    }
};

// Check connection status dynamically via Proxy
const UserProxy = new Proxy({}, {
    get(target, prop) {
        const isMongoConnected = mongoose.connection.readyState === 1;
        if (isMongoConnected) {
            return MongoUser[prop];
        } else {
            return MockUser[prop];
        }
    }
});

module.exports = UserProxy;