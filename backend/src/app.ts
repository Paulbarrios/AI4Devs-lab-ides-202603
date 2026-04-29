import path from 'path';
import fs from 'fs';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import prisma from './prisma';

const MAX_CV_BYTES = 25 * 1024 * 1024;
const uploadDir = path.resolve(process.cwd(), 'uploads', 'cvs');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_CV_BYTES },
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const hasValidExtension = /\.(pdf|docx)$/i.test(file.originalname);
    if (!allowedMimeTypes.includes(file.mimetype) || !hasValidExtension) {
      cb(new Error('CV must be a PDF or DOCX file.'));
      return;
    }
    cb(null, true);
  },
});

const normalizePhone = (value: string) => value.replace(/\D/g, '');
const normalizeCatalog = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export const app = express();
app.use(
  cors({
    origin: ['http://localhost:3000'],
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.send('Hola LTI!');
});

app.post('/candidates', upload.single('cv'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, email, phone, address, education, workExperience } = req.body;
    if (!firstName || !lastName || !email || !phone) {
      throw new ApiError(400, 'firstName, lastName, email and phone are required.');
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(String(email))) {
      throw new ApiError(400, 'Email has invalid format.');
    }
    const normalizedPhone = normalizePhone(String(phone));
    if (!normalizedPhone) {
      throw new ApiError(400, 'Phone has invalid format.');
    }

    const duplicate = await prisma.candidate.findFirst({
      where: {
        OR: [{ email: String(email).trim().toLowerCase() }, { normalizedPhone }],
      },
    });
    if (duplicate) {
      throw new ApiError(409, 'Candidate already exists with same email or phone.');
    }

    let educationEntryId: number | undefined;
    if (education && String(education).trim()) {
      const value = String(education).trim();
      const normalizedValue = normalizeCatalog(value);
      const entry = await prisma.educationCatalog.upsert({
        where: { normalizedValue },
        create: { value, normalizedValue },
        update: {},
      });
      educationEntryId = entry.id;
    }

    let experienceEntryId: number | undefined;
    if (workExperience && String(workExperience).trim()) {
      const value = String(workExperience).trim();
      const normalizedValue = normalizeCatalog(value);
      const entry = await prisma.experienceCatalog.upsert({
        where: { normalizedValue },
        create: { value, normalizedValue },
        update: {},
      });
      experienceEntryId = entry.id;
    }

    const created = await prisma.candidate.create({
      data: {
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: String(email).trim().toLowerCase(),
        phone: String(phone),
        normalizedPhone,
        address: address ? String(address).trim() : null,
        educationEntryId,
        experienceEntryId,
        cvOriginalName: req.file?.originalname ?? null,
        cvMimeType: req.file?.mimetype ?? null,
        cvSizeBytes: req.file?.size ?? null,
        cvStoragePath: req.file?.path ?? null,
      },
    });

    res.status(201).json({
      message: 'Candidate added successfully.',
      candidate: {
        id: created.id,
        firstName: created.firstName,
        lastName: created.lastName,
        email: created.email,
      },
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
});

app.get('/suggestions/education', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    const rows = await prisma.educationCatalog.findMany({
      where: q
        ? { normalizedValue: { contains: normalizeCatalog(q) } }
        : undefined,
      orderBy: { value: 'asc' },
      take: 10,
    });
    res.json({ suggestions: rows.map((r) => r.value) });
  } catch (error) {
    next(error);
  }
});

app.get('/suggestions/experience', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    const rows = await prisma.experienceCatalog.findMany({
      where: q
        ? { normalizedValue: { contains: normalizeCatalog(q) } }
        : undefined,
      orderBy: { value: 'asc' },
      take: 10,
    });
    res.json({ suggestions: rows.map((r) => r.value) });
  } catch (error) {
    next(error);
  }
});

app.delete('/candidates/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new ApiError(400, 'Candidate id must be numeric.');
    }
    const candidate = await prisma.candidate.findUnique({ where: { id } });
    if (!candidate) {
      throw new ApiError(404, 'Candidate not found.');
    }
    if (candidate.cvStoragePath && fs.existsSync(candidate.cvStoragePath)) {
      fs.unlinkSync(candidate.cvStoragePath);
    }
    await prisma.candidate.delete({ where: { id } });
    res.json({ message: 'Candidate deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'CV exceeds maximum size of 25 MB.' });
    return;
  }
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err.message.includes('CV must be a PDF or DOCX file')) {
    res.status(400).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});
