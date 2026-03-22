import re
import sys

filepath = r'c:\Users\hp\solar recruitment\app.js'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Regex to match viewApplication function down to window.viewApplication = viewApplication;
pattern = r'function viewApplication\(id\)\s*\{[\s\S]*?window\.viewApplication\s*=\s*viewApplication;'

match = re.search(pattern, content)

if not match:
    print("Function pattern not found")
    sys.exit(1)

new_func = """function viewApplication(id) {
    window.location.href = `application-detail.html?id=${id}`;
}
window.viewApplication = viewApplication;"""

updated_content = re.sub(pattern, new_func, content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(updated_content)

print("Successfully updated app.js with regex")
