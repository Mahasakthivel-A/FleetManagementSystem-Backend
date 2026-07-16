const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    mobile: {
        type: Number,
    },
    createdby:{
        type :String
    },
    profileImage: {
       name:{
        type : String
       },
       base64 : {
        type: String
       }
    },
    location: {
        type: String,
    },
    email: {
        type: String,
        unique: true
    },
    age:{
        type : Number
    },
    typeofvehicle : {
        type : String
    },
    typeofemployee : {
        type : String
    },
    experience : {
        type : Number
    },
    password: {
        type: String
    },
    adminid: {
        type: String
    },
    ownerid: {
        type: String
    },
    superadminid: {
        type: String
    },
    role: {
        type: String
    },
    orders: {
        type: Array
    },
    vehicles:{
        type : Array
    },
    vehiclenumber : {
        type : String
    },
    assignedorder :{
        name : {
            type : String,
        },
        orderid : {
            type : String
        }
    }
})

const mernGenerateModel = mongoose.model("FleetManagementSystem", userSchema);

module.exports = mernGenerateModel;
