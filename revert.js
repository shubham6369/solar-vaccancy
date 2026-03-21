const fs = require('fs');

try {
    const files = fs.readdirSync('.').filter(f => f.endsWith('.html') && !['admin.html', 'login.html', 'google-login.html', 'profile.html'].includes(f));
    
    // The exact string to remove, ignoring the exact whitespace differences around it but matching the core html
    // Let's use a regex to capture from <li style="margin-left: 10px;"> to >Dashboard</a>...</li>
    const regex = /\s*<li style="margin-left: 10px;">\s*<a href="profile\.html" class="badge blue"[^>]*>.*Dashboard<\/a>\s*<\/li>/g;

    let count = 0;
    for (const file of files) {
        let content = fs.readFileSync(file, 'utf8');
        
        if (content.match(regex)) {
            content = content.replace(regex, '');
            fs.writeFileSync(file, content);
            console.log(`Reverted ${file}`);
            count++;
        }
    }
    console.log(`Successfully reverted ${count} files.`);
} catch (e) {
    console.error('Error:', e);
}
