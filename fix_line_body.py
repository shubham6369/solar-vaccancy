import sys

filepath = r'c:\Users\hp\solar recruitment\app.js'
debugpath = r'c:\Users\hp\solar recruitment\debug_output.txt'

try:
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()

    start_line = -1
    for i, line in enumerate(lines):
        if 'function viewApplication(id)' in line:
            start_line = i
            break

    with open(debugpath, 'w') as f:
        if start_line != -1:
            f.write(f"Found at index {start_line}\n")
            f.write(f"Line {start_line}: {lines[start_line]}\n")
            f.write(f"Line {start_line+1}: {lines[start_line+1]}\n")
            f.write(f"Line {start_line+2}: {lines[start_line+2]}\n")
            f.write(f"Line {start_line+3}: {lines[start_line+3]}\n")
            
            # Now let's just REPLACE IT HERE while we have it!
            lines[start_line+1] = '    window.location.href = `application-detail.html?id=${id}`;\n'
            
            with open(filepath, 'w', encoding='utf-8') as fw:
                fw.writelines(lines)
            f.write("Successfully updated index!\n")
            print("Success")
        else:
            f.write("Function not found at all\n")
            sys.exit(1)

except Exception as e:
    with open(debugpath, 'w') as f:
        f.write(f"Exception: {str(e)}\n")
    sys.exit(1)
