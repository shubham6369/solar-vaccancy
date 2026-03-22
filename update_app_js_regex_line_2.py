import sys
import re
import os

filepath = r'c:\Users\hp\solar recruitment\app.js'
debugpath = r'c:\Users\hp\solar recruitment\debug_output.txt'

try:
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()

    start_line = -1
    end_line = -1

    # Match "function viewApplication(id)" with flexible spacing
    start_pattern = re.compile(r'function\s+viewApplication\s*\(\s*id\s*\)')
    end_pattern = re.compile(r'window\.viewApplication\s*=\s*viewApplication')

    for i, line in enumerate(lines):
        if start_pattern.search(line):
            start_line = i
        if end_pattern.search(line):
            end_line = i
            break

    with open(debugpath, 'w') as f:
        f.write(f"Start: {start_line}, End: {end_line}\n")
        
    if start_line != -1 and end_line != -1:
        new_lines = lines[:start_line]
        new_lines.append('function viewApplication(id) {\n')
        new_lines.append('    window.location.href = `application-detail.html?id=${id}`;\n')
        new_lines.append('}\n')
        new_lines.append('window.viewApplication = viewApplication;\n')
        new_lines.extend(lines[end_line+1:])
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.writelines(new_lines)
        print("Successfully updated app.js")
    else:
        sys.exit(1)

except Exception as e:
    with open(debugpath, 'a') as f:
        f.write(f"Exception: {str(e)}\n")
    sys.exit(1)
