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
  private async uploadVersion(content, previousId) {
    const tags = [
      { name: 'Content-Type', value: 'image/png' },
      { name: 'Prev-TX', value: previousId },
    ];
    const uploader = await this.getUploader();
    return await uploader.upload(content, { tags });
  }

  async uploadFile(files: Express.Multer.File[]) {
    const uploader = await this.getUploader();
    try {
      let previousId: string | null = null;
      const results: string[] = [];

      // Upload all images first
      for (const file of files) {
        const receipt = previousId
          ? await this.uploadVersion(file.buffer, previousId)
          : await uploader.upload(file.buffer, {
              tags: [{ name: 'Content-Type', value: 'image/png' }],
            });

        previousId = receipt.id;
        results.push(receipt.id);
      }

      // Define your 5 NFT types
      const NFT_TYPES = [
        { name: 'Lumina Guardian', folder: 'luminaGuardian' },
        { name: 'Prism Warrior', folder: 'prismWarrior' },
        { name: 'Eclipse Shadow', folder: 'eclipseShadow' },
        { name: 'Nova Striker', folder: 'novaStriker' },
        { name: 'Spectral Sage', folder: 'spectralSage' },
      ];
      const lvlType = ['common', 'deshi', 'sugo', 'senshi', 'shihan'];

      const map = new Map();
      const TOTAL_TYPES = 5;
      const LEVELS_PER_TYPE = 5; // Levels 1, 2, 3

      for (let i = 0; i < results.length; i++) {
        // Calculate type and level from index
        const typeIndex = Math.floor(i / LEVELS_PER_TYPE); // 0-4
        const levelIndex = i % LEVELS_PER_TYPE; // 1, 2, or 3

        // Stop if we exceed expected files
        if (typeIndex >= TOTAL_TYPES) {
          console.warn(`Skipping extra file at index ${i}`);
          continue;
        }

        const nftType = NFT_TYPES[typeIndex];

        const data = {
          name: `${nftType.name} ${lvlType[levelIndex]}`,
          symbol: 'DTKP',
          image: `https://gateway.irys.xyz/${results[i]}`,
          description: `A powerful ${nftType.name} that has reached ${lvlType[levelIndex]}. This NFT evolves as you claim XP and level up!`,
          attributes: [
            {
              trait_type: 'Level',
              value: lvlType[levelIndex],
            },
            {
              trait_type: 'Type',
              value: nftType.name,
            },
          ],
        };

        const metadataReceipt = await uploader.upload(JSON.stringify(data), {
          tags: [{ name: 'Content-Type', value: 'application/json' }],
        });

        const id = metadataReceipt.id;
        // Map to the correct path
        map.set(`${nftType.folder}/${lvlType[levelIndex]}.json`, id);

        console.log(
          `✓ Created ${nftType.folder}/${lvlType[levelIndex]}.json -> ${nftType.name} Level ${levelIndex}`,
        );
      }
      console.log(map);

      // Generate manifest
      const manifest = await uploader.uploader.generateFolder({
        items: map,
      });
      console.log({ manifest });

      const tags = [
        { name: 'Type', value: 'manifest' },
        { name: 'Content-Type', value: 'application/x.irys-manifest+json' },
      ];

      const receipt = await uploader.upload(JSON.stringify(manifest), {
        tags,
      });

      console.log(
        `\n🎉 Manifest uploaded: https://gateway.irys.xyz/${receipt.id}`,
      );

      return receipt;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('File upload failed');
    }
  }
  getHello(): string {
    return 'Hello World!';
  }
}
