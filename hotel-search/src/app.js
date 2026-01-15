const express = require('express');
const app = express();

app.use(express.json());

app.use('/hotels', require('./routes/hotels.routes'));
app.use('/offers', require('./routes/offers.routes'));

module.exports = app;
