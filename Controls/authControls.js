const express = require('express');
const router = express.Router();
const mongoose = require("mongoose");
const user = require('../Modals/UserModal')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.register = async (req, res) => {
    const data = Object.fromEntries(
        Object.entries(req.body).map(([key, value]) => [key, value])
    );
    const { name, email, password, superadminid, adminid, location, mobile, role, typeOfVehicle, typeOfEmployee, vehicleNumber, age, experience, newVehicle } = data;

    try {
        const existing = await user.findOne({ 'email': email })
        if (existing) {
            return res.status(403).json({ message: 'User already exists with this email.' });
        }
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        let profile, alreadyAvailable, result
        const mySuperAdminId = await email.split("@")[0] + "_superadmin_fms"
        const myAdminId = await email.split("@")[0] + "_admin_fms"
        if (adminid) {
            profile = (role === 'admin') ? {
                name, email, password: hashedPassword, role, location, mobile, ownerid: superadminid, adminid: myAdminId, createdby: adminid
            } : {
                name, email, password: hashedPassword, role, location, mobile, ownerid: superadminid, createdby: adminid, typeofvehicle: typeOfVehicle, typeofemployee: typeOfEmployee, age: age, experience: experience, vehiclenumber: vehicleNumber
            }
            alreadyAvailable = await user.findOne({ 'superadminid': superadminid })
            if (alreadyAvailable) {
                if (role === 'tenant' && vehicleNumber && newVehicle === 'false') {
                    const updatedVehicles = alreadyAvailable.vehicles.map((data) => {
                        if (data.vehiclenumber === vehicleNumber) {
                            data.assigneddriver = {name: name,id:email}
                        }
                        return data
                    });
                    result = await user.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: updatedVehicles } })

                }
                else if (role === 'tenant' && vehicleNumber && newVehicle === 'true') {
                    const checkAvailability = await alreadyAvailable.vehicles?.find((data) => (data.vehiclenumber === vehicleNumber))
                    if (checkAvailability) {
                        res.status(403).json({ success: false, message: "Vehicle with this number already Available." })
                    }
                    else {
                        await alreadyAvailable.vehicles?.push({
                            vehiclenumber: vehicleNumber,
                            assigneddriver:  {name: name,id:email}
                        })
                        result = await user.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: alreadyAvailable.vehicles } })
                    }
                }
            }
        }
        else {
            profile = (role === 'superadmin') ? {
                name, email, password: hashedPassword, role, location, mobile, createdby: superadminid, superadminid: mySuperAdminId
            } : (role === 'admin') ? {
                name, email, password: hashedPassword, role, location, mobile, ownerid: superadminid, createdby: superadminid, adminid: myAdminId
            } : {
                name, email, password: hashedPassword, role, location, mobile, ownerid: superadminid, createdby: superadminid, typeofvehicle: typeOfVehicle, typeofemployee: typeOfEmployee, age: age, experience: experience, vehiclenumber: vehicleNumber
            }
            alreadyAvailable = await user.findOne({ 'superadminid': superadminid })
            if (alreadyAvailable) {
                if (role === 'tenant' && vehicleNumber && (newVehicle === 'false' || !newVehicle)) {
                    const updatedVehicles = alreadyAvailable.vehicles.map((data) => {
                        if (data.vehiclenumber === vehicleNumber) {
                            data.assigneddriver =  {name: name,id:email}
                        }
                        return data
                    });
                    result = await user.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: updatedVehicles } })

                }
                else if (role === 'tenant' && vehicleNumber && newVehicle === 'true') {
                      const checkAvailability = await alreadyAvailable.vehicles?.find((data) => (data.vehiclenumber === vehicleNumber))
                    if (checkAvailability) {
                        res.status(403).json({ success: false, message: "Vehicle with this number already Available." })
                    }
                    else {
                        alreadyAvailable.vehicles.push({
                            vehiclenumber: vehicleNumber,
                            assigneddriver:  {name: name,id:email}
                        })
                        result = await user.updateOne({ _id: alreadyAvailable._id }, { $set: { vehicles: alreadyAvailable.vehicles } })
                    }
                }
            }
        }
        if (alreadyAvailable && vehicleNumber && result.modifiedCount > 0) {
            const newUser = await new user(profile);
            await newUser.save();
            res.status(201).json({ success: true, message: 'User registered successfully.' });
        }
        else if(alreadyAvailable && vehicleNumber){
            const newUser = await new user(profile);
            await newUser.save();
            res.status(201).json({ success: true, message: 'User registered successfully.' });
        }
        else {
            res.status(403).json({ success: true, message: 'Admin ID not available' });

        }
    }
    catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ message: 'Server error. Please try again later.' });
    }
}

router.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const User = await user.findOne({
            'email': email,
        });
        if (!User) {
            return res.status(401).json({ error: 'Authentication failed' });
        }
        const TokenVerify = await bcrypt.compare(password, User.password);
        if (!TokenVerify) {
            return res.status(401).json({ error: 'Authentication failed' });
        }

        // const token = await User.adminid && User.superadminid ? jwt.sign({ userId: User._id, email: User.email, role: User.role, adminid: User.adminid, superadminid: User.superadminid }, 'Fleet Management System', {
        //     expiresIn: '8h',
        // }) : User.superadminid ? jwt.sign({ userId: User._id, email: User.email, role: User.role, superadminid: User.superadminid }, 'Fleet Management System', {
        //     expiresIn: '8h',
        // }) : jwt.sign({ userId: User._id, email: User.email, role: User.role }, 'Fleet Management System', {
        //     expiresIn: '8h',
        // });
        const token = await User.role === 'superadmin' ? jwt.sign({ userId: User._id, email: User.email, role: User.role, superadminid: User.superadminid }, 'Fleet Management System', {
            expiresIn: '8h',
        }) : User.role === 'admin' ? jwt.sign({ userId: User._id, email: User.email, role: User.role, adminid: User.adminid, ownerid: User.ownerid }, 'Fleet Management System', {
            expiresIn: '8h',
        }) : User.role === 'tenant' && jwt.sign({ userId: User._id, email: User.email, role: User.role, ownerid: User.ownerid }, 'Fleet Management System', {
            expiresIn: '8h',
        })
        userUpdated = await {
            token: token,
            _id: User._id
        }

        res.status(200).json({ success: true, message: 'Login successful.', user: userUpdated });
    } catch (error) {
        res.status(500).json({ message: 'Server error. Please try again later.', error });
        console.log(error);

    }
}

module.exports = router