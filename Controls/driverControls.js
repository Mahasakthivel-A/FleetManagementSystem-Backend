const express = require('express');
const router = express.Router()
const jwt = require('jsonwebtoken');
const userData = require('./../Modals/UserModal')
const { ObjectId } = require('mongoose').Types;


router.addDriver = async (req, res) => {
    res.status(200).json({ message: 'Works well' });
}

router.getAll = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        const page = parseInt(req.body.page);
        const perPage = parseInt(req.body.perPage);
        const startIndex = (page - 1) * perPage;
        let response
        if (token.role === 'superadmin') {
            const superadminid = token.superadminid
            response = await userData.find({ $and: [{ 'ownerid': superadminid }, { 'role': 'tenant' }] });

            if (response) {
                const totalOrders = response.length;
                const paginatedOrders = response.slice(startIndex, startIndex + perPage);


                res.status(200).json({
                    success: true,
                    message: 'Orders fetched successfully.',
                    currentPage: page,
                    perPage: perPage,
                    totalOrders: totalOrders,
                    totalPages: Math.ceil(totalOrders / perPage),
                    paginatedData: paginatedOrders
                });
                // res.status(200).json({ success: true, message: "Drivers List fetched Successfully!", responseData: response })
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })

            }
        }
        else if (token.role === 'admin') {
            const ownerid = token.ownerid
            response = await userData.find({ $and: [{ 'ownerid': ownerid }, { 'role': 'tenant' }] });
            if (response) {
                const totalData = response.length;
                const paginatedData = response.slice(startIndex, startIndex + perPage);

                res.status(200).json({
                    success: true,
                    message: 'Drivers fetched successfully.',
                    currentPage: page,
                    perPage: perPage,
                    totalData: totalData,
                    totalPages: Math.ceil(totalData / perPage),
                    paginatedData: paginatedData
                });
                // res.status(200).json({ success: true, message: "Drivers List fetched Successfully!", responseData: response })
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })
            }
        }
        else {
            res.status(403).json({ success: false, message: "You are not authorised to use this fuctionality!" })

        }
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}
router.deleteDriver = async (req, res) => {
    try {
        const token = await jwt.decode(req.headers['authorization'].split(' ')[1]);
        const id = await req?.params?.id
        let user;
        const response = await userData.findOne({ '_id': id })
        const vehiclenumber = response.vehicles.vehiclenumber;
        const superadminid = response.ownerid;
        const superAdminObjectId = new ObjectId(response._id)
        const name = response.name
        const email = response.email
        const updateResponse = await userData.findOne({ 'superadminid': superadminid })
        const updatedVehicles = await updateResponse.vehicles.map((data) => {
            
            if (data.assigneddriver.name === name && data.assigneddriver.id === email) {
                return { ...data, assigneddriver: 'not assigned' }
            }
            return data
        })
        const result = await userData.updateOne({ _id: updateResponse._id }, { $set: { vehicles: updatedVehicles } });

        user = await userData.deleteOne({ '_id': id });
        if (user.deletedCount > 0) {
            await res.status(200).json({ success: true, message: "Selected Driver Deleted Successfully!" })
        }
        else {
            await res.status(403).json({ success: false, message: "Driver Details not Deleted!" })
        }

    } catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getFreeDrivers = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);

        let response
        if (token.role === 'superadmin') {
            const superadminid = token.superadminid
            response = await userData.find({ $and: [{ 'ownerid': superadminid }, { 'role': 'tenant' }] });

            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Free drivers fetched successfully.',
                    data: response.filter((data) => (!data.vehiclenumber || data.vehiclenumber === 'not assigned'))
                });
                // res.status(200).json({ success: true, message: "Drivers List fetched Successfully!", responseData: response })
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })

            }
        }
        else if (token.role === 'admin') {
            const ownerid = token.ownerid
            response = await userData.find({ $and: [{ 'ownerid': ownerid }, { 'role': 'tenant' }] });
            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Free Drivers fetched successfully.',
                    data: response.filter((data) => (!data.vehiclenumber || data.vehiclenumber === 'not assigned'))
                });
                // res.status(200).json({ success: true, message: "Drivers List fetched Successfully!", responseData: response })
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })
            }
        }
        else {
            res.status(403).json({ success: false, message: "You are not authorized to use this fuctionality!" })

        }
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.getDriverByID = async (req, res) => {
    try {
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        if (token.role === 'superadmin') {
            const superadminid = token.superadminid
            const id = await req?.params?.id
            const response = await userData.findById({ '_id': id })
            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Driver details fetched successfully.',
                    data: response
                });
            }
            else {
                res.status(403).json({ success: false, message: "Failed to fetch the Drivers List." })
            }

        }
        else if (token.role === 'admin') {
            const ownerid = token.ownerid
            const id = await req?.params?.id
            const response = await userData.findById({ '_id': id })
            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Driver details fetched successfully.',
                    data: response
                });
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })
            }
        }
        else {
            res.status(403).json({ success: false, message: "You are not authorized to use this fuctionality!" })
        }
    }
    catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

