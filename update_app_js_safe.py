import sys

filepath = r'c:\Users\hp\solar recruitment\app.js'

try:
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()

    start_line = -1
    end_line = -1

    for i, line in enumerate(lines):
        if 'function viewApplication(id)' in line:
            start_line = i
        if 'window.viewApplication = viewApplication' in line:
            end_line = i
            break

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
        with open(r'c:\Users\hp\solar recruitment\debug_output.txt', 'w') as f:
            f.write(f"Failed to find lines. Start: {start_line}, End: {end_line}\n")
        print(f"Failed: start={start_line}, end={end_line}")
        sys.exit(1)

except Exception as e:
    with open(r'c:\Users\hp\solar recruitment\debug_output.txt', 'w') as f:
        f.write(f"Exception: {str(e)}\n")
    print(f"Exception: {str(e)}")
    sys.exit(1)
