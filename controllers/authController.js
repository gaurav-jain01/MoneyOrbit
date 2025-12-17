import { sendResponse } from '../utils/response.js';
import Admin from '../models/adminModel.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../middlewares/authMiddleware.js';

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if email already exists
        const existingUser = await Admin.findOne({ email });
        if (existingUser) {
            return sendResponse(res, 400, false, "Email already exists", null);
        }

        // Create new admin
        const user = await Admin.create({ name, email, password });

        return sendResponse(res, 201, true, 'User registered successfully', user);

    } catch (error) {
        return sendResponse(res, 500, false, "Error registering admin", error.message);
    }
}


export const login = async (req, res) => {
    try {
      const { email, password } = req.body;
  
      const admin = await Admin.findOne({ email });
      if (!admin) {
        return sendResponse(res, 400, false, "Admin not found", null);
      }
  
      // Compare hashed password
      const isPasswordCorrect = password === admin.password;
      if (!isPasswordCorrect) {
        return sendResponse(res, 400, false, "Invalid password", null);
      }
  
      // Generate JWT Token here
      const token = generateToken(admin._id);
  
      return sendResponse(res, 200, true, "Admin logged in successfully", {
        id: admin._id,
        email: admin.email,
        token: token,
      });
  
    } catch (error) {
      return sendResponse(res, 500, false, "Error logging in admin", error.message);
    }
  };


export const logout = async (req, res) =>{
  return sendResponse(res, 200, "session logout!");
}