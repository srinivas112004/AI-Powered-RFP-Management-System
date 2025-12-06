import os
import json
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash")

def call_llm(prompt: str, system: str = "") -> str:
    """
    Simple wrapper over Gemini 2.5 Flash.
    Returns text content (string).
    """
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY not set")
    parts = []
    if system:
        parts.append(system)
    parts.append(prompt)
    resp = model.generate_content("\n\n".join(parts))
    return resp.text

def rfp_creation_prompt(nl_text: str) -> str:
    return f"""
You are an assistant that converts procurement requests into structured JSON.

From the text below, extract a JSON object with keys:
- title (string)
- items: array of objects {{ name (string), quantity (int), specs (string) }}
- budget (number or null, assume USD if currency missing)
- delivery_days (int or null)
- payment_terms (string or null)
- warranty_months (int or null)

Return ONLY valid JSON, no comments.

Text:
{nl_text}
"""

def parse_vendor_response_prompt(email_body: str) -> str:
    return f"""
You are parsing a vendor's email reply about an RFP.

From the email body, produce JSON with:
- total_price (number or null)
- currency (string like "USD" or "INR" or null)
- items: array of {{ name, quantity, price_per_item (number or null), notes }}
- delivery_days (int or null)
- warranty_months (int or null)
- payment_terms (string or null)
- completeness_note (short string)

Return ONLY valid JSON.

Email body:
{email_body}
"""

def compare_prompt(rfp_json: dict, proposals_array: list) -> str:
    return f"""
You will compare vendor proposals for an RFP.

RFP JSON:
{json.dumps(rfp_json, indent=2)}

Proposals JSON (array). Each element has:
{{ "vendor_name": string, "parsed": object }}

Return JSON array where each element has:
- vendor_name
- score (0-100)
- reasons (array of strings)
- recommended (true/false)

Base score on:
- total_price vs budget
- delivery_days vs required delivery_days
- warranty_months (higher is better)
- completeness of response.

Return ONLY valid JSON.
Proposals:
{json.dumps(proposals_array, indent=2)}
"""
