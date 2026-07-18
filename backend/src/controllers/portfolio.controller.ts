import { Request, Response } from 'express';
import { createResponse } from '../utils/response.util';
import * as portfolioService from '../services/portfolio.service';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getPortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const portfolio = await portfolioService.getPortfolio(req.user!.id);
    if (!portfolio) {
      return res.status(200).json(createResponse(true, 'Portfolio not found', null));
    }
    return res.status(200).json(createResponse(true, 'Portfolio fetched', portfolio));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const generatePortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const { themeId } = req.body;
    const portfolio = await portfolioService.generatePortfolio(req.user!.id, themeId);
    return res.status(201).json(createResponse(true, 'Portfolio generated successfully', portfolio));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updatePortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const portfolio = await portfolioService.updatePortfolio(req.user!.id, req.body);
    return res.status(200).json(createResponse(true, 'Portfolio updated successfully', portfolio));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const getThemes = async (req: Request, res: Response) => {
  try {
    const themes = await portfolioService.getThemes();
    return res.status(200).json(createResponse(true, 'Themes fetched', themes));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
