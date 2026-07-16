const express = require('express');
const router = express.Router();
const mongoose = require("mongoose");
const user = require('../Models/UserModal')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.register = async (req, res) => {
    const data = Object.fromEntries(
        Object.entries(req.body || {}).map(([key, value]) => [key, value])
    );
    const { name, email, password, superadminid, adminid, location, mobile, role, typeOfVehicle, typeOfEmployee, vehicleNumber, age, experience, newVehicle } = data;

    if (!name || !email || !password || !role) {
        return res.status(400).json({ success: false, message: 'Name, email, password and role are required.' });
    }

    try {
        const normalizedEmail = String(email).toLowerCase();
        const existing = await user.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ success: false, message: 'User already exists with this email.' });
        }

        const hashedPassword = await bcrypt.hash(String(password), 10);
        const normalizedRole = String(role).toLowerCase();
        const mySuperAdminId = `${normalizedEmail.split('@')[0]}_superadmin_fms`;
        const myAdminId = `${normalizedEmail.split('@')[0]}_admin_fms`;
        const parentSuperAdminId = superadminid || (normalizedRole === 'superadmin' ? mySuperAdminId : undefined);

        let profile = {
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: normalizedRole,
            location,
            mobile,
            createdby: parentSuperAdminId || normalizedEmail,
        };

        if (normalizedRole === 'superadmin') {
            profile.superadminid = mySuperAdminId;
            profile.createdby = mySuperAdminId;
        } else if (normalizedRole === 'admin') {
            if (!parentSuperAdminId) {
                return res.status(400).json({ success: false, message: 'Super admin ID is required to create an admin.' });
            }
            profile.ownerid = parentSuperAdminId;
            profile.createdby = parentSuperAdminId;
            profile.adminid = myAdminId;
        } else {
            if (!parentSuperAdminId) {
                return res.status(400).json({ success: false, message: 'Super admin ID is required to create a tenant.' });
            }

            profile.ownerid = parentSuperAdminId;
            profile.createdby = parentSuperAdminId;
            profile.typeofvehicle = typeOfVehicle;
            profile.typeofemployee = typeOfEmployee;
            profile.age = age;
            profile.experience = experience;
            profile.vehiclenumber = vehicleNumber;

            const existingSuperAdmin = await user.findOne({ superadminid: parentSuperAdminId });
            if (!existingSuperAdmin) {
                return res.status(404).json({ success: false, message: 'Super admin not found.' });
            }

            const currentVehicles = Array.isArray(existingSuperAdmin.vehicles) ? existingSuperAdmin.vehicles : [];
            if (vehicleNumber) {
                if (newVehicle === 'true') {
                    const alreadyAssigned = currentVehicles.some((data) => data.vehiclenumber === vehicleNumber);
                    if (alreadyAssigned) {
                        return res.status(409).json({ success: false, message: 'Vehicle with this number is already available.' });
                    }
                    currentVehicles.push({
                        vehiclenumber: vehicleNumber,
                        assigneddriver: { name, id: normalizedEmail },
                    });
                    await user.updateOne({ _id: existingSuperAdmin._id }, { $set: { vehicles: currentVehicles } });
                } else {
                    const updatedVehicles = currentVehicles.map((data) => {
                        if (data.vehiclenumber === vehicleNumber) {
                            data.assigneddriver = { name, id: normalizedEmail };
                        }
                        return data;
                    });
                    await user.updateOne({ _id: existingSuperAdmin._id }, { $set: { vehicles: updatedVehicles } });
                }
            }
        }

        const newUser = new user(profile);
        await newUser.save();
        return res.status(201).json({ success: true, message: 'User registered successfully.' });
    } catch (error) {
        console.error('Error registering user:', error);
        return res.status(500).json({ success: false, message: 'Server error. Please try again later.', error: error.message });
    }
};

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