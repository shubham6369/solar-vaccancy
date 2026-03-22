import os, glob
from bs4 import BeautifulSoup

target_dir = r"c:\Users\hp\solar recruitment"
files = glob.glob(os.path.join(target_dir, "*.html"))

targets = ["terms.html", "refund.html", "contact.html", "notice.html"]

for filepath in files:
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        soup = BeautifulSoup(content, "html.parser")
        footers = soup.find_all("footer", class_="earthlights-footer")
        print(f"File: {os.path.basename(filepath)} - Footers found: {len(footers)}")
        updated = False
        
        if not footers:
            continue
            
        for footer in footers:
            f_links_divs = footer.find_all("div", class_="f-links")
            print(f"  f-links divs found: {len(f_links_divs)}")
            for div in f_links_divs:
                links = div.find_all("a")
                print(f"    Links found in div: {len(links)}")
                # Check link hrefs
                for l in links:
                    if l.get("href") == "subsidy.html":
                        print("      Found subsidy.html!")
                
                # Check if this div contains 'subsidy.html' (The Quick Links list)
                if any(link.get("href") == "subsidy.html" for link in links):
                    links_to_move = []
                    for link in links:
                        if link.get("href") in targets:
                            links_to_move.append(link)
                    
                    if links_to_move:
                        # Create new div
                        new_div = soup.new_tag("div", **{"class": "f-links"})
                        h4 = soup.new_tag("h4", style="margin-bottom: 1.2rem; font-size: 1.1rem; text-transform: uppercase; color: #cbd5e1;")
                        h4.string = "Legal & Policy"
                        new_div.append(h4)
                        
                        for link in links_to_move:
                            link.extract() # Remove from old div
                            new_div.append(link)
                        
                        # Insert div right after original
                        div.insert_after(new_div)
                        updated = True
        
        if updated:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(str(soup))
            print(f"Updated: {os.path.basename(filepath)}")
            
    except Exception as e:
        print(f"Error processing {os.path.basename(filepath)}: {e}")

print("All Done")
