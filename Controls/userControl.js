const express = require('express');
const router = express.Router();
const mongoose = require("mongoose");
const userData = require('../Modals/UserModal')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = "mongodb://localhost:27017/generator/fleetmanagementsystems"

router.getUserById = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        const data = await userData.findOne({ '_id': token.userId });
        res.status(200).json({ success: true, data: data })
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.editUserById = async (req, res) => {
    try {
        const tokenData = jwt.decode(req.headers['authorization'].split(' ')[1]);
        const data = await userData.findOne({ '_id': tokenData.userId });

        if (!data) {
            return res.status(404).json({
                success: false,
                message: 'User profile not found.'
            });
        }

        const { name, profileImage, email, mobile, role, location } = await req.body;
        const user = await {
            ...data._doc,
            name,
            mobile,
            profileImage,
            location,
            email,
            role
        };
        const result = await userData.updateOne({ _id: tokenData.userId }, { $set: user });

        if (result.acknowledged) {
            res.status(200).json({ success: true, message: 'User updated successfully' });
        }

    } catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err.message });
    }
};

router.getCardDetails = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        let drivers, vehicles, orders, pendingOrders, deliveredOrders, customers, user;
        if (token.role === 'superadmin') {
            user = await userData.findOne({ '_id': token?.userId });
            drivers = await userData.find({ $and: [{ 'ownerid': token.superadminid }, { 'role': 'tenant' }] })
        }
        else if (token.role === 'admin') {
            user = await userData.findOne({ 'superadminid': token.ownerid });
            drivers = await userData.find({ $and: [{ 'ownerid': token.ownerid }, { 'role': 'tenant' }] });
        }
        vehicles = user.vehicles.length
        orders = user.orders.length
        deliveredOrders = user.orders.filter((data, index) => (data.orderstatus === 'Delivered'))
        pendingOrders = user.orders.filter((data, index) => (data.orderstatus === 'not-delivered' || data.orderstatus === 'delivering'))
        res.status(200).json({
            success: true, data: {
                drivers: drivers.length,
                vehicles:vehicles,
                orders:orders,
                deliveredOrders:deliveredOrders.length,
                pendingOrders:pendingOrders.length
            }
        });
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err.message });
    }
}


module.exports = router