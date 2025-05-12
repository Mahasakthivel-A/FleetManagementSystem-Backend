const express = require('express');
const router = express.Router()
const { addDriver,getAll,deleteDriver, getFreeDrivers, getDriverByID, editDriverDetailsById } = require("../Controls/driverControls.js")

router.post("/fms/add/driver",addDriver)
router.delete("/delete/:id",deleteDriver)
router.get("/getDetails/:id",getDriverByID)
router.post("/getall",getAll)
router.get("/get/free",getFreeDrivers)
router.patch("/edit/:id",editDriverDetailsById)

module.exports=router