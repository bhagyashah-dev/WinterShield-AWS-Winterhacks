import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { db, TABLES } from '../lib/db.mjs';
import { badRequest, json, notFound, now, parseBody, withErrors } from '../lib/http.mjs';
import { STATUS_FLOW } from '../lib/validate.mjs';

/**
 * PATCH /requests/{id}  body: { status, assignee? }
 * Moves a request one step: open -> accepted -> in_progress -> resolved.
 * Accepting takes a volunteer off the available count; resolving returns them.
 */
export const handler = withErrors(async (event) => {
  const id = event.pathParameters?.id;
  const b = parseBody(event);
  if (!b) return badRequest('Body must be valid JSON');

  const { Item: current } = await db.send(new GetCommand({ TableName: TABLES.requests, Key: { id } }));
  if (!current) return notFound('Request not found');
  if (STATUS_FLOW[current.status] !== b.status) {
    return badRequest(`A ${current.status} request can only move to ${STATUS_FLOW[current.status] ?? 'nothing (already resolved)'}`);
  }

  const at = now();
  const { Attributes: updated } = await db.send(
    new UpdateCommand({
      TableName: TABLES.requests,
      Key: { id },
      UpdateExpression: 'SET #s = :s, assignee = :a, history = list_append(history, :h)',
      ConditionExpression: '#s = :prev',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: {
        ':s': b.status,
        ':prev': current.status,
        ':a': b.assignee ?? current.assignee ?? null,
        ':h': [{ status: b.status, at }],
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  const delta = b.status === 'accepted' ? -1 : b.status === 'resolved' ? 1 : 0;
  if (delta) {
    await db.send(
      new UpdateCommand({
        TableName: TABLES.volunteers,
        Key: { region: current.region },
        UpdateExpression: 'ADD #c :d',
        ExpressionAttributeNames: { '#c': 'count' },
        ExpressionAttributeValues: { ':d': delta },
      }),
    );
  }
  return json(200, updated);
});
