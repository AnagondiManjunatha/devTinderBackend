const express = require("express");
const changePasswordRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const { passwordValidation } = require("../utils/passwordValidation");
const bcrypt = require("bcrypt");

// changePasswordRouter.post("/change", userAuth, async (req, res) => {
//     try {

//         await passwordValidation(req);
        
//         const loggedInUser = req.user;


//         const { currentPassword,newPassword } = req.body || {};

//         const hashPassowrd = await bcrypt.hash(newPassword, 10);
//             // const passwordHash = await bcrypt.hash(password, 10);
        
//         const isMatch = await loggedInUser.comparePassword(currentPassword);
//         if (!isMatch) {
//             throw new Error("Current password is incorrect");
//         }

//         loggedInUser.password = newPassword;
//         const emailId = loggedInUser.email; 
//         await loggedInUser.save();
//         res.json({ message: "Password changed successfully for " + emailId });
//     } catch (err) {
//         res.status(400).json({ message: "ERROR : " + err.message });
//     }
// });
changePasswordRouter.post("/change", userAuth, async (req, res) => {
    try {
        await passwordValidation(req);

        const loggedInUser = req.user;
        
        const { confirmPassword, newPassword } = req.body;

        // Verify current password
        const isMatch = await loggedInUser.validatePassword(confirmPassword);

        if (!isMatch) {
            throw new Error("Current password is incorrect");
        }

        // Prevent using the same password
        // const isSamePassword = await loggedInUser.comparePassword(newPassword);

        // if (isSamePassword) {
        //     throw new Error("New password cannot be the same as the current password");
        // }

        // If using pre-save hook, assign plain password
       
        const passwordHash = await bcrypt.hash(newPassword, 10);
        loggedInUser.password = passwordHash;

        await loggedInUser.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (err) {
        res.status(400).json({"ERROR:": {success: false,message: err.message }});
    }
});

module.exports = changePasswordRouter;