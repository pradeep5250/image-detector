const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

require('dotenv').config();

const app = express();

// security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// static upload folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// connect to mongo - using specified uri and mongoose options
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_moderation')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/moderation', require('./routes/moderationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
// expose analysis-only endpoints used by UI if needed
try { app.use('/api/image', require('./routes/imageRoutes')); } catch (_) {}
try { app.use('/api/text', require('./routes/textRoutes')); } catch (_) {}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));