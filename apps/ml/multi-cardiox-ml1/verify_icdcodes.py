import pandas as pd
import re

# Load the dictionary
print("Loading d_icd_diagnoses.csv.gz...")
try:
    df = pd.read_csv('data/d_icd_diagnoses.csv.gz', dtype=str)
except FileNotFoundError:
    print("Error: File not found. Make sure you are in the correct directory.")
    exit()

# Define the target map from the notebook
target_map = {
    'Hypertension': {'v10': '^I1[0-6]', 'v9': '^40[1-5]'},
    'Diabetes': {'v10': '^E0[8-9]|^E1[0-3]', 'v9': '^250'},
    'CAD': {'v10': '^I2[0-5]', 'v9': '^41[0-4]'},
    'Heart_Failure': {'v10': '^I50', 'v9': '^428'},
    'CKD': {'v10': '^N18', 'v9': '^585'},
    'Hyperlipidemia': {'v10': '^E78', 'v9': '^272'}
}

print("-" * 60)
print(f"{'Disease':<15} | {'Ver':<3} | {'Regex':<15} | {'Matches':<7} | {'Examples'}")
print("-" * 60)

for disease, codes in target_map.items():
    for version, pattern in codes.items():
        ver_code = '10' if version == 'v10' else '9'

        # Filter by version first
        subset = df[df['icd_version'] == ver_code]

        # Apply regex
        # We use str.contains with regex=True
        matches = subset[subset['icd_code'].str.contains(pattern, regex=True, na=False)]

        count = len(matches)

        # Get up to 3 examples
        examples = matches['long_title'].head(3).tolist()
        examples_str = "; ".join(examples)[:100]  # Truncate for display

        if count == 0:
            examples_str = "NO MATCHES FOUND!"

        print(f"{disease:<15} | {version:<3} | {pattern:<15} | {count:<7} | {examples_str}")

print("-" * 60)
