import json
import os
from datetime import datetime, timezone

import firebase_admin
from firebase_admin import credentials, firestore, messaging
from google.cloud.firestore_v1 import FieldPath

PROJECT_ID = "coopresenha-1aee8"
SITE_URL = "https://rikcat012359.github.io/CoopResenha/"
BATCH_SIZE = 500


def get_firestore():
    raw = os.environ.get("FIREBASE_SERVICE_ACCOUNT")
    if not raw:
        raise RuntimeError("Missing FIREBASE_SERVICE_ACCOUNT GitHub Actions secret.")
    info = json.loads(raw)
    if not firebase_admin._apps:
        firebase_admin.initialize_app(credentials.Certificate(info), {"projectId": PROJECT_ID})
    return firestore.client()


def token_docs_for_users(db, user_ids):
    docs = []
    ids = list(dict.fromkeys(user_ids))
    for start in range(0, len(ids), 30):
        chunk = ids[start:start + 30]
        if not chunk:
            continue
        docs.extend(db.collection("pushTokens").where("uid", "in", chunk).stream())
    return docs


def recipients_for_message(db, doc):
    data = doc.to_dict() or {}
    sender = data.get("uid")
    if not sender:
        return []
    parts = doc.reference.path.split("/")
    if len(parts) == 2 and parts[0] == "messages":
        return [t for t in db.collection("pushTokens").where("uid", "!=", sender).stream()]
    if len(parts) == 4 and parts[0] == "groups" and parts[2] == "messages":
        if parts[1] not in ("mods", "smwcoopdx"):
            return []
        return [t for t in db.collection("pushTokens").where("uid", "!=", sender).stream()]
    if len(parts) == 4 and parts[0] == "conversations" and parts[2] == "messages":
        conversation = db.document("conversations/" + parts[1]).get()
        if not conversation.exists:
            return []
        participants = conversation.to_dict().get("participants", [])
        if sender not in participants:
            return []
        others = [uid for uid in participants if uid != sender]
        return token_docs_for_users(db, others)
    return []


def send_message_notifications(db, doc):
    data = doc.to_dict() or {}
    username = str(data.get("username") or "Alguém")[:40]
    parts = doc.reference.path.split("/")
    is_private = len(parts) == 4 and parts[0] == "conversations"
    if is_private:
        title = "Mensagem privada de " + username
    elif len(parts) == 4 and parts[0] == "groups":
        room_names = {"mods": "# Mods", "smwcoopdx": "# SMWCoopDX"}
        title = room_names.get(parts[1], "# grupo") + " — " + username
    else:
        title = "# geral — " + username
    body = "Você recebeu uma nova mensagem."
    tokens = []
    for token_doc in recipients_for_message(db, doc):
        token = (token_doc.to_dict() or {}).get("token")
        if token:
            tokens.append((token, token_doc.reference))
    sent = 0
    for start in range(0, len(tokens), 500):
        batch = tokens[start:start + 500]
        if not batch:
            continue
        response = messaging.send_each_for_multicast(messaging.MulticastMessage(
            data={"title": title, "body": body, "url": SITE_URL},
            tokens=[item[0] for item in batch],
            webpush=messaging.WebpushConfig(headers={"TTL": "3600"})
        ))
        sent += response.success_count
        for item, result in zip(batch, response.responses):
            if not result.success:
                print("A notification could not be delivered to one registered browser.")
    print("Notifications accepted by FCM:", sent)


def main():
    db = get_firestore()
    state_ref = db.collection("notificationState").document("dispatcher")
    state = state_ref.get()
    if not state.exists:
        state_ref.set({
            "lastCreatedAt": datetime.now(timezone.utc),
            "lastPath": ""
        })
        print("Notification cursor initialized. New messages will be checked from now on.")
        return

    state_data = state.to_dict() or {}
    last_time = state_data.get("lastCreatedAt")
    last_path = state_data.get("lastPath", "")
    if not last_time:
        last_time = datetime.now(timezone.utc)

    query = (db.collection_group("messages")
        .where("createdAt", ">=", last_time)
        .order_by("createdAt")
        .order_by(FieldPath.document_id())
        .limit(BATCH_SIZE))
    if last_path:
        query = query.start_after({
            "createdAt": last_time,
            "__name__": db.document(last_path)
        })

    docs = list(query.stream())
    processed = 0
    for doc in docs:
        created_at = doc.get("createdAt")
        if not created_at:
            continue
        if created_at < last_time or (created_at == last_time and doc.reference.path <= last_path):
            continue
        send_message_notifications(db, doc)
        state_ref.set({
            "lastCreatedAt": created_at,
            "lastPath": doc.reference.path
        }, merge=True)
        last_time = created_at
        last_path = doc.reference.path
        processed += 1

    print("New messages processed:", processed)


if __name__ == "__main__":
    main()
