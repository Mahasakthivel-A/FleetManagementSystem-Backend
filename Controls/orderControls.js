const express = require('express');
const router = express.Router();
const userData = require('./../Models/UserModal')
const jwt = require('jsonwebtoken')

router.addOrder = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        let data
        if (token.role === 'superadmin') {
            data = await userData.find({ '_id': token.userId })
        }
        else if (token.role === 'admin') {
            data = await userData.find({ 'superadminid': token.ownerid })
        }
        const alreadyAvailbale = await data[0].orders?.find((data) => data.ordernumber === req.body.ordernumber);
        if (alreadyAvailbale !== undefined) {
            res.status(403).json({ success: false, message: "Order with this number already Available." })
        }
        else {
            data[0].orders = await [...data[0].orders, { ...req.body, vehiclenumber: req.body.vehicleNumber.toString().toUpperCase() }]
            let result
            filteredVehiclesArray = await data[0].vehicles.find((value, index) => (value.vehiclenumber.toString().toUpperCase() === req.body.vehicleNumber.toString().toUpperCase()))
            if (filteredVehiclesArray) {
                filteredVehiclesArray.orderdetails = {
                    customername: req.body.customername,
                    ordernumber: req.body.ordernumber
                }
            } else { filteredVehiclesArray.orderdetails = null }
            updatedVehiclesArray = await data[0].vehicles.filter((value, index) => (value.vehiclenumber.toString().toUpperCase() !== req.body.vehicleNumber.toString().toUpperCase()))
            updatedVehiclesArray.push(filteredVehiclesArray)
            if (token.role === 'superadmin') {
                result = await userData.updateMany({ _id: token.userId }, { $set: { orders: data[0].orders, vehicles: updatedVehiclesArray } })
            }
            else if (token.role === 'admin') {
                result = await userData.updateOne({ superadminid: token.ownerid }, { $set: { orders: data[0].orders, vehicles: updatedVehiclesArray } })
            }
            if (result.nModified === 0) {
                return res.status(404).json({ message: 'Failed to update profile. User not found.' });
            }
            res.status(201).json({
                success: true,
                message: 'Order added successfully.',
            });
        }
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getOrder = async (req, res) => {

    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        const page = parseInt(req.body.page);
        const perPage = parseInt(req.body.perPage);
        const startIndex = (page - 1) * perPage;

        let user;
        if (token.role === 'superadmin') {
            user = await userData.findOne({ '_id': token.userId }, 'orders');
        }
        else if (token.role === 'admin') {
            user = await userData.findOne({ 'superadminid': token.ownerid }, 'orders');
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const totalOrders = user.orders.length;
        const paginatedOrders = user.orders.slice(startIndex, startIndex + perPage);

        res.status(200).json({
            success: true,
            message: 'Orders fetched successfully.',
            currentPage: page,
            perPage: perPage,
            totalOrders: totalOrders,
            totalPages: Math.ceil(totalOrders / perPage),
            data: paginatedOrders
        });

    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.deleteOrder = async (req, res) => {
    try {
        const id = req.params.id
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        let data
        if (token.role === 'superadmin') {
            data = await userData.findOne({ '_id': token.userId });
        }
        else if (token.role === 'admin') {
            data = await userData.findOne({ 'superadminid': token.ownerid });
        }
        const orders = await data.orders
        const vehicles = await data.vehicles
        const filteredOrder = await orders.find((val, index) => (val.ordernumber === id))
        const filteredOrderNumber = await filteredOrder.ordernumber
        const filteredCustomerName = await filteredOrder.customername
        const updatedVehicles = await vehicles.map((value,index)=>{
            if(value.orderdetails.customername===filteredCustomerName && value.orderdetails.ordernumber){
                value.orderdetails=null
            }
            return value
        })
        const updatedOrders = await orders.filter((val, index) => (val.ordernumber !== id))
        let result
        if (token.role === 'superadmin') {
            result = await userData.updateOne({ _id: token.userId }, { $set: { orders: updatedOrders,vehicles:updatedVehicles } })
        }
        else if (token.role === 'admin') {
            result = await userData.updateOne({ superadminid: token.ownerid }, { $set: { orders: updatedOrders,vehicles:updatedVehicles } })
        }
        if (result.modifiedCount === 0) {
            return res.status(404).json({ message: 'Failed to delete Order.Order not found.' });
        }
        res.status(201).json({
            success: true,
            message: 'Order deleted successfully.',
        });
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })

    }
}

module.exports = router