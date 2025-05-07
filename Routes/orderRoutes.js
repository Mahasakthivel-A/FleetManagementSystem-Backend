const express = require('express');
const router = express.Router();
const { addOrder,getOrder, deleteOrder } = require('./../Controls/orderControls');

router.post('/add',addOrder);
router.post('/getall',getOrder);
router.delete('/delete/:id',deleteOrder);

module.exports = router