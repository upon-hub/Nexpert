/**
 * Seed door_definitions and atar_conversion tables.
 * Run after db:migrate:doors. Idempotent — uses ON CONFLICT for door_definitions and
 * truncate-replace for atar_conversion (small reference table, easier than per-row upsert).
 */
import { pool } from '../config/database.js';
import { DOOR_DEFINITIONS } from './seed/door_definitions.js';
import { ATAR_CONVERSION_BANDS } from './seed/atar_conversion.js';

async function seedDoors() {
  console.log('Seeding doors data...');

  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Door definitions — upsert by id
      for (const door of DOOR_DEFINITIONS) {
        await client.query(
          `INSERT INTO door_definitions (
              id, display_name, short_label, country, eligible_credentials,
              admission_test, destinations,
              threshold_ncea_rank_score, threshold_ib_points,
              threshold_cie_ucas_points, threshold_atar_equivalent,
              required_subjects, sort_order, description, notes
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
           ON CONFLICT (id) DO UPDATE SET
              display_name = EXCLUDED.display_name,
              short_label = EXCLUDED.short_label,
              country = EXCLUDED.country,
              eligible_credentials = EXCLUDED.eligible_credentials,
              admission_test = EXCLUDED.admission_test,
              destinations = EXCLUDED.destinations,
              threshold_ncea_rank_score = EXCLUDED.threshold_ncea_rank_score,
              threshold_ib_points = EXCLUDED.threshold_ib_points,
              threshold_cie_ucas_points = EXCLUDED.threshold_cie_ucas_points,
              threshold_atar_equivalent = EXCLUDED.threshold_atar_equivalent,
              required_subjects = EXCLUDED.required_subjects,
              sort_order = EXCLUDED.sort_order,
              description = EXCLUDED.description,
              notes = EXCLUDED.notes,
              updated_at = NOW()`,
          [
            door.id,
            door.display_name,
            door.short_label,
            door.country,
            door.eligible_credentials,
            door.admission_test,
            door.destinations,
            door.threshold_ncea_rank_score,
            door.threshold_ib_points,
            door.threshold_cie_ucas_points,
            door.threshold_atar_equivalent,
            door.required_subjects,
            door.sort_order,
            door.description,
            door.notes,
          ]
        );
      }
      console.log(`Seeded ${DOOR_DEFINITIONS.length} doors.`);

      // ATAR conversion — truncate-replace for the generic Go8 set, preserve any per-uni overrides
      await client.query(`DELETE FROM atar_conversion WHERE target_university IS NULL`);
      for (const band of ATAR_CONVERSION_BANDS) {
        await client.query(
          `INSERT INTO atar_conversion (
              target_university, source_credential,
              source_min, source_max, atar_min, atar_max, notes
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            band.target_university,
            band.source_credential,
            band.source_min,
            band.source_max,
            band.atar_min,
            band.atar_max,
            band.notes,
          ]
        );
      }
      console.log(`Seeded ${ATAR_CONVERSION_BANDS.length} ATAR conversion bands.`);

      await client.query('COMMIT');
      console.log('Doors seeding completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Doors seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDoors();
