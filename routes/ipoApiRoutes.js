import express from 'express';
import { createIpo, getIpo, updateIpo, updateIpoStatus, deleteIpo } from '../controllers/ipoController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/create', authenticateToken, createIpo);
router.get('/get', authenticateToken, getIpo);
router.get('/get/:id',authenticateToken, getIpo)
router.put('/update/:id', authenticateToken, updateIpo);
router.put('/update-status/:id', authenticateToken, updateIpoStatus);
router.delete('/delete/:id', authenticateToken, deleteIpo);


export default router;