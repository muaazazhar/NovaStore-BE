import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserIsDemo1796515200000 implements MigrationInterface {
  name = 'AddUserIsDemo1796515200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "is_demo" boolean NOT NULL DEFAULT false`,
    );
    // The logins published on the portfolio are read-only.
    await queryRunner.query(
      `UPDATE "users" SET "is_demo" = true WHERE lower("email") IN ('admin@store.com', 'customer@store.com')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "is_demo"`,
    );
  }
}
