

// imports
const express = require("express") //importing express package
const app = express() // creates a express application
require("dotenv").config() // allows us to use the .env variables
const morgan = require("morgan")
const conntectToDB = require('./db/index')
const indexRoutes =  require("./controllers/index.routes.js");
const cors = require('cors')

const PORT = process.env.PORT || 3000; // Set port from .env




// Middleware
app.use(express.static('public')); //all static files are in the public folder
app.use(express.json()); // this will allow us to parse through the JSON
app.use(morgan("dev")) // logs the requests as they are sent to our sever in the terminal







conntectToDB() // connect to database








// Routes go here
app.use('/api',indexRoutes)












app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); // app will be waiting for requests on port from .env or 3000

