const fs = require('fs');
const path = require('path');

const baseDir = __dirname;

const files = {
  'src/utils/jwt.util.ts': `import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development_only';
const JWT_EXPIRES_IN = '7d';

export const generateToken = (userId: string, role: string): string => {
  return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, JWT_SECRET);
};

export const decodeToken = (token: string): any => {
  return jwt.decode(token);
};
`,
  'src/utils/password.util.ts': `import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};
`,
  'src/validators/auth.validation.ts': `import { z } from 'zod';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$/;
const passwordMessage = 'Password must be at least 8 characters long, include uppercase, lowercase, number, and special character.';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().regex(passwordRegex, passwordMessage),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().regex(passwordRegex, passwordMessage),
});
`,
  'src/middlewares/authenticate.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';
import { createResponse } from '../utils/response.util';

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      res.status(401).json(createResponse(false, 'Unauthorized access: No token provided'));
      return;
    }

    const decoded = verifyToken(token);
    (req as any).user = decoded; // Attach user payload to request
    next();
  } catch (error: any) {
    res.status(401).json(createResponse(false, 'Unauthorized access: Invalid or expired token'));
  }
};
`,
  'src/middlewares/authorize.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';

export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;

    if (!user || !roles.includes(user.role)) {
      res.status(403).json(createResponse(false, 'Forbidden: Insufficient privileges'));
      return;
    }

    next();
  };
};
`,
  'src/middlewares/validate.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { createResponse } from '../utils/response.util';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors,
        });
        return;
      }
      next(error);
    }
  };
};
`,
  'src/services/auth.service.ts': `import prisma from '../config/database';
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
    console.log(\`Mock Email: Reset password link -> http://localhost:3000/reset-password?token=\${resetToken}\`);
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
`,
  'src/controllers/auth.controller.ts': `import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { createResponse } from '../utils/response.util';

const authService = new AuthService();

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await authService.register(req.body);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(201).json(createResponse(true, 'User registered successfully', { user, token }));
  } catch (error: any) {
    if (error.message === 'DUPLICATE_EMAIL') {
      res.status(409).json({ success: false, message: 'Email already in use', errors: [] });
    } else {
      next(error);
    }
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await authService.login(req.body);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json(createResponse(true, 'Login successful', { user, token }));
  } catch (error: any) {
    if (error.message === 'INVALID_CREDENTIALS') {
      res.status(401).json({ success: false, message: 'Invalid email or password', errors: [] });
    } else {
      next(error);
    }
  }
};

export const getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const user = await authService.getCurrentUser(userId);
    res.status(200).json(createResponse(true, 'User fetched successfully', user));
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.status(200).json(createResponse(true, 'Logged out successfully'));
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.forgotPassword(req.body.email);
    res.status(200).json(createResponse(true, 'If an account exists, a reset link was sent'));
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json(createResponse(true, 'Password has been reset successfully'));
  } catch (error: any) {
    if (error.message === 'INVALID_TOKEN') {
      res.status(400).json({ success: false, message: 'Invalid or expired token', errors: [] });
    } else {
      next(error);
    }
  }
};
`,
  'src/routes/auth.routes.ts': `import { Router } from 'express';
import { register, login, getCurrentUser, logout, forgotPassword, resetPassword } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validation';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getCurrentUser);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// Note: Google OAuth routes are typically handled directly in app.ts or a separate oauth.routes.ts 
// that integrates directly with passport, but we've placed the service logic inside auth.service.ts

export default router;
`
};

for (const [file, content] of Object.entries(files)) {
  const dir = path.dirname(path.join(baseDir, file));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(baseDir, file), content);
}
console.log('Auth files scaffolded successfully.');
