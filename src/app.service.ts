import { Uploader } from '@irys/upload';
import Ethereum from '@irys/upload-ethereum';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as dotenv from 'dotenv';
dotenv.config();
@Injectable()
export class AppService {
  private async getUploader() {
    const irysUploader = Uploader(Ethereum).withWallet(process.env.PRIVATE_KEY);
    return await irysUploader.build();
  }

  async uploadFile(file: Express.Multer.File) {
    try {
      const uploader = await this.getUploader();
      const result = await uploader.upload(file.buffer, {
        tags: [
          { name: 'Content-Type', value: file.mimetype },
          { name: 'fileName', value: file.originalname },
        ],
      });
      return result;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('File upload failed');
    }
  }
  getHello(): string {
    return 'Hello World!';
  }
}
