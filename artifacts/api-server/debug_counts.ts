import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { productsTable } from './src/db/schema.js';
import * as dotenv from 'dotenv';
import { sql } from 'drizzle-orm';
dotenv.config();

const client = postgres(process.env.DATABASE_URL as string);
const db = drizzle(client);

async function main() {
  const counts = await db
    .select({
      category: productsTable.category,
      count: sql<number>`count(${productsTable.id})::int`
    })
    .from(productsTable)
    .groupBy(productsTable.category);

  console.log("Counts returned:", counts);
  process.exit(0);
}

main();
