import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      service: 'recommendation-api',
      status: 'ok',
    };
  }
}
