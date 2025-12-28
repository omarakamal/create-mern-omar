const router = require('express').Router()



router.get('/',(req,res)=>{
    res.json({messgae:'Success, Your app is up and running'})
})


module.exports = router