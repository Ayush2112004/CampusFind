import { prisma } from "../../app";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthService {
  async register(data: any) {
    const existing = await prisma.user.findUnique({
      where: { collegeEmail: data.collegeEmail }
    });
    
    if (existing) {
      throw new Error("Email already registered");
    }

    const domain = process.env.COLLEGE_EMAIL_DOMAIN || "college.edu";
    if (!data.collegeEmail.endsWith(`@${domain}`)) {
      throw new Error(`Email must belong to ${domain}`);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        collegeEmail: data.collegeEmail,
        password: hashedPassword,
        department: data.department,
        studentId: data.studentId,
      }
    });

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async login(email: string, pass: string) {
    const user = await prisma.user.findUnique({ where: { collegeEmail: email } });
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValid = await bcrypt.compare(pass, user.password);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1d" }
    );

    const { password, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async getUserById(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error("User not found");
    
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
