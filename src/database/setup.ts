import 'reflect-metadata';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { hash } from 'bcryptjs';
import { createConnection } from 'mysql2/promise';
import { database, demoAccounts } from './config';

async function setup() {
  const accounts = await Promise.all(demoAccounts.map(async account => {
    const password = process.env[account.passwordKey];
    if (!password || password.length < 12 || Buffer.byteLength(password) > 72) {
      throw new Error(`Set ${account.passwordKey} to a password of 12 characters to 72 UTF-8 bytes.`);
    }
    return { ...account, passwordHash: await hash(password, 12) };
  }));

  const connection = await createConnection({
    host: database.host,
    port: database.port,
    user: database.username,
    password: database.password,
    database: database.database,
    multipleStatements: true,
  });

  try {
    await connection.query(await readFile(resolve(__dirname, '../../database/galatayo.sql'), 'utf8'));
    await connection.beginTransaction();
    for (const account of accounts) {
      const [result] = await connection.execute<import('mysql2').RowDataPacket[]>(
        'SELECT username, email, role FROM users WHERE username = ? OR email = ? FOR UPDATE',
        [account.username, account.email],
      );
      if (result.length) {
        const [existing] = result;
        if (result.length !== 1 || existing.username !== account.username ||
            existing.email !== account.email || existing.role !== account.role) {
          throw new Error(`The local demo account ${account.username} conflicts with an existing user.`);
        }
        continue;
      }
      await connection.execute(
        'INSERT INTO users (fullName, username, email, passwordHash, role, dateRegistered) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())',
        [account.fullName, account.username, account.email, account.passwordHash, account.role],
      );
    }
    await connection.commit();
    console.log('GalaTayo schema, destination catalog, and demo accounts are ready.');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.end();
  }
}

setup().catch(error => {
  console.error(error instanceof Error ? error.message : 'Database setup failed.');
  process.exitCode = 1;
});
