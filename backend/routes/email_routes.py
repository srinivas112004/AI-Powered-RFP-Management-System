from flask import Blueprint, request, jsonify
from db import db
from models import RFP, Vendor, Proposal
from email_utils import send_email, fetch_unseen_emails
from ai_utils import call_llm, parse_vendor_response_prompt
import re
import json

email_bp = Blueprint("emails", __name__, url_prefix="/api/email")

@email_bp.route("/send_rfp", methods=["POST"])
def send_rfp_to_vendors():
    """
    Body: { "rfp_id": int, "vendor_ids": [int, ...] }
    Subject will include [RFP-<id>] to help mapping replies.
    """
    data = request.json or {}
    rfp_id = data.get("rfp_id")
    vendor_ids = data.get("vendor_ids") or []

    if not rfp_id or not vendor_ids:
        return jsonify({"error": "rfp_id and vendor_ids required"}), 400

    rfp = RFP.query.get_or_404(rfp_id)
    vendors = Vendor.query.filter(Vendor.id.in_(vendor_ids)).all()
    if not vendors:
        return jsonify({"error": "no vendors found"}), 404

    subject = f"[RFP-{rfp.id}] {rfp.title}"
    body_lines = [
        f"RFP ID: {rfp.id}",
        f"Title: {rfp.title}",
        "",
        "Details:",
        rfp.description,
        "",
        "Please reply with your proposal including:",
        "- Total price",
        "- Delivery days",
        "- Warranty",
        "- Payment terms",
    ]
    body = "\n".join(body_lines)

    for v in vendors:
        send_email(to_email=v.email, subject=subject, body=body)

    return jsonify({"message": f"Sent RFP {rfp.id} to {len(vendors)} vendors."})

@email_bp.route("/poll_inbox", methods=["POST"])
def poll_inbox():
    """
    Fetch unseen emails, match by [RFP-<id>] in subject and vendor email.
    For each match, parse with AI and create Proposal.
    """
    emails = fetch_unseen_emails()
    created = []

    for em in emails:
        subject = em["subject"] or ""
        body = em["body"] or ""
        from_raw = em["from"] or ""

        # Extract email address from "Name <email@example.com>"
        m = re.search(r"<(.+?)>", from_raw)
        if m:
            sender_email = m.group(1)
        else:
            sender_email = from_raw.strip()

        # Find RFP id from [RFP-<id>] pattern
        m2 = re.search(r"\[RFP-(\d+)\]", subject)
        if not m2:
            continue
        rfp_id = int(m2.group(1))

        rfp = RFP.query.get(rfp_id)
        if not rfp:
            continue

        vendor = Vendor.query.filter_by(email=sender_email).first()
        if not vendor:
            continue

        prompt = parse_vendor_response_prompt(body)
        ai_raw = call_llm(prompt)
        try:
            parsed = json.loads(ai_raw)
        except Exception:
            parsed = {"_raw": ai_raw}

        proposal = Proposal(
            rfpid=rfp.id,
            vendor_id=vendor.id,
            raw_email=body,
            parsed=parsed
        )
        db.session.add(proposal)
        db.session.commit()

        created.append({
            "rfp_id": rfp.id,
            "vendor_id": vendor.id,
            "proposal_id": proposal.id
        })

    return jsonify({"created": created})
