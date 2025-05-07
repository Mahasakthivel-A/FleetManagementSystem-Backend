const express = require('express');
const router = express.Router();
const app = express()
const authRoutes = require("./authRoutes");
const vehicleRoutes = require("./vehicleRoutes");
const driverRoutes = require("./driverRoutes");
const orderRoutes = require("./orderRoutes");
const userRoutes = require("./userRouters");
const jwt = require('jsonwebtoken')
// const checkTenantToken = async (req, res, next) => {
//   const header = await req.headers['authorization'];
//   if (typeof header !== 'undefined') {
//     const bearer = await header.split(' ');
//     const token = await jwt.decode(bearer[1]);
//     if (token.role.find(data => (data === 'tenant'))) {
//       next();
//     }
//     else {
//       res.sendStatus(403)
//     }
//   } else {
//     res.sendStatus(403)
//   }
// }
// const checkAdminToken = async (req, res, next) => {
//   const header = await req.headers['authorization'];
//   if (typeof header !== 'undefined') {
//     const bearer = await header.split(' ');
//     const token = await jwt.decode(bearer[1]);
//     if (token.role.find(data => (data === 'admin'))) {
//       next();
//     }
//     else {
//       res.sendStatus(403)
//     }
//   } else {
//     res.sendStatus(403)
//   }
// }
// const checkSuperAdminToken = async (req, res, next) => {
//   const header = await req.headers['authorization'];
//   if (typeof header !== 'undefined') {
//     const bearer = await header.split(' ');
//     const token = await jwt.decode(bearer[1]);
//     if (token.role.find(data => (data === 'superadmin'))) {
//       next();
//     }
//     else {
//       res.sendStatus(403)
//     }
//   } else {
//     res.sendStatus(403)
//   }
// }

const checkTokenExpiry = async (req, res, next) => {
  const header = req.headers['authorization'];
  if (typeof header !== 'undefined') {
    const bearer = header.split(' ');
    const token = bearer[1];
    try {
      const decoded = jwt.decode(token);

      if (decoded && decoded.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        const tokenExpiry = decoded.exp;


        if (tokenExpiry < currentTime) {
          return res.status(401).json({ success:'false',message: 'Token has expired' });
        } else {
          next();
        }
      } else {
        return res.status(400).json({ success:'false',message: 'Invalid token: No expiration claim' });
      }
    } catch (err) {
      console.log(err);
      return res.status(500).json({ success:'false',message: 'Error decoding token' });
    }
  } else {
    res.sendStatus(403);
  }
};

router.use('/auth', authRoutes);
router.use('/vehicle', checkTokenExpiry, vehicleRoutes);
router.use('/user', checkTokenExpiry, userRoutes);
router.use('/driver', checkTokenExpiry, driverRoutes)
router.use('/order', checkTokenExpiry, orderRoutes)

module.exports = router;