import os
import requests
from typing import Dict, Any, Optional

PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "")
DATABASE_ID = os.getenv("FIREBASE_DATABASE_ID", "(default)")
API_KEY = os.getenv("FIREBASE_API_KEY", "")

# In-memory session user cache for instantaneous response
USER_CACHE: Dict[str, Dict[str, Any]] = {}

try:
    from google.cloud import firestore
    try:
        firestore_client = firestore.Client(project=PROJECT_ID, database=DATABASE_ID) if PROJECT_ID else None
    except Exception:
        firestore_client = None
except ImportError:
    firestore_client = None


class FirestoreService:
    """
    Unified Firestore API Service for ACI-SAMBHASYA Backend.
    Manages clinician user documents in the 'users' Firestore collection.
    """

    @staticmethod
    def get_user_doc(user_id: str) -> Optional[Dict[str, Any]]:
        """Fetch clinician document from Firestore users collection"""
        if user_id in USER_CACHE:
            return USER_CACHE[user_id]

        if firestore_client:
            try:
                doc_ref = firestore_client.collection("users").document(user_id)
                doc = doc_ref.get()
                if doc.exists:
                    data = doc.to_dict()
                    USER_CACHE[user_id] = data
                    return data
            except Exception as e:
                print(f"[Firestore SDK] Read error: {e}")

        # REST API fallback
        if PROJECT_ID and API_KEY:
            url = f"https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/{DATABASE_ID}/documents/users/{user_id}?key={API_KEY}"
            try:
                res = requests.get(url, timeout=5)
                if res.status_code == 200:
                    data = res.json()
                    fields = data.get("fields", {})
                    parsed = FirestoreService._parse_firestore_fields(fields)
                    USER_CACHE[user_id] = parsed
                    return parsed
            except Exception as e:
                print(f"[Firestore REST API] Fetch error: {e}")

        return None

    @staticmethod
    def save_user_doc(user_id: str, user_data: Dict[str, Any]) -> bool:
        """Create or update clinician document in Firestore users collection"""
        USER_CACHE[user_id] = user_data

        if firestore_client:
            try:
                doc_ref = firestore_client.collection("users").document(user_id)
                doc_ref.set(user_data, merge=True)
                print(f"[Firestore SDK] Successfully saved document users/{user_id}")
                return True
            except Exception as e:
                print(f"[Firestore SDK] Write error: {e}")

        # REST API fallback
        if PROJECT_ID and API_KEY:
            url = f"https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/{DATABASE_ID}/documents/users/{user_id}?key={API_KEY}"
            payload = {"fields": FirestoreService._serialize_firestore_fields(user_data)}
            try:
                res = requests.patch(url, json=payload, timeout=5)
                if res.status_code in (200, 201):
                    print(f"[Firestore REST API] Successfully saved document users/{user_id}")
                    return True
                else:
                    print(f"[Firestore REST API] Response status {res.status_code}: {res.text[:200]}")
            except Exception as e:
                print(f"[Firestore REST API] Write error: {e}")

        return True

    @staticmethod
    def _serialize_firestore_fields(data: Dict[str, Any]) -> Dict[str, Any]:
        fields = {}
        for k, v in data.items():
            if isinstance(v, bool):
                fields[k] = {"booleanValue": v}
            elif isinstance(v, int):
                fields[k] = {"integerValue": str(v)}
            elif isinstance(v, float):
                fields[k] = {"doubleValue": v}
            elif isinstance(v, str):
                fields[k] = {"stringValue": v}
            elif isinstance(v, list):
                fields[k] = {"arrayValue": {"values": [{"stringValue": str(item)} for item in v]}}
            elif isinstance(v, dict):
                fields[k] = {"mapValue": {"fields": FirestoreService._serialize_firestore_fields(v)}}
            elif v is None:
                fields[k] = {"nullValue": None}
        return fields

    @staticmethod
    def _parse_firestore_fields(fields: Dict[str, Any]) -> Dict[str, Any]:
        result = {}
        for k, v in fields.items():
            if "stringValue" in v:
                result[k] = v["stringValue"]
            elif "booleanValue" in v:
                result[k] = v["booleanValue"]
            elif "integerValue" in v:
                result[k] = int(v["integerValue"])
            elif "doubleValue" in v:
                result[k] = float(v["doubleValue"])
            elif "mapValue" in v:
                result[k] = FirestoreService._parse_firestore_fields(v["mapValue"].get("fields", {}))
            elif "arrayValue" in v:
                vals = v["arrayValue"].get("values", [])
                result[k] = [item.get("stringValue", str(item)) for item in vals]
        return result
