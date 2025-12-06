from flask import Blueprint, request, jsonify
from db import db
from models import Vendor

vendor_bp = Blueprint("vendors", __name__, url_prefix="/api/vendors")

@vendor_bp.route("/", methods=["POST"])
def create_vendor():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    if not name or not email:
        return jsonify({"error": "name and email required"}), 400
    v = Vendor(name=name, email=email, meta=data.get("meta"))
    db.session.add(v)
    db.session.commit()
    return jsonify({"id": v.id, "name": v.name, "email": v.email})

@vendor_bp.route("/", methods=["GET"])
def list_vendors():
    vs = Vendor.query.all()
    return jsonify([
        {"id": v.id, "name": v.name, "email": v.email}
        for v in vs
    ])
