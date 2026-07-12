import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";

// ---------------------------------------------------------------------------
// Provider search
// ---------------------------------------------------------------------------

export interface ProviderSearchInput {
  query?: string;
  specialty?: string;
  city?: string;
  state?: string;
  trainedInPostpartum?: boolean;
  trainedInMenopause?: boolean;
  acceptingPatients?: boolean;
  acceptsMedicaid?: boolean;
  limit?: number;
  offset?: number;
}

export const searchProviders = createServerFn({ method: "GET" })
  .validator((input: ProviderSearchInput) => {
    return {
      ...input,
      limit: input.limit || 20,
      offset: input.offset || 0,
    };
  })
  .handler(async ({ data }) => {
    const {
      query,
      specialty,
      city,
      state,
      trainedInPostpartum,
      trainedInMenopause,
      acceptingPatients,
      acceptsMedicaid,
      limit,
      offset,
    } = data;

    const db = sql();
    let baseQuery = `SELECT * FROM providers WHERE 1=1`;
    const params: any[] = [];
    let paramIdx = 1;

    if (query) {
      baseQuery += ` AND (name ILIKE $${paramIdx} OR specialty ILIKE $${paramIdx} OR city ILIKE $${paramIdx})`;
      params.push(`%${query}%`);
      paramIdx++;
    }
    if (specialty) {
      baseQuery += ` AND specialty = $${paramIdx}`;
      params.push(specialty);
      paramIdx++;
    }
    if (city) {
      baseQuery += ` AND city ILIKE $${paramIdx}`;
      params.push(`%${city}%`);
      paramIdx++;
    }
    if (state) {
      baseQuery += ` AND state = $${paramIdx}`;
      params.push(state);
      paramIdx++;
    }
    if (trainedInPostpartum) {
      baseQuery += ` AND trained_in_postpartum = true`;
    }
    if (trainedInMenopause) {
      baseQuery += ` AND trained_in_menopause = true`;
    }
    if (acceptingPatients !== undefined) {
      baseQuery += ` AND accepting_patients = $${paramIdx}`;
      params.push(acceptingPatients);
      paramIdx++;
    }
    if (acceptsMedicaid) {
      baseQuery += ` AND accepts_medicaid = true`;
    }

    baseQuery += ` ORDER BY name LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
    params.push(limit, offset);

    const results = await db.query(baseQuery, params);

    return new Response(
      JSON.stringify({ providers: results }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Get provider by ID
// ---------------------------------------------------------------------------

export const getProvider = createServerFn({ method: "GET" })
  .validator((input: { id: string }) => {
    if (!input.id) throw new Error("Provider ID is required");
    return input;
  })
  .handler(async ({ data }) => {
    const db = sql();
    const result = await db`SELECT * FROM providers WHERE id = ${data.id}`;
    if (result.length === 0) {
      return new Response(
        JSON.stringify({ error: "Provider not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(
      JSON.stringify({ provider: result[0] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });
