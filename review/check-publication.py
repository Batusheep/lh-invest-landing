"""Fail closed before publishing: private registry ID must not enter Git."""
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
LOCAL = "review/registry.local.md"

def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True)

def fail(message):
    print(message)
    sys.exit(1)

if git("check-ignore", "-q", LOCAL).returncode != 0:
    fail("FAIL: private registry file is not ignored")
if git("ls-files", "--", LOCAL).stdout:
    fail("FAIL: private registry file is tracked")
path = ROOT / LOCAL
if not path.is_file():
    fail("FAIL: local registry configuration missing; cannot verify private ID")
match = re.search(r"/spreadsheets/d/([A-Za-z0-9_-]+)", path.read_text(encoding="utf-8-sig"))
if not match:
    fail("FAIL: invalid local registry configuration")
needle = match.group(1).encode()
files = git("ls-files", "-z", "--cached", "--others", "--exclude-standard")
if files.returncode:
    fail("FAIL: Git inventory unavailable")
for name in set(files.stdout.decode("utf-8").split("\0")) - {""}:
    file = ROOT / name
    if file.is_file() and needle in file.read_bytes():
        fail("FAIL: private registry identifier in publishable working file: " + name)
staged = git("grep", "--cached", "-l", "-F", needle.decode())
if staged.returncode != 1:
    fail("FAIL: private registry identifier in Git index or scan error")
history = git("log", "--all", "--format=%h", "-S", needle.decode(), "--", ".")
if history.returncode or history.stdout.strip():
    fail("FAIL: private registry identifier found in Git history or scan error")
print("OK: registry ignored, ID absent from publishable files, index and Git history")
