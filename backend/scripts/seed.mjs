/**
 * Loads the frontend's demo data into the deployed DynamoDB tables.
 * Usage: STACK_NAME=wintershield AWS_REGION=ap-south-1 npm run seed
 */
import { readFile } from 'node:fs/promises';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { BatchWriteCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { HAZARDS } from '../../src/data/hazards.js';
import { ALERTS } from '../../src/data/alerts.js';
import { COMMUNITY_REPORTS } from '../../src/data/reports.js';
import { REQUESTS, VOLUNTEERS } from '../../src/data/coldsos.js';

const NGOS = JSON.parse(await readFile(new URL('../src/data/ngos.json', import.meta.url), 'utf8'));

const stack = process.env.STACK_NAME ?? 'wintershield';
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });

async function load(table, items) {
  const TableName = `${stack}-${table}`;
  for (let i = 0; i < items.length; i += 25) {
    let RequestItems = { [TableName]: items.slice(i, i + 25).map((Item) => ({ PutRequest: { Item } })) };
    // Retry anything DynamoDB throttled.
    while (Object.keys(RequestItems).length) {
      const res = await db.send(new BatchWriteCommand({ RequestItems }));
      RequestItems = res.UnprocessedItems ?? {};
    }
  }
  console.log(`${TableName}: ${items.length} items`);
}

await load('hazards', HAZARDS);
await load('alerts', ALERTS);
await load('reports', COMMUNITY_REPORTS);
await load('requests', REQUESTS);
await load('ngos', NGOS);
await load('volunteers', Object.entries(VOLUNTEERS).map(([region, count]) => ({ region, count })));
console.log('Done.');
