const mongoose = require("mongoose") // importing mongoose


const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/'
async function conntectToDB(){ //connection to the database
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Connected to Database")
    }
    catch(error){
        console.log("Error Occured",error)
    }
}


module.exports = conntectToDB
