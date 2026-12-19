import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

export const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

export const TABLES = {
  hazards: process.env.HAZARDS_TABLE,
  alerts: process.env.ALERTS_TABLE,
  reports: process.env.REPORTS_TABLE,
  requests: process.env.REQUESTS_TABLE,
  ngos: process.env.NGOS_TABLE,
  volunteers: process.env.VOLUNTEERS_TABLE,
};

/** Reads every item in a table, following pagination. Fine for hackathon-sized tables. */
export async function scanAll(TableName) {
  const items = [];
  let ExclusiveStartKey;
  do {
    const page = await db.send(new ScanCommand({ TableName, ExclusiveStartKey }));
    items.push(...(page.Items ?? []));
    ExclusiveStartKey = page.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
}
