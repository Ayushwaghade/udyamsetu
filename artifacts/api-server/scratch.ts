import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { productsTable } from './src/db/schema.js';
import * as dotenv from 'dotenv';
dotenv.config();

const client = postgres(process.env.DATABASE_URL as string);
const db = drizzle(client);

async function main() {
  const products = await db.select().from(productsTable);
  console.log(products[products.length - 1]);
  process.exit(0);
}

main();
