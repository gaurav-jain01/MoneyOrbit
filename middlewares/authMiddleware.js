import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if(!authHeader) {
        return res.status(401).json({message: 'Unauthorized'});
    }
    
    const tokenValue = authHeader.split(' ')[1];
    
    if(!tokenValue) {
        return res.status(401).json({message: 'Unauthorized'});
    }
    
    try {
        const decoded = jwt.verify(tokenValue, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({message: 'Unauthorized'});
    }
}

export const generateToken = (userId) => {
    return jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: '20h'});
}