from flask import Blueprint, request, jsonify
from db import db
from models import RFP
from ai_utils import call_llm, rfp_creation_prompt
import json

rfp_bp = Blueprint("rfps", __name__, url_prefix="/api/rfps")

@rfp_bp.route("/", methods=["POST"])
def create_rfp():
    data = request.json or {}
    nl_text = data.get("text")
    if not nl_text:
        return jsonify({"error": "text is required"}), 400

    prompt = rfp_creation_prompt(nl_text)
    ai_raw = call_llm(prompt)
    try:
        structured = json.loads(ai_raw)
    except Exception:
        structured = {"_raw": ai_raw}

    title = structured.get("title") or nl_text[:60]
    rfp = RFP(title=title, description=nl_text, structured_json=structured)
    db.session.add(rfp)
    db.session.commit()

    return jsonify({
        "id": rfp.id,
        "title": rfp.title,
        "structured": rfp.structured_json
    })

@rfp_bp.route("/", methods=["GET"])
def list_rfps():
    rfps = RFP.query.order_by(RFP.created_at.desc()).all()
    return jsonify([
        {
            "id": r.id,
            "title": r.title,
            "created_at": r.created_at.isoformat()
        } for r in rfps
    ])

@rfp_bp.route("/<int:rfp_id>", methods=["GET"])
def get_rfp(rfp_id):
    r = RFP.query.get_or_404(rfp_id)
    return jsonify({
        "id": r.id,
        "title": r.title,
        "description": r.description,
        "structured": r.structured_json
    })
