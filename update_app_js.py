import sys

filepath = r'c:\Users\hp\solar recruitment\app.js'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Find the function Start
start_idx = content.find('function viewApplication(id) {')
if start_idx == -1:
    print("Function not found")
    sys.exit(1)

# We want to replace everything from that function down to window.viewApplication = viewApplication;
end_marker = 'window.viewApplication = viewApplication;'
end_idx = content.find(end_marker, start_idx)

if end_idx == -1:
    print("End marker not found")
    sys.exit(1)

end_idx += len(end_marker)

new_func = """function viewApplication(id) {
    window.location.href = `application-detail.html?id=${id}`;
}
window.viewApplication = viewApplication;"""

updated_content = content[:start_idx] + new_func + content[end_idx:]

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(updated_content)

print("Successfully updated app.js")
