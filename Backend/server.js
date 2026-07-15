require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const applicantRoutes = require('./routes/applicantRoutes');
const interviewerRoutes = require('./routes/interviewerRoutes');
const interviewRoundRoutes=require(
'./routes/interviewRoundRoutes'
);
const interviewTypeRoutes = require('./routes/interviewTypeRoutes');
const roleRoutes = require('./routes/roleRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use('/applicants', applicantRoutes);
app.use('/interviewers', interviewerRoutes);
app.use('/interview-rounds', interviewRoundRoutes);
app.use('/interview-types', interviewTypeRoutes);
app.use('/roles', roleRoutes);
app.get('/', (req, res) => {
    res.send('Backend Running');
});

app.listen(5000, () => {
    console.log('Server running');
});
