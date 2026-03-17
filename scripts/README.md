# Scripts

Deploy and operations scripts for Vultr backend and MongoDB.

| Script | Purpose |
|--------|---------|
| `deploy_backend_elevenlabs.py` | Deploy backend from `../backend` to Vultr |
| `add_elevenlabs_to_deploy.py` | Add ELEVENLABS_API_KEY to remote .env |
| `upload_main.py` | Upload main_remote.py → /opt/app-backend/main.py |
| `upload_db_restart.py` | Upload db_remote.py and restart |
| `fetch_main.py` / `fetch_db.py` | Fetch remote files to main_remote.py / db_remote.py |
| `check_api.py` / `check_db.py` | Verify remote API and MongoDB |
| `verify_deploy.py` | Health check deployed backend |

Run from project root: `python scripts/deploy_backend_elevenlabs.py`
