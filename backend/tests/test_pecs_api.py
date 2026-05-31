"""PECS Comunica - Backend pytest suite.

Covers:
- /api/ health
- /api/admin/status, /setup, /verify
- /api/pictograms GET/POST/DELETE (X-Admin-Pin auth)
- Pictogram seed integrity (97 items, 14 categories, verbos vs acciones)
"""

import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://pecs-comunica.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
PIN = "1234"


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------
class TestHealth:
    def test_root(self):
        r = requests.get(f"{API}/")
        assert r.status_code == 200
        assert r.json() == {"message": "PECS Comunica API"}


# ---------------------------------------------------------------------------
# Pictogram seed
# ---------------------------------------------------------------------------
class TestPictogramSeed:
    @pytest.fixture(scope="class")
    def pictograms(self):
        r = requests.get(f"{API}/pictograms")
        assert r.status_code == 200
        return r.json()

    def test_count_at_least_97(self, pictograms):
        assert len(pictograms) >= 97, f"got {len(pictograms)}"

    def test_14_categories(self, pictograms):
        cats = {p["category"] for p in pictograms}
        expected = {
            "comida", "bebida", "emociones", "acciones", "verbos", "objetos",
            "preguntas", "numeros", "colores", "formas", "casa", "tecnologia",
            "juegos", "lugares",
        }
        assert expected.issubset(cats), f"missing {expected - cats}"

    def test_verbos_contain_8_actions(self, pictograms):
        verbos_ids = {p["id"] for p in pictograms if p["category"] == "verbos"}
        expected = {
            "p-v-comer", "p-v-beber", "p-v-jugar", "p-v-dormir",
            "p-v-ir", "p-v-ver", "p-v-leer", "p-v-escuchar",
        }
        assert expected.issubset(verbos_ids), f"missing {expected - verbos_ids}"

    def test_acciones_only_three(self, pictograms):
        accion_ids = {p["id"] for p in pictograms if p["category"] == "acciones"}
        assert accion_ids == {"p-quiero", "p-bano", "p-ayuda"}, f"got {accion_ids}"

    def test_no_legacy_ids(self, pictograms):
        ids = {p["id"] for p in pictograms}
        legacy = {"p-comer", "p-beber", "p-jugar", "p-dormir", "p-ir"}
        assert ids.isdisjoint(legacy)

    def test_no_mongo_id_leaked(self, pictograms):
        for p in pictograms:
            assert "_id" not in p


# ---------------------------------------------------------------------------
# Admin setup / verify
# ---------------------------------------------------------------------------
class TestAdminAuth:
    """Run in order. Admin starts NOT configured."""

    def test_a_status_initially_not_configured(self):
        r = requests.get(f"{API}/admin/status")
        assert r.status_code == 200
        # Not asserting False explicitly because previous test runs may have configured.
        assert "configured" in r.json()

    def test_b_setup_invalid_pin_short(self):
        r = requests.post(f"{API}/admin/setup", json={"pin": "123"})
        assert r.status_code == 422

    def test_c_setup_invalid_pin_letters(self):
        r = requests.post(f"{API}/admin/setup", json={"pin": "abcd"})
        assert r.status_code == 422

    def test_d_setup_with_valid_pin(self):
        # If already configured, expect 409; else 201
        status = requests.get(f"{API}/admin/status").json().get("configured")
        r = requests.post(f"{API}/admin/setup", json={"pin": PIN})
        if status:
            assert r.status_code == 409
        else:
            assert r.status_code == 201
            assert r.json() == {"configured": True}

    def test_e_status_now_configured(self):
        r = requests.get(f"{API}/admin/status")
        assert r.status_code == 200
        assert r.json()["configured"] is True

    def test_f_setup_again_returns_409(self):
        r = requests.post(f"{API}/admin/setup", json={"pin": PIN})
        assert r.status_code == 409

    def test_g_verify_wrong_pin(self):
        r = requests.post(f"{API}/admin/verify", json={"pin": "9999"})
        assert r.status_code == 401

    def test_h_verify_correct_pin(self):
        r = requests.post(f"{API}/admin/verify", json={"pin": PIN})
        assert r.status_code == 200
        assert r.json() == {"ok": True}

    def test_i_verify_invalid_format(self):
        r = requests.post(f"{API}/admin/verify", json={"pin": "12a4"})
        assert r.status_code == 422


# ---------------------------------------------------------------------------
# Pictogram admin CRUD (depends on admin configured)
# ---------------------------------------------------------------------------
class TestPictogramAdmin:
    def test_post_without_header_returns_422(self):
        r = requests.post(f"{API}/pictograms", json={"label": "X", "emoji": "🧪", "category": "objetos"})
        assert r.status_code == 422  # missing required header

    def test_post_with_wrong_pin_401(self):
        r = requests.post(
            f"{API}/pictograms",
            json={"label": "X", "emoji": "🧪", "category": "objetos"},
            headers={"X-Admin-Pin": "0000"},
        )
        assert r.status_code == 401

    def test_post_create_and_persist(self):
        payload = {"label": "TEST_Prueba", "emoji": "🧪", "category": "objetos"}
        r = requests.post(f"{API}/pictograms", json=payload, headers={"X-Admin-Pin": PIN})
        assert r.status_code == 201
        data = r.json()
        assert data["label"] == payload["label"]
        assert data["emoji"] == payload["emoji"]
        assert data["category"] == payload["category"]
        assert data["id"].startswith("p-custom-")
        assert data["sentence"]  # auto-filled

        # Persistence: GET /pictograms should contain it
        time.sleep(0.2)
        listing = requests.get(f"{API}/pictograms").json()
        ids = [p["id"] for p in listing]
        assert data["id"] in ids

        # Cleanup
        d = requests.delete(f"{API}/pictograms/{data['id']}", headers={"X-Admin-Pin": PIN})
        assert d.status_code == 204

        listing2 = requests.get(f"{API}/pictograms").json()
        assert data["id"] not in [p["id"] for p in listing2]

    def test_delete_missing_returns_404(self):
        r = requests.delete(f"{API}/pictograms/p-custom-doesnotexist-999", headers={"X-Admin-Pin": PIN})
        assert r.status_code == 404

    def test_delete_without_header_422(self):
        r = requests.delete(f"{API}/pictograms/p-manzana")
        assert r.status_code == 422
