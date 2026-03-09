"""
Functional tests for the MultiCardioX ML Flask service (app.py).

Run with:
    cd apps/ml/multi-cardiox-ml1
    pytest test_predict.py -v

Tests cover:
- Valid payload → 200 with report, xaiData, advice
- New field names (systolicBp, diastolicBp, glucose) parsed correctly
- Missing fields → clinical defaults used gracefully (no crash)
- MAP (Mean Arterial Pressure) formula correctness
- Feature output contains all 18 expected model features
"""

import pytest
import json
import sys
import os

# ── Allow importing app from the base directory ──────────────────────────────
# From tests/functional/test_predict.py, the base dir is two levels up
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../")))

# ── Import the Flask app ──────────────────────────────────────────────────────
from app import app, map_frontend_to_model, CLINICAL_DEFAULTS, MODEL_FEATURES


# ─────────────────────────────────────────────────────────────────────────────
#  Fixtures
# ─────────────────────────────────────────────────────────────────────────────

@pytest.fixture
def client():
    """Create a test client for the Flask app."""
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


def valid_payload():
    """A realistic patient payload using the new field names."""
    return {
        "age": 50,
        "gender": "Male",
        "systolicBp": 130,
        "diastolicBp": 85,
        "chol": 210,
        "glucose": 105.0,
        "thalach": 72,
        "patientUsername": "tashi",
    }


# ─────────────────────────────────────────────────────────────────────────────
#  /predict Endpoint — Integration Tests
# ─────────────────────────────────────────────────────────────────────────────

