# 👁️‍🗨️ OSINT Leak Monitor

**A Tactical Threat Intelligence Dashboard for Target Reconnaissance**

Unlike broad global news aggregators or threat group trackers, **OSINT Leak Monitor** is highly personal. It treats a targeted domain or company profile as a "seed" and crawls the open web to show *exactly* what an attacker can find out about them before launching a campaign. 

This tool serves as an intelligence asset designed for security researchers and red teamers to visualize a target's exposure footprint instantly.

---

## 🎯 The Three Vectors of Exposure

This dashboard maps out an organization's attack surface across three critical dimensions:

1. **The Domain & Infrastructure Exposure Tree**
   *Maps out active subdomains to identify forgotten staging servers, VPN portals, and internal tools.*
   * **Source:** HackerTarget API (DNS lookup)

2. **The Code/Credential Leak Sync**
   *Scans public repositories for accidentally committed secrets, API tokens, and exposed `.env` files.*
   * **Source:** GitHub REST Search API

3. **The Employee Social / Phishing Footprint**
   *Aggregates public data profiles to rank which high-value employees (executives, database admins) are most exposed to tailored spear-phishing.*
   * **Source:** Hunter.io Domain Search API

---

## 🚀 How to Use the Live Dashboard

This tool is hosted live and runs 100% in your browser. There is no backend, meaning your queries and API keys are completely secure and never sent to our servers.

**🔗 [Access the Live Dashboard Here](https://DanielR91.github.io/OSINT_Leak_Monitor/)**

### Configuring Your Free API Keys
To power the live OSINT searches, you will need to provide your own API keys. Because the tool is fully client-side, your keys are stored exclusively in your browser's `localStorage`.

1. Open the Live Dashboard.
2. Click the **Settings Gear Icon** in the top right corner.
3. Input your keys:
   - **GitHub Personal Access Token (PAT):** [Generate a free classic token](https://github.com/settings/tokens) (No scopes required, default public access is fine).
   - **Hunter.io API Key:** [Create a free account](https://hunter.io/) to get an API key with 25 free domain searches per month.
   - *Note: HackerTarget DNS lookups are 100% free and require no keys.*
4. Click **Save Keys**.
5. Enter a target domain (e.g., `targetcompany.com`) into the header panel, hit **Initiate Scan**, and watch the intelligence stream in.

---

## ⚡ Architecture & Security

- **100% Client-Side:** Built with pure Vanilla HTML, CSS, and JS. 
- **Zero-Logging:** We do not track your searches or store your API keys. Everything happens directly between your browser and the respective OSINT APIs via Cross-Origin Resource Sharing (CORS).

---

## 🛡️ Disclaimer

This tool was created for educational purposes, defensive posture assessment, and authorized Red Team engagements. You are responsible for ensuring your usage complies with all relevant laws and the Terms of Service of the utilized APIs. The developers assume no liability and are not responsible for any misuse or damage caused by this program.
