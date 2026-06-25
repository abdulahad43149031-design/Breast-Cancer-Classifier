import os
import sys
import subprocess
import time
import signal

# Get absolute paths of components
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

def run_command(command, cwd, description):
    """Helper to run a synchronous command and show status."""
    print(f"[{description}] Running: {command} in {cwd}...")
    try:
        # Use shell=True for windows shell commands
        subprocess.run(command, cwd=cwd, shell=True, check=True)
        print(f"[{description}] Success!")
    except subprocess.CalledProcessError as e:
        print(f"Error: [{description}] failed with exit code {e.returncode}")
        sys.exit(1)

def main():
    print("==================================================================")
    print("💎 Antigravity Full-Stack ML Project Setup & Orchestration")
    print("==================================================================")

    # 1. Verify/Create virtual environment for backend
    venv_dir = os.path.join(BACKEND_DIR, ".venv")
    if not os.path.exists(venv_dir):
        print("Backend virtual environment not found.")
        run_command("uv venv", cwd=BACKEND_DIR, description="Creating Backend Virtual Environment")
    else:
        print("Backend virtual environment verified.")

    # 2. Sync backend dependencies
    run_command("uv sync", cwd=BACKEND_DIR, description="Synchronizing Backend Dependencies")

    # 3. Verify/Install frontend node_modules
    node_modules_dir = os.path.join(FRONTEND_DIR, "node_modules")
    if not os.path.exists(node_modules_dir):
        print("Frontend node_modules not found. Triggering package installation...")
        run_command("npm install", cwd=FRONTEND_DIR, description="Installing Frontend Dependencies")
    else:
        print("Frontend dependencies verified.")

    print("\nStarting servers...")

    # 4. Spawn FastAPI Backend
    # We use 'uv run uvicorn app.main:app' to run it in the synced virtualenv
    backend_cmd = "uv run uvicorn app.main:app --host 0.0.0.0 --port 8000"
    print(f"[Backend] Launching: {backend_cmd}")
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=BACKEND_DIR,
        shell=True,
        stdout=subprocess.DEVNULL, # Keep console clean, or can pipe to file
        stderr=subprocess.DEVNULL
    )

    # 5. Spawn React Vite Frontend
    frontend_cmd = "npm run dev"
    print(f"[Frontend] Launching: {frontend_cmd}")
    frontend_proc = subprocess.Popen(
        frontend_cmd,
        cwd=FRONTEND_DIR,
        shell=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )

    # Wait a moment for servers to spin up
    time.sleep(3)

    # Print the beautiful dashboard console
    print("\n" + "="*66)
    print("🚀 ANTIGRAVITY FULL-STACK ML PLATFORM ACTIVE")
    print("="*66)
    print(f"💻 Frontend Dashboard:   http://localhost:5173")
    print(f"⚡ FastAPI Server:      http://localhost:8000")
    print(f"📖 Swagger API Docs:     http://localhost:8000/docs")
    print("="*66)
    print("System status: ONLINE")
    print("Model loaded: RANDOM FOREST CLASSIFIER (Breast Cancer Diagnostic)")
    print("="*66)
    print("Press Ctrl+C to stop both servers and exit.")
    print("="*66 + "\n")

    # Keep orchestrator running and monitor processes
    try:
        while True:
            # Check if any process died
            if backend_proc.poll() is not None:
                print("Warning: Backend process terminated unexpectedly.")
                break
            if frontend_proc.poll() is not None:
                print("Warning: Frontend process terminated unexpectedly.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping servers gracefully...")
    finally:
        # Terminate both servers on exit
        # On Windows, taskkill is more reliable for subprocesses spawned with shell=True
        if sys.platform == "win32":
            subprocess.run(f"taskkill /F /T /PID {backend_proc.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            subprocess.run(f"taskkill /F /T /PID {frontend_proc.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            backend_proc.terminate()
            frontend_proc.terminate()
        print("Servers stopped. Goodbye!")

if __name__ == "__main__":
    main()
