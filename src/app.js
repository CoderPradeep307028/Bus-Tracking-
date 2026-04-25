const express = require('express');
const busRoutes = require('./routes/bus.routes');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());
app.use(busRoutes);
app.use(errorHandler);

module.exports = app;
