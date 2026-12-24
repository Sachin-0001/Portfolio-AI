"""Runs a duel as a stream of progress events. Nothing about the résumé is stored or logged."""
import hashlib
import logging
import os
import random
import threading
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Iterator, List, Optional

from guard import PromptGuard

from .drive import DriveResume
from .github import GithubClient, find_github_username, valid_username
from .history import DuelHistory, summarize
from .identity import challenger_identity
from .judge import judge
from .pdf import MIN_TEXT_CHARS, ResumeError, extract_resume
from .profiles import Fighter, extract_fighter, sachin_fighter

log = logging.getLogger(__name__)

SACHIN_GITHUB = 'Sachin-0001'
# Sachin goes through the same résumé pipeline as the challenger, so the judges compare like with like
SACHIN_RESUME = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'Sachin_Suresh.pdf')


class RateLimiter:
    """Sliding window per client key. In-memory, so it's per process: a soft guard, not a security boundary."""

    def __init__(self, limit: int, window_s: float):
        self.limit, self.window_s = limit, window_s
        self.hits: Dict[str, Deque[float]] = defaultdict(deque)
        self.lock = threading.Lock()

    def allow(self, key: str, now: Optional[float] = None) -> bool:
        now = time.monotonic() if now is None else now
        with self.lock:
            q = self.hits[key]
            while q and now - q[0] > self.window_s:
                q.popleft()
            if len(q) >= self.limit:
                return False
            q.append(now)
            return True


class DuelService:
    def __init__(
        self,
        portfolio_data: Dict,
        llm,
        github: Optional[GithubClient] = None,
        rng: Optional[random.Random] = None,
        history: Optional[DuelHistory] = None,
        drive: Optional[DriveResume] = None,
    ):
        self.data = portfolio_data
        self.history = history
        self.llm = llm
        self.github = github or GithubClient()
        self.rng = rng
        self.extract_model = os.getenv('DUEL_EXTRACT_MODEL', 'openai/gpt-oss-20b')
        self.judge_model = os.getenv('DUEL_JUDGE_MODEL', os.getenv('GROQ_MODEL', 'openai/gpt-oss-120b'))
        self.fallback_model = os.getenv('GROQ_FALLBACK_MODEL', 'openai/gpt-oss-20b')
        self.sachin_resume_path = SACHIN_RESUME  # used when Drive is unconfigured or has never answered
        self.drive = drive or DriveResume.from_env()
        self._sachin_digest = ''
        self._sachin: Optional[Fighter] = None
        self._sachin_lock = threading.Lock()

    def _sachin_profile(self) -> Fighter:
        """Extracted once per version of Sachin's own résumé; falls back to portfolio data if that fails."""
        with self._sachin_lock:
            try:
                data = self.drive.fetch()
                if data is None:
                    with open(self.sachin_resume_path, 'rb') as f:
                        data = f.read()
                digest = hashlib.sha256(data).hexdigest()
                if digest != self._sachin_digest:
                    text, links = extract_resume(data)
                    fighter = extract_fighter(
                        self.llm, text, links, model=self.extract_model, fallback_model=self.fallback_model
                    )
                    fighter.name = self.data['profile']['name']
                    self._sachin, self._sachin_digest = fighter, digest
            except Exception as e:  # the digest isn't updated, so the next duel retries
                log.warning("Couldn't extract Sachin's résumé: %s", e)
            if self._sachin is None:
                return sachin_fighter(self.data)
            return self._sachin.model_copy(deep=True)

    def sachin(self) -> Fighter:
        f = self._sachin_profile()
        f.github = self.github.stats(SACHIN_GITHUB)
        return f

    def _share(self, result: Dict, text: str, links: List[str], github_username: Optional[str]) -> Optional[Dict]:
        """Puts a duel on the public wall, updating the person's entry on a rematch ({'id', 'rematch'}).
        A database hiccup never costs the visitor their result."""
        if not (self.history and self.history.enabled):
            return None
        try:
            identity = challenger_identity(text, links, github_username)
            return self.history.record(summarize(result), identity.key if identity else None)
        except Exception as e:
            log.warning('Could not save duel to history: %s', type(e).__name__)
            return None

    def run(self, pdf_bytes: bytes, github_override: str = '', share: bool = False) -> Iterator[Dict]:
        if self.llm is None:
            yield {'stage': 'error', 'message': "The duel judges are offline right now (the AI isn't configured). Try again later."}
            return
        try:
            yield {'stage': 'reading'}
            text, links = extract_resume(pdf_bytes)
            if getattr(self, 'guard', None) is None:
                self.guard = PromptGuard.for_client(self.llm)
            # Only the screened text and links reach an LLM; lines that talk to the judges are dropped, unpenalised
            screen = self.guard.screen_resume(text, links)
            if screen.gutted or len(screen.text) < MIN_TEXT_CHARS:
                yield {'stage': 'error', 'message': (
                    'Most of that résumé was talking to the judges instead of about you, so they put down their '
                    'scorecards. Upload a regular résumé and they will happily score it.'
                )}
                return
            challenger = extract_fighter(
                self.llm, screen.text, screen.links, model=self.extract_model, fallback_model=self.fallback_model
            )

            override = github_override.strip().lstrip('@')
            username = override if valid_username(override) else find_github_username(screen.links, screen.text)
            yield {'stage': 'github', 'username': username}
            challenger.github = self.github.stats(username) if username else None
            sachin = self.sachin()

            yield {'stage': 'judging', 'challenger': challenger.name}
            result = judge(
                self.llm, challenger, sachin, model=self.judge_model, fallback_model=self.fallback_model, rng=self.rng
            )
            result['github_lookup'] = {'username': username, 'found': challenger.github is not None}
            result['security'] = screen.security()
            result['shared'] = self._share(result, text, links, username) if share else None
            yield {'stage': 'done', 'result': result}
        except ResumeError as e:
            yield {'stage': 'error', 'message': str(e)}
        except Exception:
            # Log the failure type only: the traceback could carry résumé content
            log.error('Duel failed', exc_info=False)
            yield {'stage': 'error', 'message': 'The judges hit a snag scoring this one. Please try again in a minute.'}
