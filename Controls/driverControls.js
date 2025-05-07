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
        const updateResponse = await userData.findOne({ 'superadminid': superadminid })
        const updatedVehicles = await updateResponse.vehicles.map((data) => {
            if (data.assigneddriver === name) {
                return { ...data, assigneddriver: null }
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
            console.log('response: ', response);
            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Driver details fetched successfully.',
                    data: response
                });
                // res.status(200).json({ success: true, message: "Drivers List fetched Successfully!", responseData: response })
            }
            else {
                res.status(403).json({ success: false, message: "Failed to fetch the Drivers List." })

            }

        }
        else if (token.role === 'admin') {
            const ownerid = token.ownerid
            const id = await req?.params?.id
            const response = await userData.find({ '_id': id })
            console.log('response: ', response);
            if (response) {
                res.status(200).json({
                    success: true,
                    message: 'Driver details fetched successfully.',
                    data: response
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

module.exports = router