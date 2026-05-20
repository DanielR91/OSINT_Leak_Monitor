document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // DOM Elements
    const scanForm = document.getElementById('scan-form');
    const domainInput = document.getElementById('domain-input');
    const riskFill = document.getElementById('risk-fill');
    const riskValue = document.getElementById('risk-value');
    const networkMap = document.getElementById('network-map');
    const leaksBody = document.getElementById('leaks-body');
    const personaList = document.getElementById('persona-list');
    const logView = document.getElementById('log-view');
    const scanStatus = document.getElementById('scan-status');

    // Modal Elements
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const settingsForm = document.getElementById('settings-form');
    const githubKeyInput = document.getElementById('github-key');
    const hunterKeyInput = document.getElementById('hunter-key');

    let isScanning = false;

    // Hardcoded common ports for simulated vulnerability mapping
    const commonPorts = [
        { port: 22, name: 'SSH', vuln: true },
        { port: 80, name: 'HTTP', vuln: false },
        { port: 443, name: 'HTTPS', vuln: false },
        { port: 3306, name: 'MySQL', vuln: true },
        { port: 8080, name: 'HTTP-Alt', vuln: true }
    ];

    // --- Settings Modal Logic ---
    function loadKeys() {
        githubKeyInput.value = localStorage.getItem('osint_github_key') || '';
        hunterKeyInput.value = localStorage.getItem('osint_hunter_key') || '';
    }

    settingsBtn.addEventListener('click', () => {
        loadKeys();
        settingsModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        localStorage.setItem('osint_github_key', githubKeyInput.value.trim());
        localStorage.setItem('osint_hunter_key', hunterKeyInput.value.trim());
        settingsModal.classList.add('hidden');
        addLog('API keys securely saved to local browser storage.', 'success');
    });

    // Close modal on outside click
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) settingsModal.classList.add('hidden');
    });
    // ---------------------------

    function getRandomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function addLog(message, type = 'info') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        logView.appendChild(entry);
        logView.scrollTop = logView.scrollHeight;
    }

    function renderSubdomainNode(domain, sub) {
        const numPorts = Math.floor(Math.random() * 2) + 1;
        const nodePorts = [];
        let hasVuln = false;
        
        for (let i = 0; i < numPorts; i++) {
            const p = getRandomItem(commonPorts);
            if (!nodePorts.includes(p)) {
                nodePorts.push(p);
                if (p.vuln) hasVuln = true;
            }
        }

        const statusClass = hasVuln ? 'status-high' : 'status-low';

        const node = document.createElement('div');
        node.className = 'node-card';
        
        let portsHtml = nodePorts.map(p => 
            `<span class="port-tag ${p.vuln ? 'vuln' : ''}">${p.port} ${p.name}</span>`
        ).join('');

        node.innerHTML = `
            <div class="node-header">
                <span class="node-domain" title="${sub}">${sub.length > 25 ? sub.substring(0, 25) + '...' : sub}</span>
                <div class="node-status ${statusClass}"></div>
            </div>
            <div class="node-ports">
                ${portsHtml}
            </div>
        `;
        networkMap.appendChild(node);
    }

    function renderLeak(leak) {
        const icon = leak.source === 'github' ? 'github' : 'alert-circle';
        const colorClass = leak.source === 'github' ? 'source-github' : 'source-env';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="leak-source">
                    <i data-lucide="${icon}" class="${colorClass}"></i>
                    ${leak.source === 'system' ? 'System' : leak.repo || 'Repository'}
                </div>
            </td>
            <td>
                <a href="${leak.url}" target="_blank" class="exposed-string" style="text-decoration:none;">${leak.file}</a>
            </td>
        `;
        leaksBody.appendChild(tr);
        lucide.createIcons({ root: tr });
    }

    function renderPersona(persona) {
        const scoreClass = persona.score >= 90 ? 'score-high' : (persona.score >= 80 ? 'score-med' : '');
        
        const li = document.createElement('li');
        li.className = 'persona-item';
        li.innerHTML = `
            <div class="persona-avatar">${persona.avatar}</div>
            <div class="persona-info">
                <div class="persona-name">${persona.name}</div>
                <div class="persona-role">${persona.role}</div>
            </div>
            <div class="persona-score">
                <span class="score-value ${scoreClass}">${persona.score}</span>
                <span class="score-label">Risk</span>
            </div>
        `;
        personaList.appendChild(li);
    }

    scanForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (isScanning) return;
        
        const targetDomain = domainInput.value.trim();
        if (!targetDomain) return;

        const githubToken = localStorage.getItem('osint_github_key');
        const hunterToken = localStorage.getItem('osint_hunter_key');

        // Reset UI
        isScanning = true;
        networkMap.innerHTML = '';
        leaksBody.innerHTML = '';
        personaList.innerHTML = '';
        logView.innerHTML = '';
        riskFill.style.width = '0%';
        riskFill.style.backgroundColor = 'var(--color-success)';
        riskValue.textContent = '0/100';
        
        scanStatus.classList.add('active');
        scanStatus.querySelector('.status-text').textContent = 'Scanning...';
        
        addLog(`Initiating direct client-side OSINT scan for ${targetDomain}...`, 'system');
        
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.floor(Math.random() * 4);
                riskFill.style.width = `${progress}%`;
                riskValue.textContent = `${Math.floor(progress)}/100`;
            }
        }, 800);

        let finalRisk = 30; // base score
        let subdomainsFound = 0;
        let leaksFound = 0;
        let personasFound = 0;

        try {
            // 1. Fetch Subdomains (HackerTarget API - Free, No key needed, supports CORS)
            addLog(`Querying HackerTarget for DNS records...`, 'info');
            try {
                const dnsRes = await fetch(`https://api.hackertarget.com/hostsearch/?q=${targetDomain}`);
                if (dnsRes.ok) {
                    const text = await dnsRes.text();
                    // HackerTarget returns CSV: domain.com,1.2.3.4
                    const lines = text.split('\n');
                    const subs = lines.map(line => line.split(',')[0]).filter(s => s && s.includes(targetDomain)).slice(0, 20);
                    
                    if (subs.length === 0 || text.includes('API count exceeded')) {
                        if(text.includes('API count exceeded')) addLog('HackerTarget API quota exceeded.', 'warning');
                        networkMap.innerHTML = '<div class="empty-state-small">No infrastructure mapped.</div>';
                    } else {
                        subdomainsFound = subs.length;
                        subs.forEach(sub => {
                            renderSubdomainNode(targetDomain, sub);
                            addLog(`Mapped infrastructure node: ${sub}`, 'system');
                        });
                    }
                } else {
                    throw new Error('HackerTarget API error');
                }
            } catch (err) {
                networkMap.innerHTML = '<div class="empty-state-small" style="color:var(--color-danger);">Failed to fetch subdomains.</div>';
                addLog(`Infrastructure scan failed: ${err.message}`, 'warning');
            }

            // 2. Fetch GitHub Leaks
            addLog(`Searching GitHub repositories for exposed secrets...`, 'info');
            if (!githubToken) {
                addLog(`GITHUB_TOKEN missing. Click the Settings gear icon to configure. Skipping code scan.`, 'warning');
                renderLeak({ source: 'system', file: 'Missing GitHub Token. Add in Settings.', url: '#' });
            } else {
                try {
                    const ghRes = await fetch(`https://api.github.com/search/code?q=${targetDomain}+extension:env`, {
                        headers: {
                            "Authorization": `token ${githubToken}`,
                            "Accept": "application/vnd.github.v3+json"
                        }
                    });
                    if (ghRes.ok) {
                        const ghData = await ghRes.json();
                        const items = (ghData.items || []).slice(0, 5);
                        
                        if (items.length === 0) {
                            leaksBody.innerHTML = '<tr><td colspan="2" class="empty-state-small">No credential leaks detected.</td></tr>';
                        } else {
                            leaksFound = items.length;
                            items.forEach(item => {
                                renderLeak({
                                    source: 'github',
                                    repo: item.repository.full_name,
                                    file: item.name,
                                    url: item.html_url
                                });
                                addLog(`Discovered exposed code in ${item.name}`, 'critical');
                            });
                        }
                    } else {
                        const errData = await ghRes.json();
                        throw new Error(errData.message || 'GitHub API error');
                    }
                } catch (err) {
                    leaksBody.innerHTML = `<tr><td colspan="2" class="empty-state-small" style="color:var(--color-danger);">GitHub API Error: ${err.message}</td></tr>`;
                    addLog(`GitHub scan failed: ${err.message}`, 'warning');
                }
            }

            // 3. Fetch Personas (Hunter.io)
            // Note: If Hunter.io doesn't support CORS directly, it will fail gracefully here.
            addLog(`Querying Hunter.io for high-value targets...`, 'info');
            if (!hunterToken) {
                addLog(`HUNTER_TOKEN missing. Click the Settings gear icon to configure. Skipping persona scan.`, 'warning');
                renderPersona({ name: 'System', role: 'Missing Hunter.io Key. Add in Settings.', score: 0, avatar: '!' });
            } else {
                try {
                    const hRes = await fetch(`https://api.hunter.io/v2/domain-search?domain=${targetDomain}&api_key=${hunterToken}`);
                    if (hRes.ok) {
                        const hData = await hRes.json();
                        const emails = (hData.data?.emails || []).slice(0, 5);
                        
                        if (emails.length === 0) {
                            personaList.innerHTML = '<li class="empty-state-small">No personas mapped.</li>';
                        } else {
                            personasFound = emails.length;
                            emails.forEach(email => {
                                const p = {
                                    name: `${email.first_name || ''} ${email.last_name || ''}`.trim() || email.value,
                                    role: email.position || 'Employee',
                                    score: Math.floor(Math.random() * 20) + 70,
                                    avatar: email.first_name ? email.first_name[0].toUpperCase() : '?'
                                };
                                renderPersona(p);
                                addLog(`Mapped persona: ${p.name} - ${p.role}`, 'info');
                            });
                        }
                    } else {
                        throw new Error('Hunter.io API error');
                    }
                } catch (err) {
                    personaList.innerHTML = `<li class="empty-state-small" style="color:var(--color-danger);">Hunter.io Request Failed (Likely CORS or Invalid Key).</li>`;
                    addLog(`Persona scan failed: ${err.message}`, 'warning');
                }
            }

            // Finalize Score
            if (leaksFound > 0) finalRisk += 40;
            if (subdomainsFound > 5) finalRisk += 20;
            if (personasFound > 0) finalRisk += 10;
            finalRisk = Math.min(finalRisk, 100);
            
            clearInterval(progressInterval);
            riskFill.style.width = `${finalRisk}%`;
            riskValue.textContent = `${finalRisk}/100`;
            if (finalRisk > 80) riskFill.style.backgroundColor = 'var(--color-danger)';
            else if (finalRisk > 50) riskFill.style.backgroundColor = 'var(--color-warning)';
            else riskFill.style.backgroundColor = 'var(--color-success)';

            addLog(`Recon complete.`, 'success');

        } catch (error) {
            clearInterval(progressInterval);
            addLog(`Fatal Error: ${error.message}`, 'critical');
        } finally {
            isScanning = false;
            scanStatus.classList.remove('active');
            scanStatus.querySelector('.status-text').textContent = 'Idle';
        }
    });
});
