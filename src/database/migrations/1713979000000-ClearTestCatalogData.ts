import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Removes test/demo catalog data so the demo seed can load a clean store.
 * Deletes orders first (no FK to products, but clears history), then products, then categories.
 * Resets featured product IDs on payment settings.
 */
export class ClearTestCatalogData1713979000000 implements MigrationInterface {
  name = 'ClearTestCatalogData1713979000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "order"`);
    await queryRunner.query(`DELETE FROM "product"`);
    await queryRunner.query(`DELETE FROM "category"`);
    await queryRunner.query(`
      UPDATE "payment_settings"
      SET "featuredProductIds" = '[]'::jsonb
    `);
    await queryRunner.query(`
      SELECT setval(
        'order_order_no_seq',
        GREATEST(100001, (SELECT COALESCE(MAX("orderNo"), 100000) + 1 FROM "order")),
        false
      )
    `);
  }

  public async down(): Promise<void> {
    // Data wipe cannot be reversed.
  }
}
