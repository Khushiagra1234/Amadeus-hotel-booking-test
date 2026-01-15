require('dotenv').config();
const express = require('express');
const app = express();


const PORT = process.env.PORT || 3000;

const hotelRoutes = require('./routes/hotels.routes');

const cors = require('cors');
app.use(cors());


app.use(express.json());
app.use('/hotels', hotelRoutes);


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
