import { Request, Response } from 'express';
import * as settingsService from '../services/settings.service';
import { createResponse } from '../utils/response.util';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    const data = await settingsService.getUserSettings(req.user.id);
    return res.status(200).json(createResponse(true, 'Settings retrieved', data));
  } catch (error: any) {
    console.error('getSettings error:', error);
    return res.status(404).json(createResponse(false, error.message));
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, profileImage, targetRole } = req.body;
    const data = await settingsService.updateProfile(req.user.id, { name, email, profileImage, targetRole });
    return res.status(200).json(createResponse(true, 'Profile updated', data));
  } catch (error: any) {
    console.error('updateProfile error:', error);
    return res.status(500).json(createResponse(false, error.message || 'Failed to update profile'));
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json(createResponse(false, 'Missing password fields'));
    }
    
    await settingsService.changePassword(req.user.id, currentPassword, newPassword);
    return res.status(200).json(createResponse(true, 'Password updated successfully'));
  } catch (error: any) {
    console.error('changePassword error:', error);
    return res.status(400).json(createResponse(false, error.message));
  }
};

export const updatePreferences = async (req: AuthRequest, res: Response) => {
  try {
    const data = await settingsService.updateSettings(req.user.id, req.body);
    return res.status(200).json(createResponse(true, 'Settings updated', data));
  } catch (error: any) {
    console.error('updatePreferences error:', error);
    return res.status(500).json(createResponse(false, error.message || 'Failed to update settings'));
  }
};

export const exportUserData = async (req: AuthRequest, res: Response) => {
  try {
    const data = await settingsService.exportUserData(req.user.id);
    return res.status(200).json(createResponse(true, 'User data exported', data));
  } catch (error: any) {
    console.error('exportUserData error:', error);
    return res.status(500).json(createResponse(false, error.message || 'Failed to export user data'));
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    await settingsService.deleteAccount(req.user.id);
    return res.status(200).json(createResponse(true, 'Account deleted successfully'));
  } catch (error: any) {
    console.error('deleteAccount error:', error);
    return res.status(500).json(createResponse(false, error.message || 'Failed to delete account'));
  }
};
