from flask import Blueprint, jsonify
from db import db
from models import Proposal, RFP, Vendor
from ai_utils import call_llm, compare_prompt
import json

proposal_bp = Blueprint("proposals", __name__, url_prefix="/api/proposals")

@proposal_bp.route("/by_rfp/<int:rfp_id>", methods=["GET"])
def proposals_by_rfp(rfp_id):
    props = Proposal.query.filter_by(rfpid=rfp_id).all()
    result = []
    for p in props:
        v = Vendor.query.get(p.vendor_id)
        result.append({
            "id": p.id,
            "vendor_name": v.name if v else None,
            "parsed": p.parsed,
            "score": p.score,
            "created_at": p.created_at.isoformat()
        })
    return jsonify(result)

@proposal_bp.route("/compare/<int:rfp_id>", methods=["POST"])
def compare_proposals(rfp_id):
    rfp = RFP.query.get_or_404(rfp_id)
    props = Proposal.query.filter_by(rfpid=rfp_id).all()
    if not props:
        return jsonify({"error": "no proposals"}), 400

    proposals_payload = []
    for p in props:
        v = Vendor.query.get(p.vendor_id)
        proposals_payload.append({
            "vendor_name": v.name if v else "Unknown",
            "parsed": p.parsed
        })

    prompt = compare_prompt(rfp.structured_json or {}, proposals_payload)
    ai_raw = call_llm(prompt)
    try:
        comparison = json.loads(ai_raw)
    except Exception:
        comparison = {"_raw": ai_raw}

    # Try to store scores
    if isinstance(comparison, list):
        name_to_score = {c.get("vendor_name"): c.get("score") for c in comparison}
        for p in props:
            v = Vendor.query.get(p.vendor_id)
            if v and v.name in name_to_score and isinstance(name_to_score[v.name], (int, float)):
                p.score = float(name_to_score[v.name])
        db.session.commit()

    return jsonify({"comparison": comparison})
