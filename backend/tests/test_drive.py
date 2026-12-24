import os
import sys

import httpx

BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BACKEND)

from duel import drive as drive_mod  # noqa: E402
from duel.drive import DriveResume  # noqa: E402


def fake_drive(state):
    def handle(request):
        if state.get('down'):
            return httpx.Response(500)
        assert request.url.params['id'] == 'abc'
        return httpx.Response(200, content=state['pdf'])
    return httpx.MockTransport(handle)


def test_unconfigured_drive_returns_nothing():
    assert DriveResume().fetch() is None


def test_new_upload_is_picked_up_after_the_ttl_and_outages_keep_the_last_copy(monkeypatch):
    now = [0.0]
    monkeypatch.setattr(drive_mod.time, 'monotonic', lambda: now[0])
    state = {'pdf': b'%PDF-one'}
    source = DriveResume('abc', transport=fake_drive(state))

    assert source.fetch() == b'%PDF-one'
    state['pdf'] = b'%PDF-two'
    assert source.fetch() == b'%PDF-one'  # still cached
    now[0] += drive_mod.TTL_S
    assert source.fetch() == b'%PDF-two'
    state['down'] = True
    now[0] += drive_mod.TTL_S
    assert source.fetch() == b'%PDF-two'


def test_non_pdf_is_rejected():
    assert DriveResume('abc', transport=fake_drive({'pdf': b'<html>'})).fetch() is None
