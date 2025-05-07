const express = require('express');
const router = express.Router();
const { addVehicle,getVehicles,deleteVehicle, getFreeVehicles,getAssignedVehicles } = require('./../Controls/vehicleControls');

router.post('/add',addVehicle)
router.post('/get/all',getVehicles)
router.get('/get/all/free',getFreeVehicles)
router.get('/get/all/assigned',getAssignedVehicles)
router.delete('/delete/:id',deleteVehicle,)

module.exports=router