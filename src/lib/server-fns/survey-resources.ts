import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";

// ---------------------------------------------------------------------------
// Survey (anonymous)
// ---------------------------------------------------------------------------

export interface SubmitSurveyInput {
  anonymousId: string;
  surveyType: string;
  responses: Record<string, any>;
}

export const submitSurvey = createServerFn({ method: "POST" })
  .validator((i: SubmitSurveyInput) => {
    if (!i.anonymousId) throw new Error("Anonymous ID is required");
    if (!i.surveyType) throw new Error("Survey type is required");
    return i;
  })
  .handler(async ({ data }) => {
    const db = sql();
    const result = await db`
      INSERT INTO survey_responses (anonymous_id, survey_type, responses_json)
      VALUES (${data.anonymousId}, ${data.surveyType}, ${JSON.stringify(data.responses)})
      RETURNING id, survey_type, created_at::text
    `;
    return new Response(
      JSON.stringify({ survey: result[0] }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

export interface ListResourcesInput {
  condition?: string;
  category?: string;
  limit?: number;
  offset?: number;
}

export const listResources = createServerFn({ method: "GET" })
  .validator((i: ListResourcesInput) => ({
    ...i,
    limit: i.limit || 50,
    offset: i.offset || 0,
  }))
  .handler(async ({ data }) => {
    const db = sql();
    const { condition, category, limit, offset } = data;

    let query = `SELECT * FROM resources WHERE is_published = true`;
    const params: any[] = [];
    let idx = 1;

    if (condition) {
      query += ` AND condition = $${idx}`;
      params.push(condition);
      idx++;
    }
    if (category) {
      query += ` AND category = $${idx}`;
      params.push(category);
      idx++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const results = await db.query(query, params);

    return new Response(
      JSON.stringify({ resources: results }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

export interface GetResourceInput { id: string; }

export const getResource = createServerFn({ method: "GET" })
  .validator((i: GetResourceInput) => {
    if (!i.id) throw new Error("Resource ID is required");
    return i;
  })
  .handler(async ({ data }) => {
    const db = sql();
    const result = await db`SELECT * FROM resources WHERE id = ${data.id} AND is_published = true`;
    if (result.length === 0) {
      return new Response(
        JSON.stringify({ error: "Resource not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(
      JSON.stringify({ resource: result[0] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });
