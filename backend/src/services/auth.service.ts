import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password.util';
import { generateToken } from '../utils/jwt.util';

export class AuthService {
  async register(data: any) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new Error('DUPLICATE_EMAIL');
    }

    const hashedPassword = await hashPassword(data.password);
    
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        provider: 'LOCAL',
        role: 'USER',
      },
    });

    const token = generateToken(user.id, user.role);
    return { user: this.sanitizeUser(user), token };
  }

  async login(data: any) {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.password) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const isValid = await comparePassword(data.password, user.password);
    if (!isValid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const token = generateToken(user.id, user.role);
    return { user: this.sanitizeUser(user), token };
  }

  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('USER_NOT_FOUND');
    return this.sanitizeUser(user);
  }

  async processGoogleLogin(profile: any) {
    let user = await prisma.user.findUnique({ where: { googleId: profile.id } });
    
    if (!user) {
      user = await prisma.user.findUnique({ where: { email: profile.emails[0].value } });
      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId: profile.id, provider: 'GOOGLE' },
        });
      } else {
        user = await prisma.user.create({
          data: {
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            profileImage: profile.photos[0]?.value,
            provider: 'GOOGLE',
            role: 'USER',
            isVerified: true,
          },
        });
      }
    }

    const token = generateToken(user.id, user.role);
    return { user: this.sanitizeUser(user), token };
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return true; // Pretend it worked to prevent email enumeration

    // Mock token generation and saving to DB
    const resetToken = 'mock_reset_token_' + Date.now();
    await prisma.user.update({
      where: { id: user.id },
      data: { resetPasswordToken: resetToken, resetPasswordExpires: new Date(Date.now() + 3600000) },
    });

    // Mock sending email
    console.log(`Mock Email: Reset password link -> http://localhost:3000/reset-password?token=${resetToken}`);
    return true;
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { gt: new Date() },
      },
    });

    if (!user) {
      throw new Error('INVALID_TOKEN');
    }

    const hashedPassword = await hashPassword(newPassword);
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    return true;
  }

  private sanitizeUser(user: any) {
    const { password, resetPasswordToken, resetPasswordExpires, ...safeUser } = user;
    return safeUser;
  }
}
