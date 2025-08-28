import smtplib
from email.message import EmailMessage

SMTP_HOST = "mailhog"
SMTP_PORT = 1025

msg = EmailMessage()
msg.set_content("Hello from backend!")
msg["Subject"] = "Test Email"
msg["From"] = "test@example.com"
msg["To"] = "recipient@example.com"

with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
    server.send_message(msg)

print("Email sent!")
