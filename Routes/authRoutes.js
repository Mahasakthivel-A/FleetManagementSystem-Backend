const express = require("express");
const router = express.Router()
const { register,login} = require("../Controls/authControls")

router.post("/register",register)
router.post("/login",login)

module.exports = router