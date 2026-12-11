import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const protect = (req: Request, res: Response, next: NextFunction) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
       res.status(401).json({ success: false, message: "Not authorized, no token" });
       return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    (req as any).user = decoded;
    
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Not authorized, token failed" });
    return;
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes((req as any).user.role)) {
       res.status(403).json({ success: false, message: `User role ${(req as any).user.role} is not authorized` });
       return;
    }
    next();
  };
};
