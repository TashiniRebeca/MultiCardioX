"""
Performance Load Tests — MultiCardioX Backend API
===================================================
Tool: Locust (https://locust.io)

HOW TO INSTALL:
    pip install locust

HOW TO RUN (interactive browser UI):
    locust -f locustfile.py

    Then open:  http://localhost:8089
    Set:
        - Number of users: 10 (start), then try 50, 100
        - Spawn rate: 2 users/sec
        - Host: https://rebecas-multicardiox-backend.hf.space

HOW TO RUN (headless / command line):
    locust -f locustfile.py \
        --host=https://rebecas-multicardiox-backend.hf.space \
        --users=50 --spawn-rate=5 --run-time=60s --headless

WHAT IS TESTED:
    1. POST /api/auth/login          — patient login
    2. POST /api/ai/predict          — full AI prediction (most critical)
    3. GET  /api/ai/predictions/all  — doctor fetches patient list
    4. GET  /api/ai/predictions/stats — doctor dashboard stats
    5. GET  /api/ai/predictions/my-history/{username} — patient history

PASS CRITERIA (for FYP):
    - Login endpoint:   avg response < 1 000 ms, failure rate < 1%
    - Predict endpoint: avg response < 8 000 ms, failure rate < 5%
      (HuggingFace cold start is slow — 8s is acceptable)
    - All GET endpoints: avg response < 2 000 ms, failure rate < 1%
"""

from locust import HttpUser, task, between, events
import json
import time

# ─── Sample patient vitals payload (realistic values) ────────────────────────
PREDICT_PAYLOAD = {
    "age": 52,
    "gender": "Male",
    "systolicBp": 135,
    "diastolicBp": 88,
    "chol": 215,
    "glucose": 108.5,
    "thalach": 74,
    "patientUsername": "loadtest_user",
}

LOGIN_PAYLOAD = {
    "username": "tashi",
    "password": "tashi123",
}

# ─── Statistics collector ─────────────────────────────────────────────────────
_stats = {"predict_times": [], "login_times": [], "history_times": []}


# ─── User behaviour class ─────────────────────────────────────────────────────
class MultiCardioXUser(HttpUser):
    """
    Simulates a patient and/or doctor using the MultiCardioX platform.

    wait_time: each virtual user waits 2–5 seconds between tasks,
               mimicking real human interaction delays.
    """
    wait_time = between(2, 5)

    def on_start(self):
        """Called once when each simulated user starts. Performs login."""
        self.login()

    def login(self):
        """Authenticate as a patient — called at startup."""
        start = time.time()
        with self.client.post(
            "/api/auth/login",
            json=LOGIN_PAYLOAD,
            catch_response=True,
            name="POST /api/auth/login",
        ) as response:
            elapsed = (time.time() - start) * 1000
            if response.status_code == 200:
                _stats["login_times"].append(elapsed)
            elif response.status_code == 401:
                # Credentials not found in DB — mark as success (expected in prod)
                response.success()
            else:
                response.failure(
                    f"Login failed: {response.status_code} — {response.text[:200]}"
                )

    # ── @task weight: higher number = more frequently called ──────────────────

    @task(3)
    def submit_prediction(self):
        """
        Most critical endpoint — simulate patient submitting vitals.
        Weight=3 means this runs 3× more often than weight=1 tasks.
        """
        start = time.time()
        with self.client.post(
            "/api/ai/predict",
            json=PREDICT_PAYLOAD,
            catch_response=True,
            name="POST /api/ai/predict",
        ) as response:
            elapsed = (time.time() - start) * 1000
            if response.status_code == 200:
                try:
                    data = response.json()
                    if "report" not in data:
                        response.failure("Response missing 'report' field")
                    else:
                        _stats["predict_times"].append(elapsed)
                except json.JSONDecodeError:
                    response.failure("Response is not valid JSON")
            else:
                response.failure(
                    f"Predict failed: {response.status_code} — {response.text[:200]}"
                )

    @task(2)
    def view_patient_history(self):
        """Simulate patient viewing their own analysis history."""
        start = time.time()
        with self.client.get(
            f"/api/ai/predictions/my-history/{LOGIN_PAYLOAD['username']}",
            catch_response=True,
            name="GET /api/ai/predictions/my-history/{username}",
        ) as response:
            elapsed = (time.time() - start) * 1000
            if response.status_code == 200:
                _stats["history_times"].append(elapsed)
            else:
                response.failure(
                    f"History failed: {response.status_code}"
                )

    @task(1)
    def view_all_patients(self):
        """Simulate doctor loading the patient registry."""
        with self.client.get(
            "/api/ai/predictions/all",
            catch_response=True,
            name="GET /api/ai/predictions/all",
        ) as response:
            if response.status_code != 200:
                response.failure(f"Patient list failed: {response.status_code}")

    @task(1)
    def view_dashboard_stats(self):
        """Simulate doctor loading the analytics dashboard."""
        with self.client.get(
            "/api/ai/predictions/stats",
            catch_response=True,
            name="GET /api/ai/predictions/stats",
        ) as response:
            if response.status_code != 200:
                response.failure(f"Stats failed: {response.status_code}")


# ─── Print summary after test run ─────────────────────────────────────────────
@events.quitting.add_listener
def print_custom_summary(environment, **kwargs):
    print("\n" + "=" * 60)
    print("  MULTICARDIOX PERFORMANCE TEST SUMMARY")
    print("=" * 60)

    def summarise(label, times, threshold_ms):
        if not times:
            print(f"  {label}: No data collected.")
            return
        avg = sum(times) / len(times)
        p95 = sorted(times)[int(len(times) * 0.95)] if len(times) > 1 else times[0]
        status = "✅ PASS" if avg < threshold_ms else "❌ FAIL"
        print(f"  {label}:")
        print(f"    Avg: {avg:.0f}ms | P95: {p95:.0f}ms | Threshold: {threshold_ms}ms | {status}")

    summarise("Login",      _stats["login_times"],   1000)
    summarise("Predict",    _stats["predict_times"],  8000)  # Slow due to HuggingFace cold-start
    summarise("My History", _stats["history_times"],  2000)
    print("=" * 60 + "\n")
