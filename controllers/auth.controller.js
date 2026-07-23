import { UserModel } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";



const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "1d" }
  );
};

export const registerController = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      adminCode,
      workerCode,
      department,
      experience
    } = req.body;
  if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }
    const exist = await UserModel.findOne({ email });
    if (exist) {
      return res.status(409).json({
        message: "User already exists"
      });
    }
    if (role === "admin" && adminCode !== process.env.ADMIN_SECRET_CODE) {
      return res.status(403).json({
        message: "Invalid admin code"
      });
    }
    if (role === "worker" && workerCode !== process.env.WORKER_SECRET_CODE) {
      return res.status(403).json({
        message: "Invalid worker code"
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
       ...(role === "worker" && {
    workerDetails: {
      department,
      experience,
    },
  }),
    });
    const token = generateToken(user);
      res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        
      }
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log(" Entered Email:", email);
    console.log(" Entered Password:", password);  

   let user = await UserModel.findOne({ email }).select("+password");
   
   console.log("User from DB:", user);        
    console.log(" DB Password:", user?.password);

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    console.log("Password Match:", isMatch); 

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const currentUserController = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).select("-password");

    res.json(user);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




export const logoutController = (req, res) => {
  res.json({ message: "Logout successful" });
};