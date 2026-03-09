"""
Performance Load Tests — MultiCardioX ML Service (Flask)
=========================================================
Tool: Locust (https://locust.io)

This file targets the Python ML service on HuggingFace DIRECTLY
(bypassing the Java backend), to isolate ML performance.

HOW TO RUN (interactive UI):
    locust -f locustfile_ml.py

    Then open:  http://localhost:8089
    Set host to: https://rebecas-fyp-25-26.hf.space

HOW TO RUN (headless):
    locust -f locustfile_ml.py \
        --host=https://rebecas-fyp-25-26.hf.space \
        --users=20 --spawn-rate=2 --run-time=60s --headless

PASS CRITERIA:
    - /predict endpoint: avg < 8 000ms, P95 < 15 000ms, failure rate < 5%
      NOTE: First request after cold start may take 30–60s on HuggingFace
            free tier. Warm subsequent requests should be < 5s.
"""

from locust import HttpUser, task, between, events
import json
import time

# Multiple realistic patient scenarios for variety in load test
PATIENT_SCENARIOS = [
    {
        "age": 45, "Gender": "Male",
        "Systolic_BP": 125, "Diastolic_BP": 82,
        "Cholesterol": 200, "Glucose": 98.0, "Max_HR": 72,
    },
    {
        "age": 63, "Gender": "Female",
        "Systolic_BP": 148, "Diastolic_BP": 95,
        "Cholesterol": 260, "Glucose": 142.0, "Max_HR": 65,
    },
    {
        "age": 38, "Gender": "Male",
        "Systolic_BP": 118, "Diastolic_BP": 76,
        "Cholesterol": 180, "Glucose": 87.0, "Max_HR": 80,
    },
    {
        "age": 71, "Gender": "Female",
        "Systolic_BP": 155, "Diastolic_BP": 98,
        "Cholesterol": 290, "Glucose": 175.0, "Max_HR": 58,
    },
]

_predict_times = []
_scenario_index = 0


class MLServiceUser(HttpUser):
    """
    Simulates concurrent prediction requests directly to the ML service.
    """
    wait_time = between(3, 8)

    @task
    def predict(self):
        global _scenario_index
        payload = PATIENT_SCENARIOS[_scenario_index % len(PATIENT_SCENARIOS)]
        _scenario_index += 1

        start = time.time()
        with self.client.post(
            "/predict",
            json=payload,
            catch_response=True,
            name="POST /predict (ML Service)",
            timeout=120,   # HuggingFace cold start can be slow
        ) as response:
            elapsed = (time.time() - start) * 1000

            if response.status_code == 200:
                try:
                    data = response.json()
                    required_keys = {"report", "xaiData", "advice"}
                    missing = required_keys - set(data.keys())
                    if missing:
                        response.failure(f"Missing keys in response: {missing}")
                    else:
                        _predict_times.append(elapsed)
                except json.JSONDecodeError:
                    response.failure("Response is not valid JSON")
            else:
                response.failure(
                    f"ML Predict failed: {response.status_code} — {response.text[:300]}"
                )


@events.quitting.add_listener
def print_ml_summary(environment, **kwargs):
    print("\n" + "=" * 60)
    print("  ML SERVICE PERFORMANCE TEST SUMMARY")
    print("=" * 60)
    if _predict_times:
        avg   = sum(_predict_times) / len(_predict_times)
        p95   = sorted(_predict_times)[int(len(_predict_times) * 0.95)]
        p99   = sorted(_predict_times)[int(len(_predict_times) * 0.99)]
        worst = max(_predict_times)

        print(f"  Requests completed: {len(_predict_times)}")
        print(f"  Avg response time:  {avg:.0f} ms")
        print(f"  P95 response time:  {p95:.0f} ms")
        print(f"  P99 response time:  {p99:.0f} ms")
        print(f"  Worst response:     {worst:.0f} ms")
        print()
        print(f"  Avg < 8 000ms:   {'✅ PASS' if avg  < 8000  else '❌ FAIL'}")
        print(f"  P95 < 15 000ms:  {'✅ PASS' if p95  < 15000 else '❌ FAIL'}")
    else:
        print("  No predict data collected.")
    print("=" * 60 + "\n")
