import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { faker } from '@faker-js/faker';
import csv from 'csv-parser';
import * as fs from 'node:fs';
import { join } from 'node:path';
import { Repository } from 'typeorm';
import { UsedCar } from '../entities/used-car.entity';

type UsedCarCsvRow = {
  serial_no: string;
  car_name: string;
  brand: string;
  model: string;
  seller_type: string;
  fuel_type: string;
  transmission_type: string;
  vehicle_age: string;
  mileage: string;
  engine: string;
  max_power: string;
  seats: string;
  km_driven: string;
  selling_price: string;
};

type SeedExistsRow = {
  seeded_marker: number;
};

const REVIEW_TRAITS = [
  'reliable',
  'cheap maintenance',
  'comfortable',
  'premium',
  'fun to drive',
  'great handling',
  'good mileage',
] as const;

const CSV_FILENAMES = ['cardekho.csv', 'cardekho_dataset.csv'] as const;

const SUV_KEYWORDS = [
  'scorpio',
  'xuv',
  'seltos',
  'creta',
  'harrier',
  'hexa',
  'nexon',
  'ecosport',
  'duster',
  'venue',
  'brezza',
  'sonet',
  'compass',
  'fortuner',
  'kushaq',
  'taigun',
] as const;

const SEDAN_KEYWORDS = [
  'city',
  'amaze',
  'verna',
  'ciaz',
  'dzire',
  'vento',
  'rapid',
  'superb',
  'octavia',
  'corolla',
  'yaris',
  'etios',
  'aura',
  'xcent',
  'elantra',
] as const;

const MUV_KEYWORDS = [
  'ertiga',
  'innova',
  'carens',
  'triber',
  'mobilio',
  'lodgy',
  'enjoy',
  'marazzo',
  'go plus',
  'xylo',
  'evalia',
] as const;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(UsedCar) private readonly carRepo: Repository<UsedCar>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const alreadySeeded = await this.carRepo
      .createQueryBuilder('car')
      .select('1', 'seeded_marker')
      .limit(1)
      .getRawOne<SeedExistsRow>();

    if (alreadySeeded) {
      const count = await this.carRepo.count();
      this.logger.log(
        `Database already seeded with ${count} cars. Skipping...`,
      );
      return;
    }

    this.logger.log('Database is empty. Starting seeding process from CSV...');
    await this.seedDatabase();
  }

  async seedDatabase(): Promise<void> {
    const csvPath = this.resolveCsvPath();
    const rows = await this.readCsvRows(csvPath);

    if (rows.length === 0) {
      this.logger.warn(`No rows found in seed file: ${csvPath}`);
      return;
    }

    const carsToSave = rows.map((row) => this.mapRowToEntity(row));

    await this.carRepo.save(carsToSave, { chunk: 1000 });
    this.logger.log(`Successfully seeded ${carsToSave.length} used cars.`);
  }

  private readCsvRows(csvPath: string): Promise<UsedCarCsvRow[]> {
    return new Promise((resolve, reject) => {
      const rows: UsedCarCsvRow[] = [];

      fs.createReadStream(csvPath)
        .on('error', reject)
        .pipe(
          csv({
            mapHeaders: ({ header, index }) =>
              header.trim() === '' && index === 0 ? 'serial_no' : header.trim(),
          }),
        )
        .on('data', (row: UsedCarCsvRow) => {
          rows.push(row);
        })
        .on('end', () => resolve(rows))
        .on('error', reject);
    });
  }

  private mapRowToEntity(row: UsedCarCsvRow): UsedCar {
    const brand = row.brand.trim();
    const model = row.model.trim();
    const carName = row.car_name.trim();
    const price = this.parseDecimal(row.selling_price);
    const seats = this.parseInteger(row.seats);
    const transmission = row.transmission_type.trim();
    const bodyType = this.inferBodyType(carName, model, seats);

    return this.carRepo.create({
      serial_no: this.parseInteger(row.serial_no),
      car_name: carName,
      brand,
      model,
      seller_type: row.seller_type.trim(),
      fuel_type: row.fuel_type.trim(),
      transmission_type: transmission,
      vehicle_age: this.parseInteger(row.vehicle_age),
      mileage: this.parseDecimal(row.mileage),
      engine: this.parseInteger(row.engine),
      max_power: this.parseDecimal(row.max_power),
      seats,
      km_driven: this.parseInteger(row.km_driven),
      selling_price: price,
      body_type: bodyType,
      has_sunroof: price >= 800000 || bodyType === 'SUV',
      has_touchscreen: price >= 450000,
      has_rear_ac: seats >= 6 || price >= 700000,
      has_6_airbags: price >= 900000,
      has_reverse_camera:
        transmission === 'Automatic' || price >= 600000 || bodyType === 'SUV',
      safety_ratings: faker.number.int({ min: 2, max: 5 }),
      user_reviews: `Bought this ${brand} ${model} used. It has been very ${faker.helpers.arrayElement(REVIEW_TRAITS)}. ${faker.lorem.sentences(1)}`,
    });
  }

  private resolveCsvPath(): string {
    for (const fileName of CSV_FILENAMES) {
      const candidatePath = join(process.cwd(), 'data', fileName);

      if (fs.existsSync(candidatePath)) {
        return candidatePath;
      }
    }

    throw new Error(
      `Seed file not found. Expected one of: ${CSV_FILENAMES.join(', ')}`,
    );
  }

  private inferBodyType(
    carName: string,
    model: string,
    seats: number,
  ): 'Hatchback' | 'Sedan' | 'SUV' | 'MUV' {
    const source = `${carName} ${model}`.toLowerCase();

    if (seats >= 7 || this.includesKeyword(source, MUV_KEYWORDS)) {
      return 'MUV';
    }

    if (this.includesKeyword(source, SUV_KEYWORDS)) {
      return 'SUV';
    }

    if (this.includesKeyword(source, SEDAN_KEYWORDS)) {
      return 'Sedan';
    }

    return 'Hatchback';
  }

  private includesKeyword(
    source: string,
    keywords: readonly string[],
  ): boolean {
    return keywords.some((keyword) => source.includes(keyword));
  }

  private parseInteger(value: string): number {
    const sanitizedValue = value.replace(/[^\d-]/g, '');
    const parsedValue = Number.parseInt(sanitizedValue, 10);

    return Number.isNaN(parsedValue) ? 0 : parsedValue;
  }

  private parseDecimal(value: string): number {
    const sanitizedValue = value.replace(/[^\d.-]/g, '');
    const parsedValue = Number.parseFloat(sanitizedValue);

    return Number.isNaN(parsedValue) ? 0 : parsedValue;
  }
}
