import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { app } from '../app';
import prisma from '../prisma';

jest.mock('../prisma', () => ({
  __esModule: true,
  default: {
    candidate: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    educationCatalog: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
    experienceCatalog: {
      upsert: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

const mockedPrisma = prisma as unknown as {
  candidate: { findFirst: jest.Mock; create: jest.Mock };
  educationCatalog: { upsert: jest.Mock; findMany: jest.Mock };
  experienceCatalog: { upsert: jest.Mock; findMany: jest.Mock };
};

describe('Candidate API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('responds healthcheck', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Hola LTI!');
  });

  it('creates a candidate successfully', async () => {
    mockedPrisma.candidate.findFirst.mockResolvedValue(null);
    mockedPrisma.educationCatalog.upsert.mockResolvedValue({ id: 10 });
    mockedPrisma.experienceCatalog.upsert.mockResolvedValue({ id: 20 });
    mockedPrisma.candidate.create.mockResolvedValue({
      id: 1,
      firstName: 'Ana',
      lastName: 'Gomez',
      email: 'ana@example.com',
    });

    const response = await request(app).post('/candidates').send({
      firstName: 'Ana',
      lastName: 'Gomez',
      email: 'ana@example.com',
      phone: '+34 600 111 222',
      education: 'Computer Science',
      workExperience: 'Backend Developer',
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toMatch(/added successfully/i);
  });

  it('rejects duplicate candidate', async () => {
    mockedPrisma.candidate.findFirst.mockResolvedValue({ id: 99 });
    const response = await request(app).post('/candidates').send({
      firstName: 'Ana',
      lastName: 'Gomez',
      email: 'ana@example.com',
      phone: '+34 600 111 222',
    });
    expect(response.statusCode).toBe(409);
  });

  it('rejects invalid email', async () => {
    const response = await request(app).post('/candidates').send({
      firstName: 'Ana',
      lastName: 'Gomez',
      email: 'invalid-email',
      phone: '+34 600 111 222',
    });
    expect(response.statusCode).toBe(400);
  });

  it('rejects invalid file format', async () => {
    mockedPrisma.candidate.findFirst.mockResolvedValue(null);
    const fixturePath = path.resolve(__dirname, 'sample.txt');
    fs.writeFileSync(fixturePath, 'not-a-cv');

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Ana')
      .field('lastName', 'Gomez')
      .field('email', 'ana@example.com')
      .field('phone', '+34 600 111 222')
      .attach('cv', fixturePath);

    fs.unlinkSync(fixturePath);
    expect(response.statusCode).toBe(400);
  });
});
