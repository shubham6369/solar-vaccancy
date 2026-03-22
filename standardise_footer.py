import os
from bs4 import BeautifulSoup

target_dir = r"c:\Users\hp\solar recruitment"
target_files = ["apply.html", "subsidy.html", "vacancies.html", "notice.html", "admin.html", "blog.html"]

# The Master Footer HTML from index.html (with index.html prefix added for #product-range)
MASTER_FOOTER = """
    <footer class="earthlights-footer" style="padding: 5rem 0 3rem; background: #000000; color: #fff; border-top: 4px solid var(--primary);">
        <div class="container footer-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 3rem; text-align: left;">
            <div class="f-info">
                <h3 style="color: var(--primary); font-size: 1.5rem; margin-bottom: 1rem; font-weight: 800;">Earth Light Solar</h3>
                <p style="opacity: 0.8; margin-bottom: 0.5rem; font-size: 0.95rem;"><i data-lucide="map-pin" style="display:inline-block; width: 16px; margin-right: 8px; vertical-align: middle;"></i>Noida Sector 62 SO, Gautam Buddh Nagar, Uttar Pradesh - 201309</p>
                <p style="opacity: 0.8; margin-bottom: 0.5rem; font-size: 0.95rem;"><i data-lucide="phone" style="display:inline-block; width: 16px; margin-right: 8px; vertical-align: middle;"></i>+91 91200 77139</p>
                <p style="opacity: 0.8; font-size: 0.9rem; color: #94a3b8;">Prop: Angad Prajapati</p>
            </div>
            <div class="f-links">
                <h4 style="margin-bottom: 1.2rem; font-size: 1.1rem; text-transform: uppercase; color: #cbd5e1;">Solar Systems</h4>
                <a href="index.html#product-range" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">On-Grid Solar System</a>
                <a href="index.html#product-range" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Off-Grid Solar System</a>
                <a href="index.html#product-range" style="display:block; color:rgba(255,255,255,0.7); text-decoration: none; font-size: 0.95rem;">Hybrid Solar System</a>
            </div>
            <div class="f-links">
                <h4 style="margin-bottom: 1.2rem; font-size: 1.1rem; text-transform: uppercase; color: #cbd5e1;">Quick Links</h4>
                <a href="subsidy.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Subsidy Details</a>
                <a href="vacancies.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Job Applications</a>
                <a href="admin.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Admin Panel</a>
            </div>
            <div class="f-links">
                <h4 style="margin-bottom: 1.2rem; font-size: 1.1rem; text-transform: uppercase; color: #cbd5e1;">Legal &amp; Policy</h4>
                <a href="terms.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Terms &amp; Conditions</a>
                <a href="refund.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Refund Policy</a>
                <a href="contact.html" style="display:block; color:rgba(255,255,255,0.7); margin-bottom: 0.6rem; text-decoration: none; font-size: 0.95rem;">Contact Us</a>
                <a href="notice.html" style="display:block; color:rgba(255,255,255,0.7); text-decoration: none; font-size: 0.95rem;">Notifications</a>
            </div>
            <div class="f-socials">
                <h4 style="margin-bottom: 1.2rem; font-size: 1.1rem; text-transform: uppercase; color: #cbd5e1;">Contact us</h4>
                <p style="opacity: 0.6; font-size: 0.88rem; margin-bottom: 1.2rem; line-height: 1.5;">Connect with our specialists instantly for surveys &amp; quotes on WhatsApp.</p>
                <a class="btn-saffron small" href="https://wa.me/919120077139" style="padding: 0.7rem 1.2rem; border-radius: 6px; font-weight: 700; width: 100%; justify-content: center; background: #25d366; border: none; color: white;">Chat on WhatsApp</a>
            </div>
        </div>
        <hr style="border-color: rgba(255,255,255,0.08); margin: 3rem 0 1.5rem;"/>
        <div class="f-bottom" style="text-align: center; opacity: 0.5; font-size: 0.85rem;">
            © 2026 Earth Light Solar Solutions. All rights reserved.
        </div>
    </footer>
"""

for filename in target_files:
    filepath = os.path.join(target_dir, filename)
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
        
    soup = BeautifulSoup(content, "html.parser")
    footers = soup.find_all("footer", class_="earthlights-footer")
    
    if footers:
        master_soup = BeautifulSoup(MASTER_FOOTER, "html.parser").footer
        # Replace existing footer
        footers[0].replace_with(master_soup)
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(str(soup))
        print(f"Updated footer in {filename}")

print("All Done")
