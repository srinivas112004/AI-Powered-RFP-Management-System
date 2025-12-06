import os
import smtplib
from email.message import EmailMessage
from imapclient import IMAPClient
import email

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")

IMAP_HOST = os.getenv("IMAP_HOST", "imap.gmail.com")
IMAP_USER = os.getenv("IMAP_USER")
IMAP_PASSWORD = os.getenv("IMAP_PASSWORD")

def send_email(to_email: str, subject: str, body: str, from_email: str = None):
    sender = from_email or SMTP_USER
    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
        s.starttls()
        s.login(SMTP_USER, SMTP_PASSWORD)
        s.send_message(msg)

def fetch_unseen_emails(folder: str = "INBOX"):
    """
    Returns list of dicts: { 'from', 'subject', 'body' }
    Only unseen mails.
    """
    results = []
    with IMAPClient(IMAP_HOST) as client:
        client.login(IMAP_USER, IMAP_PASSWORD)
        client.select_folder(folder)
        messages = client.search(["UNSEEN"])
        if not messages:
            return []
        data = client.fetch(messages, ["RFC822"])
        for uid, msg_data in data.items():
            raw = msg_data[b"RFC822"]
            msg = email.message_from_bytes(raw)

            body = ""
            if msg.is_multipart():
                for part in msg.walk():
                    if part.get_content_type() == "text/plain":
                        body_bytes = part.get_payload(decode=True)
                        if body_bytes:
                            body += body_bytes.decode(errors="ignore")
            else:
                body_bytes = msg.get_payload(decode=True)
                if body_bytes:
                    body = body_bytes.decode(errors="ignore")

            results.append({
                "from": msg.get("From"),
                "subject": msg.get("Subject"),
                "body": body,
            })
    return results
