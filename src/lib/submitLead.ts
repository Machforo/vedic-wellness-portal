const API_BASE = import.meta.env.VITE_API_URL || "https://api.ishaninstitute.edu.in/api";

export interface LeadInput {
  name: string;
  phone?: string;
  email?: string;
  course?: string;
  message?: string;
  source: string;
  /** Any extra answers. They are shown to the admin next to the enquiry. */
  [extra: string]: string | undefined;
}

/** Saves an enquiry in the admin panel. Throws if it was not saved. */
export async function submitLead(lead: LeadInput): Promise<void> {
  const response = await fetch(`${API_BASE}/ayurveda/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || "Failed to submit");
  }
}
