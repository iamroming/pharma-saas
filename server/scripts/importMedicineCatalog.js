import fs from "fs";
import csv from "csv-parser";
import pool from "../db.js";

const BATCH_SIZE = 5000;

const medicines = [];

fs.createReadStream(new URL("../indian_medicine_data.csv", import.meta.url))
  .pipe(csv())
  .on("data", (row) => {

    medicines.push([
      row.id,
      row.name,
      row.manufacturer_name,
      row.type,
      row.pack_size_label,
      row.short_composition1,
      row.short_composition2,
      parseFloat(row["price(₹)"] || 0),
      row.Is_discontinued === "TRUE"
    ]);
  })
  .on("end", async () => {

    const client = await pool.connect();

    try {

      for (let i = 0; i < medicines.length; i += BATCH_SIZE) {

        const batch = medicines.slice(i, i + BATCH_SIZE);

        // Build multi-row INSERT for PostgreSQL
        const values = [];
        const params = [];
        let paramIdx = 1;

        for (const row of batch) {
          values.push(`($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++})`);
          params.push(...row);
        }

        await client.query(
          `
          INSERT INTO ds_medicine_catalog (
            id,
            medicine_name,
            manufacturer_name,
            medicine_type,
            pack_size,
            composition_1,
            composition_2,
            mrp,
            is_discontinued
          )
          VALUES ${values.join(', ')}
          ON CONFLICT (id) DO NOTHING
          `,
          params
        );

        console.log(`Imported ${i + batch.length}`);
      }

      console.log("Import Complete");

    } finally {
      client.release();
    }
  });