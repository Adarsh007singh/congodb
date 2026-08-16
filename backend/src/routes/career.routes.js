import { Router } from 'express';
import {
  overview,
  paths,
  people,
  recommendations,
  roles,
  skillGap
} from '../controllers/career.controller.js';

const router = Router();

router.get('/people', people);
router.get('/roles', roles);
router.get('/overview/:personId', overview);
router.get('/gap/:personId', skillGap);
router.get('/paths/:personId', paths);
router.get('/recommendations/:personId', recommendations);

export default router;