router.editDriverDetailsById = async (req, res) => {
    try {
        let alreadyAvailable;
        const token = jwt.decode(req.headers['authorization'].split(' ')[1]);
        if (token.role === 'superadmin' || token.role === 'admin') {
            const selfid = token.role === 'superadmin' ? token.superadminid : token.ownerid
            const id = await req?.params?.id
            const response = await userData.findById({ '_id': id })
            const updateResponse = await userData.updateOne({ _id: id }, { $set: { name: req.body.name, vehiclenumber: req.body.vehicleNumber, email: req.body.email, age: req.body.age, mobile: req.body.mobile, experience: req.body.experience, location: req.body.location, typeofemployee: req.body.typeOfEmployee } })
            alreadyAvailable = await token.role === 'superadmin' ? await userData.findById({ '_id': token.userId }) : await token.role === 'admin' ? await userData.findOne({ 'superadminid': token.ownerid }) : null
            if (alreadyAvailable === null) {
                res.status(403).json({ success: false, message: "Something went Wrong!" })
            }
            let vehicleResponse, updatedVehiclesArray
            if (req.body.newVehicle === 'false') {
                if (!req.body.vehicleNumber === 'not assigned' && !await alreadyAvailable.vehicles.find((data) => (data.vehiclenumber === req.body.vehicleNumber))) {
                    res.status(403).json({ success: false, message: "No vehicle found with this Number" })
                }
                if (req.body.vehicleNumber === 'not assigned') {
                    updatedVehiclesArray = await alreadyAvailable.vehicles.map((data) => {
                        if (data.vehiclenumber === response.vehiclenumber && data.assigneddriver !== 'not assigned') {
                            data.assigneddriver = "not assigned"
                        }
                        return data
                    })
                }
                else if (req.body.vehicleNumber !== 'not assigned') {
                    if (response.vehiclenumber === 'not assigned') {
                        updatedVehiclesArray = await alreadyAvailable.vehicles.map((data) => {
                            if (data.vehiclenumber === req.body.vehicleNumber) {
                                data.assigneddriver = {
                                    name: req.body.name,
                                    id: req.body.email
                                }
                            }
                            return data;
                        })
                    }
                    else if (response.vehiclenumber !== 'not assigned') {
                        updatedVehiclesArray = await alreadyAvailable.vehicles.map((data) => {
                            if (data.vehiclenumber === req.body.vehicleNumber) {
                                data.assigneddriver = {
                                    name: req.body.name,
                                    id: req.body.email
                                }
                            }
                            else if (data.vehiclenumber === response.vehiclenumber) {
                                data.assigneddriver = 'not assigned'
                            }
                            return data;
                        })
                    }
                }
                vehicleResponse = await userData.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: updatedVehiclesArray } })

            }
            else if (req.body.newVehicle === 'true') {
                const checkAvailability = await alreadyAvailable.vehicles?.find((data) => (data.vehiclenumber === req.body.vehicleNumber))
                if (checkAvailability) {
                    res.status(403).json({ success: false, message: "Vehicle Not comes under new Vehicle." })
                }
                else {
                    await alreadyAvailable.vehicles.push({
                        vehiclenumber: req.body.vehicleNumber,
                        assigneddriver: { name: req.body.name, id: req.body.email }
                    })
                    const updatedVehiclesArray = await [...alreadyAvailable.vehicles]
                    vehicleResponse = await userData.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: updatedVehiclesArray } })
                }
            }
            if (updateResponse.modifiedCount > 0 || vehicleResponse.modifiedCount > 0) {
                res.status(200).json({
                    success: true,
                    message: 'Driver details fetched successfully.',
                    data: updateResponse
                });
            }
            else {
                res.status(403).json({ success: false, message: "Something went Wrong!" })
            }
        }
        else {
            res.status(403).json({ success: false, message: "You are not authorized to use this fuctionality!" })

        }
    } catch (err) {
        console.log(err);
        res.status(403).json({ success: false, error: err })
    }
}

module.exports = router