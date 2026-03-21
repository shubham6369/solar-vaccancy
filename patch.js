const fs = require('fs');

try {
    const files = fs.readdirSync('.').filter(f => f.endsWith('.html') && !['admin.html', 'login.html', 'google-login.html', 'profile.html'].includes(f));
    const newLi = `
                    <li style="margin-left: 10px;">
                        <a href="profile.html" class="badge blue" style="background: #0ea5e9; color: #fff; padding: 0.6rem 1.3rem; border-radius: 6px; font-weight: 800; font-size: 1.1rem; display: inline-block; box-shadow: 0 4px 6px -1px rgba(14, 165, 233, 0.4);"><i data-lucide="user" style="width: 18px; margin-right: 5px; vertical-align: middle; display: inline-block;"></i>Dashboard</a>
                    </li>`;

    let count = 0;
    for (const file of files) {
        let content = fs.readFileSync(file, 'utf8');
        const regex = /(<a href="vacancies\.html"[^>]*>Register<\/a>\s*<\/li>)/g;
        
        if (content.match(regex) && !content.includes('Dashboard</a>')) {
            content = content.replace(regex, `$1${newLi}`);
            fs.writeFileSync(file, content);
            console.log(`Updated ${file}`);
            count++;
        }
    }
    console.log(`Successfully updated ${count} files.`);
} catch (e) {
    console.error('Error:', e);
}
