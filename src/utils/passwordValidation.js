const validator = require("validator");
const passwordValidation = async (req) => {
     const { currentPassword, newPassword,confirmPassword } = req.body || {};
    if(!newPassword || !confirmPassword){
    throw new Error ("All password fields are required");
    }
    if(newPassword !== confirmPassword){
    throw new Error ("New passwords do not match");
    }
    if(!validator.isStrongPassword(newPassword)){
    throw new Error ("Please enter a strong Password!");
    }
}
module.exports = { passwordValidation };