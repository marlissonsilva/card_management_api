import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (POST)', () => {
    return request(app.getHttpServer())
      .post('/user')
      .expect(201)
      .expect('This action adds a new user');
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/user')
      .expect(200)
      .expect('This action returns all user');
  });

  const uuid = '23jhwrkhvg3k4g54jkgjk';
  it('/ (GET:uuid)', () => {
    return request(app.getHttpServer())
      .get(`/user/${uuid}`)
      .expect(200)
      .expect(`This action returns a #${uuid} user`);
  });

  it('/ (PATCH)', () => {
    return request(app.getHttpServer())
      .patch(`/user/${uuid}`)
      .expect(200)
      .expect(`This action updates a #${uuid} user`);
  });

  it('/ (DELETE)', () => {
    return request(app.getHttpServer())
      .delete(`/user/${uuid}`)
      .expect(200)
      .expect(`This action removes a #${uuid} user`);
  });

  afterEach(async () => {
    await app.close();
  });
});
