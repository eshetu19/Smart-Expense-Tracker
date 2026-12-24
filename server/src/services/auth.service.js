import mongoose from 'mongoose';
import userRepository from '../repositories/user.repository.js';

import tokenRepository from '../repositories/token.repository.js';
import tokenService from './token.service.js';
import userSettingsService from './userSettings.service.js';
import emailService from './email.service.js';   
import ApiError from '../utils/ApiError.js';
import config from '../config/index.js';
import logger from '../utils/logger.js';


const register = async (data , deviceInfo) =>{
    if(await userRepository.existsByEmail(data.email)){
        throw ApiError.conflict('Email Already registered')
    }
    if(await userRepository.existsByUsername(data.username)){
        throw ApiError.conflict('Username already taken')
    }

  const createData = {
  username: data.username,
  email: data.email,
  password: data.password,
  firstName: data.firstName,
  lastName: data.lastName,
};

if (data.phoneNumber) {
  createData.phoneNumber = data.phoneNumber;
}

const user = await userRepository.create(createData);

    await userSettingsService.getByUser(user._id);

    const {rawToken:verificationToken} = await 
    tokenService.createEmailVerificationToken(user._id)

    const verificationUrl=`${config.app.clientUrl}/verify-email?token=${verificationToken}`
    let verificationEmailSent = true;

try {
  await emailService.sendVerificationEmail(user, verificationUrl);
} catch (err) {
  verificationEmailSent = false;

  logger.error('Registration verification email delivery failed', {
    userId: String(user._id),
    error: err.message,
  });
}
    const accessToken = tokenService.signAccessToken(user)
    const { rawToken: refreshToken, expiresAt: refreshTokenExpiresAt } =
    await tokenService.createRefreshToken(user, deviceInfo);

    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
        refreshTokenExpiresAt,
        verificationEmailSent,
    };
};



const login = async (email , password , deviceInfo={}) =>{
    const user = await userRepository.findByEmailWithPassword(email)
    if(!user){
        throw ApiError.unauthorized('Invalid credentials')
    } 

    if(!user.isActive){
        throw ApiError.forbidden('Account is Deactivated')
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  try {
    await userRepository.updateLastLogin(user._id);
  } catch (err) {
    
  }
   const accessToken = tokenService.signAccessToken(user)
   const { rawToken: refreshToken, expiresAt: refreshTokenExpiresAt } =
    await tokenService.createRefreshToken(user, deviceInfo);
    return {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
        refreshTokenExpiresAt,

    };
};

const refresh = async (rawRefreshToken , deviceInfo = {}) =>{
    const tokenDoc = await tokenService.verifyRefreshToken(rawRefreshToken)
    
    
    const user = await userRepository.findById(tokenDoc.user)
    if (!user) {
    await tokenRepository.revokeRefreshTokenById(tokenDoc._id);
    throw ApiError.unauthorized('User no longer exists');
    }

    if (!user.isActive) {
    await tokenRepository.revokeRefreshTokenById(tokenDoc._id);
    throw ApiError.forbidden('Account is deactivated');
  }


  const {rawToken:newRefreshToken,expiresAt: refreshTokenExpiresAt} =
  await tokenService.rotateRefreshToken(rawRefreshToken,user,deviceInfo)
  
  const accessToken = tokenService.signAccessToken(user);

  return {
    accessToken,
    refreshToken: newRefreshToken,
    refreshTokenExpiresAt,
  };
};

const logout = async (rawRefreshToken) =>{
    try {
        const tokenDoc = await tokenService.verifyRefreshToken(rawRefreshToken)
        await tokenRepository.revokeRefreshTokenById(tokenDoc._id);
    } catch (err) {
        
    }
    return {message : 'Logged out'}
};

const logoutAll = async (userId) =>{
    await tokenRepository.revokeAllRefreshTokensByUser(userId)
    return {message:'Logged out from all device'}
};

const forgotPassword = async (email) => {
  const user = await userRepository.findByEmail(email);

  const genericResponse = {
    message:
      'If an account with that email exists, a password reset link has been sent.',
  };

  if (!user) return genericResponse;

  const { rawToken } = await tokenService.createPasswordResetToken(user._id);
  const resetUrl = `${config.app.clientUrl}/reset-password?token=${rawToken}`;

  try {
    await emailService.sendPasswordResetEmail(user, resetUrl);
  } catch (err) {
    logger.error('Password reset email delivery failed', {
      userId: String(user._id),
      error: err.message,
    });
  }

  return genericResponse;
};


const resetPassword = async (rawResetToken, newPassword) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const tokenDoc = await tokenService.consumePasswordResetToken(
        rawResetToken,
        { session }
      );

      const user = await userRepository.findById(tokenDoc.user, { session });

      if (!user) {
        throw ApiError.badRequest('Invalid reset token');
      }

      if (!user.isActive) {
        throw ApiError.forbidden('Account is deactivated');
      }

      const updatedUser = await userRepository.updatePassword(
        user._id,
        newPassword,
        { session }
      );

      if (!updatedUser) {
        throw ApiError.badRequest('Invalid reset token');
      }

      await tokenRepository.revokeAllRefreshTokensByUser(user._id, {
        session,
      });
    });

    return {
      message: 'Password reset. Please log in with your new password.',
    };
  } finally {
    await session.endSession();
  }
};

const sendEmailVerification = async (userId) => {

    const user = await userRepository.findById(userId)
    if(!user) throw ApiError.notFound('User not found')
    
    if(user.isEmailVerified) throw ApiError.badRequest('Email Already verified')
    const { rawToken } =
    await tokenService.createEmailVerificationToken(user._id);
    const verificationUrl =
     `${config.app.clientUrl}/verify-email?token=${rawToken}`;

    await emailService.sendVerificationEmail(user, verificationUrl);
    
     return {
        message : 'Verification email sent',
       
     }

    
    };

const verifyEmail = async (rawVerificationToken) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const tokenDoc = await tokenService.consumeEmailVerificationToken(
        rawVerificationToken,
        { session }
      );

      const user = await userRepository.findById(tokenDoc.user, { session });

      if (!user) {
        throw ApiError.badRequest('Invalid Verification Token');
      }

      if (user.isEmailVerified) {
        result = { message: 'Email already verified' };
        return;
      }

      const updatedUser = await userRepository.markEmailVerified(user._id, {
        session,
      });

      if (!updatedUser) {
        throw ApiError.badRequest('Invalid Verification Token');
      }

      result = { message: 'Email Verified Successfully' };
    });

    return result;
  } finally {
    await session.endSession();
  }
};
 
const sanitizeUser =(user) =>{
        const obj = user.toObject ? user.toObject() : { ...user };
        delete obj.password;
        return obj;
    };

    export default {
         register,
         login,
         refresh,
         logout,
         logoutAll,
         forgotPassword,
         resetPassword,
         sendEmailVerification,
         verifyEmail,
};






