const express = require('express');
const router = express.Router();
const { getUserById, editUserById,getCardDetails } = require('./../Controls/userControl');

router.get('/get/:id',getUserById)
router.patch('/edit/:id',editUserById)
router.get('/dashboard/details',getCardDetails)

module.exports=router