class TestPredictEndpoint:

    def test_valid_payload_returns_200(self, client):
        """POST /predict with a valid payload must return HTTP 200."""
        response = client.post(
            "/predict",
            data=json.dumps(valid_payload()),
            content_type="application/json",
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"

    def test_response_has_required_keys(self, client):
        """Response must contain 'report', 'xaiData', and 'advice' keys."""
        response = client.post(
            "/predict",
            data=json.dumps(valid_payload()),
            content_type="application/json",
        )
        body = response.get_json()
        assert "report" in body,   "Missing 'report' key in response"
        assert "xaiData" in body,  "Missing 'xaiData' key in response"
        assert "advice" in body,   "Missing 'advice' key in response"

    def test_report_contains_six_comorbidities(self, client):
        """Report must contain entries for all 6 target comorbidities."""
        response = client.post(
            "/predict",
            data=json.dumps(valid_payload()),
            content_type="application/json",
        )
        report = response.get_json()["report"]
        assert len(report) == 6, f"Expected 6 diseases in report, got {len(report)}"

    def test_report_items_have_required_fields(self, client):
        """Each report entry must have 'disease', 'risk_level', and 'probability'."""
        response = client.post(
            "/predict",
            data=json.dumps(valid_payload()),
            content_type="application/json",
        )
        report = response.get_json()["report"]
        for item in report:
            assert "disease" in item,     f"Missing 'disease' in {item}"
            assert "risk_level" in item,  f"Missing 'risk_level' in {item}"
            assert "probability" in item, f"Missing 'probability' in {item}"

    def test_xai_data_contains_feature_impact_pairs(self, client):
        """XAI data must be a list of dicts with 'feature' and 'impact' keys."""
        response = client.post(
            "/predict",
            data=json.dumps(valid_payload()),
            content_type="application/json",
        )
        xai_data = response.get_json()["xaiData"]
        assert isinstance(xai_data, list), "xaiData must be a list"
        assert len(xai_data) > 0, "xaiData must not be empty"
        for entry in xai_data:
            assert "feature" in entry, f"Missing 'feature' in SHAP entry: {entry}"
            assert "impact" in entry,  f"Missing 'impact' in SHAP entry: {entry}"

    def test_missing_fields_does_not_crash(self, client):
        """POST /predict with empty dict must use clinical defaults and not crash."""
        response = client.post(
            "/predict",
            data=json.dumps({}),
            content_type="application/json",
        )
        assert response.status_code == 200, \
            f"Expected 200 with empty input (defaults applied), got {response.status_code}"

    def test_missing_bp_fields_uses_defaults(self, client):
        """If systolicBp and diastolicBp are omitted, clinical defaults are used."""
        partial_payload = {"age": 45, "gender": "Female", "glucose": 90.0, "thalach": 70}
        response = client.post(
            "/predict",
            data=json.dumps(partial_payload),
            content_type="application/json",
        )
        assert response.status_code == 200


# ─────────────────────────────────────────────────────────────────────────────
#  map_frontend_to_model — Unit Tests
# ─────────────────────────────────────────────────────────────────────────────

class TestMapFrontendToModel:

    def test_output_length_equals_18_model_features(self):
        """Feature vector must have exactly 18 elements matching MODEL_FEATURES."""
        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": 130, "Diastolic_BP": 85,
            "Cholesterol": 200, "Glucose": 100.0, "Max_HR": 72,
        }
        vector = map_frontend_to_model(data)
        assert vector.shape == (1, 18), \
            f"Expected shape (1, 18), got {vector.shape}"

    def test_systolic_bp_mapped_correctly(self):
        """Systolic BP passed in must appear at correct index in feature vector."""
        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": 145, "Diastolic_BP": 90,
            "Cholesterol": 200, "Glucose": 100.0, "Max_HR": 72,
        }
        vector = map_frontend_to_model(data)
        systolic_index = MODEL_FEATURES.index("Systolic_BP")
        assert vector[0][systolic_index] == pytest.approx(145.0), \
            f"Systolic_BP not correctly mapped: {vector[0][systolic_index]}"

    def test_diastolic_bp_mapped_correctly(self):
        """Diastolic BP passed in must appear at correct index in feature vector."""
        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": 130, "Diastolic_BP": 88,
            "Cholesterol": 200, "Glucose": 100.0, "Max_HR": 72,
        }
        vector = map_frontend_to_model(data)
        diastolic_index = MODEL_FEATURES.index("Diastolic_BP")
        assert vector[0][diastolic_index] == pytest.approx(88.0), \
            f"Diastolic_BP not correctly mapped: {vector[0][diastolic_index]}"

    def test_glucose_mapped_as_continuous_value(self):
        """Glucose must be passed as a continuous mg/dL value (not binary 90/150)."""
        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": 120, "Diastolic_BP": 80,
            "Cholesterol": 200, "Glucose": 137.0, "Max_HR": 72,
        }
        vector = map_frontend_to_model(data)
        glucose_index = MODEL_FEATURES.index("Glucose")
        assert vector[0][glucose_index] == pytest.approx(137.0), \
            f"Glucose not mapped as continuous value: {vector[0][glucose_index]}"

    def test_mean_bp_formula_correct(self):
        """MAP = Diastolic + (Systolic - Diastolic) / 3."""
        systolic, diastolic = 130.0, 85.0
        expected_map = diastolic + (systolic - diastolic) / 3.0  # ≈ 100.0

        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": systolic, "Diastolic_BP": diastolic,
            "Cholesterol": 200, "Glucose": 100.0, "Max_HR": 72,
        }
        vector = map_frontend_to_model(data)
        mean_bp_index = MODEL_FEATURES.index("Mean_BP")
        assert vector[0][mean_bp_index] == pytest.approx(expected_map, rel=1e-4), \
            f"Mean_BP formula incorrect. Expected {expected_map}, got {vector[0][mean_bp_index]}"

    def test_cardiac_workload_derived_correctly(self):
        """Cardiac_Workload = Heart_Rate × Systolic_BP."""
        data = {
            "Age": 50, "Gender": "Male",
            "Systolic_BP": 130, "Diastolic_BP": 85,
            "Cholesterol": 200, "Glucose": 100.0, "Max_HR": 72,
        }
        expected_cw = 72 * 130  # 9360

        vector = map_frontend_to_model(data)
        cw_index = MODEL_FEATURES.index("Cardiac_Workload")
        assert vector[0][cw_index] == pytest.approx(expected_cw, rel=1e-4), \
            f"Cardiac_Workload incorrect. Expected {expected_cw}, got {vector[0][cw_index]}"

    def test_invalid_input_falls_back_to_defaults(self):
        """Non-numeric values must trigger fallback to clinical defaults without crashing."""
        data = {
            "Age": "notanumber",
            "Systolic_BP": "abc",
            "Glucose": None,
        }
        vector = map_frontend_to_model(data)
        # Should not raise — shape must still be (1, 18)
        assert vector.shape == (1, 18), \
            f"Expected (1, 18) even on invalid input, got {vector.shape}"

    def test_java_camelcase_keys_parsed_correctly(self):
        """Java backend sends camelCase keys — the /predict route must remap them."""
        # This is handled in the /predict route before calling map_frontend_to_model,
        # so test the full endpoint rather than just the mapping function.
        import flask
        with app.test_client() as c:
            java_payload = {
                "age": 48,
                "gender": "Female",
                "systolicBp": 118,
                "diastolicBp": 76,
                "chol": 190,
                "glucose": 98.0,
                "thalach": 68,
                "patientUsername": "patient01",
            }
            resp = c.post(
                "/predict",
                data=json.dumps(java_payload),
                content_type="application/json",
            )
            assert resp.status_code == 200, \
                f"Java camelCase payload failed: {resp.get_json()}"
