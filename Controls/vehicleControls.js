const express = require('express');
const router = express.Router();
const userData = require('./../Modals/UserModal')
const jwt = require('jsonwebtoken')

router.addVehicle = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        let data
        if (token.role === 'superadmin') { data = await userData.find({ '_id': token.userId }) }
        else if (token.role === 'admin') { data = await userData.find({ 'superadminid': token.ownerid }) }
        const alreadyAvailbale = await data[0].vehicles?.find((data) => data.vehiclenumber?.toUpperCase() === req.body?.vehicleNumber.toUpperCase());
        if (alreadyAvailbale !== undefined) {
            res.status(403).json({ success: false, message: "Vehicle with this number already Available." })
        }
        else {
            const vehicleNumber = req.body.vehicleNumber
            const userUpdated = {
                vehiclenumber: vehicleNumber.toUpperCase(),
                vehiclecapacity: req.body.vehicleCapacity,
                yearofmaking: req.body.yearOfMaking,
                typeofvehicle: req.body.typeOfVehicle,
                vehiclemodel: req.body.vehicleModel,
                manufacturername: req.body.manufacturerName
            }
            req.body.assigneddriver !== 'not assigned' ? userUpdated.assigneddriver = req.body.assigneddriver : null;
            data[0].vehicles = await [...data[0].vehicles, userUpdated]
            let result
            if (token.role === 'superadmin') {
                result = await userData.updateOne({ _id: token.userId }, { $set: { vehicles: data[0].vehicles } })
            }
            else if (token.role === 'admin') {
                result = await userData.updateOne({ superadminid: token.ownerid }, { $set: { vehicles: data[0].vehicles } })
            }
            if (req.body.assigneddriver !== 'not assigned') {
                const response = await userData.findOne({ $and: [{ 'email': req.body.assigneddriver.id }, { 'name': req.body.assigneddriver.name }] })
                const updatedResponse = await {
                    ...response._doc, vehiclenumber: vehicleNumber.toUpperCase()
                }
                const finalResponse = await userData.updateOne({ _id: response._doc._id }, { $set: updatedResponse })
            }
            if (result.nModified === 0 && finalResponse.modifiedCount === 0) {
                return res.status(404).json({ message: 'Failed to update profile. User not found.' });
            }
            res.status(201).json({
                success: true,
                message: 'Vehicle added successfully.',
            });
        }
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getVehicles = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        const page = parseInt(req.body.page);
        const perPage = parseInt(req.body.perPage);
        const startIndex = (page - 1) * perPage;

        let user;
        if (token.role === 'superadmin') {
            user = await userData.findOne({ '_id': token.userId }, 'vehicles');
        }
        else if (token.role === 'admin') {
            user = await userData.findOne({ 'superadminid': token.ownerid }, 'vehicles');
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const totalData = user.vehicles.length;
        const paginatedData = user.vehicles.slice(startIndex, startIndex + perPage);

        res.status(200).json({
            success: true,
            message: 'Vehicles fetched successfully.',
            currentPage: page,
            perPage: perPage,
            totalData: totalData,
            totalPages: Math.ceil(totalData / perPage),
            paginatedData: paginatedData
        });

    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getAssignedVehicles = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);


        let user;
        if (token.role === 'superadmin') {
            user = await userData.findOne({ '_id': token.userId }, 'vehicles');
        }
        else if (token.role === 'admin') {
            user = await userData.findOne({ 'superadminid': token.ownerid }, 'vehicles');
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Vehicles fetched successfully.',
            response: user.vehicles.filter((data) => (data.assigneddriver) && (!data.orderdetails))
        });

    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getFreeVehicles = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);


        let user;
        if (token.role === 'superadmin') {
            user = await userData.findOne({ '_id': token.userId }, 'vehicles');
        }
        else if (token.role === 'admin') {
            user = await userData.findOne({ 'superadminid': token.ownerid }, 'vehicles');
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }
console.log(user.vehicles.filter((data) => (!data.assigneddriver)));
        res.status(200).json({
            success: true,
            message: 'Vehicles fetched successfully.',
            response: user.vehicles.filter((data) => (!data.assigneddriver))
        });

    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.deleteVehicle = async (req, res) => {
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
        const vehicles = await data.vehicles
        const driverDetails = await vehicles.find((val, index) => (val.vehiclenumber.trim() === id.trim())).assigneddriver || null
        if (driverDetails !== null && driverDetails.id) {
            try {
                const response = await userData.findOneAndUpdate({ $and: [{ email: driverDetails.id }, { name: driverDetails.name }] }, { $set: { vehiclenumber: "not assigned" } })
            }
            catch (err) {
                console.log(err);
                res.status(403).json({ success: false, error: err })
            }
        }
        const updatedVehicles = await vehicles.filter((val, index) => (val.vehiclenumber.trim() !== id.trim()))
        let updatedOrders = data.orders
        const filteredVehicle = await vehicles.find((val, index) => (val.vehiclenumber.trim() === id.trim())).vehiclenumber
        updatedOrders = updatedOrders.map((value) => {
            if (value.vehiclenumber === filteredVehicle) {
                return {
                    ...value,vehiclenumber:null
                }
            }
            return value
        })
        let result
        if (token.role === 'superadmin') {
            result = await userData.updateOne({ _id: token.userId }, { $set: { vehicles: updatedVehicles,orders:updatedOrders } })
        }
        else if (token.role === 'admin') {
            result = await userData.updateOne({ superadminid: token.ownerid }, { $set: { vehicles: updatedVehicles,orders:updatedOrders } })
        }
        if (result.modifiedCount === 0) {
            return res.status(404).json({ message: 'Failed to delete Vehicle. Vehicle not found.' });
        }
        res.status(201).json({
            success: true,
            message: 'Vehicle deleted successfully.',
        });
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })

    }
}

module.exports = router