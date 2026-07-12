import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import { verifyToken } from "~/lib/auth";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function requireAuth(token?: string): Promise<{ userId: string } | Response> {
  if (!token) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: { "Content-Type": "application/json" } });
  const payload = verifyToken(token);
  if (!payload) return new Response(JSON.stringify({ error: "Invalid or expired token" }), { status: 401, headers: { "Content-Type": "application/json" } });
  return { userId: payload.sub };
}

// ---------------------------------------------------------------------------
// Visit Summaries
// ---------------------------------------------------------------------------

export interface CreateVisitSummaryInput {
  token: string;
  appointmentId: string;
  plainLanguageSummary: string;
  keyPoints?: string[];
  nextSteps?: string[];
  medicationsPrescribed?: string[];
}

export const createVisitSummary = createServerFn({ method: "POST" })
  .validator((i: CreateVisitSummaryInput) => {
    if (!i.token) throw new Error("Auth required");
    if (!i.appointmentId) throw new Error("Appointment ID required");
    if (!i.plainLanguageSummary) throw new Error("Summary is required");
    return i;
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      INSERT INTO visit_summaries (appointment_id, user_id, plain_language_summary, key_points, next_steps, medications_prescribed)
      VALUES (${data.appointmentId}, ${auth.userId}, ${data.plainLanguageSummary}, ${data.keyPoints ? JSON.stringify(data.keyPoints) : null}, ${data.nextSteps ? JSON.stringify(data.nextSteps) : null}, ${data.medicationsPrescribed ? JSON.stringify(data.medicationsPrescribed) : null})
      RETURNING id, appointment_id, plain_language_summary, key_points, next_steps, medications_prescribed, created_at::text
    `;
    return new Response(JSON.stringify({ summary: result[0] }), { status: 201, headers: { "Content-Type": "application/json" } });
  });

export interface ListVisitSummariesInput { token: string; limit?: number; offset?: number; }

export const listVisitSummaries = createServerFn({ method: "GET" })
  .validator((i: ListVisitSummariesInput) => {
    if (!i.token) throw new Error("Auth required");
    return { ...i, limit: i.limit || 20, offset: i.offset || 0 };
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const results = await db`
      SELECT vs.*, a.scheduled_date::text, p.name as provider_name, p.specialty
      FROM visit_summaries vs
      JOIN appointments a ON vs.appointment_id = a.id
      JOIN providers p ON a.provider_id = p.id
      WHERE vs.user_id = ${auth.userId}
      ORDER BY vs.created_at DESC
      LIMIT ${data.limit} OFFSET ${data.offset}
    `;
    return new Response(JSON.stringify({ summaries: results }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

export interface GetVisitSummaryInput { token: string; id: string; }

export const getVisitSummary = createServerFn({ method: "GET" })
  .validator((i: GetVisitSummaryInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      SELECT vs.*, a.scheduled_date::text, p.name as provider_name, p.specialty
      FROM visit_summaries vs
      JOIN appointments a ON vs.appointment_id = a.id
      JOIN providers p ON a.provider_id = p.id
      WHERE vs.id = ${data.id} AND vs.user_id = ${auth.userId}
    `;
    if (result.length === 0) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ summary: result[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

// ---------------------------------------------------------------------------
// Medications
// ---------------------------------------------------------------------------

export interface CreateMedicationInput {
  token: string; name: string; dosage?: string; frequency?: string;
  prescribedBy?: string; startDate: string; endDate?: string;
}

export const createMedication = createServerFn({ method: "POST" })
  .validator((i: CreateMedicationInput) => {
    if (!i.token) throw new Error("Auth required");
    if (!i.name) throw new Error("Medication name is required");
    if (!i.startDate) throw new Error("Start date is required");
    return i;
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      INSERT INTO medications (user_id, name, dosage, frequency, prescribed_by, start_date, end_date)
      VALUES (${auth.userId}, ${data.name}, ${data.dosage || null}, ${data.frequency || null}, ${data.prescribedBy || null}, ${data.startDate}, ${data.endDate || null})
      RETURNING id, name, dosage, frequency, start_date::text, end_date::text, is_active
    `;
    return new Response(JSON.stringify({ medication: result[0] }), { status: 201, headers: { "Content-Type": "application/json" } });
  });

export interface ListMedicationsInput { token: string; activeOnly?: boolean; }

export const listMedications = createServerFn({ method: "GET" })
  .validator((i: ListMedicationsInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const results = await db`
      SELECT id, name, dosage, frequency, route, start_date::text, end_date::text, is_active, adherence_data
      FROM medications WHERE user_id = ${auth.userId}
      ${data.activeOnly ? sql` AND is_active = true` : sql``}
      ORDER BY is_active DESC, start_date DESC
    `;
    return new Response(JSON.stringify({ medications: results }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

export interface UpdateMedicationAdherenceInput { token: string; medicationId: string; adherenceData: Record<string, any>; }

export const updateMedicationAdherence = createServerFn({ method: "POST" })
  .validator((i: UpdateMedicationAdherenceInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      UPDATE medications SET adherence_data = ${JSON.stringify(data.adherenceData)}, updated_at = now()
      WHERE id = ${data.medicationId} AND user_id = ${auth.userId}
      RETURNING id, adherence_data
    `;
    if (result.length === 0) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ medication: result[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

export const deleteMedication = createServerFn({ method: "POST" })
  .validator((i: { token: string; medicationId: string }) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    await db`DELETE FROM medications WHERE id = ${data.medicationId} AND user_id = ${auth.userId}`;
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

// ---------------------------------------------------------------------------
// Check-ups
// ---------------------------------------------------------------------------

export interface CreateCheckupInput { token: string; type: string; dueDate: string; }

export const createCheckup = createServerFn({ method: "POST" })
  .validator((i: CreateCheckupInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      INSERT INTO checkups (user_id, type, due_date)
      VALUES (${auth.userId}, ${data.type}, ${data.dueDate})
      RETURNING id, type, due_date::text, status
    `;
    return new Response(JSON.stringify({ checkup: result[0] }), { status: 201, headers: { "Content-Type": "application/json" } });
  });

export interface ListCheckupsInput { token: string; status?: string; }

export const listCheckups = createServerFn({ method: "GET" })
  .validator((i: ListCheckupsInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const results = await db`
      SELECT id, type, due_date::text, completed_date::text, status, reminder_sent
      FROM checkups WHERE user_id = ${auth.userId}
      ${data.status ? sql` AND status = ${data.status}` : sql``}
      ORDER BY due_date ASC
    `;
    return new Response(JSON.stringify({ checkups: results }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

export interface CompleteCheckupInput { token: string; checkupId: string; }

export const completeCheckup = createServerFn({ method: "POST" })
  .validator((i: CompleteCheckupInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      UPDATE checkups SET status = 'completed', completed_date = now(), updated_at = now()
      WHERE id = ${data.checkupId} AND user_id = ${auth.userId}
      RETURNING id, type, due_date::text, completed_date::text, status
    `;
    if (result.length === 0) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ checkup: result[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

// ---------------------------------------------------------------------------
// Care Plans
// ---------------------------------------------------------------------------

export interface GetCarePlanInput { token: string; }

export const getCarePlan = createServerFn({ method: "GET" })
  .validator((i: GetCarePlanInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    const result = await db`
      SELECT id, plan_json, is_active, created_at::text, updated_at::text
      FROM care_plans WHERE user_id = ${auth.userId} AND is_active = true ORDER BY created_at DESC LIMIT 1
    `;
    return new Response(JSON.stringify({ carePlan: result[0] || null }), { status: 200, headers: { "Content-Type": "application/json" } });
  });

export interface SaveCarePlanInput { token: string; planJson: Record<string, any>; }

export const saveCarePlan = createServerFn({ method: "POST" })
  .validator((i: SaveCarePlanInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;
    const db = sql();
    // Deactivate old plans, create new one
    await db`UPDATE care_plans SET is_active = false WHERE user_id = ${auth.userId}`;
    const result = await db`
      INSERT INTO care_plans (user_id, plan_json) VALUES (${auth.userId}, ${JSON.stringify(data.planJson)})
      RETURNING id, plan_json, created_at::text
    `;
    return new Response(JSON.stringify({ carePlan: result[0] }), { status: 201, headers: { "Content-Type": "application/json" } });
  });
