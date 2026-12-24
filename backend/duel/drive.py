"""Latest résumé from a Google Drive file, so updating it there needs no commit or redeploy."""
import logging
import os
import threading
import time
from typing import Optional

import httpx

from .pdf import MAX_BYTES

log = logging.getLogger(__name__)

URL = 'https://drive.google.com/uc'
TTL_S = 300
FILE_ID = '14Ycn7nWU6iFSWLlh1vX6khnpqzlphkky'  # public link; RESUME_DRIVE_FILE_ID overrides it, and an empty value turns Drive off


class DriveResume:
    """One file shared as 'anyone with the link', updated in place so its ID stays. Unconfigured, `fetch` returns None."""

    def __init__(self, file_id: str = '', transport: Optional[httpx.BaseTransport] = None):
        self.file_id = file_id
        self.transport = transport
        self._data: Optional[bytes] = None
        self._checked: Optional[float] = None
        self._lock = threading.Lock()

    @classmethod
    def from_env(cls) -> 'DriveResume':
        return cls(os.getenv('RESUME_DRIVE_FILE_ID', FILE_ID))

    def fetch(self) -> Optional[bytes]:
        """The current file, re-checked every TTL_S; the last good copy if Drive is unreachable."""
        if not self.file_id:
            return None
        with self._lock:
            if self._checked is None or time.monotonic() - self._checked >= TTL_S:
                try:
                    self._data = self._download()
                except Exception as e:
                    log.warning("Couldn't fetch the résumé from Drive: %s", type(e).__name__)
                self._checked = time.monotonic()
            return self._data

    def _download(self) -> bytes:
        with httpx.Client(timeout=10, follow_redirects=True, transport=self.transport) as client:
            response = client.get(URL, params={'export': 'download', 'id': self.file_id})
            response.raise_for_status()
        data = response.content
        if not data.startswith(b'%PDF') or len(data) > MAX_BYTES:
            raise ValueError('not a usable PDF')
        return data
