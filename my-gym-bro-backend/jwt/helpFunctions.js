const jwt = require("jsonwebtoken");
const secret = 'supersecret';
function createToken(id){
    const token = jwt.sign(
        {userId: id},
        secret, { expiresIn: 3600 }
    );

    return token;
}
function decodeToken(token){
    try{
    return jwt.verify(token,secret);
    }
    catch(err){
        throw {status:401,message:{error:'Invalid token'}};
    }
}
module.exports={
    createToken,
    decodeToken
}