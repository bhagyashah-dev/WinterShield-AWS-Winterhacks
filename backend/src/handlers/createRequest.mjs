import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import { db, TABLES } from '../lib/db.mjs';
import { badRequest, json, newId, now, parseBody, withErrors } from '../lib/http.mjs';
import { checkRequest } from '../lib/validate.mjs';

const sns = new SNSClient({});
const LABELS = { blankets: 'blankets', clothes: 'warm clothes', food: 'food', shelter: 'shelter' };

/** POST /requests: a ColdSOS assistance request. Urgent ones are published to SNS. */
export const handler = withErrors(async (event) => {
  const b = parseBody(event);
  if (!b) return badRequest('Body must be valid JSON');
  const error = checkRequest(b);
  if (error) return badRequest(error);

  const createdAt = now();
  const item = {
    id: newId('cs'),
    name: b.name.trim(),
    category: b.category,
    people: b.people,
    urgency: b.urgency,
    description: (b.description ?? '').trim() || 'No details given.',
    placeId: b.placeId ?? null,
    location: b.location.trim(),
    area: b.area ?? '',
    region: b.region,
    lat: b.lat,
    lng: b.lng,
    status: 'open',
    assignee: null,
    createdAt,
    history: [{ status: 'open', at: createdAt }],
  };
  await db.send(new PutCommand({ TableName: TABLES.requests, Item: item }));

  if (item.urgency === 'critical' && process.env.ALERTS_TOPIC_ARN) {
    await sns.send(
      new PublishCommand({
        TopicArn: process.env.ALERTS_TOPIC_ARN,
        Subject: 'WinterShield: urgent ColdSOS request',
        Message: `${item.people} people need ${LABELS[item.category]} at ${item.location}, ${item.area}. ${item.description}`,
        MessageAttributes: {
          region: { DataType: 'String', StringValue: item.region },
          category: { DataType: 'String', StringValue: 'emergency' },
        },
      }),
    );
  }
  return json(201, item);
});
