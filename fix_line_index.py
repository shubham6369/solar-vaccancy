filepath = r'c:\Users\hp\solar recruitment\app.js'

with open(filepath, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Verify that line 353-356 is the viewApplication function body
# 1-indexed lines 353-356:
# index 352 is line 353
# index 353 is line 354

if 'viewApplication' in lines[352] and 'location' in lines[353]:
    lines[353] = '    window.location.href = `application-detail.html?id=${id}`;\n'
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print("Successfully fixed app.js line 354")
else:
    # Print the lines to verify
    print(f"Mismatch at indices. Line 352: {lines[352].strip()}\nLine 353: {lines[353].strip()}")
