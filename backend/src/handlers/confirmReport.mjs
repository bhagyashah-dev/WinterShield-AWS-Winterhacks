import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { db, TABLES } from '../lib/db.mjs';
import { json, notFound, withErrors } from '../lib/http.mjs';

const VERIFY_THRESHOLD = 3;

/** POST /reports/{id}/confirm: another user saw the same thing. Three confirmations verify a report. */
export const handler = withErrors(async (event) => {
  const id = event.pathParameters?.id;
  try {
    const { Attributes: report } = await db.send(
      new UpdateCommand({
        TableName: TABLES.reports,
        Key: { id },
        UpdateExpression: 'ADD confirmations :one',
        ConditionExpression: 'attribute_exists(id)',
        ExpressionAttributeValues: { ':one': 1 },
        ReturnValues: 'ALL_NEW',
      }),
    );
    if (report.confirmations >= VERIFY_THRESHOLD && report.verification !== 'verified') {
      await db.send(
        new UpdateCommand({
          TableName: TABLES.reports,
          Key: { id },
          UpdateExpression: 'SET verification = :v',
          ExpressionAttributeValues: { ':v': 'verified' },
        }),
      );
      report.verification = 'verified';
    }
    return json(200, report);
  } catch (err) {
    if (err.name === 'ConditionalCheckFailedException') return notFound('Report not found');
    throw err;
  }
});
