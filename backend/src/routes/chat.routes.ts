import express from 'express';
import { sendMessage, getHistory, getSession, deleteHistory } from '../controllers/chat.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validate } from '../middlewares/validate.middleware';
import { sendMessageSchema } from '../validators/chat.validation';

const router = express.Router();

router.use(authenticate);

router.post('/send', validate(sendMessageSchema), sendMessage);
router.get('/history', getHistory);
router.get('/session/:id', getSession);
router.delete('/history', deleteHistory);

export default router;
