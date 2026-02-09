import json
import urllib.request
import urllib.error

url = 'http://127.0.0.1:5000/predict'

# Sample data matching the frontend "Manual Vitals Entry" form
payload = {
    "Age": "45",
    "Gender": "Male",
    "Resting BP": "120",
    "Cholesterol": "200",
    "Max HR": "150",
    "Blood Sugar > 120?": "No"
}

headers = {'Content-Type': 'application/json'}
data = json.dumps(payload).encode('utf-8')

try:
    print(f"Sending request to {url}...")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    req = urllib.request.Request(url, data=data, headers=headers)
    with urllib.request.urlopen(req) as response:
        response_body = response.read().decode('utf-8')
        print(f"\nStatus Code: {response.getcode()}")
        print("Response JSON:")
        print(json.dumps(json.loads(response_body), indent=2))

except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code}")
    print(e.read().decode('utf-8'))
except Exception as e:
    print(f"Failed to connect: {e}")
