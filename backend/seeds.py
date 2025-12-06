from app import create_app
from db import db
from models import Vendor

app = create_app()

with app.app_context():
    db.create_all()
    if not Vendor.query.first():
        v1 = Vendor(name="Alpha Tech", email="your_gmail_address+alpha@gmail.com")
        v2 = Vendor(name="Beta Supplies", email="your_gmail_address+beta@gmail.com")
        db.session.add_all([v1, v2])
        db.session.commit()
        print("Seeded vendors.")
    else:
        print("Vendors already exist.")
