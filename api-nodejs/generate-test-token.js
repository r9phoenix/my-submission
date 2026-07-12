const jwt = require('jsonwebtoken');
require('dotenv').config();
const token = jwt.sign(
    { userId: 'test-user', role: 'admin' },process.env.JWT_SECRET, { expiresIn: '1h' });
    console.log(token);