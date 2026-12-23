const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Routes
const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const universityRoutes = require('./routes/universityRoutes');
const savedFacultyRoutes = require('./routes/savedFacultyRoutes');
const userRoutes = require('./routes/userRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes'); 
const expertRoutes = require('./routes/expertRoutes');


dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'HAGE Backend API is running 🚀',
    version: '1.0.0',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/faculties', facultyRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/saved-faculties', savedFacultyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assessments', assessmentRoutes); 
app.use('/api/experts', expertRoutes);
// ← KAN KU DAR

// 404 handler — DHAMAAN routes-ka ka dib
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} ${process.env.NODE_ENV})`);
});
// (${process.env.NODE_ENV})