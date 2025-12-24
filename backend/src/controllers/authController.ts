import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const jwt_secret = process.env.SESSION_SECRET;

export const register = async (req: Request, res: Response, next: NextFunction) => {
  console.log(req.body);
  const { name, email, password, role } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    if (!jwt_secret) {
      return next(new Error('Server misconfiguration: SESSION_SECRET not set'));
    }
    const token = jwt.sign({ email, role }, jwt_secret as string, { expiresIn: '360h' });
    const newUser = new User({ name, email, password: hashedPassword, role });
    await newUser.save();
    return res.status(201).json({ message: 'User registered successfully', token: token });
  } catch (err) {
    return next(err as any);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  console.log(req.body);
  const { email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (!existingUser.password) {
        // Fallback if user exists but has no password set (corrupted or social login user potentially)
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const passwordMatch = bcrypt.compareSync(password, existingUser.password);
      if (passwordMatch) {
        if (!jwt_secret) {
          return next(new Error('Server misconfiguration: SESSION_SECRET not set'));
        }
        const token = jwt.sign({ email: existingUser.email, role: existingUser.role }, jwt_secret as string, { expiresIn: '360h' });
        return res.status(200).json({ message: 'Login successful', token: token });
      } else {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
    }
    return res.status(401).json({ message: 'Invalid credentials' });
  } catch (err) {
    return next(err as any);
  }
};

export const logout = (req: Request, res: Response) => {
  res.status(200).json({ message: 'Logout successful', token: null });
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = (req as any).user.email;
    const user = await User.findOne({ email: email });
    return res.status(200).json({ message: 'User info', user: user });
  } catch (err) {
    return next(err as any);
  }
};