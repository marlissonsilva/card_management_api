import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', async () => {
  let app: INestApplication<App>;
  let uuid: string;
  const dto = {
    email: 'alice23@prisma.io',
    username: 'Alice 2 Atualizado',
    password: 'Password78&',
    invoice_closing: 15,
    invoice_due: 22,
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (POST)', async () => {
    const response = await request(app.getHttpServer())
      .post('/user')
      .send(dto)
      .expect(201);
    expect(response.body).toHaveProperty('uuid');
    expect(response.body.email).toBe(dto.email);
    uuid = response.body.uuid;
  });

  it('/ (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/user')
      .expect(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('/ (GET:uuid)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/user/${uuid}`)
      .expect(200);
    expect(response.body.uuid).toBe(uuid);
  });

  it('/ (PATCH) - should update only username', async () => {
    const updateDto = {
      username: 'Beltrano',
    };
    const response = await request(app.getHttpServer())
      .patch(`/user/${uuid}`)
      .send(updateDto)
      .expect(200);

    expect(response.body).toHaveProperty('uuid');
    expect(response.body.username).toBe(updateDto.username);
    uuid = response.body.uuid;
  });

  it('/ (PATCH) - should update all fields', async () => {
    const updateDto = {
      email: 'alice23@prisma.io',
      username: 'Alice 2 Atualizado',
      password: 'Password78&ryd',
      invoice_closing: 19,
      invoice_due: 20,
    };
    const response = await request(app.getHttpServer())
      .patch(`/user/${uuid}`)
      .send(updateDto)
      .expect(200);

    expect(response.body).toHaveProperty('uuid');
    expect(response.body.username).toBe(updateDto.username);
    uuid = response.body.uuid;
  });

  it('/ (DELETE)', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/user/${uuid}`)
      .expect(200);

    expect(response.body).toHaveProperty('uuid');
    expect(response.body.email).toBe(dto.email);
    uuid = response.body.uuid;
  });

  afterEach(async () => {
    await app.close();
  });
});
