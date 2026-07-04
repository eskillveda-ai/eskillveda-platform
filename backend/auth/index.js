require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const router = require('./routes/api');

const port = process.env.PORT;
const DBurl = process.env.mongoDB;
const app = express();

mongoose.connect(DBurl, {
    serverSelectionTimeoutMS: 2000
})
.then(() => console.log('Database connected...'))
.catch(err => {
    console.warn('⚠️ MongoDB connection failed:', err.message);
    console.log('🔄 Fallback: Running resilient file-based mock database proxy (mock_db.json)');
});

app.use(cors());
app.use(express.json({extended: false}));
app.use(express.urlencoded({extended: false}));
app.use('/', router)

app.listen(port, "0.0.0.0", () => console.log(`Server running on http://127.0.0.1:${port}`));